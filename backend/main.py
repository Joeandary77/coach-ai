import json
import os
from urllib import error, request
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from auth import (
    CoachStore,
    create_access_token,
    decode_access_token,
    get_auth_secret,
)
from checklist_store import ChecklistStore
from db import ReportStore
from rag import retrieve_curriculum_context, resolve_query_context
from schemas import (
    AuthResponse,
    ChecklistRatingRecord,
    ChecklistRatingUpsert,
    CoachChatRequest,
    CoachChatResponse,
    CoachLoginRequest,
    CoachProfile,
    CoachProfileUpdate,
    CoachRegisterRequest,
    GenerateSessionRequest,
    HealthResponse,
    SessionReportCreate,
    SessionReportRecord,
)

load_dotenv()

cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
allowed_origins = [origin.strip() for origin in cors_raw.split(",") if origin.strip()]

supabase_url = os.getenv("SUPABASE_URL", "").strip() or None
supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip() or None

store = ReportStore(supabase_url=supabase_url, supabase_key=supabase_key)
coach_store = CoachStore(supabase_url=supabase_url, supabase_key=supabase_key)
checklist_store = ChecklistStore(supabase_url=supabase_url, supabase_key=supabase_key)

app = FastAPI(
    title="CoachAI Backend API",
    version="0.4.0",
    description="Basketball & Fitness academy coaching backend (FastAPI + Supabase).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _call_free_llm(prompt: str, system_prompt: str) -> tuple[str | None, str | None]:
    openrouter_key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if openrouter_key:
        model = os.getenv("OPENROUTER_FREE_MODEL", "openrouter/free").strip() or "openrouter/free"
        payload = json.dumps(
            {
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
                "max_tokens": 1200,
            }
        ).encode("utf-8")
        req = request.Request(
            "https://openrouter.ai/api/v1/chat/completions",
            data=payload,
            headers={
                "Authorization": f"Bearer {openrouter_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://coach-ai-eight-alpha.vercel.app",
                "X-Title": "CoachAI",
            },
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=25) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                text = (
                    body.get("choices", [{}])[0]
                    .get("message", {})
                    .get("content", "")
                    .strip()
                )
                if text:
                    return text, f"openrouter-free:{model}"
        except Exception as exc:
            print("[free-llm] OpenRouter error:", type(exc).__name__, exc)

    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    if gemini_key:
        model = os.getenv("GEMINI_FREE_MODEL", "gemini-3.8-flash").strip() or "gemini-3.8-flash"
        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            f"?key={gemini_key}"
        )
        payload = json.dumps(
            {
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.4},
            }
        ).encode("utf-8")
        req = request.Request(
            endpoint,
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=25) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                parts = (
                    body.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [])
                )
                text = "\n".join(
                    p.get("text", "").strip() for p in parts if p.get("text")
                ).strip()
                if text:
                    return text, f"gemini-free:{model}"
        except (error.URLError, TimeoutError, ValueError, KeyError, IndexError):
            pass

    return None, None


def get_optional_coach(
    authorization: str | None = Header(default=None),
) -> dict | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token, get_auth_secret())
    if not payload or not payload.get("sub"):
        return None
    return coach_store.get_by_id(payload["sub"])


def require_coach(
    coach: dict | None = Depends(get_optional_coach),
) -> dict:
    if coach is None:
        raise HTTPException(status_code=401, detail="Invalid or missing session token")
    return coach


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="coachai-backend",
        supabase_connected=store.is_supabase_connected,
    )


@app.post("/api/v1/auth/register", response_model=AuthResponse, status_code=201)
def register_coach(req: CoachRegisterRequest) -> AuthResponse:
    try:
        coach = coach_store.create_coach(
            full_name=req.full_name,
            email=req.email,
            password=req.password,
            role=req.role,
            assigned_age_groups=req.assigned_age_groups,
            specialty=req.specialty,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    token = create_access_token(coach["id"], coach["email"], get_auth_secret())
    return AuthResponse(access_token=token, coach=CoachProfile(**coach))


@app.post("/api/v1/auth/login", response_model=AuthResponse)
def login_coach(req: CoachLoginRequest) -> AuthResponse:
    coach = coach_store.authenticate(req.email, req.password)
    if coach is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(coach["id"], coach["email"], get_auth_secret())
    return AuthResponse(access_token=token, coach=CoachProfile(**coach))


@app.get("/api/v1/auth/me", response_model=CoachProfile)
def get_current_coach(coach: dict = Depends(require_coach)) -> CoachProfile:
    return CoachProfile(**coach)


@app.patch("/api/v1/auth/me", response_model=CoachProfile)
def update_current_coach(
    req: CoachProfileUpdate,
    coach: dict = Depends(require_coach),
) -> CoachProfile:
    updated = coach_store.update_coach(coach["id"], req.model_dump())
    if updated is None:
        raise HTTPException(status_code=404, detail="Coach profile not found")
    return CoachProfile(**updated)


@app.delete("/api/v1/auth/me")
def delete_current_coach(coach: dict = Depends(require_coach)) -> dict:
    deleted = coach_store.delete_coach(coach["id"])
    if not deleted:
        raise HTTPException(status_code=404, detail="Coach profile not found")
    return {"deleted": True, "id": coach["id"]}


@app.get("/api/v1/curriculum/summary")
def curriculum_summary() -> dict:
    return {
        "program": "Month 1 Foundations",
        "weeks": 4,
        "basketball_sessions": 36,
        "basketball_session_minutes": 60,
        "fitness_session_minutes": 30,
        "combined_saturday_minutes": 90,
        "age_groups": ["U8", "U10", "U12 (B)", "U12 (A)", "U14-16"],
        "fitness_exclusions": ["Basketballs", "Skipping ropes"],
    }


@app.post("/api/v1/sessions/generate")
def generate_session(req: GenerateSessionRequest) -> dict:
    blocks: list[dict] = []
    elapsed = 0

    if req.mode in ("basketball", "combined"):
        bball_parts = [
            ("Warm-up", 8, "Dynamic movement & ball handling activation"),
            (
                "Skill 1",
                15,
                f"Primary court skill ({req.focus if req.focus != 'ALL' else 'Footwork & Control'})",
            ),
            ("Skill 2", 15, "Secondary court skill & game transfer"),
            ("Game", 17, "Small-sided constraints & decision play"),
            ("Cool-down & Talk", 5, "Breathing reset & 1-minute coaching recap"),
        ]
        for part, mins, desc in bball_parts:
            blocks.append(
                {
                    "domain": "basketball",
                    "part": part,
                    "duration_minutes": mins,
                    "start_minute": elapsed,
                    "end_minute": elapsed + mins,
                    "summary": desc,
                }
            )
            elapsed += mins

    if req.mode in ("fitness", "combined"):
        fit_parts = [
            ("Hydration & Recovery", 3, "Water break & readiness check"),
            ("Speed & Agility", 6, "Cones, ladder, or floor markers"),
            ("Bodyweight Strength", 6, "Controlled squats, push-ups, or core holds"),
            (
                "Coordination & Balance",
                6,
                "Single-leg balance or soft/tennis ball catch",
            ),
            ("Movement Game", 4, "Cooperative relay or movement circuit"),
            ("Mobility & Cooldown", 5, "Guided mobility & calm breathing"),
        ]
        for part, mins, desc in fit_parts:
            blocks.append(
                {
                    "domain": "fitness",
                    "part": part,
                    "duration_minutes": mins,
                    "start_minute": elapsed,
                    "end_minute": elapsed + mins,
                    "summary": desc,
                }
            )
            elapsed += mins

    return {
        "mode": req.mode,
        "age_group": req.age_group,
        "week": req.week,
        "total_duration_minutes": elapsed,
        "blocks": blocks,
    }


GREETING_WORDS = {
    "hi", "hello", "hey", "yo", "sup", "hola", "salam",
    "good morning", "good afternoon", "good evening",
    "thanks", "thank you", "thx", "ok", "okay", "cool",
}


def _clean_duplicate_reply(reply: str) -> str:
    cleaned = reply.strip()
    half = len(cleaned) // 2
    if half > 40 and cleaned[:half].strip() == cleaned[half:].strip():
        return cleaned[:half].strip()
    return cleaned


@app.post("/api/v1/coach/chat", response_model=CoachChatResponse)
def coach_chat(req: CoachChatRequest) -> CoachChatResponse:
    text = req.message.strip()
    normalized = text.lower().strip("!.?, ")
    resolved_group, resolved_week = resolve_query_context(text, req.age_group, req.week)

    if normalized in GREETING_WORDS or len(normalized) <= 2:
        return CoachChatResponse(
            reply=(
                f"Hey Coach! Ready to plan for {resolved_group} (Week {resolved_week}). "
                "Ask me for a 60m court session, a specific drill, a 30m post-practice fitness block, "
                "or how to adapt today's practice."
            ),
            grounded_topics=[],
            model_mode="conversational-fast",
        )
    topics, context_lines = retrieve_curriculum_context(
        query=text,
        age_group=resolved_group,
        week=resolved_week,
    )

    system_prompt = (
        "You are CoachAI, a practical basketball and youth fitness coaching assistant for a basketball academy. "
        "Keep answers concise, well-structured, and ready for a coach on court. "
        "Honor academy rules: 60m basketball court sessions, 30m post-practice fitness sessions, 90m combined Saturday blocks, "
        "and NEVER suggest basketballs or skipping ropes for fitness conditioning."
    )
    llm_prompt = (
        f"Age Group: {resolved_group} | Week: {resolved_week}\n"
        f"Coach Question: {text}\n\n"
        "Curriculum Context:\n"
        + "\n".join(f"- {line}" for line in context_lines)
        + "\n\nRespond with short, scannable lines on separate lines (no 'Question:' echo). Use plain ASCII punctuation (-, x, *) rather than special dashes or multiplication symbols."
    )

    llm_reply, llm_mode = _call_free_llm(llm_prompt, system_prompt)
    if llm_reply:
        return CoachChatResponse(
            reply=_clean_duplicate_reply(llm_reply),
            grounded_topics=topics,
            model_mode=llm_mode or "free-llm",
        )

    reply = "\n".join(context_lines)
    return CoachChatResponse(
        reply=reply,
        grounded_topics=topics,
        model_mode="curriculum-rag-retriever",
    )


@app.get("/api/v1/reports", response_model=list[SessionReportRecord])
def list_reports() -> list[SessionReportRecord]:
    items = store.list_reports()
    default_storage = "supabase" if store.is_supabase_connected else "file"
    return [
        SessionReportRecord(
            id=item["id"],
            date=item["date"],
            age_group=item["age_group"],
            session_type=item["session_type"],
            attendance_count=item["attendance_count"],
            readiness_rating=item["readiness_rating"],
            notes=item["notes"],
            optional_note=item.get("optional_note"),
            storage=item.get("storage") or default_storage,
            coach_id=item.get("coach_id"),
            coach_name=item.get("coach_name"),
        )
        for item in items
    ]


@app.post("/api/v1/reports", response_model=SessionReportRecord, status_code=201)
def create_report(
    payload: SessionReportCreate,
    coach: dict | None = Depends(get_optional_coach),
) -> SessionReportRecord:
    data = payload.model_dump()
    if coach is not None:
        data["coach_id"] = coach["id"]
        data["coach_name"] = coach["full_name"]

    record, mode = store.create_report(data)
    return SessionReportRecord(
        id=record["id"],
        date=record["date"],
        age_group=record["age_group"],
        session_type=record["session_type"],
        attendance_count=record["attendance_count"],
        readiness_rating=record["readiness_rating"],
        notes=record["notes"],
        optional_note=record.get("optional_note"),
        storage=mode,
        coach_id=record.get("coach_id"),
        coach_name=record.get("coach_name"),
    )


@app.delete("/api/v1/reports/{report_id}")
def delete_report(report_id: str) -> dict:
    deleted = store.delete_report(report_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"deleted": True, "id": report_id}


@app.get("/api/v1/checklists", response_model=list[ChecklistRatingRecord])
def list_checklist_ratings(group_id: str | None = None) -> list[ChecklistRatingRecord]:
    rows, default_storage = checklist_store.list_ratings(group_id=group_id)
    return [
        ChecklistRatingRecord(
            id=row["id"],
            group_id=row["group_id"],
            skill_index=row["skill_index"],
            skill_text=row["skill_text"],
            rating=row["rating"],
            storage=row.get("storage") or default_storage,
            coach_id=row.get("coach_id"),
            coach_name=row.get("coach_name"),
            updated_at=str(row.get("updated_at", "")),
        )
        for row in rows
    ]


@app.put("/api/v1/checklists", response_model=ChecklistRatingRecord)
def save_checklist_rating(
    payload: ChecklistRatingUpsert,
    coach: dict | None = Depends(get_optional_coach),
) -> ChecklistRatingRecord:
    record, mode = checklist_store.upsert_rating(
        group_id=payload.group_id,
        skill_index=payload.skill_index,
        skill_text=payload.skill_text,
        rating=payload.rating,
        coach_id=coach["id"] if coach else None,
        coach_name=coach["full_name"] if coach else None,
    )
    return ChecklistRatingRecord(
        id=record["id"],
        group_id=record["group_id"],
        skill_index=record["skill_index"],
        skill_text=record["skill_text"],
        rating=record["rating"],
        storage=mode,
        coach_id=record.get("coach_id"),
        coach_name=record.get("coach_name"),
        updated_at=str(record.get("updated_at", "")),
    )


from fastapi import HTTPException
from pydantic import BaseModel
from roster_store import RosterAttendanceStore

roster_store = RosterAttendanceStore(
    supabase_url=supabase_url,
    supabase_key=supabase_key,
)


class PlayerUpsertIn(BaseModel):
    id: str
    name: str
    categories: list[str]
    notes: str | None = None


class AttendanceUpsertIn(BaseModel):
    id: str | None = None
    session_key: str
    date_label: str = "Practice Session"
    age_group: str
    session_title: str = "Practice"
    statuses: dict[str, str]
    payments: dict[str, str] = {}


@app.get("/api/v1/players")
def get_players() -> list[dict]:
    return roster_store.list_players()


@app.put("/api/v1/players", status_code=200)
def put_player(payload: PlayerUpsertIn) -> dict:
    if not payload.name.strip():
        raise HTTPException(status_code=422, detail="Player name is required")
    return roster_store.upsert_player(payload.model_dump())


@app.delete("/api/v1/players/{player_id}")
def remove_player(player_id: str) -> dict:
    deleted = roster_store.delete_player(player_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Player not found")
    return {"deleted": True, "id": player_id}


@app.get("/api/v1/attendance")
def get_attendance() -> list[dict]:
    return roster_store.list_attendance()


@app.put("/api/v1/attendance", status_code=200)
def put_attendance(payload: AttendanceUpsertIn) -> dict:
    return roster_store.upsert_attendance(payload.model_dump())


from dataclasses import dataclass
import re

AGE_GROUP_PATTERNS: tuple[tuple[str, str], ...] = (
    (r"\bu14\s*[-–]?\s*16\b", "U14-16"),
    (r"\bu12\s*\(\s*a\s*\)", "U12 (A)"),
    (r"\bu12\s*\(\s*b\s*\)", "U12 (B)"),
    (r"\bu12\b", "U12 (A)"),
    (r"\bu10\b", "U10"),
    (r"\bu8\b", "U8"),
)


@dataclass(frozen=True)
class CurriculumChunk:
    topic: str
    tags: tuple[str, ...]
    content: str
    coaching_cue: str


CURRICULUM_CHUNKS: tuple[CurriculumChunk, ...] = (
    CurriculumChunk(
        topic="Basketball Session Structure (60m)",
        tags=("basketball", "60", "session", "structure", "warm-up", "skill", "game", "cool-down", "practice", "drill", "ball", "handling", "passing", "u8", "u10", "u12", "u14"),
        content=(
            "60-minute court session across 5 blocks: Warm-up (8m), Skill 1 (15m), "
            "Skill 2 (15m), Small-Sided Game (17m), and Cool-down & Talk (5m), "
            "with 30s water breaks between parts."
        ),
        coaching_cue="Give 1-2 crisp technical cues per block (eyes up, two-hand/target pass, low dribble) and keep transitions fast.",
    ),
    CurriculumChunk(
        topic="Ball Handling & Passing Progression",
        tags=("ball", "handling", "dribble", "dribbling", "pass", "passing", "pivot", "triple", "threat", "u8", "u10", "u12", "4-out"),
        content=(
            "Pair low-control dribbling (weak hand, change of pace/direction, eyes up) "
            "with crisp chest, bounce, and pass-and-cut (give-and-go) reps that move "
            "into 2v2 or 3v3 spacing/decision games."
        ),
        coaching_cue="Require a clear pass target (hands up) and a cut or shot read right after releasing the ball.",
    ),
    CurriculumChunk(
        topic="Saturday Fitness Conditioning (30m)",
        tags=("fitness", "30", "saturday", "conditioning", "post-practice", "agility", "strength", "balance", "mobility", "tired", "fatigue"),
        content=(
            "30-minute post-practice fitness across 6 blocks: Hydration & Recovery (3m), "
            "Speed & Agility (6m), Bodyweight Strength (6m), Coordination & Balance (6m), "
            "Movement Game (4m), and Mobility & Cooldown (5m)."
        ),
        coaching_cue="If players are fatigued, cut speed/impact load first and prioritize clean mechanics and recovery breathing.",
    ),
    CurriculumChunk(
        topic="Combined Saturday Session (90m)",
        tags=("combined", "90", "saturday", "both", "full", "court", "fitness", "organize"),
        content=(
            "90-minute combined Saturday block pairing a 60-minute basketball session "
            "with a 30-minute post-practice fitness conditioning block."
        ),
        coaching_cue="Use a short hydration reset between the court block and fitness block so legs stay springy and safe.",
    ),
    CurriculumChunk(
        topic="Fitness Safety & Equipment Exclusions",
        tags=("safety", "equipment", "basketballs", "skipping", "ropes", "excluded", "readiness", "water"),
        content=(
            "Fitness sessions strictly exclude basketballs and skipping ropes. "
            "Adapt intensity and range of motion to player readiness across U8, U10, U12 (B), U12 (A), and U14-16 "
            "and allow water or rest whenever needed."
        ),
        coaching_cue="Use cones, markers, bodyweight exercises, and balance/coordination tasks instead of basketballs or ropes.",
    ),
    CurriculumChunk(
        topic="Month 1 Weekly Progression",
        tags=("week", "month", "curriculum", "footwork", "shooting", "defense", "team", "4-out"),
        content=(
            "Month 1 spans 4 weeks (36 basketball sessions across Wed, Thu, and Sat) "
            "progressing from foundational ball control and footwork into reads, spacing, and team concepts."
        ),
        coaching_cue="Connect every drill to a game trigger—spacing, closeout, or cut timing—before raising game speed.",
    ),
)


def resolve_query_context(query: str, default_age_group: str, default_week: int) -> tuple[str, int]:
    lowered = query.lower()
    resolved_group = default_age_group
    for pattern, group_label in AGE_GROUP_PATTERNS:
        if re.search(pattern, lowered):
            resolved_group = group_label
            break

    week_match = re.search(r"\bweek\s*([1-4])\b", lowered)
    resolved_week = int(week_match.group(1)) if week_match else default_week
    return resolved_group, resolved_week


def retrieve_curriculum_context(
    query: str,
    age_group: str,
    week: int,
    max_chunks: int = 3,
) -> tuple[list[str], list[str]]:
    resolved_group, resolved_week = resolve_query_context(query, age_group, week)
    tokens = {
        word.strip(".,!?:;\"'()").lower()
        for word in query.split()
        if len(word.strip(".,!?:;\"'()")) >= 2
    }

    scored: list[tuple[int, CurriculumChunk]] = []
    for chunk in CURRICULUM_CHUNKS:
        score = 0
        for tag in chunk.tags:
            if tag in tokens or tag in query.lower():
                score += 2
        for word in tokens:
            if word in chunk.content.lower() or word in chunk.topic.lower():
                score += 1
        scored.append((score, chunk))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    selected = [chunk for score, chunk in scored[:max_chunks] if score > 0]
    if not selected:
        selected = [CURRICULUM_CHUNKS[0], CURRICULUM_CHUNKS[1]]

    topics = [chunk.topic for chunk in selected]
    lines = [
        f"[{resolved_group} · Week {resolved_week}] {chunk.topic}: {chunk.content} | Cue: {chunk.coaching_cue}"
        for chunk in selected
    ]
    return topics, lines

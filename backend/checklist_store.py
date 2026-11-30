from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any
from supabase import Client, create_client


class ChecklistStore:
    """Persists Month 1 skill checklist ratings in Supabase with local JSON fallback."""

    def __init__(
        self,
        supabase_url: str | None,
        supabase_key: str | None,
        fallback_file: Path | None = None,
    ) -> None:
        self._fallback_file = (
            fallback_file
            or (Path(__file__).resolve().parent / "checklists_store.json")
        )
        self._client: Client | None = None

        if supabase_url and supabase_key:
            try:
                client = create_client(supabase_url, supabase_key)
                client.table("skill_checklists").select("id").limit(1).execute()
                self._client = client
            except Exception:
                self._client = None

        if not self._fallback_file.exists():
            self._write_file({})

    @property
    def is_supabase_connected(self) -> bool:
        return self._client is not None

    def _read_file(self) -> dict[str, Any]:
        try:
            data = json.loads(self._fallback_file.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except (OSError, json.JSONDecodeError):
            return {}

    def _write_file(self, items: dict[str, Any]) -> None:
        self._fallback_file.write_text(json.dumps(items, indent=2), encoding="utf-8")

    def list_ratings(self, group_id: str | None = None) -> tuple[list[dict[str, Any]], str]:
        if self._client is not None:
            try:
                query = self._client.table("skill_checklists").select("*")
                if group_id:
                    query = query.eq("group_id", group_id)
                res = query.order("skill_index").execute()
                return res.data or [], "supabase"
            except Exception:
                self._client = None

        data = self._read_file()
        rows = list(data.values())
        if group_id:
            rows = [r for r in rows if r.get("group_id") == group_id]
        rows.sort(key=lambda r: r.get("skill_index", 0))
        return rows, "file"

    def upsert_rating(
        self,
        group_id: str,
        skill_index: int,
        skill_text: str,
        rating: str,
        coach_id: str | None = None,
        coach_name: str | None = None,
    ) -> tuple[dict[str, Any], str]:
        row_id = f"{group_id}::{skill_index}"
        record = {
            "id": row_id,
            "group_id": group_id,
            "skill_index": skill_index,
            "skill_text": skill_text,
            "rating": rating,
            "coach_id": coach_id,
            "coach_name": coach_name,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        if self._client is not None:
            try:
                self._client.table("skill_checklists").upsert(dict(record)).execute()
                return {**record, "storage": "supabase"}, "supabase"
            except Exception:
                self._client = None

        data = self._read_file()
        stored = {**record, "storage": "file"}
        data[row_id] = stored
        self._write_file(data)
        return stored, "file"

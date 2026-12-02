from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any
from supabase import Client, create_client


class RosterAttendanceStore:
    """Persists players and session attendance in Supabase with local JSON fallback."""

    def __init__(
        self,
        supabase_url: str | None,
        supabase_key: str | None,
        players_file: Path | None = None,
        attendance_file: Path | None = None,
    ) -> None:
        base_dir = Path(__file__).resolve().parent
        self._players_file = players_file or (base_dir / "players_store.json")
        self._attendance_file = attendance_file or (base_dir / "attendance_store.json")
        self._client: Client | None = None

        if supabase_url and supabase_key:
            try:
                client = create_client(supabase_url, supabase_key)
                client.table("players").select("id").limit(1).execute()
                self._client = client
            except Exception:
                self._client = None

        if not self._players_file.exists():
            self._write_json(self._players_file, [])
        if not self._attendance_file.exists():
            self._write_json(self._attendance_file, [])

    @property
    def is_supabase_connected(self) -> bool:
        return self._client is not None

    def _read_json(self, path: Path) -> list[dict[str, Any]]:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            return data if isinstance(data, list) else []
        except (OSError, json.JSONDecodeError):
            return []

    def _write_json(self, path: Path, items: list[dict[str, Any]]) -> None:
        path.write_text(json.dumps(items, indent=2), encoding="utf-8")

    def list_players(self) -> list[dict[str, Any]]:
        if self._client is not None:
            try:
                res = (
                    self._client.table("players")
                    .select("*")
                    .order("created_at", desc=False)
                    .execute()
                )
                return res.data or []
            except Exception:
                self._client = None
        return self._read_json(self._players_file)

    def upsert_player(self, player: dict[str, Any]) -> dict[str, Any]:
        payload = {
            "id": player["id"],
            "name": player["name"].strip(),
            "categories": player.get("categories") or [],
            "notes": player.get("notes"),
            "created_at": player.get("created_at") or datetime.now(timezone.utc).isoformat(),
        }
        if self._client is not None:
            try:
                res = (
                    self._client.table("players")
                    .upsert(payload, on_conflict="id")
                    .execute()
                )
                if res.data:
                    return res.data[0]
            except Exception:
                self._client = None

        items = self._read_json(self._players_file)
        idx = next((i for i, item in enumerate(items) if item.get("id") == payload["id"]), -1)
        if idx >= 0:
            items[idx] = payload
        else:
            items.append(payload)
        self._write_json(self._players_file, items)
        return payload

    def delete_player(self, player_id: str) -> bool:
        deleted = False
        if self._client is not None:
            try:
                self._client.table("players").delete().eq("id", player_id).execute()
                deleted = True
            except Exception:
                self._client = None

        items = self._read_json(self._players_file)
        filtered = [item for item in items if item.get("id") != player_id]
        if len(filtered) != len(items):
            self._write_json(self._players_file, filtered)
            deleted = True
        return deleted

    def list_attendance(self) -> list[dict[str, Any]]:
        if self._client is not None:
            try:
                res = (
                    self._client.table("session_attendance")
                    .select("*")
                    .order("updated_at", desc=True)
                    .execute()
                )
                return res.data or []
            except Exception:
                self._client = None
        return self._read_json(self._attendance_file)

    def upsert_attendance(self, record: dict[str, Any]) -> dict[str, Any]:
        session_key = record["session_key"]
        payload = {
            "id": record.get("id") or session_key,
            "session_key": session_key,
            "date_label": record.get("date_label") or "Practice Session",
            "age_group": record["age_group"],
            "session_title": record.get("session_title") or "Practice",
            "statuses": record.get("statuses") or {},
            "updated_at": record.get("updated_at") or datetime.now(timezone.utc).isoformat(),
        }
        if self._client is not None:
            try:
                res = (
                    self._client.table("session_attendance")
                    .upsert(payload, on_conflict="session_key")
                    .execute()
                )
                if res.data:
                    return res.data[0]
            except Exception:
                self._client = None

        items = self._read_json(self._attendance_file)
        idx = next((i for i, item in enumerate(items) if item.get("session_key") == session_key), -1)
        if idx >= 0:
            items[idx] = payload
        else:
            items.insert(0, payload)
        self._write_json(self._attendance_file, items)
        return payload

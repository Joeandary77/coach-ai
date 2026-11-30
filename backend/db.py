from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any
from supabase import Client, create_client


class ReportStore:
    """Uses Supabase PostgreSQL when available and falls back to a local JSON file."""

    def __init__(
        self,
        supabase_url: str | None,
        supabase_key: str | None,
        fallback_file: Path | None = None,
    ) -> None:
        self._fallback_file = (
            fallback_file or (Path(__file__).resolve().parent / "reports_store.json")
        )
        self._client: Client | None = None

        if supabase_url and supabase_key:
            try:
                client = create_client(supabase_url, supabase_key)
                client.table("reports").select("id").limit(1).execute()
                self._client = client
            except Exception:
                self._client = None

        if not self._fallback_file.exists():
            self._write_file([])

    @property
    def is_supabase_connected(self) -> bool:
        return self._client is not None

    def _read_file(self) -> list[dict[str, Any]]:
        try:
            data = json.loads(self._fallback_file.read_text(encoding="utf-8"))
            return data if isinstance(data, list) else []
        except (OSError, json.JSONDecodeError):
            return []

    def _write_file(self, items: list[dict[str, Any]]) -> None:
        self._fallback_file.write_text(json.dumps(items, indent=2), encoding="utf-8")

    def list_reports(self, limit: int = 50) -> list[dict[str, Any]]:
        if self._client is not None:
            try:
                res = (
                    self._client.table("reports")
                    .select("*")
                    .order("created_at", desc=True)
                    .limit(limit)
                    .execute()
                )
                return res.data or []
            except Exception:
                self._client = None

        items = self._read_file()
        return list(reversed(items[-limit:]))

    def create_report(self, payload: dict[str, Any]) -> tuple[dict[str, Any], str]:
        record = {
            "id": f"rpt_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
            **payload,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        if self._client is not None:
            try:
                self._client.table("reports").insert(dict(record)).execute()
                return {**record, "storage": "supabase"}, "supabase"
            except Exception:
                self._client = None

        file_record = {**record, "storage": "file"}
        items = self._read_file()
        items.append(file_record)
        self._write_file(items)
        return file_record, "file"

    def delete_report(self, report_id: str) -> bool:
        deleted = False

        if self._client is not None:
            try:
                res = (
                    self._client.table("reports")
                    .delete()
                    .eq("id", report_id)
                    .execute()
                )
                deleted = bool(res.data)
            except Exception:
                self._client = None

        items = self._read_file()
        remaining = [item for item in items if item.get("id") != report_id]
        if len(remaining) != len(items):
            self._write_file(remaining)
            deleted = True

        return deleted
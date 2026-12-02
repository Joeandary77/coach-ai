import { getBackendBaseUrl } from "@/components/providers/auth-provider";

export type RosterDivision = "U8" | "U10" | "U12 (B)" | "U12 (A)" | "U14-16";

export type AttendanceStatus = "present" | "absent";

export interface PlayerRecord {
  id: string;
  name: string;
  categories: RosterDivision[];
  notes?: string;
}

export interface SessionAttendanceRecord {
  id: string;
  sessionKey: string;
  dateLabel: string;
  ageGroup: RosterDivision;
  sessionTitle: string;
  statuses: Record<string, AttendanceStatus>;
  updatedAt: string;
}

export const ROSTER_DIVISIONS: RosterDivision[] = [
  "U8",
  "U10",
  "U12 (B)",
  "U12 (A)",
  "U14-16",
];

const PLAYERS_STORAGE_KEY = "coachai_players_v2";
const ATTENDANCE_STORAGE_KEY = "coachai_attendance_v2";

const DEFAULT_PLAYERS: PlayerRecord[] = [
  { id: "p-1", name: "Test 1", categories: ["U8"] },
  { id: "p-2", name: "Test 2", categories: ["U8", "U10"] },
  { id: "p-3", name: "Test 3", categories: ["U10"] },
  { id: "p-4", name: "Test 4", categories: ["U10", "U12 (B)"] },
  { id: "p-5", name: "Test 5", categories: ["U12 (B)"] },
  { id: "p-6", name: "Test 6", categories: ["U12 (B)", "U12 (A)"] },
  { id: "p-7", name: "Test 7", categories: ["U12 (A)"] },
  { id: "p-8", name: "Test 8", categories: ["U12 (A)", "U14-16"] },
  { id: "p-9", name: "Test 9", categories: ["U14-16"] },
  { id: "p-10", name: "Test 10", categories: ["U14-16"] },
];

export function normalizeRosterDivision(raw: string): RosterDivision {
  if (raw.includes("U8") && !raw.includes("10")) return "U8";
  if (raw.includes("U10") || raw === "U8-10") return "U10";
  if (raw.includes("U12 (B)") || raw.includes("U12 B")) return "U12 (B)";
  if (raw.includes("U14")) return "U14-16";
  return "U12 (A)";
}

export function loadPlayers(): PlayerRecord[] {
  if (typeof window === "undefined") return DEFAULT_PLAYERS;
  try {
    const raw = localStorage.getItem(PLAYERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(DEFAULT_PLAYERS));
      return DEFAULT_PLAYERS;
    }
    const parsed = JSON.parse(raw) as PlayerRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PLAYERS;
  } catch {
    return DEFAULT_PLAYERS;
  }
}

export function savePlayers(players: PlayerRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
}

export async function fetchPlayersFromBackend(): Promise<PlayerRecord[] | null> {
  const base = getBackendBaseUrl();
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/v1/players`, { cache: "no-store" });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      id: string;
      name: string;
      categories?: string[];
      notes?: string;
    }>;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const normalized: PlayerRecord[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      categories: (r.categories ?? ["U12 (A)"]).map(normalizeRosterDivision),
      notes: r.notes,
    }));
    savePlayers(normalized);
    return normalized;
  } catch {
    return null;
  }
}

export async function syncPlayerToBackend(player: PlayerRecord): Promise<boolean> {
  const base = getBackendBaseUrl();
  if (!base) return false;
  try {
    const res = await fetch(`${base}/api/v1/players`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: player.id,
        name: player.name,
        categories: player.categories,
        notes: player.notes ?? null,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deletePlayerFromBackend(playerId: string): Promise<boolean> {
  const base = getBackendBaseUrl();
  if (!base) return false;
  try {
    const res = await fetch(
      `${base}/api/v1/players/${encodeURIComponent(playerId)}`,
      { method: "DELETE" }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export function loadAttendanceRecords(): SessionAttendanceRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SessionAttendanceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttendanceRecord(
  record: SessionAttendanceRecord
): SessionAttendanceRecord[] {
  const existing = loadAttendanceRecords();
  const idx = existing.findIndex((r) => r.sessionKey === record.sessionKey);
  const next =
    idx >= 0
      ? existing.map((r, i) => (i === idx ? record : r))
      : [record, ...existing];
  if (typeof window !== "undefined") {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export async function fetchAttendanceFromBackend(): Promise<
  SessionAttendanceRecord[] | null
> {
  const base = getBackendBaseUrl();
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/v1/attendance`, { cache: "no-store" });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      id: string;
      session_key: string;
      date_label: string;
      age_group: string;
      session_title: string;
      statuses: Record<string, AttendanceStatus>;
      updated_at: string;
    }>;
    if (!Array.isArray(rows)) return null;
    const normalized: SessionAttendanceRecord[] = rows.map((r) => ({
      id: r.id,
      sessionKey: r.session_key,
      dateLabel: r.date_label,
      ageGroup: normalizeRosterDivision(r.age_group),
      sessionTitle: r.session_title,
      statuses: r.statuses ?? {},
      updatedAt: r.updated_at,
    }));
    if (typeof window !== "undefined") {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return null;
  }
}

export async function syncAttendanceToBackend(
  record: SessionAttendanceRecord
): Promise<boolean> {
  const base = getBackendBaseUrl();
  if (!base) return false;
  try {
    const res = await fetch(`${base}/api/v1/attendance`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: record.id,
        session_key: record.sessionKey,
        date_label: record.dateLabel,
        age_group: record.ageGroup,
        session_title: record.sessionTitle,
        statuses: record.statuses,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function computePlayerAttendanceStats(
  playerId: string,
  categories: RosterDivision[],
  records: SessionAttendanceRecord[]
): { attended: number; total: number; rate: number } {
  const relevantRecords = records.filter((r) =>
    categories.includes(r.ageGroup)
  );
  if (relevantRecords.length === 0) {
    return { attended: 0, total: 0, rate: 100 };
  }
  let attended = 0;
  for (const rec of relevantRecords) {
    if (rec.statuses[playerId] === "present") {
      attended += 1;
    }
  }
  const rate = Math.round((attended / relevantRecords.length) * 100);
  return { attended, total: relevantRecords.length, rate };
}

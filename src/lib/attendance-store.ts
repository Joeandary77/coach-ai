export type RosterDivision = "U8" | "U10" | "U12 (B)" | "U12 (A)" | "U14-16";

export type AttendanceStatus = "present" | "late" | "absent";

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
    const status = rec.statuses[playerId];
    if (status === "present" || status === "late") {
      attended += 1;
    }
  }
  const rate = Math.round((attended / relevantRecords.length) * 100);
  return { attended, total: relevantRecords.length, rate };
}

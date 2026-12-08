import { getBackendBaseUrl } from "@/components/providers/auth-provider";

export type RosterDivision = "U8" | "U10" | "U12 (B)" | "U12 (A)" | "U14-16";

export type AttendanceStatus = "present" | "absent";

export type PaymentStatus = "paid" | "unpaid";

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
  payments?: Record<string, PaymentStatus>;
  updatedAt: string;
}

export interface SubmittedSessionReport {
  id: string;
  date: string;
  ageGroup: RosterDivision;
  sessionType: string;
  attendanceCount: number;
  readinessRating: string;
  notes: string;
  storage?: "supabase" | "file" | "memory" | "local";
  coachId?: string | null;
  coachName?: string | null;
  presentNames?: string[];
  absentNames?: string[];
  paidNames?: string[];
  unpaidNames?: string[];
  sessionTitle?: string;
  dateLabel?: string;
}

export interface SubmitRosterReportInput {
  ageGroup: RosterDivision;
  sessionTitle: string;
  dateLabel: string;
  presentNames: string[];
  absentNames: string[];
  paidNames?: string[];
  unpaidNames?: string[];
  readinessRating?: "High Energy" | "Normal" | "Fatigued — Adapted";
  extraNotes?: string;
  token?: string | null;
}

export interface SubmitRosterReportResult {
  ok: boolean;
  storage: "supabase" | "local";
  attendanceSynced: boolean;
  report?: SubmittedSessionReport;
  error?: string;
}

export const ROSTER_DIVISIONS: RosterDivision[] = [
  "U8",
  "U10",
  "U12 (B)",
  "U12 (A)",
  "U14-16",
];

const LOCAL_BACKEND_FALLBACK = "http://127.0.0.1:8000";
const PLAYERS_STORAGE_KEY = "coachai_players_v2";
const ATTENDANCE_STORAGE_KEY = "coachai_attendance_v2";
const REPORTS_STORAGE_KEY = "coachai_session_reports_v1";
const MONTHLY_PAYMENTS_STORAGE_KEY = "coachai_monthly_payments_v1";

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

function resolveApiBase(): string {
  const configured = getBackendBaseUrl().trim();
  if (configured) return configured;
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    return LOCAL_BACKEND_FALLBACK;
  }
  return "";
}

export function normalizeRosterDivision(raw: string): RosterDivision {
  if (raw.includes("U8") && !raw.includes("10")) return "U8";
  if (raw.includes("U10") || raw === "U8-10") return "U10";
  if (raw.includes("U12 (B)") || raw.includes("U12 B")) return "U12 (B)";
  if (raw.includes("U14")) return "U14-16";
  return "U12 (A)";
}

function parseRosterNamesFromNotes(notes: string, label: "Present" | "Absent" | "Paid" | "Unpaid"): string[] {
  const match = notes.match(new RegExp(`${label}\\s*\\(\\d+\\):\\s*([^|]+)`));
  if (!match?.[1]) return [];
  const raw = match[1].trim();
  if (!raw || raw.toLowerCase() === "none") return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadSubmittedReports(): SubmittedSessionReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SubmittedSessionReport[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      ageGroup: normalizeRosterDivision(String(item.ageGroup ?? "U12 (A)")),
      presentNames:
        item.presentNames ?? parseRosterNamesFromNotes(item.notes ?? "", "Present"),
      absentNames:
        item.absentNames ?? parseRosterNamesFromNotes(item.notes ?? "", "Absent"),
      paidNames:
        item.paidNames ?? parseRosterNamesFromNotes(item.notes ?? "", "Paid"),
      unpaidNames:
        item.unpaidNames ?? parseRosterNamesFromNotes(item.notes ?? "", "Unpaid"),
    }));
  } catch {
    return [];
  }
}

export function saveSubmittedReports(reports: SubmittedSessionReport[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
}

export async function fetchSubmittedReportsFromBackend(
  token?: string | null
): Promise<SubmittedSessionReport[] | null> {
  const base = resolveApiBase();
  if (!base) return null;
  try {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${base}/api/v1/reports`, {
      cache: "no-store",
      headers,
    });
    if (!res.ok) return null;

    const rows = (await res.json()) as Array<{
      id: string;
      date: string;
      age_group: string;
      session_type: string;
      attendance_count: number;
      readiness_rating: string;
      notes: string;
      coach_id?: string | null;
      coach_name?: string | null;
    }>;
    if (!Array.isArray(rows)) return null;

    const localReports = loadSubmittedReports();
    const localById = new Map(localReports.map((r) => [r.id, r]));

    const normalized: SubmittedSessionReport[] = rows.map((r) => {
      const cached = localById.get(r.id);
      const notes = r.notes ?? "";
      return {
        id: r.id,
        date: r.date,
        ageGroup: normalizeRosterDivision(r.age_group),
        sessionType: r.session_type,
        attendanceCount: r.attendance_count,
        readinessRating: r.readiness_rating,
        notes,
        storage: "supabase",
        coachId: r.coach_id ?? cached?.coachId ?? null,
        coachName: r.coach_name ?? cached?.coachName ?? null,
        presentNames:
          cached?.presentNames && cached.presentNames.length > 0
            ? cached.presentNames
            : parseRosterNamesFromNotes(notes, "Present"),
        absentNames:
          cached?.absentNames && cached.absentNames.length > 0
            ? cached.absentNames
            : parseRosterNamesFromNotes(notes, "Absent"),
        paidNames:
          cached?.paidNames && cached.paidNames.length > 0
            ? cached.paidNames
            : parseRosterNamesFromNotes(notes, "Paid"),
        unpaidNames:
          cached?.unpaidNames && cached.unpaidNames.length > 0
            ? cached.unpaidNames
            : parseRosterNamesFromNotes(notes, "Unpaid"),
        sessionTitle: cached?.sessionTitle,
        dateLabel: cached?.dateLabel,
      };
    });

    const remoteIds = new Set(normalized.map((r) => r.id));
    const localOnly = localReports.filter((r) => !remoteIds.has(r.id));
    const merged = [...localOnly, ...normalized];
    saveSubmittedReports(merged);
    return merged;
  } catch {
    return null;
  }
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
  const base = resolveApiBase();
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
  const base = resolveApiBase();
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
  const base = resolveApiBase();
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
  const base = resolveApiBase();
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
      payments?: Record<string, PaymentStatus>;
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
      payments: r.payments ?? {},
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
  const base = resolveApiBase();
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
        payments: record.payments ?? {},
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function submitAttendanceReportToBackend(
  input: SubmitRosterReportInput
): Promise<SubmitRosterReportResult> {
  const todayIso = new Date().toISOString().slice(0, 10);
  const sessionType =
    input.ageGroup === "U8" || input.ageGroup === "U10"
      ? "Basketball (60m)"
      : "Saturday Combined (90m)";
  const readinessRating = input.readinessRating ?? "High Energy";

  const presentList =
    input.presentNames.length > 0 ? input.presentNames.join(", ") : "None";
  const absentList =
    input.absentNames.length > 0 ? input.absentNames.join(", ") : "None";
  const paidArr = input.paidNames ?? [];
  const unpaidArr = input.unpaidNames ?? [];
  const hasPaymentTracking = paidArr.length > 0 || unpaidArr.length > 0;
  const noteParts = [
    `[${input.ageGroup}] ${input.sessionTitle} (${input.dateLabel})`,
    `Present (${input.presentNames.length}): ${presentList}`,
    `Absent (${input.absentNames.length}): ${absentList}`,
  ];
  if (hasPaymentTracking) {
    noteParts.push(
      `Paid (${paidArr.length}): ${paidArr.length > 0 ? paidArr.join(", ") : "None"}`
    );
    noteParts.push(
      `Unpaid (${unpaidArr.length}): ${unpaidArr.length > 0 ? unpaidArr.join(", ") : "None"}`
    );
  }
  if (input.extraNotes && input.extraNotes.trim()) {
    noteParts.push(`Coach Notes: ${input.extraNotes.trim()}`);
  }
  const notes = noteParts.join(" | ").slice(0, 2000);

  const base = resolveApiBase();
  if (!base) {
    const fallbackReport: SubmittedSessionReport = {
      id: `local-report-${Date.now()}`,
      date: todayIso,
      ageGroup: input.ageGroup,
      sessionType,
      attendanceCount: input.presentNames.length,
      readinessRating,
      notes,
      storage: "local",
      presentNames: input.presentNames,
      absentNames: input.absentNames,
      paidNames: input.paidNames,
      unpaidNames: input.unpaidNames,
      sessionTitle: input.sessionTitle,
      dateLabel: input.dateLabel,
    };
    const existing = loadSubmittedReports();
    saveSubmittedReports([fallbackReport, ...existing]);
    return {
      ok: true,
      storage: "local",
      attendanceSynced: false,
      report: fallbackReport,
    };
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (input.token) {
      headers.Authorization = `Bearer ${input.token}`;
    }

    const res = await fetch(`${base}/api/v1/reports`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        date: todayIso,
        age_group: input.ageGroup,
        session_type: sessionType,
        attendance_count: input.presentNames.length,
        readiness_rating: readinessRating,
        notes,
        optional_note: input.extraNotes?.trim() || null,
      }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as {
        detail?: unknown;
      };
      const detailText =
        typeof errBody.detail === "string"
          ? errBody.detail
          : `HTTP ${res.status} from ${base}/api/v1/reports`;
      return {
        ok: false,
        storage: "local",
        attendanceSynced: true,
        error: detailText,
      };
    }

    const created = (await res.json()) as {
      id: string;
      date: string;
      age_group: RosterDivision;
      session_type: string;
      attendance_count: number;
      readiness_rating: string;
      notes: string;
      storage?: "supabase" | "file" | "memory" | "local";
      coach_id?: string | null;
      coach_name?: string | null;
    };

    const mapped: SubmittedSessionReport = {
      id: created.id,
      date: created.date,
      ageGroup: normalizeRosterDivision(String(created.age_group)),
      sessionType: created.session_type,
      attendanceCount: created.attendance_count,
      readinessRating: created.readiness_rating,
      notes: created.notes,
      storage: created.storage ?? "supabase",
      coachId: created.coach_id ?? null,
      coachName: created.coach_name ?? null,
      presentNames: input.presentNames,
      absentNames: input.absentNames,
      sessionTitle: input.sessionTitle,
      dateLabel: input.dateLabel,
    };

    const existing = loadSubmittedReports().filter((r) => r.id !== mapped.id);
    saveSubmittedReports([mapped, ...existing]);

    return {
      ok: true,
      storage: created.storage === "supabase" ? "supabase" : "local",
      attendanceSynced: true,
      report: mapped,
    };
  } catch (err) {
    return {
      ok: false,
      storage: "local",
      attendanceSynced: true,
      error:
        err instanceof Error
          ? `Could not reach ${base}/api/v1/reports: ${err.message}`
          : `Could not reach ${base}/api/v1/reports`,
    };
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
export async function deleteSubmittedReportFromBackend(
  reportId: string,
  token?: string | null
): Promise<boolean> {
  const existing = loadSubmittedReports().filter((r) => r.id !== reportId);
  saveSubmittedReports(existing);
  const base = resolveApiBase();
  if (!base) return true;
  try {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${base}/api/v1/reports/${encodeURIComponent(reportId)}`, {
      method: "DELETE",
      headers,
    });
    return res.ok;
  } catch {
    return false;
  }
}


export function getCurrentBillingMonthKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function loadMonthlyPayments(
  monthKey = getCurrentBillingMonthKey()
): Record<string, PaymentStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(MONTHLY_PAYMENTS_STORAGE_KEY);
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, Record<string, PaymentStatus>>;
    return all?.[monthKey] ?? {};
  } catch {
    return {};
  }
}

export function saveMonthlyPayments(
  payments: Record<string, PaymentStatus>,
  monthKey = getCurrentBillingMonthKey()
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(MONTHLY_PAYMENTS_STORAGE_KEY);
    const all = raw
      ? (JSON.parse(raw) as Record<string, Record<string, PaymentStatus>>)
      : {};
    all[monthKey] = payments;
    localStorage.setItem(MONTHLY_PAYMENTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

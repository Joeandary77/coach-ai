"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BellRing,
  CheckCircle2,
  ChevronDown,
  CloudCheck,
  LogIn,
  LogOut,
  RotateCcw,
  Settings as SettingsIcon,
  ShieldCheck,
  Smartphone,
  UserCog,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";

export const BACKEND_URL_STORAGE_KEY = "coachai_backend_url_v1";
export const DEFAULT_BACKEND_URL = "";
const DEFAULT_GROUP_STORAGE_KEY = "coachai_default_group_v1";
const WATER_BREAK_STORAGE_KEY = "coachai_water_break_v1";
const AUDIO_CUES_STORAGE_KEY = "coachai_audio_cues_v1";
const WAKE_LOCK_STORAGE_KEY = "coachai_wake_lock_v1";

export default function SettingsPage() {
  const router = useRouter();
  const { coach, isLoading: authLoading, logout } = useAuth();

  const [backendUrl, setBackendUrl] = useState(DEFAULT_BACKEND_URL);
  const [defaultGroup, setDefaultGroup] = useState("U12 (A)");
  const [waterBreakSeconds, setWaterBreakSeconds] = useState(45);
  const [audioCuesEnabled, setAudioCuesEnabled] = useState(true);
  const [wakeLockEnabled, setWakeLockEnabled] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedUrl = localStorage.getItem(BACKEND_URL_STORAGE_KEY);
    if (savedUrl && savedUrl !== "http://127.0.0.1:8000") {
      setBackendUrl(savedUrl);
    } else {
      localStorage.removeItem(BACKEND_URL_STORAGE_KEY);
      setBackendUrl("");
    }

    const savedGroup = localStorage.getItem(DEFAULT_GROUP_STORAGE_KEY);
    if (savedGroup) setDefaultGroup(savedGroup);

    const savedBreak = localStorage.getItem(WATER_BREAK_STORAGE_KEY);
    if (savedBreak) setWaterBreakSeconds(Number(savedBreak));

    const savedAudio = localStorage.getItem(AUDIO_CUES_STORAGE_KEY);
    if (savedAudio !== null) setAudioCuesEnabled(savedAudio === "true");

    const savedWake = localStorage.getItem(WAKE_LOCK_STORAGE_KEY);
    if (savedWake !== null) setWakeLockEnabled(savedWake === "true");
  }, []);

  function handleGroupChange(value: string) {
    setDefaultGroup(value);
    if (typeof window !== "undefined") {
      localStorage.setItem(DEFAULT_GROUP_STORAGE_KEY, value);
    }
  }

  function handleWaterBreakChange(value: number) {
    setWaterBreakSeconds(value);
    if (typeof window !== "undefined") {
      localStorage.setItem(WATER_BREAK_STORAGE_KEY, String(value));
    }
  }

  function handleToggleAudioCues() {
    const next = !audioCuesEnabled;
    setAudioCuesEnabled(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(AUDIO_CUES_STORAGE_KEY, String(next));
    }
  }

  function handleToggleWakeLock() {
    const next = !wakeLockEnabled;
    setWakeLockEnabled(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(WAKE_LOCK_STORAGE_KEY, String(next));
    }
  }

  function handleUrlChange(value: string) {
    setBackendUrl(value);
    if (typeof window !== "undefined") {
      const trimmed = value.trim();
      if (trimmed) {
        localStorage.setItem(BACKEND_URL_STORAGE_KEY, trimmed);
      } else {
        localStorage.removeItem(BACKEND_URL_STORAGE_KEY);
      }
    }
  }

  function handleSignOut() {
    logout();
    router.push("/login");
  }

  function handleResetLocalPreferences() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(DEFAULT_GROUP_STORAGE_KEY);
    localStorage.removeItem(WATER_BREAK_STORAGE_KEY);
    localStorage.removeItem(AUDIO_CUES_STORAGE_KEY);
    localStorage.removeItem(WAKE_LOCK_STORAGE_KEY);
    localStorage.removeItem("coachai_skill_checklists_v1");

    setDefaultGroup("U12 (A)");
    setWaterBreakSeconds(45);
    setAudioCuesEnabled(true);
    setWakeLockEnabled(true);
    setCacheMessage("Local coaching preferences and cached checklists cleared.");
  }

  async function handlePingBackend() {
    const cleanUrl = (backendUrl.trim() || DEFAULT_BACKEND_URL).replace(
      /\/+$/,
      ""
    );
    if (typeof window !== "undefined") {
      if (cleanUrl) {
        localStorage.setItem(BACKEND_URL_STORAGE_KEY, cleanUrl);
      } else {
        localStorage.removeItem(BACKEND_URL_STORAGE_KEY);
      }
    }

    setIsChecking(true);
    setStatusMessage("Checking cloud database connection...");
    try {
      const response = await fetch(`${cleanUrl}/health`);
      if (response.ok) {
        const data = (await response.json()) as {
          status?: string;
          supabase_connected?: boolean;
        };
        setStatusMessage(
          data.supabase_connected
            ? "Online & synced with CoachAI cloud database."
            : `Backend online (${data.status ?? "ok"}), using local fallback storage.`
        );
      } else {
        setStatusMessage(
          `Service responded with HTTP ${response.status}. Try again in a moment.`
        );
      }
    } catch {
      setStatusMessage(
        "Could not reach CoachAI cloud service. Check your internet connection and retry."
      );
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <SettingsIcon className="h-4 w-4" />
          <span>Workspace Configuration</span>
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your coach account, default training group, on-court timer
          preferences, and cloud sync status.
        </p>
      </div>

      {/* Coach Account & Session */}
      <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-bold">
            <UserCog className="h-5 w-5 text-primary" />
            <h2>Coach Account &amp; Session</h2>
          </div>

          {!authLoading && coach && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Signed In
            </span>
          )}
        </div>

        {authLoading ? (
          <p className="text-xs text-muted-foreground">
            Checking active coach session...
          </p>
        ) : coach ? (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-4 rounded-xl border bg-background/70 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base font-bold text-primary">
                  {coach.full_name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <p className="font-bold">{coach.full_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {coach.role} &bull; {coach.email}
                  </p>
                  {coach.specialty && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Specialty: {coach.specialty}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition hover:bg-muted"
                >
                  Edit Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3 text-xs font-semibold text-destructive transition hover:bg-destructive hover:text-destructive-foreground"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {coach.assigned_age_groups?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-muted-foreground">
                  Assigned Divisions:
                </span>
                {coach.assigned_age_groups.map((group) => (
                  <span
                    key={group}
                    className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-semibold text-primary"
                  >
                    {group}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 rounded-xl border bg-background/70 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold">Not signed in</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Sign in with your academy staff account to attribute session
                reports and sync your assigned divisions.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-orange-400"
            >
              <LogIn className="h-4 w-4" />
              Coach Sign In
            </Link>
          </div>
        )}
      </section>

      {/* Academy Coaching Defaults */}
      <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-2 text-base font-bold">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2>Academy Coaching Rules &amp; On-Court Defaults</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Default Age Group
            </label>
            <select
              value={defaultGroup}
              onChange={(e) => handleGroupChange(e.target.value)}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="U8">U8</option>
              <option value="U10">U10</option>
              <option value="U12 (B)">U12 (B)</option>
              <option value="U12 (A)">U12 (A)</option>
              <option value="U14-16">U14-16</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Water Break Duration (Seconds)
            </label>
            <input
              type="number"
              min={30}
              max={90}
              step={15}
              value={waterBreakSeconds}
              onChange={(e) => handleWaterBreakChange(Number(e.target.value))}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleToggleAudioCues}
            className="flex items-center justify-between rounded-xl border bg-background/70 p-3.5 text-left transition hover:border-primary/40"
          >
            <div className="flex items-start gap-2.5">
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-bold">Live Timer Audio Cues</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Chime on block transitions &amp; countdowns
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                audioCuesEnabled
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {audioCuesEnabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleWakeLock}
            className="flex items-center justify-between rounded-xl border bg-background/70 p-3.5 text-left transition hover:border-primary/40"
          >
            <div className="flex items-start gap-2.5">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-bold">Keep Screen Awake</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Prevent display sleep during court sessions
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                wakeLockEnabled
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {wakeLockEnabled ? "ON" : "OFF"}
            </span>
          </button>
        </div>

        <div className="rounded-xl bg-muted/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Enforced Youth Safety Guardrails:</strong>{" "}
          Post-practice Saturday fitness sessions are capped at 30 minutes and
          strictly exclude basketballs and skipping ropes.
        </div>
      </section>

      {/* Cloud Sync & Connection Status */}
      <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <CloudCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 className="text-base font-bold">Cloud Sync &amp; Local Cache</h2>
              <p className="text-xs text-muted-foreground">
                Reports and coach accounts sync automatically to Supabase.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetLocalPreferences}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Local Cache
            </button>

            <button
              type="button"
              disabled={isChecking}
              onClick={handlePingBackend}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-orange-400 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isChecking ? "Checking..." : "Test Connection"}
            </button>
          </div>
        </div>

        {statusMessage && (
          <p className="rounded-xl border bg-background px-3.5 py-2.5 text-xs font-medium">
            {statusMessage}
          </p>
        )}

        {cacheMessage && (
          <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {cacheMessage}
          </p>
        )}

        {/* Collapsible Developer Override */}
        <div className="border-t pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                showAdvanced ? "rotate-180" : ""
              }`}
            />
            <span>Advanced Developer Override</span>
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Custom Backend API URL (leave empty to use default cloud proxy)
              </label>
              <input
                type="text"
                placeholder="Default cloud proxy active"
                value={backendUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

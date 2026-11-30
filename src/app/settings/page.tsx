"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  CloudCheck,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";

export const BACKEND_URL_STORAGE_KEY = "coachai_backend_url_v1";
export const DEFAULT_BACKEND_URL = "";
const DEFAULT_GROUP_STORAGE_KEY = "coachai_default_group_v1";
const WATER_BREAK_STORAGE_KEY = "coachai_water_break_v1";

export default function SettingsPage() {
  const [backendUrl, setBackendUrl] = useState(DEFAULT_BACKEND_URL);
  const [defaultGroup, setDefaultGroup] = useState("U12 (A)");
  const [waterBreakSeconds, setWaterBreakSeconds] = useState(45);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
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
          Manage your default training group, session timer preferences, and
          cloud sync status.
        </p>
      </div>

      {/* Academy Coaching Defaults */}
      <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-2 text-base font-bold">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2>Academy Coaching Rules &amp; Defaults</h2>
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
              <h2 className="text-base font-bold">Cloud Sync Status</h2>
              <p className="text-xs text-muted-foreground">
                Reports and coach accounts sync automatically to Supabase.
              </p>
            </div>
          </div>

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

        {statusMessage && (
          <p className="rounded-xl border bg-background px-3.5 py-2.5 text-xs font-medium">
            {statusMessage}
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

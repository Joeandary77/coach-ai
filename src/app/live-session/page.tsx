"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Dumbbell,
  MessageSquareQuote,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";

import { allBasketballSessions } from "@/data/basketball-sessions-w3-w4";
import { fitnessSessions } from "@/data/fitness-program";
import {
  basketballSessionToPlayable,
  buildCombinedSaturdaySession,
  fitnessSessionToPlayable,
  type PlayableSession,
} from "@/lib/session-builder";

export const LIVE_REPORT_PREFILL_KEY = "coachai_live_report_prefill_v1";

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function inferAgeGroup(
  label: string
): "U8" | "U10" | "U12 (B)" | "U12 (A)" | "U14-16" {
  if (label.includes("U8")) return "U8";
  if (label.includes("U10")) return "U10";
  if (label.includes("U12 (B)") || label.includes("U12 B")) return "U12 (B)";
  if (label.includes("U14")) return "U14-16";
  return "U12 (A)";
}

function inferSessionFormat(
  minutes: number
): "Basketball (60m)" | "Fitness (30m)" | "Saturday Combined (90m)" {
  if (minutes >= 80) return "Saturday Combined (90m)";
  if (minutes <= 40) return "Fitness (30m)";
  return "Basketball (60m)";
}

export default function LiveSessionPage() {
  const router = useRouter();
  const presetSessions = useMemo<PlayableSession[]>(() => {
    const combinedU12 = buildCombinedSaturdaySession(
      "bball-w1-sat-u12-a",
      "u12-week-1"
    );
    const combinedU10 = buildCombinedSaturdaySession(
      "bball-w1-sat-u10",
      "u10-week-1"
    );

    const bballPresets = allBasketballSessions.map(basketballSessionToPlayable);

    const fitnessPresets = fitnessSessions
      .slice(0, 8)
      .map((s) => fitnessSessionToPlayable(s.id))
      .filter((s): s is PlayableSession => Boolean(s));

    return [
      ...(combinedU12 ? [combinedU12] : []),
      ...(combinedU10 ? [combinedU10] : []),
      ...bballPresets,
      ...fitnessPresets,
    ];
  }, []);

  const [generatedSession, setGeneratedSession] =
    useState<PlayableSession | null>(null);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem("coachai_active_generated_session");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as PlayableSession;
        if (parsed && Array.isArray(parsed.blocks) && parsed.blocks.length > 0) {
          setGeneratedSession(parsed);
          if (window.location.search.includes("source=generated")) {
            setSelectedId(parsed.id);
            return;
          }
        }
      } catch {
        // Ignore malformed storage entry
      }
    }
    const requestedId = new URLSearchParams(window.location.search).get(
      "session"
    );
    if (requestedId && presetSessions.some((s) => s.id === requestedId)) {
      setSelectedId(requestedId);
      return;
    }
    if (presetSessions.length > 0) {
      setSelectedId(presetSessions[0].id);
    }
  }, [presetSessions]);

  const availableSessions = useMemo(() => {
    if (!generatedSession) return presetSessions;
    return [generatedSession, ...presetSessions];
  }, [generatedSession, presetSessions]);

  const activeSession = useMemo(() => {
    return (
      availableSessions.find((s) => s.id === selectedId) ??
      availableSessions[0] ??
      null
    );
  }, [availableSessions, selectedId]);

  const [blockIndex, setBlockIndex] = useState<number>(0);
  const [blockTotalSeconds, setBlockTotalSeconds] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSession, setCompletedSession] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const lastCueSecondRef = useRef<number | null>(null);

  const playToneCue = useCallback(
    (type: "tick" | "transition" | "complete") => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }

        const scheduleBeep = (
          startOffset: number,
          freq: number,
          duration: number,
          gainLevel = 0.16
        ) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
          gain.gain.exponentialRampToValueAtTime(
            gainLevel,
            ctx.currentTime + startOffset + 0.015
          );
          gain.gain.exponentialRampToValueAtTime(
            0.0001,
            ctx.currentTime + startOffset + duration
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + startOffset);
          osc.stop(ctx.currentTime + startOffset + duration + 0.02);
        };

        if (type === "tick") {
          scheduleBeep(0, 660, 0.09, 0.08);
        } else if (type === "transition") {
          scheduleBeep(0, 880, 0.14, 0.18);
          scheduleBeep(0.18, 1174.66, 0.22, 0.2);
        } else {
          scheduleBeep(0, 783.99, 0.14, 0.18);
          scheduleBeep(0.17, 987.77, 0.14, 0.18);
          scheduleBeep(0.34, 1318.51, 0.32, 0.22);
        }
      } catch {
        // Ignore audio playback errors if blocked
      }
    },
    [soundEnabled]
  );

  // Reset state whenever the selected session changes
  useEffect(() => {
    if (!activeSession || activeSession.blocks.length === 0) return;
    const initialSecs = activeSession.blocks[0].durationMinutes * 60;
    setBlockIndex(0);
    setBlockTotalSeconds(initialSecs);
    setSecondsLeft(initialSecs);
    setIsRunning(false);
    setCompletedSession(false);
    endTimeRef.current = null;
    lastCueSecondRef.current = null;
  }, [activeSession]);

  // Keep screen awake while timer is running (supported mobile/desktop browsers)
  useEffect(() => {
    if (!isRunning || typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      setWakeLockActive(false);
      return;
    }

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        sentinel = await navigator.wakeLock.request("screen");
        if (!cancelled) setWakeLockActive(true);
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    void requestLock();

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && isRunning) {
        void requestLock();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (sentinel) {
        void sentinel.release();
      }
      setWakeLockActive(false);
    };
  }, [isRunning]);

  // Timestamp-accurate countdown loop
  useEffect(() => {
    if (!isRunning || !activeSession) {
      endTimeRef.current = null;
      return;
    }

    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const tick = () => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );

      if (
        remaining > 0 &&
        remaining <= 3 &&
        lastCueSecondRef.current !== remaining
      ) {
        lastCueSecondRef.current = remaining;
        playToneCue("tick");
      }

      if (remaining > 0) {
        setSecondsLeft(remaining);
        return;
      }

      lastCueSecondRef.current = null;

      if (blockIndex < activeSession.blocks.length - 1) {
        const nextIdx = blockIndex + 1;
        const nextSecs = activeSession.blocks[nextIdx].durationMinutes * 60;
        playToneCue("transition");
        setBlockIndex(nextIdx);
        setBlockTotalSeconds(nextSecs);
        setSecondsLeft(nextSecs);
        endTimeRef.current = Date.now() + nextSecs * 1000;
        return;
      }

      playToneCue("complete");
      endTimeRef.current = null;
      setSecondsLeft(0);
      setIsRunning(false);
      setCompletedSession(true);
    };

    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, activeSession, blockIndex, playToneCue]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeSession) {
    return null;
  }

  const currentBlock =
    activeSession.blocks[blockIndex] ?? activeSession.blocks[0];
  const nextBlock = activeSession.blocks[blockIndex + 1] ?? null;

  const blockProgressPct =
    blockTotalSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((blockTotalSeconds - secondsLeft) / blockTotalSeconds) * 100
            )
          )
        )
      : 0;

  // Overall session elapsed & remaining
  const priorBlocksSeconds = activeSession.blocks
    .slice(0, blockIndex)
    .reduce((sum, b) => sum + b.durationMinutes * 60, 0);
  const futureBlocksSeconds = activeSession.blocks
    .slice(blockIndex + 1)
    .reduce((sum, b) => sum + b.durationMinutes * 60, 0);
  const totalSessionSeconds =
    priorBlocksSeconds + blockTotalSeconds + futureBlocksSeconds;
  const totalSessionRemaining = completedSession
    ? 0
    : secondsLeft + futureBlocksSeconds;
  const sessionProgressPct =
    totalSessionSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((totalSessionSeconds - totalSessionRemaining) /
                totalSessionSeconds) *
                100
            )
          )
        )
      : 0;

  const isFinalCountdown = isRunning && secondsLeft > 0 && secondsLeft <= 10;

  function jumpToBlock(index: number) {
    if (!activeSession) return;
    const clamped = Math.max(
      0,
      Math.min(activeSession.blocks.length - 1, index)
    );
    const nextSecs = activeSession.blocks[clamped].durationMinutes * 60;
    lastCueSecondRef.current = null;
    setBlockIndex(clamped);
    setBlockTotalSeconds(nextSecs);
    setSecondsLeft(nextSecs);
    setCompletedSession(false);
    if (isRunning) {
      endTimeRef.current = Date.now() + nextSecs * 1000;
    }
  }

  function adjustSeconds(delta: number) {
    const updatedLeft = Math.max(5, secondsLeft + delta);
    const updatedTotal = Math.max(updatedLeft, blockTotalSeconds + delta);
    lastCueSecondRef.current = null;
    setSecondsLeft(updatedLeft);
    setBlockTotalSeconds(updatedTotal);
    setCompletedSession(false);
    if (isRunning) {
      endTimeRef.current = Date.now() + updatedLeft * 1000;
    }
  }

  function togglePlayPause() {
    if (completedSession) {
      const firstSecs = activeSession.blocks[0].durationMinutes * 60;
      setCompletedSession(false);
      setBlockIndex(0);
      setBlockTotalSeconds(firstSecs);
      setSecondsLeft(firstSecs);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  }

  function resetAll() {
    if (!activeSession) return;
    const firstSecs = activeSession.blocks[0].durationMinutes * 60;
    lastCueSecondRef.current = null;
    endTimeRef.current = null;
    setIsRunning(false);
    setCompletedSession(false);
    setBlockIndex(0);
    setBlockTotalSeconds(firstSecs);
    setSecondsLeft(firstSecs);
  }

  function handleSendToReport() {
    if (!activeSession || typeof window === "undefined") return;
    const blockNames = activeSession.blocks.map((b) => b.title).join(", ");
    const prefill = {
      ageGroup: inferAgeGroup(
        `${activeSession.ageGroupLabel} ${activeSession.title}`
      ),
      sessionType: inferSessionFormat(activeSession.totalDurationMinutes),
      notes: `Completed "${activeSession.title}" (${activeSession.totalDurationMinutes} min). Blocks covered: ${blockNames}.`,
    };
    sessionStorage.setItem(LIVE_REPORT_PREFILL_KEY, JSON.stringify(prefill));
    router.push("/reports?prefill=1");
  }

  return (
    <div className="mx-auto max-w-400 space-y-6">
      {/* Header & Session Picker */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-primary">
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-4 w-4" />
              <span>Court-Side Coaching Timer</span>
            </span>
            {wakeLockActive && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold normal-case text-emerald-700 dark:text-emerald-300">
                Screen Awake
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
            Live Session
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Run timed basketball practices, post-practice conditioning, or
            90-minute combined Saturday sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select training session"
            value={activeSession.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-11 max-w-full rounded-xl border bg-card px-3.5 text-sm font-medium outline-none focus:border-primary sm:min-w-80"
          >
            {availableSessions.map((session) => (
              <option key={session.id} value={session.id}>
                [{session.totalDurationMinutes}m] {session.title}
              </option>
            ))}
          </select>

          <Link
            href="/session-generator"
            className="inline-flex h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-accent"
          >
            <Wand2 className="h-4 w-4 text-primary" />
            Custom Session
          </Link>

          <button
            type="button"
            onClick={handleSendToReport}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-orange-400"
          >
            <ClipboardList className="h-4 w-4" />
            Log Report
          </button>
        </div>
      </div>

      {/* Main Live Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Active Timer & Current Drill Card */}
        <div className="space-y-6">
          <section className="rounded-3xl border bg-card p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold ${
                  currentBlock.domain === "basketball"
                    ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {currentBlock.domain === "basketball" ? (
                  <Trophy className="h-3.5 w-3.5" />
                ) : (
                  <Dumbbell className="h-3.5 w-3.5" />
                )}
                Block {blockIndex + 1} of {activeSession.blocks.length} &bull;{" "}
                {currentBlock.partLabel}
              </span>

              <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground">
                <span>
                  {activeSession.ageGroupLabel} &bull; Session left:{" "}
                  <strong className="font-mono text-foreground">
                    {formatClock(totalSessionRemaining)}
                  </strong>
                </span>
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">
              {currentBlock.title}
            </h2>

            {/* Digital Countdown */}
            <div
              className={`mt-6 rounded-2xl p-6 text-white transition-colors duration-300 ${
                isFinalCountdown ? "bg-amber-950 ring-2 ring-amber-400" : "bg-[#14213D]"
              }`}
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                      {isFinalCountdown
                        ? "Wrapping Up Block"
                        : "Block Time Remaining"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((prev) => !prev)}
                      aria-label={
                        soundEnabled
                          ? "Mute timer cues"
                          : "Unmute timer cues"
                      }
                      title={
                        soundEnabled
                          ? "Audio cues on (click to mute)"
                          : "Audio cues muted (click to unmute)"
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/20"
                    >
                      {soundEnabled ? (
                        <>
                          <Volume2 className="h-3 w-3 text-orange-300" />
                          <span>Sound On</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="h-3 w-3 text-slate-400" />
                          <span>Muted</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-1.5 flex items-baseline gap-3">
                    <div
                      className={`font-mono text-5xl font-extrabold tracking-tight tabular-nums md:text-6xl ${
                        isFinalCountdown ? "text-amber-300" : "text-white"
                      }`}
                    >
                      {formatClock(secondsLeft)}
                    </div>

                    {/* Quick On-Court Time Tweaks */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustSeconds(-30)}
                        aria-label="Subtract 30 seconds"
                        title="Subtract 30 seconds"
                        className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-white/15 bg-white/10 px-2 text-xs font-semibold text-slate-200 transition hover:bg-white/20 active:scale-95"
                      >
                        <Minus className="h-3 w-3" />
                        30s
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustSeconds(30)}
                        aria-label="Add 30 seconds"
                        title="Add 30 seconds"
                        className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-white/15 bg-white/10 px-2 text-xs font-semibold text-slate-200 transition hover:bg-white/20 active:scale-95"
                      >
                        <Plus className="h-3 w-3" />
                        30s
                      </button>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-300">
                    Scheduled window: Min {currentBlock.startMinute}&ndash;
                    {currentBlock.endMinute} ({currentBlock.durationMinutes}{" "}
                    min)
                  </p>
                </div>

                {/* Transport Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => jumpToBlock(blockIndex - 1)}
                    disabled={blockIndex === 0}
                    aria-label="Previous block"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-40"
                  >
                    <SkipBack className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlayPause}
                    className="inline-flex h-12 min-w-36 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-orange-400 active:scale-[0.98]"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-5 w-5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5" />
                        {completedSession ? "Restart" : "Start Timer"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToBlock(blockIndex + 1)}
                    disabled={blockIndex === activeSession.blocks.length - 1}
                    aria-label="Next block"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-40"
                  >
                    <SkipForward className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={resetAll}
                    aria-label="Reset session timer"
                    title="Reset session timer"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white transition hover:bg-white/15"
                  >
                    <RotateCcw className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Dual Progress Bars inside Countdown Card */}
              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                    <span>Current Block</span>
                    <span className="font-mono">{blockProgressPct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/15">
                    <div
                      style={{ width: `${blockProgressPct}%` }}
                      className="h-full rounded-full bg-primary transition-all duration-300"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                    <span>Full Practice Progress</span>
                    <span className="font-mono">{sessionProgressPct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/15">
                    <div
                      style={{ width: `${sessionProgressPct}%` }}
                      className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {completedSession && (
              <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl bg-emerald-500/15 p-4 text-sm font-semibold text-emerald-700 dark:text-emerald-300 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>
                    Session complete! Great work on the court today, Coach.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSendToReport}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <ClipboardList className="h-4 w-4" />
                  Log Post-Session Report &rarr;
                </button>
              </div>
            )}

            {/* Instructions & Coaching Cues */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border bg-background/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Execution &amp; Setup
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed">
                  {currentBlock.instructions.map((line, i) => (
                    <li key={i}>&bull; {line}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                  <MessageSquareQuote className="h-4 w-4" />
                  <span>Coach Says / Key Points</span>
                </div>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed">
                  {currentBlock.coachingCues.map((cue, i) => (
                    <li key={i}>&bull; {cue}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Up Next Preview */}
            {nextBlock && (
              <div className="mt-5 flex items-center justify-between rounded-xl border bg-muted/40 px-4 py-3 text-xs sm:text-sm">
                <div>
                  <span className="font-bold text-primary">Up Next: </span>
                  <span className="font-semibold">{nextBlock.title}</span>{" "}
                  <span className="text-muted-foreground">
                    ({nextBlock.partLabel} &bull; {nextBlock.durationMinutes}{" "}
                    min)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToBlock(blockIndex + 1)}
                  className="font-semibold text-primary hover:underline"
                >
                  Skip &rarr;
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Full Session Timeline Sidebar */}
        <aside className="rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-base font-bold">Session Timeline</h2>
              <p className="text-xs text-muted-foreground">
                Click any block to jump immediately
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
              <Clock className="h-3.5 w-3.5" />
              {activeSession.totalDurationMinutes}m
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {activeSession.blocks.map((block, idx) => {
              const isActive = idx === blockIndex;
              const isDone = idx < blockIndex || completedSession;

              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => jumpToBlock(idx)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                    isActive
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : isDone
                      ? "border-emerald-500/30 bg-emerald-500/5 opacity-80"
                      : "bg-background/60 hover:border-primary/40"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase text-primary">
                        {block.partLabel}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        &bull; {block.durationMinutes}m
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold sm:text-sm">
                      {block.title}
                    </p>
                  </div>

                  <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                    {block.startMinute}&ndash;{block.endMinute}m
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

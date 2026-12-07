"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  LayoutGrid,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";

import {
  basketballAgeGroups,
  basketballWeeks,
} from "@/data/basketball-program";
import { allBasketballSessions } from "@/data/basketball-sessions-w3-w4";
import { getFitnessSession } from "@/data/fitness-program";
import { mapAgeGroupToCohort } from "@/lib/session-builder";
import { cn } from "@/lib/utils";
import type { BasketballAgeGroup, BasketballSession } from "@/types/training";

const AGE_FILTERS: (BasketballAgeGroup | "ALL")[] = [
  "ALL",
  "U8",
  "U10",
  "U12 (B)",
  "U12 (A)",
  "U14-16",
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

interface CalendarDayCell {
  dateKey: string; // e.g. "2026-11-04"
  dayOfMonth: number;
  inCurrentMonth: boolean;
  weekdayName: string;
  weekNumber: number | null;
}

const GROUP_PILL_STYLES: Record<BasketballAgeGroup, string> = {
  U8: "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300",
  "U8-10":
    "bg-teal-500/15 text-teal-700 border-teal-500/30 dark:text-teal-300",
  U10: "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300",
  "U12 (B)":
    "bg-orange-500/15 text-orange-700 border-orange-500/30 dark:text-orange-300",
  "U12 (A)":
    "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300",
  "U14-16":
    "bg-purple-500/15 text-purple-700 border-purple-500/30 dark:text-purple-300",
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const MONTH_SHORT: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function parseSessionDateKey(dateLabel: string): string | null {
  const match = dateLabel.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\b/i);
  if (!match) return null;
  const monthNum = MONTH_SHORT[match[1].toLowerCase()];
  const day = Number(match[2]);
  if (!monthNum || Number.isNaN(day) || day < 1 || day > 31) return null;
  return `2026-${monthNum}-${String(day).padStart(2, "0")}`;
}

function getWeekNumberForMonthDay(year: number, monthIndex: number, day: number): number | null {
  if (year !== 2026) return null;
  if (monthIndex === 10) {
    if (day >= 2 && day <= 8) return 1;
    if (day >= 9 && day <= 15) return 2;
    if (day >= 16 && day <= 22) return 3;
    if (day >= 23 && day <= 29) return 4;
  }
  if (monthIndex === 11) {
    if (day >= 2 && day <= 5) return 1;
    if (day >= 9 && day <= 12) return 2;
    if (day >= 16 && day <= 19) return 3;
    if (day >= 23 && day <= 26) return 4;
  }
  return null;
}

function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const weekdayNames = [
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  ];
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  // Monday = 0 .. Sunday = 6
  const leadingCount = (firstDay.getDay() + 6) % 7;
  const cells: CalendarDayCell[] = [];

  const prevYear = monthIndex === 0 ? year - 1 : year;
  const prevMonthIdx = monthIndex === 0 ? 11 : monthIndex - 1;
  for (let i = leadingCount - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const wIdx = cells.length % 7;
    cells.push({
      dateKey: `${prevYear}-${String(prevMonthIdx + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      dayOfMonth: d,
      inCurrentMonth: false,
      weekdayName: weekdayNames[wIdx],
      weekNumber: null,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const wIdx = cells.length % 7;
    cells.push({
      dateKey: `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      dayOfMonth: day,
      inCurrentMonth: true,
      weekdayName: weekdayNames[wIdx],
      weekNumber: getWeekNumberForMonthDay(year, monthIndex, day),
    });
  }

  const nextYear = monthIndex === 11 ? year + 1 : year;
  const nextMonthIdx = monthIndex === 11 ? 0 : monthIndex + 1;
  let nextDay = 1;
  while (cells.length < 42) {
    const wIdx = cells.length % 7;
    cells.push({
      dateKey: `${nextYear}-${String(nextMonthIdx + 1).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`,
      dayOfMonth: nextDay,
      inCurrentMonth: false,
      weekdayName: weekdayNames[wIdx],
      weekNumber: null,
    });
    nextDay += 1;
  }

  return cells;
}

export default function TrainingCalendarPage() {
  const [selectedGroup, setSelectedGroup] = useState<
    BasketballAgeGroup | "ALL"
  >("ALL");
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(11); // December 2026
  const [selectedDateKey, setSelectedDateKey] = useState<string>("2026-12-02");

  const monthCells = useMemo(() => buildMonthGrid(viewYear, viewMonthIndex), [viewYear, viewMonthIndex]);

  const filteredSessions = useMemo(() => {
    return allBasketballSessions.filter((session) => {
      if (selectedGroup !== "ALL" && session.ageGroup !== selectedGroup) {
        return false;
      }
      return true;
    });
  }, [selectedGroup]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, BasketballSession[]>();
    for (const session of filteredSessions) {
      const key = parseSessionDateKey(session.dateLabel);
      if (!key) continue;
      const existing = map.get(key) ?? [];
      existing.push(session);
      map.set(key, existing);
    }
    return map;
  }, [filteredSessions]);

  const visibleCells = useMemo(() => {
    if (viewMode === "month") return monthCells;
    // Week view: show the 7-day Mon-Sun row matching selectedWeek
    return monthCells.filter(
      (cell) => cell.inCurrentMonth && cell.weekNumber === selectedWeek
    );
  }, [monthCells, viewMode, selectedWeek]);

  const selectedCell = useMemo(() => {
    return (
      monthCells.find((c) => c.dateKey === selectedDateKey) ??
      monthCells.find((c) => c.inCurrentMonth) ??
      monthCells[0]
    );
  }, [monthCells, selectedDateKey]);

  const selectedDaySessions = useMemo(() => {
    return sessionsByDate.get(selectedCell.dateKey) ?? [];
  }, [sessionsByDate, selectedCell]);

  const activeWeekMeta = useMemo(() => {
    const weekNum = selectedCell.weekNumber ?? selectedWeek;
    return (
      basketballWeeks.find((w) => w.week === weekNum) ?? basketballWeeks[0]
    );
  }, [selectedCell, selectedWeek]);

  function handleSelectDate(cell: CalendarDayCell) {
    if (!cell.inCurrentMonth) return;
    setSelectedDateKey(cell.dateKey);
    if (cell.weekNumber) {
      setSelectedWeek(cell.weekNumber);
    }
  }

  function handlePrevMonth() {
    const prevM = viewMonthIndex === 0 ? 11 : viewMonthIndex - 1;
    const prevY = viewMonthIndex === 0 ? viewYear - 1 : viewYear;
    setViewMonthIndex(prevM);
    setViewYear(prevY);
    setSelectedDateKey(`${prevY}-${String(prevM + 1).padStart(2, "0")}-01`);
  }

  function handleNextMonth() {
    const nextM = viewMonthIndex === 11 ? 0 : viewMonthIndex + 1;
    const nextY = viewMonthIndex === 11 ? viewYear + 1 : viewYear;
    setViewMonthIndex(nextM);
    setViewYear(nextY);
    setSelectedDateKey(`${nextY}-${String(nextM + 1).padStart(2, "0")}-01`);
  }

  function handleJumpToFirstTrainingDay() {
    if (viewYear === 2026 && viewMonthIndex === 10) {
      setSelectedDateKey("2026-11-04");
    } else if (viewYear === 2026 && viewMonthIndex === 11) {
      setSelectedDateKey("2026-12-02");
    } else {
      const firstInMonth = monthCells.find((c) => c.inCurrentMonth);
      if (firstInMonth) setSelectedDateKey(firstInMonth.dateKey);
    }
    setSelectedWeek(1);
  }

  function handleStepWeek(delta: number) {
    const nextWeek = Math.min(4, Math.max(1, selectedWeek + delta));
    setSelectedWeek(nextWeek);
    const firstTrainingInWeek = monthCells.find(
      (c) =>
        c.inCurrentMonth &&
        c.weekNumber === nextWeek &&
        c.weekdayName === "Wednesday"
    );
    if (firstTrainingInWeek) {
      setSelectedDateKey(firstTrainingInWeek.dateKey);
    }
  }

  const totalVisibleMonthSessions = useMemo(() => {
    let count = 0;
    sessionsByDate.forEach((list) => {
      count += list.length;
    });
    return count;
  }, [sessionsByDate]);

  return (
    <div className="mx-auto max-w-400 space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <CalendarIcon className="h-4 w-4" />
            <span>{viewYear === 2026 && viewMonthIndex === 10
    ? "Academy Master Schedule • Month 1 (Foundations)"
    : viewYear === 2026 && viewMonthIndex === 11
    ? "Academy Master Schedule • Month 2 (Skills & Reads)"
    : `Academy Master Schedule • ${MONTH_NAMES[viewMonthIndex]} ${viewYear}`}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              <span className="inline-flex flex-wrap items-center gap-2.5">
      <span>{`${MONTH_NAMES[viewMonthIndex]} ${viewYear}`}</span>
      <span className="inline-flex items-center rounded-xl border bg-background p-0.5 shadow-2xs">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Previous month"
          title="Previous month"
          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Next month"
          title="Next month"
          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </span>
    </span>
            </h1>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
              {totalVisibleMonthSessions} Scheduled Sessions
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Click any date on the calendar to inspect court drills, Saturday
            paired fitness blocks, and launch live timers.
          </p>
        </div>

        {/* Calendar Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month / Week Switcher */}
          <div className="inline-flex rounded-xl border bg-background p-1">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                viewMode === "month"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                viewMode === "week"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              Week {selectedWeek}
            </button>
          </div>

          {/* Week Stepper */}
          <div className="inline-flex items-center gap-1 rounded-xl border bg-background px-1.5 py-1">
            <button
              type="button"
              onClick={() => handleStepWeek(-1)}
              disabled={selectedWeek <= 1}
              aria-label="Previous training week"
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStepWeek(1)}
              disabled={selectedWeek >= 4}
              aria-label="Next training week"
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Age Group Filter */}
          <select
            aria-label="Filter calendar by age group"
            value={selectedGroup}
            onChange={(e) =>
              setSelectedGroup(e.target.value as BasketballAgeGroup | "ALL")
            }
            className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold outline-none focus:border-primary sm:text-sm"
          >
            <option value="ALL">
              All Divisions ({basketballAgeGroups.length})
            </option>
            {AGE_FILTERS.filter((g) => g !== "ALL").map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Color Legend & Active Week Theme Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-xs shadow-xs md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-foreground">Divisions:</span>
          {(Object.keys(GROUP_PILL_STYLES) as BasketballAgeGroup[]).map(
            (group) => (
              <button
                key={group}
                type="button"
                onClick={() =>
                  setSelectedGroup((prev) => (prev === group ? "ALL" : group))
                }
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] font-bold transition",
                  GROUP_PILL_STYLES[group],
                  selectedGroup !== "ALL" &&
                    selectedGroup !== group &&
                    "opacity-40"
                )}
              >
                {group}
              </button>
            )
          )}
          <span className="ml-1 inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Dumbbell className="h-3 w-3" />
            Sat +30m Fitness
          </span>
        </div>

        <div className="text-muted-foreground">
          <span className="font-bold text-primary">
            Week {activeWeekMeta.week} ({activeWeekMeta.dateRange}):
          </span>{" "}
          {activeWeekMeta.theme}
        </div>
      </div>

      {/* Main Calendar Grid + Selected Date Agenda */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 7-Column Calendar Grid */}
        <section className="overflow-hidden rounded-2xl border bg-card shadow-xs xl:col-span-8">
          {/* Weekday Header Row */}
          <div className="grid grid-cols-7 border-b bg-muted/50">
            {WEEKDAYS.map((dayName) => {
              const isTrainingDay =
                dayName === "Wed" || dayName === "Thu" || dayName === "Sat";
              return (
                <div
                  key={dayName}
                  className={cn(
                    "border-r px-2 py-2.5 text-center text-xs font-bold uppercase tracking-wider last:border-r-0",
                    isTrainingDay
                      ? "text-foreground"
                      : "text-muted-foreground/70"
                  )}
                >
                  {dayName}
                </div>
              );
            })}
          </div>

          {/* Calendar Date Cells */}
          <div className="grid grid-cols-7">
            {visibleCells.map((cell) => {
              const daySessions = cell.inCurrentMonth
                ? (sessionsByDate.get(cell.dateKey) ?? [])
                : [];
              const isSelected = cell.dateKey === selectedCell.dateKey;
              const isSaturday = cell.weekdayName === "Saturday";
              const hasSessions = daySessions.length > 0;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={!cell.inCurrentMonth}
                  onClick={() => handleSelectDate(cell)}
                  className={cn(
                    "group flex min-h-24 flex-col justify-between border-r border-b p-1.5 text-left transition-colors last:border-r-0 sm:min-h-30 sm:p-2",
                    !cell.inCurrentMonth &&
                      "cursor-default bg-muted/25 text-muted-foreground/35",
                    cell.inCurrentMonth &&
                      !isSelected &&
                      "hover:bg-primary/5",
                    isSelected &&
                      "bg-primary/10 ring-2 ring-inset ring-primary"
                  )}
                >
                  {/* Date Number & Week Tag */}
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : hasSessions
                            ? "bg-foreground/10 text-foreground"
                            : "text-muted-foreground"
                      )}
                    >
                      {cell.dayOfMonth}
                    </span>

                    {cell.inCurrentMonth &&
                      cell.weekdayName === "Monday" &&
                      cell.weekNumber && (
                        <span className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground sm:inline">
                          W{cell.weekNumber}
                        </span>
                      )}

                    {hasSessions && isSaturday && (
                      <span
                        title="Includes 30m post-practice fitness"
                        className="inline-flex items-center rounded bg-emerald-500/15 px-1 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        +Fit
                      </span>
                    )}
                  </div>

                  {/* Event Pills inside Cell */}
                  <div className="mt-1.5 w-full space-y-1">
                    {daySessions.slice(0, 3).map((session) => (
                      <div
                        key={session.id}
                        className={cn(
                          "truncate rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-tight",
                          GROUP_PILL_STYLES[session.ageGroup]
                        )}
                      >
                        <span className="font-bold">{session.ageGroup}</span>
                        <span className="hidden sm:inline">
                          {" "}
                          &bull; {session.title}
                        </span>
                      </div>
                    ))}

                    {daySessions.length > 3 && (
                      <div className="px-1 text-[10px] font-bold text-primary">
                        +{daySessions.length - 3} more
                      </div>
                    )}

                    {cell.inCurrentMonth && !hasSessions && (
                      <span className="hidden text-[10px] text-muted-foreground/50 sm:inline">
                        Rest / Open
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Date Agenda Sidebar */}
        <aside className="flex flex-col rounded-2xl border bg-card p-5 shadow-xs xl:col-span-4">
          <div className="flex items-start justify-between gap-3 border-b pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {selectedCell.weekNumber
                  ? `Week ${selectedCell.weekNumber} • ${selectedCell.weekdayName}`
                  : selectedCell.weekdayName}
              </p>
              <h2 className="mt-0.5 text-xl font-bold">
                {(() => {
    const [yStr, mStr, dStr] = selectedCell.dateKey.split("-");
    const y = Number(yStr) || viewYear;
    const mIdx = Math.max(0, Math.min(11, (Number(mStr) || 1) - 1));
    const d = Number(dStr) || selectedCell.dayOfMonth;
    return `${MONTH_NAMES[mIdx]} ${d}, ${y}`;
  })()}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedCell.weekdayName === "Saturday"
                  ? "60m Court Practice + 30m Conditioning"
                  : selectedDaySessions.length > 0
                    ? "60m Academy Court Practice"
                    : "Non-scheduled academy day"}
              </p>
            </div>

            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              {selectedDaySessions.length}{" "}
              {selectedDaySessions.length === 1 ? "Session" : "Sessions"}
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
            {selectedDaySessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed bg-background/50 p-6 text-center">
                <Sparkles className="mx-auto h-6 w-6 text-primary/70" />
                <p className="mt-2 text-sm font-semibold">
                  No regular academy sessions on Nov {selectedCell.dayOfMonth}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Academy court training runs every Wednesday, Thursday, and
                  Saturday. Select any highlighted date on the grid or build a
                  custom makeup session.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleJumpToFirstTrainingDay}
                    className="rounded-xl border bg-card px-3 py-2 text-xs font-semibold transition hover:border-primary/50"
                  >
                    Jump to Nov 4
                  </button>
                  <Link
                    href="/session-generator"
                    className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
                  >
                    Custom Session
                  </Link>
                </div>
              </div>
            ) : (
              selectedDaySessions.map((session) => {
                const isSaturday = session.day === "Saturday";
                const cohort = mapAgeGroupToCohort(session.ageGroup);
                const pairedFitness = isSaturday
                  ? getFitnessSession(cohort, session.week)
                  : undefined;

                return (
                  <div
                    key={session.id}
                    className="rounded-xl border bg-background/70 p-4 transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-xs font-bold",
                          GROUP_PILL_STYLES[session.ageGroup]
                        )}
                      >
                        {session.ageGroup}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {session.duration} min
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold">{session.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {session.goal}
                    </p>

                    {pairedFitness && (
                      <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <Dumbbell className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          +30m {cohort} Fitness: {pairedFitness.title}
                        </span>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t pt-2.5">
                      <Link
                        href="/basketball-program"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
                      >
                        <Trophy className="h-3.5 w-3.5 text-primary" />
                        Full Curriculum
                      </Link>

                      <Link
                        href={`/live-session?session=${encodeURIComponent(session.id)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
                      >
                        <Play className="h-3 w-3" />
                        Run Live
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}




"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Play,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";

import { allBasketballSessions } from "@/data/basketball-sessions-w3-w4";
import {
  computePlayerAttendanceStats,
  loadAttendanceRecords,
  loadPlayers,
  ROSTER_DIVISIONS,
  saveAttendanceRecord,
  savePlayers,
  type AttendanceStatus,
  type PlayerRecord,
  type RosterDivision,
  type SessionAttendanceRecord,
} from "@/lib/attendance-store";
import { cn } from "@/lib/utils";

export default function RosterAndAttendancePage() {
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [records, setRecords] = useState<SessionAttendanceRecord[]>([]);
  const [selectedDivision, setSelectedDivision] =
    useState<RosterDivision>("U12 (A)");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategories, setNewCategories] = useState<RosterDivision[]>([
    "U12 (A)",
  ]);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    setPlayers(loadPlayers());
    setRecords(loadAttendanceRecords());
  }, []);

  const divisionSessions = useMemo(() => {
    return allBasketballSessions.filter(
      (s) => s.ageGroup === selectedDivision
    );
  }, [selectedDivision]);

  useEffect(() => {
    if (divisionSessions.length > 0) {
      setSelectedSessionId(divisionSessions[0].id);
    }
  }, [divisionSessions]);

  function handleSelectDivision(div: RosterDivision) {
    setSelectedDivision(div);
    setNewCategories([div]);
  }

  const activeSession = useMemo(() => {
    return (
      divisionSessions.find((s) => s.id === selectedSessionId) ??
      divisionSessions[0]
    );
  }, [divisionSessions, selectedSessionId]);

  const divisionPlayers = useMemo(() => {
    return players
      .filter((p) => p.categories.includes(selectedDivision))
      .filter((p) =>
        searchQuery.trim()
          ? p.name.toLowerCase().includes(searchQuery.toLowerCase())
          : true
      );
  }, [players, selectedDivision, searchQuery]);

  const activeSessionKey = activeSession
    ? activeSession.id
    : `custom-${selectedDivision}`;

  const currentStatuses = useMemo<Record<string, AttendanceStatus>>(() => {
    const existing = records.find((r) => r.sessionKey === activeSessionKey);
    const map: Record<string, AttendanceStatus> = {};
    for (const p of players.filter((pl) =>
      pl.categories.includes(selectedDivision)
    )) {
      map[p.id] = existing?.statuses[p.id] ?? "present";
    }
    return map;
  }, [records, activeSessionKey, players, selectedDivision]);

  function handleSetPlayerStatus(playerId: string, status: AttendanceStatus) {
    const nextStatuses = { ...currentStatuses, [playerId]: status };
    const updated = saveAttendanceRecord({
      id: activeSessionKey,
      sessionKey: activeSessionKey,
      dateLabel: activeSession?.dateLabel ?? "Practice Session",
      ageGroup: selectedDivision,
      sessionTitle: activeSession?.title ?? `${selectedDivision} Practice`,
      statuses: nextStatuses,
      updatedAt: new Date().toISOString(),
    });
    setRecords(updated);
    setSavedBanner("Attendance saved");
    setTimeout(() => setSavedBanner(null), 2000);
  }

  function handleMarkAll(status: AttendanceStatus) {
    const nextStatuses: Record<string, AttendanceStatus> = {};
    for (const p of divisionPlayers) {
      nextStatuses[p.id] = status;
    }
    const updated = saveAttendanceRecord({
      id: activeSessionKey,
      sessionKey: activeSessionKey,
      dateLabel: activeSession?.dateLabel ?? "Practice Session",
      ageGroup: selectedDivision,
      sessionTitle: activeSession?.title ?? `${selectedDivision} Practice`,
      statuses: { ...currentStatuses, ...nextStatuses },
      updatedAt: new Date().toISOString(),
    });
    setRecords(updated);
    setSavedBanner(`Marked all ${divisionPlayers.length} players ${status}`);
    setTimeout(() => setSavedBanner(null), 2000);
  }

  function toggleNewPlayerCategory(category: RosterDivision) {
    setNewCategories((prev) => {
      if (prev.includes(category)) {
        return prev.length > 1 ? prev.filter((c) => c !== category) : prev;
      }
      return [...prev, category];
    });
  }

  function handleToggleExistingPlayerCategory(
    playerId: string,
    category: RosterDivision
  ) {
    const next = players.map((player) => {
      if (player.id !== playerId) return player;
      const exists = player.categories.includes(category);
      if (exists && player.categories.length === 1) {
        return player;
      }
      const updatedCategories = exists
        ? player.categories.filter((c) => c !== category)
        : [...player.categories, category];
      return { ...player, categories: updatedCategories };
    });
    setPlayers(next);
    savePlayers(next);
  }

  function handleAddPlayer(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;

    const assignedCategories: RosterDivision[] =
      newCategories.length > 0 ? newCategories : [selectedDivision];

    const created: PlayerRecord = {
      id: `player-${Date.now()}`,
      name: trimmedName,
      categories: assignedCategories,
    };
    const next = [...players, created];
    setPlayers(next);
    savePlayers(next);
    setNewName("");
  }

  function handleRemovePlayer(playerId: string) {
    const next = players.filter((p) => p.id !== playerId);
    setPlayers(next);
    savePlayers(next);
  }

  const summaryCounts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    for (const p of divisionPlayers) {
      const st = currentStatuses[p.id] ?? "present";
      if (st === "present") present++;
      else if (st === "late") late++;
      else absent++;
    }
    return { present, late, absent, total: divisionPlayers.length };
  }, [divisionPlayers, currentStatuses]);

  return (
    <div className="mx-auto max-w-400 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <Users className="h-4 w-4" />
            <span>Category Rosters &amp; Roll Call</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
            Roster &amp; Attendance
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage players across one or more categories and track session
            attendance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ROSTER_DIVISIONS.map((div) => {
            const count = players.filter((p) =>
              p.categories.includes(div)
            ).length;
            const active = div === selectedDivision;
            return (
              <button
                key={div}
                type="button"
                onClick={() => handleSelectDivision(div)}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-xs font-bold transition",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {div} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Session Roll-Call Selector & KPI Bar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center lg:col-span-7">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Active Roll-Call Session
            </label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm font-semibold outline-none focus:border-primary sm:w-80"
            >
              {divisionSessions.map((sess) => (
                <option key={sess.id} value={sess.id}>
                  W{sess.week} &bull; {sess.dateLabel} — {sess.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleMarkAll("present")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              <UserCheck className="h-3.5 w-3.5" />
              All Present
            </button>

            {activeSession && (
              <Link
                href={`/live-session?session=${encodeURIComponent(activeSession.id)}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
              >
                <Play className="h-3.5 w-3.5" />
                Start Session
              </Link>
            )}
          </div>
        </div>

        {/* Attendance Counters */}
        <div className="grid grid-cols-3 gap-3 rounded-2xl border bg-card p-4 shadow-xs lg:col-span-5">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Present
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {summaryCounts.present}
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              Late
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {summaryCounts.late}
            </p>
          </div>
          <div className="rounded-xl bg-rose-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              Absent
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
              {summaryCounts.absent}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content: Player Table + Add Player Form */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Roster & Attendance Table */}
        <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-xs xl:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold">
                {selectedDivision} Players ({divisionPlayers.length})
              </h2>
              {savedBanner && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {savedBanner}
                </span>
              )}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search player name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full rounded-xl border bg-background pr-3 pl-9 text-xs outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="py-2.5 pr-3">Name</th>
                  <th className="py-2.5 pr-3">Categories</th>
                  <th className="py-2.5 pr-3">Attendance</th>
                  <th className="py-2.5 pr-3 text-right">Roll Call</th>
                  <th className="py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {divisionPlayers.map((player) => {
                  const status = currentStatuses[player.id] ?? "present";
                  const stats = computePlayerAttendanceStats(
                    player.id,
                    player.categories,
                    records
                  );

                  return (
                    <tr key={player.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-3 font-semibold">{player.name}</td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {ROSTER_DIVISIONS.map((cat) => {
                            const assigned = player.categories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                title={
                                  assigned
                                    ? `Remove ${cat}`
                                    : `Add ${cat} to ${player.name}`
                                }
                                onClick={() =>
                                  handleToggleExistingPlayerCategory(
                                    player.id,
                                    cat
                                  )
                                }
                                className={cn(
                                  "rounded-md border px-2 py-0.5 text-[11px] font-semibold transition",
                                  assigned
                                    ? "border-primary/40 bg-primary/15 text-primary"
                                    : "border-transparent bg-muted/40 text-muted-foreground/60 hover:border-border hover:text-foreground"
                                )}
                              >
                                {cat}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-bold">
                          {stats.rate}%
                          {stats.total > 0 && (
                            <span className="ml-1 font-normal text-muted-foreground">
                              ({stats.attended}/{stats.total})
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-right">
                        <div className="inline-flex rounded-xl border bg-background p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleSetPlayerStatus(player.id, "present")
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                              status === "present"
                                ? "bg-emerald-600 text-white"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetPlayerStatus(player.id, "late")
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                              status === "late"
                                ? "bg-amber-500 text-white"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <Clock className="h-3 w-3" />
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleSetPlayerStatus(player.id, "absent")
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                              status === "absent"
                                ? "bg-rose-600 text-white"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <XCircle className="h-3 w-3" />
                            Absent
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          aria-label={`Remove ${player.name}`}
                          onClick={() => handleRemovePlayer(player.id)}
                          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Add New Player Card */}
        <aside className="rounded-2xl border bg-card p-5 shadow-xs xl:col-span-4">
          <div className="flex items-center gap-2 text-base font-bold">
            <UserPlus className="h-5 w-5 text-primary" />
            <h2>Add Player</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter a player name and select one or more categories. You can also
            toggle categories directly in the table at any time.
          </p>

          <form onSubmit={handleAddPlayer} className="mt-4 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Player Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Test 11"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Categories (select 1 or more)
              </label>
              <div className="flex flex-wrap gap-2">
                {ROSTER_DIVISIONS.map((cat) => {
                  const selected = newCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleNewPlayerCategory(cat)}
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-xs font-bold transition",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-orange-400"
            >
              <Plus className="h-4 w-4" />
              Save Player
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}

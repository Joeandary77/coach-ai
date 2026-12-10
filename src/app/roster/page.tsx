"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  DollarSign,
  Download,
  FileSpreadsheet,
  Play,
  Plus,
  Search,
  Send,
  Pencil,

  Lock,


  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import ExcelJS from "exceljs";

import { useAuth } from "@/components/providers/auth-provider";
import { allBasketballSessions } from "@/data/basketball-sessions-w3-w4";
import {
  deletePlayerFromBackend,
  fetchAttendanceFromBackend,
  fetchPlayersFromBackend,
  deleteSubmittedReportFromBackend,
  fetchSubmittedReportsFromBackend,
  getCurrentBillingMonthKey,
  loadAttendanceRecords,
  loadMonthlyPayments,
  saveMonthlyPayments,
  loadPlayers,
  loadSubmittedReports,
  ROSTER_DIVISIONS,
  saveAttendanceRecord,
  savePlayers,
  submitAttendanceReportToBackend,
  syncAttendanceToBackend,
  syncPlayerToBackend,
  type AttendanceStatus,
  type PaymentStatus,
  type PlayerRecord,
  type RosterDivision,
  type SessionAttendanceRecord,
  type SubmittedSessionReport,
} from "@/lib/attendance-store";
import { cn } from "@/lib/utils";

export default function RosterAndAttendancePage() {
  const { token, coach, canEdit } = useAuth();
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [records, setRecords] = useState<SessionAttendanceRecord[]>([]);
  const billingMonthKey = useMemo(() => getCurrentBillingMonthKey(), []);
  const [monthlyPayments, setMonthlyPayments] = useState<Record<string, PaymentStatus>>({});
  const [submittedReports, setSubmittedReports] = useState<
    SubmittedSessionReport[]
  >([]);
  const [selectedDivision, setSelectedDivision] =
    useState<RosterDivision>("U12 (A)");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategories, setNewCategories] = useState<RosterDivision[]>([
    "U12 (A)",
  ]);
  const [readinessRating, setReadinessRating] = useState<
    "High Energy" | "Normal" | "Fatigued — Adapted"
  >("High Energy");
  const [reportNotes, setReportNotes] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [submitFeedback, setSubmitFeedback] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategories, setEditCategories] = useState<RosterDivision[]>([]);
  const [editNotes, setEditNotes] = useState("");

  useEffect(() => {
    setPlayers(loadPlayers());
    const localRecs = loadAttendanceRecords();
    setRecords(localRecs);
    const savedMonthly = loadMonthlyPayments(billingMonthKey);
    if (Object.keys(savedMonthly).length > 0) {
      setMonthlyPayments(savedMonthly);
    } else {
      const mergedFromRecords: Record<string, PaymentStatus> = {};
      for (const rec of [...localRecs].reverse()) {
        if (rec.payments) {
          for (const [pid, st] of Object.entries(rec.payments)) {
            if (st === "paid") mergedFromRecords[pid] = "paid";
          }
        }
      }
      if (Object.keys(mergedFromRecords).length > 0) {
        setMonthlyPayments(mergedFromRecords);
        saveMonthlyPayments(mergedFromRecords, billingMonthKey);
      }
    }
    setSubmittedReports(loadSubmittedReports());

    void fetchPlayersFromBackend().then((remotePlayers) => {
      if (remotePlayers) setPlayers(remotePlayers);
    });
    void fetchAttendanceFromBackend().then((remoteRecords) => {
      if (!remoteRecords) return;
      setRecords(remoteRecords);
      setMonthlyPayments((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const rec of [...remoteRecords].reverse()) {
          if (rec.payments) {
            for (const [pid, st] of Object.entries(rec.payments)) {
              if (st === "paid" && next[pid] !== "paid") {
                next[pid] = "paid";
                changed = true;
              }
            }
          }
        }
        if (changed) saveMonthlyPayments(next, billingMonthKey);
        return changed ? next : prev;
      });
    });
    void fetchSubmittedReportsFromBackend(token).then((remoteReports) => {
      if (remoteReports) setSubmittedReports(remoteReports);
    });
  }, [token]);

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

  
  function requireCoachEditAccess(actionLabel = "make changes"): boolean {
    if (canEdit) return true;
    setSubmitFeedback(
      `Sign in as a Head Coach, Assistant Coach, or Fitness Coach to ${actionLabel}.`
    );
    return false;
  }

  function handleSelectDivision(div: RosterDivision) {
    setSelectedDivision(div);
    setNewCategories([div]);
    setSubmitFeedback(null);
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
      const saved = existing?.statuses[p.id];
      map[p.id] = saved === "absent" ? "absent" : "present";
    }
    return map;
  }, [records, activeSessionKey, players, selectedDivision]);

  const currentPayments = useMemo<Record<string, PaymentStatus>>(() => {
    const map: Record<string, PaymentStatus> = {};
    for (const p of players.filter((pl) =>
      pl.categories.includes(selectedDivision)
    )) {
      map[p.id] = monthlyPayments[p.id] === "paid" ? "paid" : "unpaid";
    }
    return map;
  }, [monthlyPayments, players, selectedDivision]);

  const paymentSummary = useMemo(() => {
    let paid = 0;
    let unpaid = 0;
    for (const p of players.filter((pl) =>
      pl.categories.includes(selectedDivision)
    )) {
      if (currentPayments[p.id] === "paid") paid += 1;
      else unpaid += 1;
    }
    return { paid, unpaid };
  }, [players, selectedDivision, currentPayments]);

  function buildCurrentAttendanceRecord(
    statuses: Record<string, AttendanceStatus>
  ): SessionAttendanceRecord {
    return {
      id: activeSessionKey,
      sessionKey: activeSessionKey,
      dateLabel: activeSession?.dateLabel ?? "Practice Session",
      ageGroup: selectedDivision,
      sessionTitle: activeSession?.title ?? `${selectedDivision} Practice`,
      statuses,
      payments: currentPayments,
      updatedAt: new Date().toISOString(),
    };
  }

  function persistAttendance(nextStatuses: Record<string, AttendanceStatus>) {
    const record = buildCurrentAttendanceRecord(nextStatuses);
    const updated = saveAttendanceRecord(record);
    setRecords(updated);
    void syncAttendanceToBackend(record);
  }

  function handleTogglePayment(playerId: string) {
    if (!requireCoachEditAccess("update monthly payment status")) return;
    const current = currentPayments[playerId] ?? "unpaid";
    const nextPayment: PaymentStatus = current === "paid" ? "unpaid" : "paid";
    const nextMonthly = { ...monthlyPayments, [playerId]: nextPayment };
    setMonthlyPayments(nextMonthly);
    saveMonthlyPayments(nextMonthly, billingMonthKey);

    const nextSessionPayments = { ...currentPayments, [playerId]: nextPayment };
    const record: SessionAttendanceRecord = {
      ...buildCurrentAttendanceRecord(currentStatuses),
      payments: nextSessionPayments,
    };
    const updated = saveAttendanceRecord(record);
    setRecords(updated);
    void syncAttendanceToBackend(record);
    setSavedBanner(
      nextPayment === "paid"
        ? `Marked Paid (${billingMonthKey})`
        : `Marked Unpaid (${billingMonthKey})`
    );
    setTimeout(() => setSavedBanner(null), 1500);
  }

  function handleTogglePresent(playerId: string) {
    if (!requireCoachEditAccess("update attendance")) return;
    const current = currentStatuses[playerId] ?? "present";
    const nextStatus: AttendanceStatus =
      current === "present" ? "absent" : "present";
    persistAttendance({ ...currentStatuses, [playerId]: nextStatus });
    setSavedBanner("Saved");
    setTimeout(() => setSavedBanner(null), 1500);
  }

  function handleMarkAll(status: AttendanceStatus) {
    if (!requireCoachEditAccess("update attendance")) return;
    const allAlreadyPresent =
      status === "present" &&
      divisionPlayers.length > 0 &&
      divisionPlayers.every((player) => (currentStatuses[player.id] ?? "absent") === "present");

    const nextStatus: AttendanceStatus = allAlreadyPresent ? "absent" : status;
    const next: Record<string, AttendanceStatus> = { ...currentStatuses };
    for (const player of divisionPlayers) {
      next[player.id] = nextStatus;
    }
    const record = buildCurrentAttendanceRecord(next);
    const updated = saveAttendanceRecord(record);
    setRecords(updated);
    void syncAttendanceToBackend(record);
    setSavedBanner(nextStatus === "present" ? "All present" : "All absent");
    setTimeout(() => setSavedBanner(null), 1500);
  }

  function handleMarkAllPaid() {
    if (!requireCoachEditAccess("update monthly payment status")) return;
    const allAlreadyPaid =
      divisionPlayers.length > 0 &&
      divisionPlayers.every((player) => currentPayments[player.id] === "paid");

    const nextPayment: PaymentStatus = allAlreadyPaid ? "unpaid" : "paid";
    const nextMonthly = { ...monthlyPayments };
    const nextSessionPayments: Record<string, PaymentStatus> = { ...currentPayments };
    for (const player of divisionPlayers) {
      nextMonthly[player.id] = nextPayment;
      nextSessionPayments[player.id] = nextPayment;
    }
    setMonthlyPayments(nextMonthly);
    saveMonthlyPayments(nextMonthly, billingMonthKey);

    const record: SessionAttendanceRecord = {
      ...buildCurrentAttendanceRecord(currentStatuses),
      payments: nextSessionPayments,
    };
    const updated = saveAttendanceRecord(record);
    setRecords(updated);
    void syncAttendanceToBackend(record);
    setSavedBanner(
      nextPayment === "paid"
        ? `All paid (${billingMonthKey})`
        : `All unpaid (${billingMonthKey})`
    );
    setTimeout(() => setSavedBanner(null), 1500);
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
    if (!requireCoachEditAccess("change player categories")) return;
    let updatedPlayer: PlayerRecord | null = null;
    const next = players.map((player) => {
      if (player.id !== playerId) return player;
      const exists = player.categories.includes(category);
      if (exists && player.categories.length === 1) {
        return player;
      }
      const updatedCategories = exists
        ? player.categories.filter((c) => c !== category)
        : [...player.categories, category];
      updatedPlayer = { ...player, categories: updatedCategories };
      return updatedPlayer;
    });
    setPlayers(next);
    savePlayers(next);
    if (updatedPlayer) {
      void syncPlayerToBackend(updatedPlayer);
    }
  }

  function handleAddPlayer(e: React.FormEvent) {
    e.preventDefault();
    if (!requireCoachEditAccess("add players")) return;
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
    void syncPlayerToBackend(created);
    setNewName("");
  }

  function handleRemovePlayer(playerId: string) {
    if (!requireCoachEditAccess("remove players")) return;
    const next = players.filter((p) => p.id !== playerId);
    setPlayers(next);
    savePlayers(next);
    void deletePlayerFromBackend(playerId);
  }

  function openEditPlayer(player: PlayerRecord) {
    if (!requireCoachEditAccess("edit players")) return;
    setEditingPlayerId(player.id);
    setEditName(player.name);
    setEditCategories(
      player.categories.length > 0 ? player.categories : [selectedDivision]
    );
    setEditNotes(player.notes ?? "");
  }

  function closeEditPlayer() {
    setEditingPlayerId(null);
    setEditName("");
    setEditCategories([]);
    setEditNotes("");
  }

  function toggleEditPlayerCategory(category: RosterDivision) {
    setEditCategories((prev) => {
      if (prev.includes(category)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== category);
      }
      return [...prev, category];
    });
  }

  function handleSaveEditedPlayer(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPlayerId) return;
    const trimmedName = editName.trim();
    if (!trimmedName) return;

    const assignedCategories: RosterDivision[] =
      editCategories.length > 0 ? editCategories : [selectedDivision];
    const trimmedNotes = editNotes.trim();

    let updatedPlayer: PlayerRecord | null = null;
    const next = players.map((player) => {
      if (player.id !== editingPlayerId) return player;
      updatedPlayer = {
        ...player,
        name: trimmedName,
        categories: assignedCategories,
        notes: trimmedNotes ? trimmedNotes : undefined,
      };
      return updatedPlayer;
    });

    setPlayers(next);
    savePlayers(next);
    if (updatedPlayer) {
      void syncPlayerToBackend(updatedPlayer);
      setSavedBanner(`Updated "${trimmedName}" (${assignedCategories.join(", ")}).`);
      if (!assignedCategories.includes(selectedDivision)) {
        setSelectedDivision(assignedCategories[0]);
      }
    }
    closeEditPlayer();
  }


  async function handleSubmitAttendanceReport() {
    setIsSubmittingReport(true);
    setSubmitFeedback(null);

    const attendanceRecord = buildCurrentAttendanceRecord(currentStatuses);
    const updated = saveAttendanceRecord(attendanceRecord);
    setRecords(updated);
    await syncAttendanceToBackend(attendanceRecord);

    const allCategoryPlayers = players.filter((p) =>
      p.categories.includes(selectedDivision)
    );
    const presentNames = allCategoryPlayers
      .filter((p) => (currentStatuses[p.id] ?? "present") === "present")
      .map((p) => p.name);
    const absentNames = allCategoryPlayers
      .filter((p) => currentStatuses[p.id] === "absent")
      .map((p) => p.name);
    const paidNames = allCategoryPlayers
      .filter((p) => currentPayments[p.id] === "paid")
      .map((p) => p.name);
    const unpaidNames = allCategoryPlayers
      .filter((p) => currentPayments[p.id] !== "paid")
      .map((p) => p.name);

    const result = await submitAttendanceReportToBackend({
      ageGroup: selectedDivision,
      sessionTitle: activeSession?.title ?? `${selectedDivision} Practice`,
      dateLabel: activeSession?.dateLabel ?? "Practice Session",
      presentNames,
      absentNames,
      paidNames,
      unpaidNames,
      readinessRating,
      extraNotes: reportNotes,
      token,
    });

    setIsSubmittingReport(false);

    if (result.ok) {
      if (result.report) {
        const enrichedReport: SubmittedSessionReport = {
          ...result.report,
          coachName: result.report.coachName ?? coach?.full_name ?? null,
        };
        setSubmittedReports((prev) => [
          enrichedReport,
          ...prev.filter((r) => r.id !== enrichedReport.id),
        ]);
      } else {
        setSubmittedReports(loadSubmittedReports());
      }
      setReportNotes("");
      setSubmitFeedback(
        result.storage === "supabase"
          ? `Submitted ${selectedDivision} report (${presentNames.length}/${allCategoryPlayers.length} present) to Supabase.`
          : `Saved ${selectedDivision} report (${presentNames.length}/${allCategoryPlayers.length} present).`
      );
    } else {
      setSubmitFeedback(
        result.error ?? "Could not submit attendance report."
      );
    }
  }

  async function handleDeleteSubmittedReport(reportId: string) {
    if (!requireCoachEditAccess("delete attendance reports")) return;
    setDeletingReportId(reportId);
    setSubmitFeedback(null);
    const deletedRemote = await deleteSubmittedReportFromBackend(reportId, token);
    setSubmittedReports((prev) => prev.filter((r) => r.id !== reportId));
    setDeletingReportId(null);
    setSubmitFeedback(
      deletedRemote
        ? "Deleted report from Supabase."
        : "Removed report locally (check backend connection for Supabase sync)."
    );
  }

  async function handleExportReportToExcel(report: SubmittedSessionReport) {
    const presentList = report.presentNames ?? [];
    const absentList = report.absentNames ?? [];
    let cleanNotes = "";
    if (report.notes) {
      const coachNoteMatch = report.notes.match(/Coach Notes:\s*(.+)$/);
      if (coachNoteMatch?.[1]) {
        cleanNotes = coachNoteMatch[1].trim();
      } else if (!report.notes.startsWith("[")) {
        cleanNotes = report.notes.trim();
      }
    }

    const notesPaidMatch = (report.notes ?? "").match(/Paid\s*\(\d+\):\s*([^|]+)/i);
    const notesUnpaidMatch = (report.notes ?? "").match(/Unpaid\s*\(\d+\):\s*([^|]+)/i);
    const parsedPaidFromNotes =
      notesPaidMatch?.[1] && notesPaidMatch[1].trim().toLowerCase() !== "none"
        ? notesPaidMatch[1].split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
        : [];
    const parsedUnpaidFromNotes =
      notesUnpaidMatch?.[1] && notesUnpaidMatch[1].trim().toLowerCase() !== "none"
        ? notesUnpaidMatch[1].split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
        : [];

    const paidSet = new Set<string>([
      ...(report.paidNames ?? []).map((n) => n.trim().toLowerCase()),
      ...parsedPaidFromNotes,
    ]);
    const unpaidSet = new Set<string>([
      ...(report.unpaidNames ?? []).map((n) => n.trim().toLowerCase()),
      ...parsedUnpaidFromNotes,
    ]);

    const matchingRecord = records.find(
      (rec) =>
        rec.ageGroup === report.ageGroup &&
        ((report.dateLabel && rec.dateLabel === report.dateLabel) ||
          (report.sessionTitle && rec.sessionTitle === report.sessionTitle))
    );

    const playerNameToId = new Map(
      players.map((pl) => [pl.name.trim().toLowerCase(), pl.id])
    );

    const resolvePayment = (playerName: string): "PAID" | "UNPAID" => {
      const key = playerName.trim().toLowerCase();
      if (paidSet.has(key)) return "PAID";
      const pid = playerNameToId.get(key);
      if (pid && matchingRecord?.payments?.[pid] === "paid") return "PAID";
      if (unpaidSet.has(key)) return "UNPAID";
      return "UNPAID";
    };

    const rosterEntries: Array<{
      name: string;
      status: "PRESENT" | "ABSENT";
      payment: "PAID" | "UNPAID";
    }> = [
      ...presentList.map((name) => ({
        name,
        status: "PRESENT" as const,
        payment: resolvePayment(name),
      })),
      ...absentList.map((name) => ({
        name,
        status: "ABSENT" as const,
        payment: resolvePayment(name),
      })),
    ];

    if (rosterEntries.length === 0) {
      for (const p of players.filter((pl) => pl.categories.includes(report.ageGroup))) {
        rosterEntries.push({
          name: p.name,
          status: "PRESENT",
          payment: resolvePayment(p.name),
        });
      }
    }

    const totalPlayers = rosterEntries.length;
    const presentCount =
      rosterEntries.length > 0
        ? rosterEntries.filter((r) => r.status === "PRESENT").length
        : report.attendanceCount;
    const absentCount = Math.max(0, totalPlayers - presentCount);
    const paidCount = rosterEntries.filter((r) => r.payment === "PAID").length;
    const unpaidCount = Math.max(0, totalPlayers - paidCount);
    const attendanceRate =
      totalPlayers > 0 ? `${Math.round((presentCount / totalPlayers) * 100)}%` : "—";

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Attendance Report");
    const centered: Partial<ExcelJS.Alignment> = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };

    worksheet.columns = [
      { width: 10 },
      { width: 32 },
      { width: 18 },
      { width: 16 },
      { width: 16 },
    ];

    const borderStyle: Partial<ExcelJS.Borders> = {
      top: { style: "thin", color: { argb: "FFD1D5DB" } },
      left: { style: "thin", color: { argb: "FFD1D5DB" } },
      bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
      right: { style: "thin", color: { argb: "FFD1D5DB" } },
    };

    const styleRow = (
      row: ExcelJS.Row,
      opts?: { bold?: boolean; fillArgb?: string; fontArgb?: string; height?: number }
    ) => {
      if (opts?.height) row.height = opts.height;
      for (let col = 1; col <= 5; col++) {
        const cell = row.getCell(col);
        cell.alignment = centered;
        cell.font = {
          name: "Calibri",
          size: opts?.bold ? 11 : 10,
          bold: Boolean(opts?.bold),
          color: { argb: opts?.fontArgb ?? "FF111827" },
        };
        if (opts?.fillArgb) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: opts.fillArgb },
          };
        }
        cell.border = borderStyle;
      }
    };

    worksheet.mergeCells("A1:E1");
    const r1 = worksheet.getRow(1);
    r1.getCell(1).value = "COACHAI BASKETBALL ACADEMY — SESSION ATTENDANCE & PAYMENT REPORT";
    styleRow(r1, { bold: true, fillArgb: "FF14213D", fontArgb: "FFFFFFFF", height: 28 });
    worksheet.getRow(2).height = 10;

    worksheet.mergeCells("A3:B3");
    worksheet.mergeCells("C3:E3");
    const r3 = worksheet.getRow(3);
    r3.getCell(1).value = "SESSION DETAILS";
    r3.getCell(3).value = "ATTENDANCE & PAYMENT SUMMARY";
    styleRow(r3, { bold: true, fillArgb: "FFF97316", fontArgb: "FFFFFFFF", height: 22 });

    const pairs: Array<[string, string | number, string, string | number]> = [
      ["Division / Category", report.ageGroup, "Total Roster", totalPlayers],
      ["Report Date", report.date, "Present / Absent", `${presentCount} Present / ${absentCount} Absent`],
      ["Session", report.sessionTitle ?? report.sessionType, "Paid / Unpaid", `${paidCount} Paid / ${unpaidCount} Unpaid`],
      ["Schedule", report.dateLabel ?? report.sessionType, "Attendance Rate", attendanceRate],
      [
        "Coach",
        report.coachName || coach?.full_name || "Academy Staff",
        "Group Readiness",
        report.readinessRating,
      ],
    ];

    for (const [a, b, c, d] of pairs) {
      const row = worksheet.addRow([a, b, c, d, ""]);
      worksheet.mergeCells(`D${row.number}:E${row.number}`);
      styleRow(row, { height: 21, fillArgb: "FFF9FAFB" });
      row.getCell(1).font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF374151" } };
      row.getCell(3).font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF374151" } };
    }

    const notesRow = worksheet.addRow(["Coach Notes", cleanNotes || "None", "", "", ""]);
    worksheet.mergeCells(`B${notesRow.number}:E${notesRow.number}`);
    styleRow(notesRow, { height: 24, fillArgb: "FFFFFFFF" });
    notesRow.getCell(1).font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF374151" } };

    worksheet.addRow([]).height = 12;
    const rollBanner = worksheet.addRow(["PLAYER ROLL CALL & PAYMENT", "", "", "", ""]);
    worksheet.mergeCells(`A${rollBanner.number}:E${rollBanner.number}`);
    styleRow(rollBanner, { bold: true, fillArgb: "FF14213D", fontArgb: "FFFFFFFF", height: 22 });

    const headerRow = worksheet.addRow(["#", "Player Name", "Division", "Status", "Payment"]);
    styleRow(headerRow, { bold: true, fillArgb: "FFE5E7EB", fontArgb: "FF111827", height: 22 });

    if (rosterEntries.length > 0) {
      rosterEntries.forEach((entry, idx) => {
        const pRow = worksheet.addRow([
          idx + 1,
          entry.name,
          report.ageGroup,
          entry.status,
          entry.payment,
        ]);
        const isPresent = entry.status === "PRESENT";
        const isPaid = entry.payment === "PAID";
        styleRow(pRow, { height: 20, fillArgb: isPresent ? "FFF0FDF4" : "FFFEF2F2" });
        pRow.getCell(4).font = {
          name: "Calibri",
          size: 10,
          bold: true,
          color: { argb: isPresent ? "FF15803D" : "FFB91C1C" },
        };
        pRow.getCell(5).font = {
          name: "Calibri",
          size: 10,
          bold: true,
          color: { argb: isPaid ? "FF0369A1" : "FFB45309" },
        };
      });
    } else {
      const emptyRow = worksheet.addRow([
        "—",
        "No individual player records saved for this report",
        report.ageGroup,
        "—",
        "—",
      ]);
      styleRow(emptyRow, { height: 20 });
    }

    worksheet.addRow([]).height = 10;
    const totalRow = worksheet.addRow([
      "TOTAL",
      `${presentCount} Present / ${absentCount} Absent`,
      `${paidCount} Paid / ${unpaidCount} Unpaid`,
      attendanceRate,
      `${paidCount}/${totalPlayers} Paid`,
    ]);
    styleRow(totalRow, { bold: true, fillArgb: "FFEFF6FF", fontArgb: "FF1E3A8A", height: 22 });

    worksheet.eachRow((row) => {
      row.alignment = centered;
      for (let col = 1; col <= 5; col++) {
        row.getCell(col).alignment = centered;
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeDivision = report.ageGroup.replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeDate = report.date.replace(/[^0-9-]/g, "");
    link.href = url;
    link.download = `CoachAI_Attendance_${safeDivision}_${safeDate || "session"}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const summaryCounts = useMemo(() => {
    let present = 0;
    let absent = 0;
    for (const p of divisionPlayers) {
      const st = currentStatuses[p.id] ?? "present";
      if (st === "present") present++;
      else absent++;
    }
    return { present, absent, total: divisionPlayers.length };
  }, [divisionPlayers, currentStatuses]);

  return (
    <div className="mx-auto max-w-400 space-y-6 pb-24">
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
            Tap Present to check off players for the selected practice session,
            then submit the category report at the bottom.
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
                  "rounded-xl border px-3 py-2 text-xs font-bold transition",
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
        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label
                htmlFor="rollcall-session-select"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Active Roll-Call Session
              </label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Select a practice slot and apply bulk roll-call or payment actions
              </p>
            </div>

            {activeSession && (
              <Link
                href={`/live-session?session=${encodeURIComponent(activeSession.id)}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs transition hover:bg-orange-400"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start Session</span>
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <select
              id="rollcall-session-select"
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-3.5 text-sm font-semibold outline-none transition focus:border-primary"
            >
              {divisionSessions.map((sess) => (
                <option key={sess.id} value={sess.id}>
                  {sess.dateLabel} — {selectedDivision}
                </option>
              ))}
            </select>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => handleMarkAll("present")}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>All Present</span>
              </button>

              <button
                type="button"
                disabled={!canEdit}
                onClick={handleMarkAllPaid}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-sky-300"
              >
                <Check className="h-3.5 w-3.5" />
                <span>All Paid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Present / Absent Counters */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl border bg-card p-4 shadow-xs lg:col-span-4">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Present
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {summaryCounts.present}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3 text-center">
            <p className="text-xs font-semibold text-muted-foreground">
              Absent
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {summaryCounts.absent}
            </p>
          </div>
          <div className="rounded-xl bg-sky-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              Paid
            </p>
            <p className="mt-1 text-2xl font-bold text-sky-600 dark:text-sky-400">
              {paymentSummary.paid}
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              Unpaid
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {paymentSummary.unpaid}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content: Responsive Player List + Add Player Form */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Roster & Attendance List */}
        <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-xs sm:p-5 xl:col-span-8">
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


      {!canEdit && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-xs font-medium text-foreground">
              Viewing in read-only mode. Sign in as a{" "}
              <span className="font-bold">Head Coach</span>,{" "}
              <span className="font-bold">Assistant Coach</span>, or{" "}
              <span className="font-bold">Fitness Coach</span> to add, edit, or
              delete players and submit reports.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
          >
            Coach Sign In
          </Link>
        </div>
      )}


          <div className="space-y-2">
            {divisionPlayers.map((player) => {
              const isPresent =
                (currentStatuses[player.id] ?? "present") === "present";
              const isPaid =
                (currentPayments[player.id] ?? "unpaid") === "paid";

              return (
                <div
                  key={player.id}
                  className={cn(
                    "flex flex-col gap-2.5 rounded-xl border p-3 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-3",
                    isPresent
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "bg-background/60"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="text-[15px] font-bold leading-snug tracking-tight break-words sm:truncate sm:text-sm">
                      {player.name}
                    </span>

                    <div className="flex shrink-0 items-center gap-1 sm:hidden">
                      <button
                        type="button"
                        disabled={!canEdit}
                        title={!canEdit ? "Coach sign-in required" : `Edit ${player.name}`}
                        aria-label={`Edit ${player.name}`}
                        onClick={() => openEditPlayer(player)}
                        className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit}
                        title={!canEdit ? "Coach sign-in required" : `Remove ${player.name}`}
                        aria-label={`Remove ${player.name}`}
                        onClick={() => handleRemovePlayer(player.id)}
                        className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center sm:gap-1.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isPresent}
                      disabled={!canEdit}
                      title={!canEdit ? "Sign in as a coach to mark attendance" : undefined}
                      onClick={() => handleTogglePresent(player.id)}
                      className={cn(
                        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 sm:w-auto sm:min-w-[96px]",
                        isPresent
                          ? "border-emerald-600/90 bg-emerald-600 text-white"
                          : "border-border bg-background text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded border",
                          isPresent
                            ? "border-white bg-white text-emerald-600"
                            : "border-muted-foreground/50"
                        )}
                      >
                        {isPresent && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span>{isPresent ? "Present" : "Absent"}</span>
                      {!canEdit && <Lock className="h-3 w-3 opacity-80" />}
                    </button>

                    <button
                      type="button"
                      aria-pressed={isPaid}
                      disabled={!canEdit}
                      title={
                        !canEdit
                          ? "Sign in as a coach to toggle monthly payment"
                          : isPaid
                            ? "Paid this month (click to mark Unpaid)"
                            : "Unpaid this month (click to mark Paid)"
                      }
                      onClick={() => handleTogglePayment(player.id)}
                      className={cn(
                        "inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 sm:w-auto sm:min-w-[88px]",
                        isPaid
                          ? "border-sky-500/30 bg-sky-500/12 text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                          : "border-border bg-muted/40 text-muted-foreground hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300"
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isPaid ? "bg-sky-500" : "bg-amber-500/80"
                        )}
                      />
                      <span>{isPaid ? "Paid" : "Unpaid"}</span>
                      {!canEdit && <Lock className="h-3 w-3 opacity-75" />}
                    </button>

                    <button
                      type="button"
                      disabled={!canEdit}
                      title={!canEdit ? "Coach sign-in required" : `Edit ${player.name}`}
                      aria-label={`Edit ${player.name}`}
                      onClick={() => openEditPlayer(player)}
                      className="hidden rounded-lg p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!canEdit}
                      title={!canEdit ? "Coach sign-in required" : `Remove ${player.name}`}
                      aria-label={`Remove ${player.name}`}
                      onClick={() => handleRemovePlayer(player.id)}
                      className="hidden rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Submit Bar */}
          <div className="space-y-3 rounded-xl border border-primary/25 bg-muted/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1 sm:w-48">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Group Readiness
                </label>
                <select
                  value={readinessRating}
                  onChange={(e) =>
                    setReadinessRating(
                      e.target.value as
                        | "High Energy"
                        | "Normal"
                        | "Fatigued — Adapted"
                    )
                  }
                  className="h-9 w-full rounded-xl border bg-background px-2.5 text-xs font-semibold outline-none focus:border-primary"
                >
                  <option value="High Energy">High Energy</option>
                  <option value="Normal">Normal</option>
                  <option value="Fatigued — Adapted">Fatigued — Adapted</option>
                </select>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Optional Session Note
                </label>
                <input
                  type="text"
                  placeholder={`Quick note for ${selectedDivision} report...`}
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  className="h-9 w-full rounded-xl border bg-background px-3 text-xs outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-xs text-muted-foreground">
                Category:{" "}
                <span className="font-bold text-foreground">
                  {selectedDivision}
                </span>{" "}
                &bull; {summaryCounts.present} present, {summaryCounts.absent}{" "}
                absent
              </p>

              <button
                type="button"
                disabled={!canEdit || isSubmittingReport}
                onClick={() => void handleSubmitAttendanceReport()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition hover:bg-orange-400 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {isSubmittingReport
                  ? "Submitting..."
                  : `Submit ${selectedDivision} Report`}
              </button>
            </div>

            {submitFeedback && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span>{submitFeedback}</span>
              </div>
            )}
          </div>
        </section>

        {/* Add New Player Card */}
        <aside className="rounded-2xl border bg-card p-5 shadow-xs xl:col-span-4">
          <div className="flex items-center gap-2 text-base font-bold">
            <UserPlus className="h-5 w-5 text-primary" />
            <h2>Add Player</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter a player name and select one or more categories.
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

      {/* Submitted Session Reports Cards (Coaches Only) */}
      {canEdit && (
        <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">
              Submitted Attendance Reports ({submittedReports.length})
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Click Excel on any report card to download a formatted .xlsx file.
          </p>
        </div>

        {submittedReports.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
            No attendance reports submitted yet. Check off players above and
            click Submit Report to see a report card here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {submittedReports.map((report) => {
              const presentList = report.presentNames ?? [];
              const absentList = report.absentNames ?? [];

              return (
                <article
                  key={report.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border bg-background/70 p-4 transition hover:border-primary/40"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
                            {report.ageGroup}
                          </span>
                          <span className="text-xs font-semibold text-muted-foreground">
                            {report.date}
                          </span>
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {report.readinessRating}
                          </span>
                        </div>
                        <h3 className="mt-1.5 truncate text-sm font-bold">{`${report.dateLabel ?? report.date} — ${report.ageGroup}`}</h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleExportReportToExcel(report)}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Excel</span>
                        </button>
                        <button
                          type="button"
                          disabled={!canEdit || deletingReportId === report.id}
                          onClick={() => void handleDeleteSubmittedReport(report.id)}
                          aria-label="Delete submitted report"
                          title="Delete report"
                          className="inline-flex h-9 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        Present: {report.attendanceCount}
                        {presentList.length > 0 &&
                          ` (${presentList.join(", ")})`}
                      </span>
                      {absentList.length > 0 && (
                        <span className="text-muted-foreground">
                          Absent: {absentList.join(", ")}
                        </span>
                      )}
                      {(report.paidNames && report.paidNames.length > 0) && (
                        <span className="font-semibold text-sky-600 dark:text-sky-400">
                          Paid ({report.paidNames.length}): {report.paidNames.join(", ")}
                        </span>
                      )}
                      {(report.unpaidNames && report.unpaidNames.length > 0) && (
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          Unpaid ({report.unpaidNames.length}): {report.unpaidNames.join(", ")}
                        </span>
                      )}
                    </div>

                    {report.notes && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {report.notes}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
        </section>
      )}

      {editingPlayerId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={closeEditPlayer}
        >
          <div
            className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold">
                <Pencil className="h-4 w-4 text-primary" />
                <h2>Edit Player</h2>
              </div>
              <button
                type="button"
                onClick={closeEditPlayer}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Cancel
              </button>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Update player name, category assignment, or coach notes.
            </p>

            <form onSubmit={handleSaveEditedPlayer} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Player Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Categories (select 1 or more)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ROSTER_DIVISIONS.map((cat) => {
                    const selected = editCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleEditPlayerCategory(cat)}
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

              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Moved up from U10, left-hand finisher"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditPlayer}
                  className="inline-flex h-10 items-center justify-center rounded-xl border bg-background px-4 text-xs font-semibold text-foreground transition hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
                >
                  <Check className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

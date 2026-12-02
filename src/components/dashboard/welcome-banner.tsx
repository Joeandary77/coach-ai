"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Timer,
  Trophy,
} from "lucide-react";

import {
  basketballDashboardStats,
  programConfig,
} from "@/data/dashboard";

export function WelcomeBanner() {
  return (
    <motion.section
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#14213D] via-[#19294B] to-[#0F172A] p-6 text-white shadow-lg shadow-[#14213D]/15 md:p-8"
    >
      {/* Subtle warm radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl"
      />

      {/* Basketball court decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-15 sm:block"
      >
        <svg
          viewBox="0 0 300 240"
          className="h-full w-full"
          fill="none"
          stroke="#F97316"
          strokeWidth="2"
        >
          <rect x="40" y="15" width="250" height="210" rx="5" />
          <path d="M165 15V225" />
          <circle cx="165" cy="120" r="35" />
          <rect x="40" y="80" width="65" height="80" />
          <rect x="225" y="80" width="65" height="80" />
          <path d="M40 35 Q230 120 40 205" />
          <path d="M290 35 Q100 120 290 205" />
          <circle cx="55" cy="120" r="6" />
          <circle cx="275" cy="120" r="6" />
        </svg>
      </div>

      {/* Banner content */}
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-xs font-semibold tracking-wide text-orange-300">
          BASKETBALL &amp; FITNESS ACADEMY
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          Welcome, Coach!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
          Your intelligent coaching workspace for court sessions,
          post-practice fitness conditioning, and player development
          across every academy age group.
        </p>

        {/* Program information pills */}
        <div className="mt-5 flex flex-wrap gap-2.5 text-xs text-slate-200 sm:text-sm">
          <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            <Trophy className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Basketball: {basketballDashboardStats.totalSessions} sessions (Wed, Thu &amp; Sat)
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Fitness: Every {programConfig.trainingDay} ({programConfig.sessionDuration} min)
            </span>
          </div>
        </div>

        {/* Quick navigation */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/basketball-program"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-orange-400 active:scale-[0.98]"
          >
            Basketball Program
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/fitness-program"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-[0.98]"
          >
            Fitness Program
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/live-session"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/10 active:scale-[0.98]"
          >
            <Timer className="h-4 w-4" />
            Live Session
          </Link>
        </div>
      </div>
    </motion.section>
  );
}

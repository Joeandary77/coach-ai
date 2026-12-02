"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Users,
  ArrowRight,
  CalendarDays,
  Timer,
} from "lucide-react";

import type {
  AgeCategory,
  CategoryInfo,
} from "@/types/fitness";

interface CategoryCardProps {
  category: CategoryInfo;
  index?: number;
}

const categoryStyles: Record<
  AgeCategory,
  {
    icon: string;
    background: string;
    progress: string;
    badge: string;
    imageSrc: string;
    objectPosition: string;
  }
> = {
  U8: {
    icon: "text-emerald-400",
    background: "bg-emerald-500/20 border-emerald-400/30",
    progress: "bg-emerald-500",
    badge: "bg-emerald-500 text-slate-950",
    imageSrc: "/images/categories/u8.jpg",
    objectPosition: "object-[50%_20%]",
  },
  U10: {
    icon: "text-blue-400",
    background: "bg-blue-500/20 border-blue-400/30",
    progress: "bg-blue-500",
    badge: "bg-blue-500 text-white",
    imageSrc: "/images/categories/u10.jpg",
    objectPosition: "object-[50%_15%]",
  },
  U12: {
    icon: "text-orange-400",
    background: "bg-orange-500/20 border-orange-400/30",
    progress: "bg-orange-500",
    badge: "bg-orange-500 text-slate-950",
    imageSrc: "/images/categories/u12-v2.jpg",
    objectPosition: "object-[50%_20%]",
  },
  U14: {
    icon: "text-violet-400",
    background: "bg-violet-500/20 border-violet-400/30",
    progress: "bg-violet-500",
    badge: "bg-violet-500 text-white",
    imageSrc: "/images/categories/u14.jpg",
    objectPosition: "object-[50%_25%]",
  },
};

export function CategoryCard({
  category,
  index = 0,
}: CategoryCardProps) {
  const styles = categoryStyles[category.id];
  const [imgError, setImgError] = useState(false);

  const progress =
    category.totalSessions > 0
      ? Math.round(
          (category.completedSessions /
            category.totalSessions) *
            100
        )
      : 0;

  return (
    <motion.article
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: index * 0.08,
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      {/* Large Photo Header */}
      <div className="relative h-64 w-full overflow-hidden bg-[#14213D]">
        {!imgError && (
          <Image
            src={styles.imageSrc}
            alt={`${category.id} ${category.title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            onError={() => setImgError(true)}
            className={`object-cover ${styles.objectPosition} transition-transform duration-500 group-hover:scale-105`}
          />
        )}

        {/* Scrim for crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-black/15" />

        {/* Top-right metadata pill */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          <CalendarDays className="h-3 w-3 text-orange-400" />
          <span>{category.totalSessions} sessions</span>
          <span className="opacity-40">&bull;</span>
          <Timer className="h-3 w-3 text-orange-400" />
          <span>{category.sessionDuration}m</span>
        </div>

        {/* Bottom-integrated Category Title & Icon */}
        <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 text-white">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border backdrop-blur-xs ${styles.background} ${styles.icon}`}
          >
            <Users className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-2xl font-bold leading-none tracking-tight">
                {category.id}
              </h3>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.badge}`}
              >
                Academy
              </span>
            </div>
            <p className="mt-1 truncate text-xs text-slate-200">
              {category.title}
            </p>
          </div>
        </div>
      </div>

      {/* Clean, Balanced Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-muted-foreground">
          {category.description}
        </p>

        {/* Fitness focus areas */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {category.focus.map((focus) => (
            <span
              key={focus}
              className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
            >
              {focus}
            </span>
          ))}
        </div>

        {/* Program progress pinned consistently */}
        <div className="mt-auto pt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Program progress
            </span>

            <span className="font-semibold text-muted-foreground">
              {category.completedSessions}/{category.totalSessions} ({progress}%)
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={`${category.id} program progress`}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              style={{ width: `${progress}%` }}
              className={`h-full rounded-full transition-all duration-500 ${styles.progress}`}
            />
          </div>
        </div>

        {/* Program navigation */}
        <Link
          href={`/fitness-program?category=${category.id}`}
          className="mt-4 flex min-h-11 items-center justify-between rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:bg-primary hover:text-primary-foreground active:scale-[0.98]"
        >
          <span>View Program</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.article>
  );
}





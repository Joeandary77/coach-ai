"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Trophy } from "lucide-react";

import { cn } from "@/lib/utils";

export function ProgramModeSwitcher() {
  const pathname = usePathname();
  const isBasketball = pathname.startsWith("/basketball-program");
  const isFitness = pathname.startsWith("/fitness-program");

  return (
    <div className="mx-auto mb-5 flex max-w-400 flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Training program domain"
        className="inline-flex rounded-xl border bg-card p-1 shadow-xs"
      >
        <Link
          href="/basketball-program"
          role="tab"
          aria-selected={isBasketball}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
            isBasketball
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Trophy className="h-4 w-4" />
          <span>Basketball Program</span>
        </Link>

        <Link
          href="/fitness-program"
          role="tab"
          aria-selected={isFitness}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
            isFitness
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <CalendarDays className="h-4 w-4" />
          <span>Saturday Fitness</span>
        </Link>
      </div>
    </div>
  );
}

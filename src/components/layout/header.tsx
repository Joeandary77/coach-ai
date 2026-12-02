"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, CircleDot, LogIn, Search, X } from "lucide-react";

import { navigationItems } from "@/data/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { coach } = useAuth();
  const [quickOpen, setQuickOpen] = useState(false);
  const [query, setQuery] = useState("");

  const currentPage = navigationItems.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/" && pathname.startsWith(`${item.href}/`))
  );

  const isSubpage = pathname !== "/";

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setQuickOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredItems = navigationItems.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.shortTitle.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  const initials = coach
    ? coach.full_name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "C";

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur md:h-20 md:px-8">
        {/* Desktop page title & description */}
        <div className="hidden min-w-0 md:block">
          <h2 className="truncate text-xl font-bold tracking-tight">
            {currentPage?.title ?? "CoachAI"}
          </h2>

          <p className="truncate text-xs text-muted-foreground">
            {currentPage?.description ?? "Basketball Academy Workspace"}
          </p>
        </div>

        {/* Mobile branding / active page title */}
        <div className="flex min-w-0 items-center gap-2.5 md:hidden">
          {isSubpage ? (
            <Link
              href="/"
              aria-label="Back to Dashboard"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-background text-foreground transition hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <CircleDot className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight">
              {isSubpage ? (
                currentPage?.title ?? "CoachAI"
              ) : (
                <>
                  Coach<span className="text-primary">AI</span>
                </>
              )}
            </h1>
            {isSubpage && (
              <p className="truncate text-[11px] text-muted-foreground">
                CoachAI Academy
              </p>
            )}
          </div>
        </div>

        {/* Header controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Quick Jump trigger (Desktop & Mobile) */}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setQuickOpen(true);
            }}
            aria-label="Quick jump to any page"
            className="flex items-center gap-2 rounded-xl border bg-background px-2.5 py-2 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground sm:px-3"
          >
            <Search className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline">Quick jump...</span>
            <kbd className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground lg:inline">
              Ctrl K
            </kbd>
          </button>

          <ThemeToggle />

          <div className="hidden h-8 w-px bg-border sm:block" />

          {/* Coach profile */}
          {coach ? (
            <Link
              href="/login"
              className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 transition hover:bg-muted sm:px-2"
              title="Manage Coach Profile"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary sm:h-10 sm:w-10 sm:text-sm">
                {initials}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold leading-tight">
                  {coach.full_name}
                </p>

                <p className="text-xs text-muted-foreground">
                  {coach.role}
                  {coach.assigned_age_groups?.length
                    ? ` - ${coach.assigned_age_groups.join(", ")}`
                    : ""}
                </p>
              </div>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-orange-400"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Coach Sign In</span>
            </Link>
          )}
        </div>
      </header>

      {/* Quick Jump Palette Modal */}
      {quickOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs sm:pt-24"
          onClick={() => setQuickOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-primary" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredItems.length > 0) {
                    router.push(filteredItems[0].href);
                    setQuickOpen(false);
                  }
                }}
                placeholder="Jump to AI Coach, Live Session, Drills, Reports..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                aria-label="Close quick jump"
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No matching pages found.
                </p>
              ) : (
                filteredItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        router.push(item.href);
                        setQuickOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                        active
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted"
                      )}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";

import { AIAssistantPanel } from "@/components/dashboard/ai-assistant-panel";
import { cn } from "@/lib/utils";

export interface CoachAIAskDetail {
  ageGroup?: string;
  week?: number;
  prompt?: string;
}

export function openCoachAIPopup(detail?: CoachAIAskDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CoachAIAskDetail>("coachai:ask", { detail: detail ?? {} })
  );
}

function CoachAvatarIllustration() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-11 w-11 transition-transform duration-200 group-hover:scale-105"
    >
      {/* Warm court backdrop */}
      <circle cx="32" cy="32" r="30" fill="#1E293B" />
      <path
        d="M8 46C15 39 49 39 56 46"
        stroke="#F97316"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />

      {/* Coach torso / polo shirt */}
      <path
        d="M15 58C15 47.5 22.5 42 32 42C41.5 42 49 47.5 49 58"
        fill="#F97316"
      />
      {/* Polo collar */}
      <path d="M26 42L32 48L38 42" fill="#FFF7ED" />

      {/* Head & neck */}
      <rect x="28.5" y="34" width="7" height="9" rx="3.5" fill="#FDBA74" />
      <circle cx="32" cy="26" r="10.5" fill="#FED7AA" />

      {/* Coach cap */}
      <path
        d="M21.5 23C21.5 16.8 26.2 12.5 32 12.5C37.8 12.5 42.5 16.8 42.5 23H21.5Z"
        fill="#0F172A"
      />
      {/* Cap visor */}
      <path
        d="M21 22.5C21 21.1 26 20.5 34 20.5C40.5 20.5 45 21.3 45.5 22.8C45.8 23.7 41.5 24 33.5 24C25.5 24 21 23.6 21 22.5Z"
        fill="#F97316"
      />

      {/* Friendly eyes & smile */}
      <circle cx="28.5" cy="27" r="1.3" fill="#0F172A" />
      <circle cx="35.5" cy="27" r="1.3" fill="#0F172A" />
      <path
        d="M29 31.2C30.8 32.8 33.2 32.8 35 31.2"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Whistle lanyard & silver whistle */}
      <path
        d="M27 42.5L31.5 49.5L36.5 42.5"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="29.5" y="48.5" width="5.5" height="3.2" rx="1.6" fill="#E2E8F0" />
      <circle cx="34.5" cy="50.1" r="2" fill="#CBD5E1" />

      {/* Tactical clipboard in hand */}
      <g transform="rotate(-8 46 47)">
        <rect
          x="39"
          y="37"
          width="15"
          height="19"
          rx="2.5"
          fill="#FFFBEB"
          stroke="#92400E"
          strokeWidth="1.6"
        />
        {/* Clipboard clip */}
        <rect x="43.5" y="35.5" width="6" height="2.8" rx="1" fill="#64748B" />
        {/* Play diagram X's, O's, and arrow */}
        <path
          d="M42.5 43L45 45.5M45 43L42.5 45.5"
          stroke="#EA580C"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle
          cx="49.5"
          cy="44.2"
          r="1.5"
          stroke="#0284C7"
          strokeWidth="1.3"
        />
        <path
          d="M43 51C45.5 48.5 48.5 48.5 50.5 47"
          stroke="#0F172A"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>

      {/* Hand holding clipboard */}
      <circle cx="40.5" cy="49.5" r="2.6" fill="#FED7AA" />
    </svg>
  );
}

export function FloatingAICoach() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [handoff, setHandoff] = useState<CoachAIAskDetail>({});

  useEffect(() => {
    function handleAsk(event: Event) {
      const custom = event as CustomEvent<CoachAIAskDetail>;
      setHandoff(custom.detail ?? {});
      setOpen(true);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("coachai:ask", handleAsk);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("coachai:ask", handleAsk);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (pathname === "/ai-coach") {
    return null;
  }

  return (
    <>
      {/* Floating circular Coach Avatar trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Coach chat" : "Ask AI Coach"}
        aria-expanded={open}
        title={open ? "Close AI Coach" : "Ask AI Coach"}
        className={cn(
          "group fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40",
          "md:right-6 md:bottom-6",
          "flex h-14 w-14 items-center justify-center rounded-full",
          "border-2 border-primary bg-slate-900 text-primary-foreground",
          "shadow-lg shadow-primary/30 transition-all hover:scale-105 active:scale-95"
        )}
      >
        {open ? (
          <X className="h-5 w-5 text-white" />
        ) : (
          <>
            <CoachAvatarIllustration />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs ring-2 ring-background"
            >
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </>
        )}
      </button>

      {/* Slide-over / Popup Chat Panel */}
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-2xs md:bg-black/20"
          />

          <div
            role="dialog"
            aria-label="AI Coaching Assistant Popup"
            className={cn(
              "fixed inset-x-3 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-50",
              "md:inset-x-auto md:right-6 md:bottom-22 md:w-[430px]",
              "max-h-[75dvh] overflow-hidden rounded-2xl shadow-2xl"
            )}
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close popup"
                className="absolute top-3.5 right-3.5 z-10 rounded-lg bg-muted/80 p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden"
              >
                <X className="h-4 w-4" />
              </button>

              <AIAssistantPanel
                initialGroup={handoff.ageGroup}
                initialWeek={handoff.week}
                initialPrompt={handoff.prompt}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}

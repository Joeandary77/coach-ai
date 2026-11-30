import { Suspense } from "react";
import type { Metadata } from "next";

import { FitnessProgramView } from "@/components/fitness/fitness-program-view";
import { ProgramModeSwitcher } from "@/components/programs/program-mode-switcher";

export const metadata: Metadata = {
  title: "Fitness Program | CoachAI",
  description:
    "Explore the four-week academy fitness program.",
};

function FitnessProgramLoading() {
  return (
    <div className="mx-auto max-w-400 animate-pulse space-y-6">
      <div className="h-64 rounded-2xl bg-muted" />
      <div className="h-72 rounded-2xl bg-muted" />
    </div>
  );
}

export default function FitnessProgramPage() {
  return (
    <div>
      <ProgramModeSwitcher />
      <Suspense fallback={<FitnessProgramLoading />}>
        <FitnessProgramView />
      </Suspense>
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { Wand2 } from "lucide-react";

import { ExerciseLibraryView } from "@/components/exercises/exercise-library-view";

export const metadata: Metadata = {
  title: "Exercise Library | CoachAI",
  description:
    "Explore the academy's basketball drills, fitness exercises, and coaching resources.",
};

export default function ExerciseLibraryPage() {
  return (
    <div className="space-y-4">
      <div className="mx-auto flex max-w-400 items-center justify-end">
        <Link
          href="/session-generator"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-orange-400"
        >
          <Wand2 className="h-4 w-4" />
          <span>Build Custom Session</span>
        </Link>
      </div>
      <ExerciseLibraryView />
    </div>
  );
}

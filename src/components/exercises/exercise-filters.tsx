"use client";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

import { openCoachAIPopup } from "@/components/layout/floating-ai-coach";
import { exercises } from "@/data/exercises";
import { ageCategories } from "@/data/fitness-program";

import {
  defaultExerciseFilters,
  getAvailableEquipment,
  getAvailableFocusAreas,
  getActiveFilterCount,
} from "@/lib/exercise-filters";

import type {
  ExerciseFilters as FilterValues,
} from "@/lib/exercise-filters";

interface ExerciseFiltersProps {
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
}

const equipmentOptions =
  getAvailableEquipment(exercises);

const focusOptions =
  getAvailableFocusAreas(exercises);

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ExerciseFilters({
  filters,
  onFiltersChange,
}: ExerciseFiltersProps) {
  const activeCount = getActiveFilterCount(filters);

  function updateFilter<K extends keyof FilterValues>(
    key: K,
    value: FilterValues[K]
  ) {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  }

  function resetFilters() {
    onFiltersChange({
      ...defaultExerciseFilters,
    });
  }

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (filters.category !== "all") {
    activeChips.push({
      label: `Group: ${filters.category}`,
      onClear: () => updateFilter("category", "all"),
    });
  }
  if (filters.focus !== "all") {
    activeChips.push({
      label: `Focus: ${filters.focus}`,
      onClear: () => updateFilter("focus", "all"),
    });
  }
  if (filters.equipment !== "all") {
    activeChips.push({
      label:
        filters.equipment === "none"
          ? "Equipment: None"
          : `Equipment: ${filters.equipment}`,
      onClear: () => updateFilter("equipment", "all"),
    });
  }
  if (filters.difficulty !== "all") {
    activeChips.push({
      label: `Level: ${filters.difficulty}`,
      onClear: () => updateFilter("difficulty", "all"),
    });
  }

  const coachPrompt = [
    "Suggest 3 drills or conditioning exercises",
    filters.category !== "all" ? `for ${filters.category}` : "for basketball players",
    filters.focus !== "all" ? `focused on ${filters.focus}` : "",
    filters.equipment === "none"
      ? "with no equipment"
      : filters.equipment !== "all"
      ? `using ${filters.equipment}`
      : "",
    filters.difficulty !== "all" ? `at ${filters.difficulty} level` : "",
    filters.search.trim() ? `related to "${filters.search.trim()}"` : "",
  ]
    .filter(Boolean)
    .join(" ") + ".";

  return (
    <section className="space-y-5 rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <SlidersHorizontal className="h-5 w-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold">
                Search &amp; Filters
              </h2>

              {activeCount > 0 && (
                <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {activeCount} active
                </span>
              )}
            </div>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Filter drills by age group, focus area, equipment, or difficulty.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openCoachAIPopup({
                ageGroup:
                  filters.category !== "all" ? filters.category : undefined,
                prompt: coachPrompt,
              })
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/20 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask Coach</span>
          </button>

          <button
            type="button"
            disabled={activeCount === 0}
            onClick={resetFilters}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-muted active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          aria-label="Search exercises"
          placeholder="Search by exercise name, focus or equipment..."
          value={filters.search}
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          className="h-12 w-full rounded-xl border border-input bg-background pr-11 pl-11 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
        />

        {filters.search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => updateFilter("search", "")}
            className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter controls */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2">
          <label
            htmlFor="exercise-category"
            className="text-xs font-semibold"
          >
            Age Category
          </label>

          <select
            id="exercise-category"
            value={filters.category}
            onChange={(event) =>
              updateFilter(
                "category",
                event.target.value as FilterValues["category"]
              )
            }
            className={selectClassName}
          >
            <option value="all">All Categories</option>

            {ageCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="exercise-focus"
            className="text-xs font-semibold"
          >
            Fitness Focus
          </label>

          <select
            id="exercise-focus"
            value={filters.focus}
            onChange={(event) =>
              updateFilter(
                "focus",
                event.target.value as FilterValues["focus"]
              )
            }
            className={selectClassName}
          >
            <option value="all">All Fitness Areas</option>

            {focusOptions.map((focus) => (
              <option key={focus} value={focus}>
                {focus}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="exercise-equipment"
            className="text-xs font-semibold"
          >
            Equipment
          </label>

          <select
            id="exercise-equipment"
            value={filters.equipment}
            onChange={(event) =>
              updateFilter(
                "equipment",
                event.target.value as FilterValues["equipment"]
              )
            }
            className={selectClassName}
          >
            <option value="all">All Equipment</option>
            <option value="none">No Equipment</option>

            {equipmentOptions.map((equipment) => (
              <option key={equipment} value={equipment}>
                {equipment}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="exercise-difficulty"
            className="text-xs font-semibold"
          >
            Difficulty
          </label>

          <select
            id="exercise-difficulty"
            value={filters.difficulty}
            onChange={(event) =>
              updateFilter(
                "difficulty",
                event.target.value as FilterValues["difficulty"]
              )
            }
            className={selectClassName}
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">
              Intermediate
            </option>
          </select>
        </div>
      </div>

      {/* Removable active filter pills */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-3.5">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClear}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary/20 active:scale-[0.98]"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

import { basketballSessions as month2Sessions } from "@/data/basketball-program";
import { basketballSessionsWeeks1And2 } from "@/data/basketball-program-november";
import * as novW3W4Module from "@/data/basketball-sessions-w3-w4-november";
import type {
  BasketballActivityBlock,
  BasketballDrill,
  BasketballEquipment,
  BasketballFocus,
  BasketballSession,
} from "@/types/training";

const novW3W4Any = novW3W4Module as Record<string, unknown>;
const extraNovSessions: BasketballSession[] = Array.isArray(novW3W4Any.basketballSessionsWeeks3And4)
  ? (novW3W4Any.basketballSessionsWeeks3And4 as BasketballSession[])
  : Array.isArray(novW3W4Any.basketballSessions)
  ? (novW3W4Any.basketballSessions as BasketballSession[])
  : Array.isArray(novW3W4Any.allBasketballSessions)
  ? (novW3W4Any.allBasketballSessions as BasketballSession[])
  : [];

const month1Sessions: BasketballSession[] = [
  ...(Array.isArray(basketballSessionsWeeks1And2) ? basketballSessionsWeeks1And2 : []),
  ...extraNovSessions,
];

const VALID_EQUIPMENT: BasketballEquipment[] = [
  "Basketballs",
  "Cones",
  "Chairs",
  "Backboard tape",
  "Bumping pads",
  "Lower baskets",
];

function sanitizeEquipment(list: unknown, fallback: BasketballEquipment[]): BasketballEquipment[] {
  if (!Array.isArray(list)) return fallback;
  const filtered = list.filter((item): item is BasketballEquipment =>
    typeof item === "string" && (VALID_EQUIPMENT as string[]).includes(item)
  );
  return filtered.length > 0 ? filtered : fallback;
}

function normalizeSession(session: BasketballSession): BasketballSession {
  const defaultEq = sanitizeEquipment(session.equipment, ["Basketballs", "Cones"]);
  const rawBlocks = Array.isArray(session.blocks) ? session.blocks : [];

  const normalizedBlocks: BasketballActivityBlock[] = rawBlocks.map((b, idx) => {
    const defaults = [
      [0, 10],
      [10, 25],
      [25, 40],
      [40, 55],
      [55, 60],
    ];
    const [s, e] = defaults[idx] ?? [0, 10];
    const startMinute = typeof b.startMinute === "number" ? b.startMinute : s;
    const endMinute = typeof b.endMinute === "number" ? b.endMinute : e;
    const blockFocus: BasketballFocus[] =
      Array.isArray(b.focus) && b.focus.length > 0
        ? b.focus
        : Array.isArray(session.focus) && session.focus.length > 0
        ? session.focus
        : ["Ball Handling"];

    return {
      ...b,
      id: b.id ?? session.id + "-b-" + (idx + 1),
      part: b.part ?? "Skill 1",
      startMinute,
      endMinute,
      durationMinutes: typeof b.durationMinutes === "number" ? b.durationMinutes : Math.max(1, endMinute - startMinute),
      activityTitle: b.activityTitle ?? "Session Block",
      howToDoIt: b.howToDoIt ?? "",
      coachSays: b.coachSays ?? "",
      focus: blockFocus,
      derivedEquipment: sanitizeEquipment(b.derivedEquipment, defaultEq),
    };
  });

  return {
    ...session,
    duration: typeof session.duration === "number" ? session.duration : 60,
    focus: Array.isArray(session.focus) && session.focus.length > 0 ? session.focus : ["Ball Handling"],
    equipment: defaultEq,
    blocks: normalizedBlocks,
  };
}

export const allBasketballSessions: BasketballSession[] = [
  ...month1Sessions.map(normalizeSession),
  ...month2Sessions.map(normalizeSession),
];

export const basketballDrills: BasketballDrill[] = (() => {
  const seen = new Set<string>();
  const list: BasketballDrill[] = [];
  for (const session of allBasketballSessions) {
    for (const block of session.blocks ?? []) {
      const key = block.id || block.activityTitle;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          id: block.id,
          name: block.activityTitle,
          sessionId: session.id,
          sessionTitle: session.title,
          week: session.week,
          part: block.part,
          durationMinutes: block.durationMinutes,
          ageGroups: [session.ageGroup],
          cohorts: [session.cohort],
          focus: block.focus,
          equipment: block.derivedEquipment,
          difficulty: "Intermediate",
          instructions: block.howToDoIt,
          coachingCues: block.coachSays,
          source: "pdf_month1_foundations",
        });
      }
    }
  }
  return list;
})();

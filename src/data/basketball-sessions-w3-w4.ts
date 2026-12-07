import { basketballSessions as month2Sessions } from "@/data/basketball-program";
import { basketballSessionsWeeks1And2 } from "@/data/basketball-program-november";
import * as novW3W4Module from "@/data/basketball-sessions-w3-w4-november";
import type { BasketballDrill, BasketballSession } from "@/types/training";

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

function normalizeSession(session: BasketballSession): BasketballSession {
  const rawBlocks = (session.blocks && session.blocks.length > 0 ? session.blocks : session.drills) ?? [];
  const normalizedBlocks = rawBlocks.map((b: any, idx: number) => {
    const defaults = [
      [0, 10],
      [10, 25],
      [25, 40],
      [40, 55],
      [55, 60],
    ];
    const [s, e] = defaults[idx] ?? [0, 10];
    return {
      ...b,
      id: b.id ?? session.id + "-b-" + (idx + 1),
      title: b.title ?? b.activityTitle ?? "Session Block",
      timeRange:
        b.timeRange ??
        (b.startMinute != null && b.endMinute != null
          ? b.startMinute + "-" + b.endMinute + " min"
          : s + "-" + e + " min"),
      description: b.description ?? b.howToDoIt ?? "",
      coachingCue: b.coachingCue ?? b.coachSays ?? "",
      isSkillBlock: Boolean(b.isSkillBlock),
      part: b.part ?? "Block " + (idx + 1),
      activityTitle: b.activityTitle ?? b.title ?? "Session Block",
      durationMinutes: b.durationMinutes ?? Math.max(1, (b.endMinute ?? e) - (b.startMinute ?? s)),
      startMinute: b.startMinute ?? s,
      endMinute: b.endMinute ?? e,
      howToDoIt: b.howToDoIt ?? b.description ?? "",
      coachSays: b.coachSays ?? b.coachingCue ?? "",
      derivedEquipment:
        Array.isArray(b.derivedEquipment) && b.derivedEquipment.length > 0
          ? b.derivedEquipment
          : Array.isArray(session.equipment) && session.equipment.length > 0
          ? session.equipment
          : ["Basketballs", "Cones", "Bibs"],
    };
  });

  return {
    ...session,
    duration: session.duration ?? 60,
    focus: Array.isArray(session.focus) && session.focus.length > 0 ? session.focus : ["Skills & Reads"],
    equipment:
      Array.isArray(session.equipment) && session.equipment.length > 0
        ? session.equipment
        : ["Basketballs", "Cones", "Bibs"],
    blocks: normalizedBlocks,
    drills: session.drills && session.drills.length > 0 ? session.drills : normalizedBlocks,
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
    const items = session.drills ?? session.blocks ?? [];
    for (const drill of items) {
      const key = drill.id || drill.title;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(drill);
      }
    }
  }
  return list;
})();

import type {
BasketballAgeGroupInfo,
BasketballDrill,
BasketballSession,
BasketballWeekOverview,
CoachRule,
SkillChecklistGroup,
} from "@/types/training";

export const basketballProgramConfig = {
id: "month-2-skills-reads",
month: 2,
title: "Training Program — Month 2: Skills & Reads",
subtitle: "December 2026 | 4 weeks | 28 sessions",
motto: "Skills first. Then read the game: every action has a reaction.",
totalWeeks: 4,
totalSessions: 28,
sessionDuration: 60,
waterBreakSeconds: 30,
trainingDays: ["Wednesday", "Thursday", "Saturday"] as const,
source: "pdf_month2_skills_reads" as const,
};

export const coachRules: CoachRule[] = [
{ id: 1, title: "Many touches", description: "Every player has a ball as often as possible. Lines of 3 maximum." },
{ id: 2, title: "Talk short", description: "Explain in under 30 seconds, show it once, then let them play." },
{ id: 3, title: "Both hands, both sides", description: "Every skill on the right and on the left." },
{ id: 4, title: "Praise effort and smart play, not only baskets", description: "Mistakes are part of learning." },
];

export const basketballAgeGroups: BasketballAgeGroupInfo[] = [
{ id: "U8-10", title: "U8-10 (Thursday Combined)", cohort: "U8", trainingDays: ["Thursday"], focusSummary: "Same drills for both U8 and U10, with U8 / U10 versions written in each drill.", weeklySessionCount: 1, totalMonthSessions: 4 },
{ id: "U8", title: "Under 8 (U8)", cohort: "U8", trainingDays: ["Thursday", "Saturday"], focusSummary: "Fun and many touches. First dribble moves, layup steps, simple shooting form. Mostly games. Low baskets if available.", weeklySessionCount: 1, totalMonthSessions: 4 },
{ id: "U10", title: "Under 10 (U10)", cohort: "U10", trainingDays: ["Thursday", "Saturday"], focusSummary: "Crossover and between the legs while moving, layups with the correct hand on both sides, B.E.E.F. shooting form, bank shots.", weeklySessionCount: 1, totalMonthSessions: 4 },
{ id: "U12 (A)", title: "Under 12 (U12)", cohort: "U12", trainingDays: ["Wednesday", "Saturday"], focusSummary: "One U12 group (U12 A & B together). Moves to beat a defender, finishing through contact, catch-and-shoot footwork and pull-ups. Level-up versions for stronger players.", weeklySessionCount: 2, totalMonthSessions: 8 },
{ id: "U12 (B)", title: "Under 12 (U12 — Combined Track)", cohort: "U12", trainingDays: ["Wednesday", "Saturday"], focusSummary: "Trains together with U12 in Month 2 with level-up progressions for stronger players.", weeklySessionCount: 2, totalMonthSessions: 8 },
{ id: "U14-16", title: "Under 14-16 (U14-16)", cohort: "U14-16" as any, trainingDays: ["Wednesday", "Saturday"], focusSummary: "Actions & reactions: cuts, drive reactions, off-ball screens, pick & roll, and how the defense reacts to each. Skill work every session.", weeklySessionCount: 2, totalMonthSessions: 8 },
];

export const basketballWeeks: BasketballWeekOverview[] = [
{ week: 1, dateRange: "Dec 2 - Dec 5", theme: "Ball Handling Moves | U14-16: Cuts & Moving Without the Ball", focus: "Change of pace, crossover, between the legs, behind the back, hesitation; U14-16 V-cut, L-cut, backdoor, flash & drive reactions." },
{ week: 2, dateRange: "Dec 9 - Dec 12", theme: "Finishing at the Rim | U14-16: Off-Ball Screens", focus: "Correct hand/foot, power layup, reverse layup & contact finishes; U14-16 down screens, back screens, flare screens & screen defense." },
{ week: 3, dateRange: "Dec 16 - Dec 19", theme: "Shooting | U14-16: On-Ball Screens (Pick & Roll)", focus: "B.E.E.F. form, bank shots, catch-and-shoot footwork & pull-ups; U14-16 pick & roll reads vs drop, hedge, switch & tag." },
{ week: 4, dateRange: "Dec 23 - Dec 26", theme: "1v1 Skills & Skills Check | U14-16: Actions & Reactions + Evaluation", focus: "Combine moves, finishing and shooting in games, Christmas/fun sessions, and Month 2 skills check & evaluation." },
];

export const endOfMonthChecklists = [
  {
    groupId: "U8",
    ageGroup: "U8",
    title: "Under 8 (U8) — Month 2 Skills Check",
    skills: [
      "Dribbles while walking, changes hands",
      "Dribbles with eyes up",
      "Slow crossover while walking",
      "Jump stop with the ball held tight",
      "Layup steps on the right side (holding the ball)",
      "Close shots off the backboard",
      "Balance and follow-through on every shot",
      "Plays fair and cheers for teammates",
    ],
  },
  {
    groupId: "U10",
    ageGroup: "U10",
    title: "Under 10 (U10) — Month 2 Skills Check",
    skills: [
      "Crossover while jogging (both hands)",
      "Between the legs while walking or jogging",
      "Does the move before reaching the defender",
      "Layup right side: left foot jumps, right hand",
      "Layup left side: right foot jumps, left hand",
      "Layups out of 10 each side (score recorded)",
      "B.E.E.F. shooting form",
      "Bank shot from the 45-degree spot",
    ],
  },
  {
    groupId: "U12 (A)",
    ageGroup: "U12 (A)",
    title: "Under 12 (U12) — Month 2 Skills Check",
    skills: [
      "Change of pace + crossover at game speed",
      "Behind the back / spin / hesitation (2 of 3)",
      "Beats a defender 1v1 with a move",
      "Layups both sides with correct foot and hand",
      "Power layup in traffic",
      "Finishes through light contact",
      "Catch-and-shoot footwork (hop or 1-2)",
      "5-spot shooting score recorded",
      "Pull-up on balance off both hands",
      "Reads the closeout: shoot or drive",
    ],
  },
  {
    groupId: "U12 (B)",
    ageGroup: "U12 (B)",
    title: "Under 12 Combined Track — Month 2 Skills Check",
    skills: [
      "Change of pace + crossover at game speed",
      "Behind the back / spin / hesitation (2 of 3)",
      "Beats a defender 1v1 with a move",
      "Layups both sides with correct foot and hand",
      "Power layup in traffic",
      "Finishes through light contact",
      "Catch-and-shoot footwork (hop or 1-2)",
      "5-spot shooting score recorded",
      "Pull-up on balance off both hands",
      "Reads the closeout: shoot or drive",
    ],
  },
  {
    groupId: "U14-16",
    ageGroup: "U14-16",
    title: "Under 14-16 (U14-16) — Month 2 Skills & Reads Check",
    skills: [
      "Chooses the right cut vs the defender (V, L, backdoor)",
      "Moves on every drive (drive rules)",
      "Down screen reads: curl / straight / fade",
      "Sets legal screens and slips / pops",
      "Talks on every screen (defense) when needed",
      "Uses a ball screen: shoot / drive / hit the roller",
      "Reads drop / hedge / switch",
      "Tags the roller from the weak side",
      "40-shot spot-up score recorded",
      "Pull-ups off a ball screen recorded",
    ],
  },
];

export const skillChecklists = endOfMonthChecklists.map((g) => ({ ageGroup: g.ageGroup, items: g.skills }));

export const month1PlanningNotes: string[] = [
"Checklist results per group (Yes / Almost / Not yet)",
"Shooting and layup scores (U10, U12 and U14-16)",
"Which U12 players need the Level-up versions",
"Which U14-16 reads are still slow (cuts, screens or pick & roll)",
"Any change in groups, players or schedule for Month 3",
];

function parseTimeRange(rangeStr: string, fallbackIndex: number) {
  const match = rangeStr.match(/(\d+)\s*-\s*(\d+)\s*min/i);
  if (match) {
    const startMinute = Number(match[1]);
    const endMinute = Number(match[2]);
    return {
      startMinute,
      endMinute,
      durationMinutes: Math.max(1, endMinute - startMinute),
    };
  }
  const defaults = [
    [0, 10],
    [10, 25],
    [25, 40],
    [40, 55],
    [55, 60],
  ];
  const [s, e] = defaults[fallbackIndex] ?? [0, 10];
  return { startMinute: s, endMinute: e, durationMinutes: e - s };
}

function buildBlocks(prefix: string, items: Array<[string, string, string, string, boolean?]>) {
  const parts: Array<"Warm-up" | "Skill 1" | "Skill 2" | "Game" | "Cool-down & Talk"> = [
    "Warm-up",
    "Skill 1",
    "Skill 2",
    "Game",
    "Cool-down & Talk",
  ];
  return items.map(([title, timeRange, description, cue, isSkill], idx) => {
    const { startMinute, endMinute, durationMinutes } = parseTimeRange(timeRange, idx);
    const focus: Array<"Ball Handling" | "Footwork" | "Passing" | "Catching" | "Off-Ball Movement" | "Finishing" | "Shooting" | "Defense" | "Team Concepts" | "Conditioning"> =
      idx === 0 ? ["Conditioning", "Footwork"] : idx === 3 ? ["Team Concepts", "Defense"] : ["Ball Handling", "Shooting"];
    return {
      id: prefix + "-blk-" + (idx + 1),
      title,
      timeRange,
      description,
      coachingCue: cue,
      isSkillBlock: Boolean(isSkill),
      part: parts[idx] ?? "Skill 1",
      activityTitle: title,
      durationMinutes,
      startMinute,
      endMinute,
      howToDoIt: description,
      coachSays: cue,
      focus,
      derivedEquipment: ["Basketballs", "Cones"] as Array<"Basketballs" | "Cones">,
    };
  });
}

function makeDrills(prefix: string, items: Array<[string, string, string, string, boolean?]>) {
return items.map(([title, timeRange, description, cue, isSkill], idx) => ({
id: prefix + "-" + (idx + 1),
title,
timeRange,
description,
coachingCue: cue,
isSkillBlock: Boolean(isSkill),
}));
}

export const basketballSessions: BasketballSession[] = [
{ id: "m2-w1-u12-wed", month: 2, week: 1, day: "Wednesday", dateLabel: "Wed Dec 2", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Change of Pace & Crossover", goal: "Change speed and direction with the ball to get past a defender.", successLooksLike: "Players do 4 moves at game speed with both hands and finish with a layup.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u12-wed", [
["Warm-up: Dribble Lines", "0-10 min", "One ball each. Down and back: speed dribble, slow-fast (change of pace), crossover at half court, in-and-out. Finish with 2-ball pound in place (30s together, 30s alternate).", "Eyes up. Low dribble on every move.", true],
["Crossover Package at Cones", "10-25 min", "Lines of 3, one ball each. At cone: (1) low crossover, (2) hesitation + go, (3) in-and-out, (4) between the legs. Explode past cone and finish with a layup. Both hands. Level up: hesitation + crossover.", "Sell the move with eyes and shoulders, then explode.", true],
["1v1 Zig-Zag to Live 1v1", "25-40 min", "Pairs in a lane. Defender slides; dribbler changes direction every 3-4 dribbles with today's moves. Last 5 min: live 1v1 from half court, max 4 dribbles.", "Change speed, not only hands: slow, slow, FAST."],
["Game: 3v3 Beat Your Man", "40-55 min", "3v3 half court. Basket right after beating a defender with a move = 3 points. Other baskets = 2 points.", "Coach freezes play to praise a good change of pace."],
["Cool-down & Talk", "55-60 min", "Stretch. Ask: 'What beats a defender more: a fancy move or a change of speed?'", "Answer: change of speed. Moves only work when the speed changes."],
]) },
{ id: "m2-w1-u14-wed", month: 2, week: 1, day: "Wednesday", dateLabel: "Wed Dec 2", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Cuts: V-Cut, L-Cut & Backdoor", goal: "Get open without the ball by reading how the defender guards you.", successLooksLike: "Cutters read the defender and choose the right cut without the coach calling it.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u14-wed", [
["Warm-up: Catch & Shoot Footwork", "0-10 min", "Pairs, one ball. Start on block, V-cut to wing, show target hand, catch with a hop and shoot. Partner rebounds. 2 min each side, then 2 min 2-ball dribbling.", "Catch ready to shoot: knees bent, hands up, square to the rim.", true],
["Cut & Finish (No Defense)", "10-25 min", "Passer at top. Teach 4 cuts each ending in shot or layup, both sides: V-cut, L-cut, backdoor (plant outside foot, cut behind defender to rim), flash to elbow.", "Slow to set it up, fast to break. Hand up = 'I'm open'.", true],
["2v2 Read the Denial", "25-40 min", "Passer + D at top, cutter + D at wing. Defender chooses deny hard, play far off, or high side. Cutter reacts: denied hard = backdoor; far = V-cut; high = L-cut or basket cut.", "ACTION > REACTION: defender's hand and foot tell you which cut."],
["Game: 4v4 Cutters' Game", "40-55 min", "4v4 half court, 4-out. First 2 passes: no dribble allowed. Basket from backdoor or basket cut = 3 points.", "Denied for more than 2 seconds? Go backdoor."],
["Conditioning & Cool-down", "55-60 min", "4 x sideline-to-sideline sprints. Stretch. Ask: 'Defender has hand and foot in the passing lane. What cut?'", "Answer: backdoor. Go behind him."],
]) },
{ id: "m2-w1-u8-10-thu", month: 2, week: 1, day: "Thursday", dateLabel: "Thu Dec 3", ageGroup: "U8-10", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Dribble Moves Fun", goal: "Learn the first dribble moves with both hands while having fun.", successLooksLike: "Every player can crossover while walking (U10: while jogging).", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u8-10-thu", [
["Warm-up: Dribble Simon Says", "0-10 min", "Everyone dribbles. Coach calls right/left hand, low/high, sit down, spin around. Wrong move = 5 quick dribbles and back in.", "U10: eyes up on the coach the whole time.", true],
["Ball Magic Moves", "10-25 min", "In place: pound dribble each hand, V-dribble, crossover. U8: slow crossover while walking. U10: crossover + between the legs while walking, then jogging.", "Push the ball, don't slap it. Use fingertips.", true],
["Cone Forest", "25-40 min", "Cones spread out. Dribble through and change hands at every cone. Coach shouts FAST or SLOW. U10: crossover at every cone.", "Change hands when you change direction."],
["Game: Dribble Tails", "40-55 min", "Ball + bib tucked in back like a tail. Dribble to grab tails while protecting yours. Lost tail = 5 left-hand dribbles and keep playing.", "Protect the ball with your body, keep head up."],
["Cool-down: Show Your Move", "55-60 min", "Each player shows their best move, then 5 fun shots. Big huddle, high fives.", "Praise brave tries with the weak hand."],
]) },
{ id: "m2-w1-u8-sat", month: 2, week: 1, day: "Saturday", dateLabel: "Sat Dec 5", ageGroup: "U8", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Dribble Explorers", goal: "Dribble with eyes up, change hands and change speed through games.", successLooksLike: "Players dribble while walking and change hands without losing the ball.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u8-sat", [
["Warm-up: Animal Dribbles", "0-10 min", "Dribble moving like animals: Turtle (slow, low), Rabbit (fast), Giraffe (tall, high), Crab (side steps).", "Keep the ball close to your body.", true],
["Dribble Count Challenge", "10-25 min", "Count right-hand dribbles in 20s, then left hand, then switching hands. Beat your own score.", "Fingertips, not palm. Eyes up: coach shows fingers.", true],
["Road Trip", "25-40 min", "Cones form a road with turns. Red cone = jump stop holding ball tight. Yellow cone = change hands.", "Stop with two feet, hold the ball tight."],
["Game: Sharks & Minnows (Level 2)", "40-55 min", "Minnows must dribble with left hand across the middle line. Caught minnows become sharks.", "Protect the ball with your body."],
["Cool-down: Shots & Huddle", "55-60 min", "Shots at low basket. Huddle and high fives.", "Homework: 20 left-hand dribbles every day."],
]) },
{ id: "m2-w1-u10-sat", month: 2, week: 1, day: "Saturday", dateLabel: "Sat Dec 5", ageGroup: "U10", cohort: "U10" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Crossover & Between the Legs", goal: "Do a crossover and a between-the-legs dribble while moving, with both hands.", successLooksLike: "Players do both moves while jogging without looking at the ball.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u10-sat", [
["Warm-up: Move Tag", "0-10 min", "Everyone dribbles. 2 taggers also dribble. Tagged players do 5 crossovers and become taggers.", "Eyes up to see the taggers.", true],
["Move Ladder", "10-25 min", "In place (20s each): crossover, between the legs. Then walking down the court, then jogging. Both sides.", "Low and quick. Big step on between the legs.", true],
["Move at the Defender + Layup", "25-40 min", "Lines of 3. Dribble at cone/passive defender, do move 2 steps before, go past and finish with a layup.", "Do the move BEFORE the defender, not on top of him."],
["Game: 3v3 Move Bonus", "40-55 min", "3v3 half court. Basket = 1 pt. Basket after crossover or between the legs = 2 pts.", "Coach calls out good moves."],
["Cool-down & Talk", "55-60 min", "Stretch. Ask: 'When do you change hands?'", "Answer: when the defender is on your ball side."],
]) },
{ id: "m2-w1-u12-sat", month: 2, week: 1, day: "Saturday", dateLabel: "Sat Dec 5", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Moves to Beat a Defender", goal: "Add behind-the-back, spin and hesitation, and use them at the right moment.", successLooksLike: "Players beat a defender 1v1 with at least 2 different moves.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u12-sat", [
["Warm-up: 2-Ball & Combos", "0-10 min", "2-ball pound, alternate, crossover. Then one ball: cross + between, between + behind the back (30s each).", "Both balls at the same height.", true],
["Move Package at Cones", "10-25 min", "Behind the back, spin move, hesitation, retreat dribble + crossover. 3 reps each side at game speed + layup. Level up: 2-move combos.", "Protect the ball: off-arm up, ball away from defender.", true],
["1v1 from the Wing & Top", "25-40 min", "Live 1v1, max 3 dribbles. Offense must use a move from today. Winner stays (max 3 in a row).", "Defender on your right side? Go left. Read his top foot."],
["Game: 4v4 Full-Court Advantage", "40-55 min", "4v4 full court. When ball handler beats man, team attacks fast. Basket after beating defender = 3 pts.", "Beat one, find the open one."],
["Cool-down & Talk", "55-60 min", "Stretch. Ask: 'What do you do when the defender stops your move?'", "Keep the dribble, back out, try again or pass."],
]) },
{ id: "m2-w1-u14-sat", month: 2, week: 1, day: "Saturday", dateLabel: "Sat Dec 5", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Drive & React", goal: "Know where to move when a teammate drives, so the driver always has a pass.", successLooksLike: "Off-ball players move on every drive without the coach calling it.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w1-u14-sat", [
["Warm-up: Dribble Attack Series", "0-10 min", "Full court: speed dribble, hesitation, crossover, in-and-out into jump-stop finish, then 2 min 2-ball dribbling.", "Game speed from the first minute.", true],
["Shooting off the Kick-Out", "10-25 min", "Driver attacks from wing and kicks out to shooter moving to corner or 45. Catch with feet ready and shoot. Both sides.", "Feet ready before the ball arrives.", true],
["Drive Reactions: 4 Rules", "25-40 min", "In 4-out: (1) drive toward you = move away along 3pt line; (2) drive away = fill behind; (3) defender helps/turns head = cut to rim; (4) big on drive side = short baseline. Walk 4v0 then 4v4.", "Every drive, everybody moves. Standing still = no passing lane."],
["Game: 4v4 Drive First", "40-55 min", "4v4 half court. Every possession must include a paint drive. Kick-out or cut after drive = +1 bonus point.", "Watch the helper: if he helps, his man is open."],
["Conditioning & Cool-down", "55-60 min", "2 x suicides. Stretch. Ask: 'Your teammate drives toward you. What do you do?'", "Move away to open a passing lane."],
]) },
{ id: "m2-w2-u12-wed", month: 2, week: 2, day: "Wednesday", dateLabel: "Wed Dec 9", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Layups Both Hands & Power Layup", goal: "Finish with the correct hand on both sides, and use a power layup in traffic.", successLooksLike: "Players make 7/10 layups on each side with the correct foot and hand.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u12-wed", [
["Warm-up: Mikan & Dribble Lines", "0-10 min", "Mikan drill (1 min), reverse Mikan (1 min), then speed-dribble lines into a layup on each side.", "Soft touch off the backboard.", true],
["Layup Footwork Series", "10-25 min", "Both sides, no defense: (1) regular layup, (2) power layup (jump stop, two-foot jump, ball protected with two hands), (3) jump stop + pivot + layup. Level up: reverse layup.", "High knee, reach high, use the square.", true],
["Finish vs a Chaser", "25-40 min", "Dribbler starts at half court; defender starts one step behind and chases. Finish away from chaser or power layup if caught.", "Chaser on your left = finish with your right."],
["Game: 3v3 Paint Points", "40-55 min", "3v3 half court. First 6 min: only shots in the paint. Then normal. Weak-hand layup = 2 bonus points.", "Attack the rim with balance."],
["Cool-down & Free Throws", "55-60 min", "Partners, 2 free throws each. Stretch. Ask: 'When do you use a power layup?'", "When there is traffic close to the rim."],
]) },
{ id: "m2-w2-u14-wed", month: 2, week: 2, day: "Wednesday", dateLabel: "Wed Dec 9", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Down Screens: Curl, Straight & Fade", goal: "Set and use a down screen, and read the defender to choose the right cut.", successLooksLike: "Cutters choose curl / straight / fade correctly; screeners slip when defense switches.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u14-wed", [
["Warm-up: Shooting off Movement", "0-10 min", "Pairs. Block to wing catch & shoot; alternate with curl to elbow for pull-up or floater. 3 min each side.", "Feet ready before the ball arrives.", true],
["Curl / Straight / Fade Finishes", "10-25 min", "Passer at top, cone on block. Cutter: (1) straight up to wing shoot, (2) curl to rim layup/floater, (3) fade to corner shoot. 10 reps each, both sides.", "Walk him into the screen. Come off shoulder to shoulder.", true],
["3v3 Down Screen Reads", "25-40 min", "Passer, screener, cutter + defenders. Follows behind = CURL; goes under = FADE; stays high = BACKDOOR; stuck = STRAIGHT. Switch = screener slips.", "Read the defender as you come off the screen."],
["Game: 4v4 Screen First", "40-55 min", "4v4 half court. Every possession starts with a down screen. Curl, fade, backdoor or slip = 3 pts.", "Screeners: set it, then get open (slip, roll, pop)."],
["Conditioning & Cool-down", "55-60 min", "4 x sprints. Stretch. Ask: 'Defender follows behind on the screen. What do you do?'", "Curl to the basket."],
]) },
{ id: "m2-w2-u8-10-thu", month: 2, week: 2, day: "Thursday", dateLabel: "Thu Dec 10", ageGroup: "U8-10", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Layup Heroes", goal: "Learn the layup steps on both sides, with fun and many tries.", successLooksLike: "U8 show layup steps on right side; U10 on both sides.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u8-10-thu", [
["Warm-up: Dribble & Jump", "0-10 min", "Everyone dribbles. On JUMP pick up ball and jump high reaching up. U10: on LAYUP take 2 steps and jump.", "Ball high, knee up.", true],
["Layup Steps", "10-25 min", "Floor spots: big step, small step, jump. Right side: right foot, left foot, jump, right hand. U8 walk with ball; U10 one dribble then steps.", "Right side: 'right - left - UP'. Left side: 'left - right - UP'.", true],
["Layup Lines", "25-40 min", "Right and left lines. U8: 2 steps away, no dribble (low basket if available). U10: from 3pt line with 2-3 dribbles.", "Look at the square on the backboard."],
["Game: Layup Race", "40-55 min", "2 teams. One layup + run back to high-five next player. Count team makes in 2 min. Switch sides.", "Correct steps first, speed second."],
["Cool-down & Huddle", "55-60 min", "Stretch. Ask: 'On the right side, which foot jumps?'", "Answer: the left foot."],
]) },
{ id: "m2-w2-u8-sat", month: 2, week: 2, day: "Saturday", dateLabel: "Sat Dec 12", ageGroup: "U8", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Layup Steps & Fun Finishes", goal: "Practice layup steps through games and score many baskets close to the rim.", successLooksLike: "Players show layup steps on the right side while holding the ball.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u8-sat", [
["Warm-up: Hop & Freeze", "0-10 min", "Dribble freely. HOP = one-foot jump, BUNNY = two-foot jump stop, STATUE = freeze holding ball tight.", "Stop with balance.", true],
["Hopscotch Layups", "10-25 min", "Spots on floor: step-step-jump toward low basket holding ball, then add one dribble before steps.", "Knee up, ball up.", true],
["Close-In Around the World", "25-40 min", "5 spots near basket. 2 tries each spot. Partner rebounds and passes back.", "Use the backboard from the side spots."],
["Game: Basket Collectors", "40-55 min", "2 teams. Every made layup/close shot = team takes a cone prize. Most cones wins.", "Celebrate every try."],
["Cool-down: Huddle", "55-60 min", "Huddle and high fives.", "Homework: practice steps at home without a ball."],
]) },
{ id: "m2-w2-u10-sat", month: 2, week: 2, day: "Saturday", dateLabel: "Sat Dec 12", ageGroup: "U10", cohort: "U10" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Layups with the Correct Hand", goal: "Finish layups on both sides with the correct foot and hand, at jogging speed.", successLooksLike: "Players make layups on both sides with correct foot and hand at jogging speed.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u10-sat", [
["Warm-up: Mikan & Dribble Lines", "0-10 min", "Mikan drill (alternating sides, 1 min), then speed-dribble lines right hand then left hand.", "Soft touch.", true],
["Layup Lines Both Sides", "10-25 min", "Right side: right hand off left foot. Left side: left hand off right foot. 1 dribble then 3pt line. Count makes out of 10 each side.", "High knee, reach high, use the square.", true],
["Layup vs a Chaser", "25-40 min", "Dribbler starts 2 steps ahead of chaser. Dribble fast and finish; chaser tries to tag back (no blocking).", "Don't slow down at the end."],
["Game: 3v3 Layup Bonus", "40-55 min", "3v3 half court. Correct-hand layup = 2 pts. Other baskets = 1 pt.", "Praise the correct hand even if it misses."],
["Cool-down & Talk", "55-60 min", "Stretch. Ask: 'On the left side, which hand?'", "Answer: the left hand."],
]) },
{ id: "m2-w2-u12-sat", month: 2, week: 2, day: "Saturday", dateLabel: "Sat Dec 12", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Finishing Through Contact & Reverse Layup", goal: "Finish strong when a defender bumps you, and use the rim to protect the ball.", successLooksLike: "Players finish through light contact on both sides; stronger players use the reverse.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u12-sat", [
["Warm-up: Full-Court Layups", "0-10 min", "2-line full-court layups, right side then left side. Team goal: 20 makes in 2 minutes.", "Game speed, correct hand.", true],
["Contact Finishes", "10-25 min", "Light bump at jump (pad or hip). Regular layup, power layup, then reverse layup. Level up: Euro step.", "Jump into the bump, chin on shoulder, finish high.", true],
["1v1 Drives + 2v1 Fast Break", "25-40 min", "1v1 drive from wing (max 3 dribbles), then 2v1 fast break: attack defender, finish or pass.", "Defender under the rim? Use the reverse side."],
["Game: 4v4 Paint Attack", "40-55 min", "4v4 half court. Paint basket after drive = 3 pts. Other baskets = 2 pts.", "Drive with a purpose: score or pass."],
["Cool-down & Free Throws", "55-60 min", "Partners, 2 free throws each. Stretch. Ask: 'What protects the ball on a reverse layup?'", "The rim and your body."],
]) },
{ id: "m2-w2-u14-sat", month: 2, week: 2, day: "Saturday", dateLabel: "Sat Dec 12", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Back Screens, Flare Screens & Defending Screens", goal: "Use back and flare screens, and teach the defense how to react to them.", successLooksLike: "Defense calls every screen out loud; offense reads switches and slips.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w2-u14-sat", [
["Warm-up: Shooting off Screens", "0-10 min", "Partner shooting: flare footwork (drift back to wing, catch, shoot), then curl to elbow for pull-up. 3 min each.", "Hop into the catch, shoulders square.", true],
["Back & Flare Screen Finishes", "10-25 min", "Back screen from elbow to rim + screener pop; flare screen away from ball + wing shot. Both sides, no defense.", "Wait for the screen, then cut hard.", true],
["Defending Off-Ball Screens", "25-40 min", "2v2 + passer. Call 'SCREEN LEFT/RIGHT!' early; back screen open up to rim; flare chase over top; same size switch -> slip/seal.", "Defense: talk, then move. Offense: defense tells you where to go."],
["Game: 4v4 Talk Game", "40-55 min", "4v4 half court. Must set back or flare screen before shooting. Defense +1 pt for stop with screen called out loud.", "No talk = no point."],
["Conditioning & Cool-down", "55-60 min", "4 x sprints. Stretch. Ask: 'Defense switched your screen. Screener, what do you do?'", "Slip or seal the smaller defender and go to the rim."],
]) },
{ id: "m2-w3-u12-wed", month: 2, week: 3, day: "Wednesday", dateLabel: "Wed Dec 16", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Shooting Footwork: Catch & Shoot", goal: "Get the feet ready before the catch and shoot with the same form every time.", successLooksLike: "Players catch with feet ready and keep the same form. Spot scores recorded.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u12-wed", [
["Warm-up: Form Shooting Ladder", "0-10 min", "One-hand form shots close to basket, 5 makes from 3 spots, step back, then 2 min pound + crossover dribbling.", "Balance, eyes on rim, elbow under ball.", true],
["Catch-and-Shoot Footwork", "10-25 min", "Hop (both feet land together) and 1-2 step (inside foot first). Catch at wing, corner, elbow. Count makes out of 10 per spot.", "Hands ready at chest. Feet set before the ball arrives.", true],
["Cut, Catch & Read the Closeout", "25-40 min", "V-cut, catch and shoot; add defender closing out: open = shoot; hard closeout = drive past.", "Decide on the catch, not after."],
["Game: 4v4 Shooters' Game", "40-55 min", "4v4 half court. Catch-and-shoot basket = 3 pts. Other baskets = 2 pts.", "Good shot = open + in your range."],
["Cool-down & Free Throws", "55-60 min", "5 free throws each, coach records score. Ask: 'Where are your hands before the catch?'", "Up and ready at the chest."],
]) },
{ id: "m2-w3-u14-wed", month: 2, week: 3, day: "Wednesday", dateLabel: "Wed Dec 16", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Pick & Roll: Using the Screen", goal: "Learn to set and use an on-ball screen: the handler, the roller and the popper.", successLooksLike: "Pairs set a legal ball screen and the handler reads: shoot, drive or pass to the roller.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u14-wed", [
["Warm-up: P&R Ball Handling", "0-10 min", "Snake dribble around cone, hesitation, retreat dribble, pocket pass and push pass to partner + 2 min 2-ball dribbling.", "Head up: handler must always see the roller.", true],
["Handler & Roller Skills (No D)", "10-25 min", "Handler goes away first, comes off screen shoulder-to-shoulder into pull-up/layup/floater; screener rolls or pops; pocket/bounce/lob passes.", "Handler: wait for the screen. Screener: hold, no moving screens.", true],
["2v2 Pick & Roll Reads", "25-40 min", "Defender under = shoot; defender stuck behind = attack rim; screener defender jumps out = pass to roller.", "ACTION > REACTION: handler reads TWO defenders."],
["Game: 3v3 P&R Every Time", "40-55 min", "3v3 half court. Every possession starts with ball screen. Roller or popper basket = 3 pts.", "Third player in corner, ready for kick-out."],
["Conditioning & Cool-down", "55-60 min", "4 x sprints. Stretch. Ask: 'Screener defender jumps out at the ball. Who is open?'", "The roller."],
]) },
{ id: "m2-w3-u8-10-thu", month: 2, week: 3, day: "Thursday", dateLabel: "Thu Dec 17", ageGroup: "U8-10", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Shooting Stars", goal: "Learn a simple shooting form (B.E.E.F.) and score lots of baskets close to the rim.", successLooksLike: "Players show balance and a follow-through on every shot.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u8-10-thu", [
["Warm-up: Dribble & Freeze", "0-10 min", "Dribble; on STAR jump stop into shooting position (ball on hand, elbow under). U10: jump straight up.", "Strong balance, both feet pointing at rim.", true],
["B.E.E.F. Form", "10-25 min", "Balance, Eyes on rim, Elbow under ball, Follow-through. Shoot straight up and catch, then one-hand form shots close. U10: 5 makes from 3 spots.", "Follow-through: 'hand in the cookie jar'.", true],
["Spot Shooting", "25-40 min", "U8: low basket, 1 step away. U10: 3 spots (left, middle, right), 2-3 steps away. Partner rebounds.", "Legs and arm work together."],
["Game: Beat the Coach", "40-55 min", "Shoot one by one. Make = 1 pt for players, miss = 1 pt for coach. First to 10 wins.", "Celebrate every make."],
["Cool-down & Huddle", "55-60 min", "Stretch. Ask: 'What does B.E.E.F. mean?'", "Balance, Eyes, Elbow, Follow-through."],
]) },
{ id: "m2-w3-u8-sat", month: 2, week: 3, day: "Saturday", dateLabel: "Sat Dec 19", ageGroup: "U8", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Target Shooting Games", goal: "Make shooting fun and build good habits: balance and follow-through.", successLooksLike: "Players hold the follow-through after every shot.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u8-sat", [
["Warm-up: Ball Tricks & Dribble", "0-10 min", "Ball around waist, head, legs; then dribble walking with each hand.", "Fingertips, soft hands.", true],
["Shoot to the Sky & Wall Target", "10-25 min", "Shoot straight up high and catch (10x), then shoot at tape square on wall.", "Elbow under the ball. Wave goodbye at the end.", true],
["Low Basket Shooting", "25-40 min", "3 spots close to low basket. 3 tries each spot. Partner rebounds and passes back.", "Bend your knees, then shoot."],
["Game: Beat the Coach", "40-55 min", "Players shoot one by one. Make = 1 pt team, miss = 1 pt coach. First to 10.", "Cheer for each other."],
["Cool-down: Huddle", "55-60 min", "Huddle and high fives.", "Homework: 10 'shoot to the sky' at home."],
]) },
{ id: "m2-w3-u10-sat", month: 2, week: 3, day: "Saturday", dateLabel: "Sat Dec 19", ageGroup: "U10", cohort: "U10" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Form Shooting & Bank Shots", goal: "Shoot with good form and use the backboard from the side angles.", successLooksLike: "Players shoot with balance and follow-through and make bank shots from the side.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u10-sat", [
["Warm-up: Move Tag", "0-10 min", "Dribble tag with 2 taggers. Tagged players do 3 crossovers + 3 between the legs and become taggers.", "Use last week's moves.", true],
["Form Shooting Ladder", "10-25 min", "One hand close to rim, then add guide hand. 5 makes from 3 spots before stepping back.", "Balance, eyes on rim, elbow in, follow-through.", true],
["Bank Shot Spots", "25-40 min", "From 45-degree spots: aim at top corner of square. Catch partner pass and shoot.", "From the side = use the backboard."],
["Game: 3v3 Bank Bonus", "40-55 min", "3v3 half court. Bank shot = 2 pts. Other baskets = 1 pt.", "Coach praises good form even on misses."],
["Cool-down & Free Throws", "55-60 min", "3 free throws each with same routine. Ask: 'Where do you aim on a bank shot?'", "The top corner of the square."],
]) },
{ id: "m2-w3-u12-sat", month: 2, week: 3, day: "Saturday", dateLabel: "Sat Dec 19", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Shooting off the Dribble", goal: "Stop on balance after the dribble and shoot a pull-up jump shot.", successLooksLike: "Players stop on balance off either hand and keep their form on pull-ups.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u12-sat", [
["Warm-up: Form Shooting & 2-Ball", "0-10 min", "Form shooting close to rim (3 spots) + 2 min 2-ball dribbling.", "Same form every shot.", true],
["Pull-Up Footwork", "10-25 min", "From wing: 1 dribble right, stop (hop or 1-2), shoot; then left; then 2 dribbles. Elbow & mid-range. Level up: hesitation pull-up.", "Last dribble hard into shot pocket. Jump straight up, not forward.", true],
["Closeout Reads", "25-40 min", "Defender closes out. Open = shoot; hard closeout = drive past; defender off balance = 1-dribble pull-up.", "Decide on the catch."],
["Game: 4v4 Pull-Up Bonus", "40-55 min", "4v4 half court. Made pull-up = 3 pts. Other baskets = 2 pts.", "A good pull-up is on balance, not rushed."],
["Cool-down & Free Throws", "55-60 min", "5 free throws each, coach records. Ask: 'When is a pull-up a good choice?'", "When defender is behind you or rim is protected."],
]) },
{ id: "m2-w3-u14-sat", month: 2, week: 3, day: "Saturday", dateLabel: "Sat Dec 19", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Pick & Roll Reads vs the Defense", goal: "Read how the defense guards the pick & roll and make the right play. Defense learns to react.", successLooksLike: "Handlers read drop / hedge / switch, and the defense tags the roller.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w3-u14-sat", [
["Warm-up: Shots off the Screen", "0-10 min", "Come off cone screen into pull-up, floater, layup; screener pop & roll finishes. Rotate every 2 min.", "Game speed.", true],
["P&R Passing Skills", "10-25 min", "Pocket pass, lob to roller, skip pass to weak-side corner, pass to popper. 2v0 then dummy defenders.", "Pass early, away from defender's hand.", true],
["Coverages & Reads", "25-40 min", "DROP = pull-up/floater; HEDGE = pass to roller; SWITCH = attack mismatch; TAG = skip pass to corner. 2v2 then 3v3.", "Defense calls coverage. Offense reads it in one second."],
["Game: 4v4 Coach Calls the Coverage", "40-55 min", "4v4 half court. Coach secretly tells defense drop, hedge or switch. Right read = 3 pts.", "Good spacing keeps the help far away."],
["Conditioning & Cool-down", "55-60 min", "4 x sprints. Stretch. Ask: 'Big is in drop. What do you do?'", "Pull-up or floater in the space."],
]) },
{ id: "m2-w4-u12-wed", month: 2, week: 4, day: "Wednesday", dateLabel: "Wed Dec 23", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "1v1 Package & Small-Sided Games", goal: "Put the month together: moves, finishing and shooting against a defender.", successLooksLike: "Players use their moves, finishes and shots in real games.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u12-wed", [
["Warm-up: Full-Court Skill Circuit", "0-10 min", "Move at half court, layup, rebound, dribble back other hand, pull-up (5 min) + 1 min Mikan.", "Every rep at game speed.", true],
["1v1 Ladder", "10-25 min", "From wing: (1) catch, jab, shoot; (2) catch, drive with move, layup; (3) drive, pull-up. Passive D then live.", "Read the defender, then choose.", true],
["Advantage Games: 2v1 & 3v2", "25-40 min", "Offense has advantage and must score in 6s while extra defender sprints from half court.", "Attack fast, before the help arrives."],
["Game: 5v5 Scrimmage", "40-55 min", "5v5 with month bonuses: move +1, weak-hand layup +1, catch-and-shoot +1.", "Coach stops only to praise or teach (max 20s)."],
["Cool-down: Christmas Shot", "55-60 min", "Half-court shot challenge + stretch. Ask: 'Which skill improved most this month?'", "Every player answers."],
]) },
{ id: "m2-w4-u14-wed", month: 2, week: 4, day: "Wednesday", dateLabel: "Wed Dec 23", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Actions & Reactions: Putting It Together", goal: "Combine cuts, off-ball screens and the pick & roll in 5v5, and react as a team on defense.", successLooksLike: "Players run cuts, screens and pick & roll reads in 5v5 without coach calls.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u14-wed", [
["Warm-up: Shooting off Actions", "0-10 min", "3 stations, 3 min each: curl/fade off down screen, pull-up off ball screen, backdoor cut finish.", "Game shots at game speed.", true],
["Finishing & Shooting Package", "10-25 min", "Each player: 10 catch-and-shoots after cut, 5 pull-ups off screen, 5 floaters, 5 finishes both sides after roll. Count makes.", "Record the numbers.", true],
["5v0 > 5v5 Action Flow", "25-40 min", "Ball screen at top, drive rules, weak-side down screen on swing. Walk 5v0 then 5v5 live; defense calls screens & tags roller.", "Every action has a reaction: on offense AND defense."],
["Game: 5v5 Action Points", "40-55 min", "Normal points + 1 bonus from cut, screen or roll. Defense +1 for stop with every screen called.", "Move with a purpose."],
["Conditioning & Cool-down", "55-60 min", "4 x sprints. Stretch. Ask: 'Name one action and its best reaction.'", "Each player gives a different one."],
]) },
{ id: "m2-w4-u8-10-thu", month: 2, week: 4, day: "Thursday", dateLabel: "Thu Dec 24", ageGroup: "U8-10", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Christmas Skills Party", goal: "A fun Christmas session to show all the month's skills: moves, layups and shooting.", successLooksLike: "Coach completes the U8 / U10 checklist for every player.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u8-10-thu", [
["Warm-up: Santa Says", "0-10 min", "Reindeer = fast dribble, Snow = slow, Christmas tree = jump stop holding ball high.", "Eyes up, have fun.", true],
["Skills Stations (Check)", "10-25 min", "3 stations, 4 min each: (1) dribble course with crossover (U10 adds between legs), (2) layups, (3) 3-spot shooting. Mark checklists.", "Fill in the checklist for each player.", true],
["Gift Relay", "25-40 min", "Teams dribble to far cone, do move, make layup/close shot, dribble back and high-five next player.", "Correct steps count more than speed."],
["Game: Mini Games", "40-55 min", "U8: 2v2 at low basket. U10: 3v3 half court with month bonuses.", "Short games, rotate often."],
["Cool-down: Christmas Shot", "55-60 min", "One special shot each. Big huddle, high fives.", "Merry Christmas!"],
]) },
{ id: "m2-w4-u8-sat", month: 2, week: 4, day: "Saturday", dateLabel: "Sat Dec 26", ageGroup: "U8", cohort: "U8" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Month 2 Skills Fun Day", goal: "Show the month's skills in fun games and check each player's level.", successLooksLike: "Coach completes the U8 checklist for every player.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u8-sat", [
["Warm-up: Animal Dribbles", "0-10 min", "Turtle, rabbit, giraffe, crab dribbles.", "Ball close to the body.", true],
["Skills Stations (Check)", "10-25 min", "Dribble + change hands, right-side layup steps, shooting with follow-through. Fill U8 checklist.", "Fill in the U8 checklist.", true],
["Obstacle Course", "25-40 min", "Dribble cones, jump stop, pass to coach, catch, shoot at low basket.", "Every station: praise effort."],
["Game: Kids vs Coaches", "40-55 min", "4 kids vs 2 coaches (coaches play slowly) at low basket.", "Lots of passing and smiles."],
["Cool-down: Celebration", "55-60 min", "Stickers or small prizes, huddle and high fives.", "Each kid says their favourite game."],
]) },
{ id: "m2-w4-u10-sat", month: 2, week: 4, day: "Saturday", dateLabel: "Sat Dec 26", ageGroup: "U10", cohort: "U10" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Skills Check & Team Games", goal: "Check each player's skills and play team games with all the month's rules.", successLooksLike: "Coach completes the U10 checklist for every player.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u10-sat", [
["Warm-up: Move Tag", "0-10 min", "Dribble tag; tagged players do 3 crossovers + 3 between the legs and become taggers.", "Eyes up.", true],
["Skills Stations (Check)", "10-25 min", "Crossover + between the legs jogging, layups both sides (out of 10), 3-spot form shooting (out of 15).", "Record every score.", true],
["2v1 Attack", "25-40 min", "2 attackers vs 1 defender: use move or pass to free teammate for layup.", "Draw the defender, then pass."],
["Game: 3v3 Mini Tournament", "40-55 min", "3v3 half court, 4-min games, all month bonuses (move, layup, bank shot).", "Rotate teams every game."],
["Cool-down & Month Review", "55-60 min", "Each player shares one improvement and one goal for next month.", "Coaches write the goals down."],
]) },
{ id: "m2-w4-u12-sat", month: 2, week: 4, day: "Saturday", dateLabel: "Sat Dec 26", ageGroup: "U12 (A)", cohort: "U12" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Skills Check & Scrimmage", goal: "Measure progress on the month's skills and play real 5v5.", successLooksLike: "Coach completes the U12 checklist for every player.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u12-sat", [
["Warm-up: Full-Court Layups", "0-10 min", "2-line full-court layups + 2-ball dribbling. Team goal: 25 makes in a row.", "Team goal: 25 makes in a row.", true],
["Skills Stations (Check)", "10-25 min", "Timed move course, layups both sides out of 10 (incl. power layup), 5-spot catch-and-shoot out of 25, 10 pull-ups.", "Record every score. Compare with Week 3.", true],
["Game Situations", "25-40 min", "Down 2 with 30s left; then up 1 with 20s left.", "Stay calm, know the score and time."],
["Game: 5v5 Scrimmage", "40-55 min", "Full scrimmage with real rules and short teaching stops.", "Use your moves, defend as a team."],
["Cool-down & Month Review", "55-60 min", "Each player: one strength and one goal for Month 3.", "Write the goals down."],
]) },
{ id: "m2-w4-u14-sat", month: 2, week: 4, day: "Saturday", dateLabel: "Sat Dec 26", ageGroup: "U14-16", cohort: "U14-16" as any, waterBreakSeconds: 30, status: "scheduled" as any, focus: ["Ball Handling", "Shooting"], source: "pdf_month1_foundations", title: "Scrimmage & Evaluation", goal: "Evaluate every player and play real 5v5 with all the actions and reactions from this month.", successLooksLike: "Coach completes the U14-16 checklist for every player.", equipment: ["Basketballs", "Cones", "Cones"],
    duration: 60,
    blocks: buildBlocks("m2-w4-u14-sat", [
["Warm-up: Dynamic + Shooting", "0-10 min", "Dynamic lines + shooting off a cut and off a ball screen.", "Ready to compete.", true],
["Skills Test", "10-25 min", "40-shot spot-up, 10 free throws, 10 pull-ups off ball screen (5 each side), 10 finishes after curl or roll.", "Record every score.", true],
["Action Quiz (Live)", "25-40 min", "Coach calls deny, under, switch, drop, hedge; offense shows immediate right reaction.", "No reaction = run it again."],
["Game: 5v5 Full Scrimmage", "40-55 min", "Full scrimmage with referee rules.", "Play hard on both ends."],
["Cool-down & Month Review", "55-60 min", "Cool-down + month review; each player writes one strength and one goal for Month 3.", "Coaches keep the notes for planning."],
]) },
];

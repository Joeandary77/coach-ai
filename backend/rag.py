from dataclasses import dataclass


@dataclass(frozen=True)
class CurriculumChunk:
    topic: str
    tags: tuple[str, ...]
    content: str
    coaching_cue: str


CURRICULUM_CHUNKS: tuple[CurriculumChunk, ...] = (
    CurriculumChunk(
        topic="Basketball Session Structure (60m)",
        tags=("basketball", "60", "session", "structure", "warm-up", "skill", "game", "cool-down", "practice", "drill"),
        content=(
            "60-minute court session across 5 blocks: Warm-up, Skill 1, Skill 2, "
            "Small-Sided Game, and Cool-down & Talk, with 30s water breaks between parts."
        ),
        coaching_cue="Keep transitions crisp and give 1-2 concrete technical cues per block rather than long speeches.",
    ),
    CurriculumChunk(
        topic="Saturday Fitness Conditioning (30m)",
        tags=("fitness", "30", "saturday", "conditioning", "post-practice", "agility", "strength", "balance", "mobility", "tired"),
        content=(
            "30-minute post-practice fitness across 6 blocks: Hydration & Recovery (3m), "
            "Speed & Agility (6m), Bodyweight Strength (6m), Coordination & Balance (6m), "
            "Movement Game (4m), and Mobility & Cooldown (5m)."
        ),
        coaching_cue="If players are fatigued, trim intensity and impact first while keeping form and breathing control.",
    ),
    CurriculumChunk(
        topic="Combined Saturday Session (90m)",
        tags=("combined", "90", "saturday", "both", "full", "court", "fitness", "organize"),
        content=(
            "90-minute combined Saturday block pairing a 60-minute basketball session "
            "with a 30-minute post-practice fitness conditioning block."
        ),
        coaching_cue="Schedule an explicit hydration and reset transition between the court and conditioning halves.",
    ),
    CurriculumChunk(
        topic="Fitness Safety & Equipment Exclusions",
        tags=("safety", "equipment", "basketballs", "skipping", "ropes", "excluded", "u8", "u10", "u12", "u14", "readiness", "water"),
        content=(
            "Fitness sessions strictly exclude basketballs and skipping ropes. "
            "Scale movement complexity and load across U8, U10, U12 (B), U12 (A), and U14-16 "
            "and allow water or rest breaks anytime."
        ),
        coaching_cue="Swap jump-rope or basketball drills for cones, floor markers, bodyweight control, or balance tasks.",
    ),
    CurriculumChunk(
        topic="Month 1 Weekly Progression",
        tags=("week", "month", "curriculum", "ball handling", "footwork", "passing", "shooting", "defense", "team", "4-out", "u10"),
        content=(
            "Month 1 spans 4 weeks (36 basketball sessions across Wed, Thu, and Sat) "
            "progressing from individual ball control and footwork into reads, spacing, and team concepts."
        ),
        coaching_cue="Anchor each drill to a clear game trigger—eyes up, spacing, or defensive stance—before adding speed.",
    ),
)


def retrieve_curriculum_context(
    query: str,
    age_group: str,
    week: int,
    max_chunks: int = 3,
) -> tuple[list[str], list[str]]:
    tokens = {
        word.strip(".,!?:;\"'()").lower()
        for word in query.split()
        if len(word.strip(".,!?:;\"'()")) >= 2
    }

    scored: list[tuple[int, CurriculumChunk]] = []
    for chunk in CURRICULUM_CHUNKS:
        score = 0
        for tag in chunk.tags:
            if tag in tokens or tag in query.lower():
                score += 2
        for word in tokens:
            if word in chunk.content.lower() or word in chunk.topic.lower():
                score += 1
        scored.append((score, chunk))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    selected = [chunk for score, chunk in scored[:max_chunks] if score > 0]
    if not selected:
        selected = list(CURRICULUM_CHUNKS[:2])

    topics = [chunk.topic for chunk in selected]
    lines = [
        f"[{age_group} · Week {week}] {chunk.topic}: {chunk.content} | Cue: {chunk.coaching_cue}"
        for chunk in selected
    ]
    return topics, lines

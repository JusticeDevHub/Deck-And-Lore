# Deck and Lore — Game Design

**Status:** Untitled story-engine game — design v1.0  
**Design handoff:** 2026-12-09  
**Format:** GM-less cooperative storytelling card game  
**Players:** 1–8; designed and balanced for 2–4, with solo fully supported  
**Session length:** 40–60 minutes  
**Intended release:** Kickstarter

## 1. Pitch

A tarot/oracle-inspired storytelling game in which cards generate the story. The world has a D&D flavor, but there is no dungeon master, no character sheets, and no stats. Each session tells a complete hero's journey.

Every session uses the same cast of approximately 14 recurring characters, a different situation at each stage, and a villain created by play—never seeded or scripted.

## 2. Design Pillars

These pillars are non-negotiable.

1. **No GM.** Cards are the narrator. The Event deck is the game's voice.
2. **Story generation over simulation.** This is primarily a story generator, not a combat system.
3. **Beginner-first.** No improvisation is demanded of shy players. Cards provide scripts through “may reveal” text and sayable reveals. The game is learnable in 10 minutes, using plain language readable at a glance.
4. **Unified systems.** Players, NPCs, and creatures are the same kind of object and resolve through the same rules.
5. **The villain is made, not dealt.** The Antagonist emerges through the Escalation engine. Setup contains no hidden villain information.
6. **Fail forward.** The story can go wrong but can never stall. The Call cannot be refused, and The Turn always resolves.
7. **Interpretation is content.** The draw creates juxtaposition; players create meaning. This tarot principle drives relic choice, generative NPCs, and open-text card reading.

## 3. The Journey

The game follows an eight-stage hero's journey, closely related to Dan Harmon's Story Circle. Eight color-coded Stage decks are laid in a row; the box insert is the map. One card is drawn blind and shared from each Stage deck. Players never select the Stage card.

**Digital playtest prototype:** Use eight Stage decks of 10 cards each, two Environment decks of 20 cards each (**Environment: Setting** and **Environment: Feature**), and three hand-card decks of 20 cards each (**Common**, **Rare**, and **Mythical**). Draw one card from each Environment deck to create a shared setting. This is a 180-card, 13-deck starting set; counts and content are provisional for tuning.

| # | Stage | Reveal on entry | Function |
|---|---|---|---|
| 1 | The Ordinary World | Look layer, free | Establishes the scene; draw one card from each Environment deck. |
| 2 | The Call to Adventure | None | The Call cannot be refused. Refusal advances Doom, but the Call still happens. |
| 3 | The Mentor & The Threshold | Profession layer | A Mentor NPC grants a shared ability; the journey crosses the threshold. |
| 4 | The Road of Trials | None | All probes and situations gain +1 Difficulty from this stage onward. |
| 5 | The Discovery | Trauma layer | The situation reframes the quest; one player chooses who must reveal a Motive. |
| 6 | The Ordeal | Agenda layer and The Turn | Reveal all remaining Motives. The most-Escalated character becomes the Antagonist. |
| 7 | The Road Back | None | Escalations are hot: partial successes also draw Events. |
| 8 | The Change | None | Play the three-beat finale and epilogue. If Doom is maxed, use the back side: The Fall. |

### Stage card anatomy

- Setting
- Present: which characters appear
- On entering: which layer, if any, is revealed
- Situation and its Requires line or lines, when the stage uses them
- Exit condition: resolve the situation with one challenge roll, then proceed; Stage 2 instead proceeds after the Call
- Echo: an optional, category-based Motive hook using “may”

The current playtest prototype contains 10 cards per Stage deck. The eventual base game may contain 10–12 cards per Stage deck. A deluxe tier may contain 20 per stage. At 160 cards, deluxe Stage decks are the largest card-count and art-budget driver; the preferred production plan is a 10–12-card base set plus a depth expansion.

Theme each Stage deck internally for tonal consistency. For example, all Stage 4 cards should be travel or road scenes. Include a generic connective line that can follow any card from the preceding stage.

## 4. Characters: The Four-Layer Stack

Every living thing is a character: players, NPCs, and summoned spirits. The fixed authored cast contains approximately 14 recurring characters. Optional generative NPC pools can create incidental “guest stars” by independently drawing Look, Profession, Trauma, and Agenda layers; players interpret the connection.

| Layer | Revealed | Contains | Function |
|---|---|---|---|
| Look | Always public | Face, disposition, Defense, Knack | A first impression that is useful at zero investment. |
| Profession | Stage 3 | Role and what the character offers or knows | Makes the character useful. |
| Trauma | Stages 4–5 | The wound and who caused it | Retroactively explains earlier layers; dangerous to mishandle. |
| Hidden Agenda | Stage 6 | The want and the lie the character believes | Explains the whole stack and powers The Turn. |

Layer revelation follows the journey clock and is automatic at stage entry. There are no reveal costs, per-layer difficulties, player-chosen layer probes, or Scrutiny tokens. Players control how each stage's situation is resolved, not when layers unlock.

### Cast design principles

- Design characters in constellations—pairs and triangles of tension—never in isolation.
- Every character must want something another character can grant, block, or take.
- Use Propp's functions as role checks: Villain, Donor, Helper, Dispatcher, and False Hero.
- Use Jung's twelve archetypes as shorthand handles, not as restrictive classes.
- A Knack may grant a tag once per session. Example: Margot hears everything and may count as Words once per session.

### Stack writing tests

- Does the Agenda retroactively make the Look more interesting?
- Does each layer create a “but” or “therefore” for the next interaction?
- Can the layer be read in under ten seconds?
- Can layer four turn a sympathetic character into a terrifying Antagonist?

### Established characters and cards

#### Margot the Barkeep

- **Look:** Mid-50s, wiping the same glass, eyes on the door; Wary (+1), Defense 8.
- **Knack:** Answers one question honestly but minimally per session.
- **Profession:** Ex-courier who ran routes for the disgraced noble house.
- **Trauma/Loyalties:** Owes the courier's guild; its collector arrives tonight.
- **Secret/Agenda:** The sigil on the letter is hers. She is the hidden heir of the noble house.
- **Fulfillment paths:** Protect her secret to gain a permanent ally, or leverage it to inflict a Blackmail Escalation and gain two Ability cards. She never forgives the leverage path.

#### The Drowned Courier

An optional messenger encounter from an earlier draft, no longer the fixed spine of Stage 2.

#### The Disgraced Knight

A Motive card. Its trigger is the appearance of a noble sigil, which the player may use to reveal it. The agenda is to deliver the letter and restore the character's name. It conflicts with guild, courier-death, and anti-house agendas. Its Fulfilled side cancels one Antagonist Escalation during the finale.

#### Oathkeeper

**Weapon · Steel · Mythical ◆◆◆**
+2 at all times; once per game, treat one failed roll as 10+.

#### The Greymaw Pack

An example Wolf Spirits summon. These are temporary characters. A failed use leaves the memory: “It remembers your scent.”

## 5. Core Resolution

Every situation uses the same mechanic:

> **Commit cards, roll 2d6, read the band.**

Any approach may be attempted bare. A Requires line grants a bonus; it is never a gate.

Base Difficulty is 8. It increases by 1 from Stage 4 and by another 1 at the Ordeal, reaching 10 at Stage 6. Disposition modifiers may also apply.

### Working band interpretation

At Difficulty **D**:

- **D−2 or less:** Failure
- **D−1 through D+1:** Success with cost
- **D+2 or more:** Full success

This produces the authored bands at each standard Difficulty:

| Difficulty | Failure | Success with cost | Full success |
|---|---|---|---|
| 8 | 6− | 7–9 | 10+ |
| 9 | 7− | 8–10 | 11+ |
| 10 | 8− | 9–11 | 12+ |

### Outcomes

- **Any success:** Draw one Rare card, with a maximum of one Rare earned per stage.
- **Success with cost:** Draw an Event card and apply it. If a Right Tool was committed, treat the result as a full success instead.
- **Failure:** Lose the committed hand card, apply the Failure Event, attach an Escalation to the most-involved character, and advance Doom by 1.

### The six tags

Steel · Words · Shadow · Lore · Coin · Wild

Every player card prints one tag. Tags replace stats: a character's capabilities live in their hand, not on a sheet.

### Right Tool

Committing a card whose tag matches a Requires tag gives +2 instead of the normal +1. A Right Tool also makes a success-with-cost result count as a full success. Failure remains possible only in the failure band.

## 6. Player Cards

All player cards share one pool with three types and three rarities.

- **Types:** Abilities, Items, Weapons. Types provide flavor.
- **Tags:** Steel, Words, Shadow, Lore, Coin, Wild. Tags provide mechanics.
- **Rarities:** Common ◆, Rare ◆◆, Mythical ◆◆◆. Rarity establishes the power ceiling.

### Card anatomy

**Name — Type · Tag · Rarity — one-sentence effect — flavor line**

There is no keyword vocabulary. Effects are plain sentences interpreted by the table.

### Effect-writing laws

1. Use one sentence only. If an effect needs two sentences, make two cards.
2. Resolve through the core loop or state the exception plainly, such as “counts as Right Tool,” “once per game,” or “Summon:”.
3. No card may require another specific card to exist.

### Acquisition and pacing

- Each player starts with two Commons.
- A success allows a Rare draw, with a maximum of one Rare earned per stage.
- Mythicals are exceptional rewards for major story milestones, such as a fulfilled Agenda; draw two and keep one.
- Trading between players is free.

The playtest hand decks contain 20 cards each: 20 Commons, 20 Rares, and 20 Mythicals. Commons are everyday tools and imperfect gear; Rares offer distinctive weapons, summons, abilities, and items; Mythicals are exceptional, story-shaping versions of those effects.

## 7. The Draw Law

> **World draws are blind and shared. Personal draws are made from the relevant hand deck.**

- **Blind and shared:** Stage cards, Environment cards, Events, and Escalations.
- **Hand cards:** Start with two Commons; success allows a Rare draw; major milestones can award Mythicals.
- **3-pick-1:** Motives.

An optional variant splits personal cards into Ability, Item, and Weapon piles, adding a “which pile?” decision. Test the unified pool first.

## 8. Events, Escalations, and Doom

One Event deck of approximately 30 cards provides the game's voice.

- **Act-break Events:** Drawn when entering Stages 3–8. They move the world and include the mandatory Stage 6 event, The Turn.
- **Failure Events:** Drawn on failed challenge rolls.
- **Escalations:** Face-up attachments to characters. They are the physical record of harm and impose penalties while attached. At The Turn, they become the Antagonist's power.

### The Turn

At Stage 6, count Escalations on all characters: NPCs, players, and summons.

- The character with the most Escalations becomes the Antagonist.
- On a tie, the character with the most revealed layers turns.
- If no character has an Escalation, the character with the fewest revealed layers turns: “the one nobody bothered to know.”
- The Turn always resolves at every player count, including solo.

Each Antagonist Escalation adds +1 to finale Difficulty.

A player character who turns is not eliminated. Their Agenda flips openly, and they play the finale as the villain.

Summons with Escalations do not fade at the end of the stage. They return to the world: “It remembers being bound.”

### Injury

A failed scene may attach an Injury Escalation:

> **Injured:** −1 to all rolls until a recovery scene.

### Doom

Doom is the game's only clock. Its track has eight spaces and advances on failed challenge rolls.

If Doom reaches its maximum before Stage 8, flip Stage 8 to its back side, **The Fall**, and play a tragedy ending. Players still complete a story; losing never wastes the session.

## 9. Player Agendas: Motive Cards

At setup, each player draws three Motives, keeps one, and places the rejects on the bottom of the deck. Motives are secret and double-sided.

### Hidden side

- **Call script:** A short, first-person reason for embarking on the journey, read aloud during Stage 2 without exposing the rest of the hidden Agenda.
- **Trigger:** Category-based and optional; the player “may reveal.”
- **Reveal text:** Short, sayable dialogue—a script, not an improvisation prompt.
- **Boon:** A reward on reveal, such as +1 to a roll or a card draw.
- **Conflict tags:** The Agenda families this Motive clashes with.
- **Fulfillment condition:** A concrete story state the table can judge.
- **Introductory icon:** Optional beginner marking; introductory Motives have no conflict tags.

### Fulfilled side

When the table agrees the Agenda happened, flip the card. The back contains a named Resolve power worth approximately +2 at finale scale, plus flavor text. Examples include canceling one Antagonist Escalation or rerolling one failed finale roll.

### Agenda disputes

When two revealed Agendas clash over a party decision, each side commits cards and makes an opposed 2d6 roll. The higher result wins. The loser gains an Escalation and an Ability card: conflict is rewarded but dangerous.

Only one Agenda dispute may occur per stage. Resolve it mechanically, then move on.

No Agenda may instruct harm to the party's survival.

A blocked Agenda still grants +1 finale power: “the pain taught you something.” Un-triggered Motives are narrated during the epilogue. No Agenda is wasted.

## 10. Finale: The Change

The finale has three beats:

1. **The Approach**
2. **The Clash**
3. **The Choice**

The party rolls once per beat. Resolve powers and Mythical cards fire. The Antagonist, including a villain player character, spends Escalations for +1 per beat.

**Finale Difficulty:** 10 + the Antagonist's Escalations.

Party power comes from 2d6, Rare cards worth approximately +2–3, fulfilled Agenda Resolve powers worth +2 each, and Mythical cards. One fulfilled Agenda should leave the party just short; two or three should produce an earned climax.

The finale is a tug-of-war between accumulated harm and accumulated meaning. Read the ending from the cards on the table; dice execute the verdict rather than replacing it. The great relic weapon is earned by completing an arc, not bought.

After the final beat, each player answers the epilogue prompt:

> Tell the table one thing your character carries home.

## 11. Environment Cards

The digital playtest prototype uses two 15-card decks: **Environment: Setting** and **Environment: Feature**. Draw one card blind from each and combine them into a shared environment. The Setting paints a vivid, broad picture of a place; the Feature adds something specific, such as the people who live there, a custom, a landmark, or an unusual presence. These decks are used throughout the journey, with no threshold-based switch.

Environment cards create atmosphere and invite the players to imagine the rest of the place. They do not add difficulty modifiers or local rules. Features should combine freely with any Setting; there is no creature deck.

## 12. Creatures: Summons Only

Creatures exist only when a story invokes them. There is no creature deck or wandering-monster ecology.

Ability cards with “Summon:” text create temporary characters.

- Limit: one summon per player per stage.
- The Ability card is spent.
- The summon remains for the stage and has a standing effect: once per stage, it counts as Right Tool on its tag without an additional commit.
- Each summon has a Nature line.
- Violating its Nature causes an Escalation. It then remains in the world and is eligible for The Turn.

A wronged summon is a first-class emergent Antagonist. Mythical summons, such as an ancestral wolf-spirit earned through a fulfilled arc, are permanent and have a once-per-game effect.

## 13. Player-Count Scaling

Design and balance for 2–4 players.

- **Solo:** Fully supported. Only NPCs and summons can turn.
- **5–8 players:** Supported variant. Require more total committed cards per situation rather than harder dice.
- Beyond six players, consider two or three shared party hands.
- Use a rotating Lead who rolls for the group.

Do not promise perfect balance at eight players; promise that the game works.

## 14. Robustness Checklist

Apply these questions to every card:

1. Does this card fully function if every other deck were removed?
2. Are all cross-references optional and category-based rather than dependent on a named card?
3. Could a new player resolve this card correctly, without table discussion, in under ten seconds?
4. Does it work identically at 1, 4, and 8 players?
5. What does the solo player do here? If it needs a house rule, rewrite the card.

## 15. Explicitly Rejected

Do not reintroduce:

- Player stats, character sheets, or classes
- A Story Points economy
- Scrutiny tokens or player-chosen layer probing
- Per-layer reveal costs or difficulties
- Keyword effect vocabulary such as Anchor, Shield, Peek, Dig, Salvage, or Once
- Dark Potential card seeding or any hidden setup insertion
- Creature decks or wandering-monster ecology
- Grudge tokens; Escalation cards hold this state physically
- Fixed option menus such as “A) fight, B) flee”
- “Why are you here?” open-improvisation prompts
- Points-gated progression
- Selectable or shared-curated Stage and Environment draws
- A GM or GM-tools framing for the base pitch

Progression is simply: finish the stage, then the next stage happens.

## 16. Component Summary

The full vision contains approximately 300–350 cards.

| Component | Count | Notes |
|---|---:|---|
| Stage decks | 80 in the prototype; 80–96 base target | Eight decks of 10 cards in the prototype; 10–12 per deck in the base game, 160 in deluxe. |
| Environment decks | 40 in the prototype | 20 Settings and 20 Features; draw one from each for a shared environment. |
| Authored cast | Approximately 56 | About 14 characters with four layers each. |
| Generative NPC pools | Approximately 40 | Optional Look, Trauma, and Agenda draws. |
| Motive deck | Approximately 20 | Double-sided; roughly one-third beginner-marked. |
| Common hand cards | 20 | Everyday tools and imperfect gear. |
| Rare hand cards | 20 | Weapons, summons, abilities, and rare items; at most one earned per stage. |
| Mythical hand cards | 20 | Exceptional, story-shaping items and abilities earned at milestones. |
| Event deck | Approximately 30 | Act-breaks, Failure Events, and Escalations; includes The Turn. |
| Other components | — | Two six-sided dice, eight-space Doom track, and Escalation tokens. |

## 17. Draft Stage 1 Deck: The Ordinary World

Each of the ten Stage 1 cards introduces the setting through one environmental occurrence with clear, impersonal wrongness that causes one specific incident for a single generated character. The character is an incidental victim, never chosen or personally targeted by the occurrence. Give the character a name and one memorable detail; carry that same character into Stage 2. The featured character asks for one specific action. Resolve the challenge with one roll and use the card's success or failure text for the immediate outcome. The featured person briefly offers what they can when requesting help and personally grants that reward on success; one player draws a Rare card. On failure, apply a final consequence such as a death or destroyed property; the outcome must not leave anyone trapped, missing, awaiting treatment, or otherwise requiring another scene before Stage 2. Failure also follows the standard hand-card rules. End with the featured person's unease about the incident, without explaining the larger pattern or introducing another task.

**On entering:** Draw one card from each Environment deck and reveal the Look layers of all characters present. This is free.

**Exit:** After resolving the challenge, the featured character is the group's connection to Stage 2: they bring the randomly drawn Call and reveal that the incident was part of a larger pattern. The Stage 1 result can affect their mood, but does not determine which Stage 2 card is drawn.

The ten openings are **Forest Fire**, **Heavy Snow**, **The Rising River**, **The Red Fog**, **The Locust Sky**, **The Earth Tremor**, **The Long Night**, **The Howling Pack**, **The Sleeping Village**, and **The Whispering Rain**. Full card text is in `data/decks/01-the-ordinary-world.csv`; detailed writing guidance is in `STAGE_1_DESIGN.md`.

## 18. Draft Stage 2 Deck: The Call to Adventure

Stage 2 is a random Call to Adventure that reframes any Stage 1 incident without assuming its outcome. The featured Stage 1 character uses generic language such as “strange incidents like these,” explains that these incidents have become more frequent ever since a particular event or change, and speculates about the connection in their own words rather than through narrator-labeled theories. They acknowledge the players' Stage 1 intervention without assuming its outcome, then make a desperate plea because they now believe the players may be willing and capable of addressing the larger problem. They ask the players to investigate the suspected source but do not join the journey. Each gives a concrete reason to remain behind. Any Stage 1 card can lead into any Stage 2 card, and the ten cards do not share a fixed place or cause.

**On entering:** Reveal no additional character layers.

**The Call:** The request cannot be refused. Refusal advances Doom by 1, and the party still proceeds toward the call. After the featured person makes the request, each player in turn reads their Motive's Call script aloud, establishing why their character embarks on the journey.

**Transition:** Stage 2 has no challenge roll or outcome text. After the Call scripts are read, proceed to Stage 3.

The ten calls are **The Relit Beacon**, **The Road Through the Hill**, **Where the River Turned**, **The Opened Ice House**, **The Empty Barrow**, **The Thirteenth Bell**, **The Surveyor's Map**, **The Sleeping Beast**, **The Glass Rain**, and **The Merchant's Black Seeds**. Full card text is in `data/decks/02-the-call-to-adventure.csv`.

## 19. Rules Decisions Still to Confirm

1. **Counter-probing:** The original failure text allows the most-involved character to counter-probe a player's hidden layers. This conflicts with the rejection of player-chosen layer probing. The current recommendation is to remove counter-probing and keep all layer revelation on the stage clock.
2. **Final Turn tie:** “Most Escalations, then most revealed layers” can still produce a tie. A final deterministic tie-break is needed so The Turn always resolves without negotiation.
3. **Antagonist Escalations:** Confirm whether Escalations are spent during the finale, remain as a static Difficulty increase, or do both without being double-counted.

## 20. Open Work

1. ~~Draft Stage 1 and Stage 2 deck contents.~~ Ten-card drafts are in the corresponding CSV decks; playtesting and revision remain.
2. Build the approximately 14-character cast conflict web, including archetypes, layers, Knacks, Echo categories, foil pairs, and likely Antagonist paths.
3. Write the Event deck: act-breaks for Stages 3–8, approximately 15 Failure Events, and approximately six Escalation types.
4. Expand the hand-card pools with more items by tag, 10–12 summons, and additional Mythical cards spanning all three types.
5. Write 20 Motive cards with triggers, reveal scripts, conflict tags, fulfillment conditions, and Resolve backs.
6. Write the one-page rulebook.
7. Build an index-card playtest kit and run at least 20 sessions of blind deck draws. Tune Doom, finale math, rare pacing, and tag distribution.
8. Prepare the art and manufacturing plan: deluxe Stage depth, Mythical foils, and the deck-box layout.

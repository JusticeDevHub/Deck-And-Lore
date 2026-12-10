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

**Digital playtest prototype:** Use eight Stage decks of 10 cards each and two Environment decks of 15 cards each: **Known Lands** before the threshold and **The Wilds** from Stage 3 onward. This is a 110-card, 10-deck starting set; counts and content are provisional for tuning.

| # | Stage | Reveal on entry | Function |
|---|---|---|---|
| 1 | The Ordinary World | Look layer, free | Establishes the scene; draw an Environment card. |
| 2 | The Call to Adventure | None | The Call cannot be refused. Refusal advances Doom, but the Call still happens. |
| 3 | The Mentor & The Threshold | Profession layer | A Mentor NPC grants a shared ability; the Environment deck shifts to “wild.” |
| 4 | The Road of Trials | None | All probes and situations gain +1 Difficulty from this stage onward. |
| 5 | The Discovery | Trauma layer | The situation reframes the quest; one player chooses who must reveal a Motive. |
| 6 | The Ordeal | Agenda layer and The Turn | Reveal all remaining Motives. The most-Escalated character becomes the Antagonist. |
| 7 | The Road Back | None | Escalations are hot: partial successes also draw Events. |
| 8 | The Change | None | Play the three-beat finale and epilogue. If Doom is maxed, use the back side: The Fall. |

### Stage card anatomy

- Setting
- Present: which characters appear
- On entering: which layer, if any, is revealed
- Situation and its Requires line or lines
- Exit condition: resolve the situation with one challenge roll, then proceed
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

A Stage 2 Call card and the quest's recurring spine: a body and a sealed letter bearing a noble sigil.

#### The Disgraced Knight

A Motive card. Its trigger is the appearance of a noble sigil, which the player may use to reveal it. The agenda is to deliver the letter and restore the character's name. It conflicts with guild, courier-death, and anti-house agendas. Its Fulfilled side cancels one Antagonist Escalation during the finale.

#### Oathkeeper

**Weapon · Steel · Relic ◆◆◆**  
+2 at all times; once per game, treat one failed roll as 10+.

#### The Greymaw Pack

An example Wolf Spirits summon. These are temporary characters. A failed use leaves the memory: “It remembers your scent.”

## 5. Core Resolution

Every situation uses the same mechanic:

> **Commit cards, roll 2d6, read the band.**

Any approach may be attempted bare. A Requires line grants a bonus; it is never a gate.

Base Difficulty is 8. It increases by 1 from Stage 4 and by another 1 at the Ordeal, reaching 10 at Stage 6. Disposition and Environment modifiers may also apply.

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

- **Full success:** Draw one common item through 3-pick-1.
- **Success with cost:** Draw an Event card and apply it. If a Right Tool was committed, treat the result as a full success instead.
- **Failure:** Apply the Failure Event, attach an Escalation to the most-involved character, and advance Doom by 1.

### The six tags

Steel · Words · Shadow · Lore · Coin · Wild

Every player card prints one tag. Tags replace stats: a character's capabilities live in their hand, not on a sheet.

### Right Tool

Committing a card whose tag matches a Requires tag gives +2 instead of the normal +1. A Right Tool also makes a success-with-cost result count as a full success. Failure remains possible only in the failure band.

## 6. Player Cards

All player cards share one pool with three types and three rarities.

- **Types:** Abilities, Items, Weapons. Types provide flavor.
- **Tags:** Steel, Words, Shadow, Lore, Coin, Wild. Tags provide mechanics.
- **Rarities:** Common ◆, Rare ◆◆, Relic ◆◆◆. Rarity establishes the power ceiling.

### Card anatomy

**Name — Type · Tag · Rarity — one-sentence effect — flavor line**

There is no keyword vocabulary. Effects are plain sentences interpreted by the table.

### Effect-writing laws

1. Use one sentence only. If an effect needs two sentences, make two cards.
2. Resolve through the core loop or state the exception plainly, such as “counts as Right Tool,” “once per game,” or “Summon:”.
3. No card may require another specific card to exist.

### Acquisition and pacing

- Each player starts with two commons.
- Commons flow from full successes.
- Rares are milestone-earned, with a maximum of one per stage. Sources include clean exits, won Agenda disputes, fully revealed stacks, and allied NPC gifts.
- Relics are earned only through fulfilled Agendas. Draw two and keep one; the table helps interpret the match.
- Trading between players is free.

Target composition is approximately 40 commons, 20 rares, and 12 relics. Commons have rough tag parity, skewed slightly against the journey's demands. Relics span all three types and count as wild tag.

## 7. The Draw Law

> **World draws are blind and shared. Personal draws are 3-pick-1, with rejects placed on the bottom of the deck.**

- **Blind and shared:** Stage cards, Environment cards, Events, and Escalations.
- **3-pick-1:** Items and Motives.
- **2-pick-1:** Relics.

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

The party rolls once per beat. Resolve powers and relics fire. The Antagonist, including a villain player character, spends Escalations for +1 per beat.

**Finale Difficulty:** 10 + the Antagonist's Escalations.

Party power comes from 2d6, rare cards worth approximately +2–3, fulfilled Agenda Resolve powers worth +2 each, and relics. One fulfilled Agenda should leave the party just short; two or three should produce an earned climax.

The finale is a tug-of-war between accumulated harm and accumulated meaning. Read the ending from the cards on the table; dice execute the verdict rather than replacing it. The great relic weapon is earned by completing an arc, not bought.

After the final beat, each player answers the epilogue prompt:

> Tell the table one thing your character carries home.

## 11. Environment Cards

The digital playtest prototype splits environments into two 15-card decks. **Known Lands** covers the more peaceful, familiar places before crossing the threshold (Stages 1–2); **The Wilds** covers dramatic, dangerous places from Stage 3 onward. Draw one environment blind and share it with the table at stage entry. These prototype names and counts are provisional.

Each Environment may contain:

- **Atmosphere:** Tag Difficulty shifts, such as “Exposed: Shadow +1.”
- **Feature:** A fiction hook, such as a worn milestone that Lore may read.
- **Spirit of the place:** A local rule, such as “The first Summon played here gains +1.”

Environments should remain load-bearing through people, weather, and old stones—not monsters. There is no creature deck.

## 12. Creatures: Summons Only

Creatures exist only when a story invokes them. There is no creature deck or wandering-monster ecology.

Ability cards with “Summon:” text create temporary characters.

- Limit: one summon per player per stage.
- The Ability card is spent.
- The summon remains for the stage and has a standing effect: once per stage, it counts as Right Tool on its tag without an additional commit.
- Each summon has a Nature line.
- Violating its Nature causes an Escalation. It then remains in the world and is eligible for The Turn.

A wronged summon is a first-class emergent Antagonist. Relic summons, such as an ancestral wolf-spirit earned through a fulfilled arc, are permanent and have a once-per-game effect.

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
| Environment decks | 30 in the prototype | 15 Known Lands and 15 The Wilds; shared blind draws. |
| Authored cast | Approximately 56 | About 14 characters with four layers each. |
| Generative NPC pools | Approximately 40 | Optional Look, Trauma, and Agenda draws. |
| Motive deck | Approximately 20 | Double-sided; roughly one-third beginner-marked. |
| Personal commons | 40 | Abilities, Items, and Weapons. |
| Personal rares | 20 | Maximum one earned per stage. |
| Personal relics | 12 | Earned through fulfilled Agendas. |
| Event deck | Approximately 30 | Act-breaks, Failure Events, and Escalations; includes The Turn. |
| Other components | — | Two six-sided dice, eight-space Doom track, and Escalation tokens. |

## 17. Draft Stage 1 Deck: The Ordinary World

### Shared rules text

**On entering:** Draw one Environment card. Reveal the Look layers of all characters present. This is free.

**Requires:** Listed tags grant the Right Tool bonus; they never prevent another approach.

**Exit:** Resolve the situation with one challenge roll, then proceed to Stage 2.

Supporting-role names are provisional until the fixed cast conflict web is complete.

### 1. The Glass That Never Dries

**Setting:** Closing time at Margot's inn. Rain ticks against the shutters.  
**Present:** Margot, the guild collector.  
**Situation:** The collector pours clipped coins onto the bar and demands the difference before anyone leaves.  
**Requires:** Words or Coin.  
**Echo:** One player with a **Debt or Secrets** Motive may reveal it.

### 2. The Broken Market Bell

**Setting:** Morning market beneath the town's cracked bell.  
**Present:** The watch captain, the blacksmith.  
**Situation:** The bell breaks loose, pinning a stallkeeper beneath its timber mount as the crowd surges.  
**Requires:** Steel or Wild.  
**Echo:** One player with a **Protection or Justice** Motive may reveal it.

### 3. The Last Ferry

**Setting:** The dusk crossing, loaded with winter stores.  
**Present:** The ferryman, the young thief.  
**Situation:** A frayed cable parts; the ferry swings toward the weir while a strongbox slides toward the water.  
**Requires:** Wild or Steel.  
**Echo:** One player with a **Debt or Protection** Motive may reveal it.

### 4. The Reversed Boundary Stone

**Setting:** The village shrine, where two families have brought harvest oaths.  
**Present:** The shrine keeper, the traveling scholar.  
**Situation:** A boundary stone stands between their offerings, freshly uprooted and reversed; each family claims it proves ownership.  
**Requires:** Lore or Words.  
**Echo:** One player with a **Justice or Secrets** Motive may reveal it.

### 5. The Sword Before the Plow

**Setting:** The smithy during the noon rush.  
**Present:** The blacksmith, the watch captain.  
**Situation:** The blacksmith has forged a fine sword for the captain, but the farmer whose plow was promised a month ago has just returned.  
**Requires:** Steel or Words.  
**Echo:** One player with a **Duty or Justice** Motive may reveal it.

### 6. The Missing Household

**Setting:** A public reading of the winter census outside the guildhall.  
**Present:** The guild collector, the traveling scholar.  
**Situation:** A household has been left off the grain roll; the clerk offers to restore it if someone first pays its arrears.  
**Requires:** Coin or Lore.  
**Echo:** One player with a **Debt or Justice** Motive may reveal it.

### 7. The Unclaimed Coat

**Setting:** Margot's taproom after a merchants' supper.  
**Present:** Margot, the young thief.  
**Situation:** A merchant leaves wearing the wrong coat; the remaining coat holds private letters and a child's glove, and its owner demands a public search.  
**Requires:** Shadow or Words.  
**Echo:** One player with a **Secrets or Protection** Motive may reveal it.

### 8. The Millrace

**Setting:** The mill above a flooded herb garden.  
**Present:** The miller, the herbalist.  
**Situation:** The mill wheel will not stop, and its belt is dragging the herbalist's drying racks toward the race.  
**Requires:** Wild or Steel.  
**Echo:** One player with a **Protection or Duty** Motive may reveal it.

### 9. The Dog Beneath the Altar

**Setting:** Evening prayer at the shrine.  
**Present:** The shrine keeper, the watch captain.  
**Situation:** A frightened dog crouches beneath the altar with a stolen purse; its owner is absent, and the purse's owner demands immediate punishment.  
**Requires:** Wild or Words.  
**Echo:** One player with a **Justice or Protection** Motive may reveal it.

### 10. Supper for Twelve

**Setting:** Margot's inn, where a wedding feast has taken shelter from its flooded hall.  
**Present:** Margot, the shrine keeper, the guild collector.  
**Situation:** There are places for eight and guests for twelve, and both families expect the collector's empty chair to belong to them.  
**Requires:** Words or Coin.  
**Echo:** One player with a **Family or Debt** Motive may reveal it.

## 18. Draft Stage 2 Deck: The Call to Adventure

All Stage 2 variants preserve the drowned courier and sealed noble letter as the shared story spine. This ensures that Margot's sigil and the Disgraced Knight Motive remain relevant in every session.

### Shared connective line

> The ordinary world gives way.

### Shared rules text

**On entering:** Reveal no additional character layers.

**The Call:** The drowned courier carries a sealed letter bearing a noble sigil. Its destination is plainly written. Deliver it. This Call cannot be refused: refusal advances Doom by 1, and the party must still follow the letter's road.

**Exit:** Resolve the situation with one challenge roll. Whatever the result, the party proceeds with the letter.

### 1. The Drowned Courier

**Setting:** The riverbank at dawn, where a body has caught in the reeds.  
**Present:** The ferryman, the watch captain.  
**Situation:** The captain orders the body and letter taken to the guildhall as evidence while the current begins stripping away the bank.  
**Requires:** Words or Wild.  
**Echo:** One player with a **Duty or Secrets** Motive may reveal it.

### 2. The Empty Saddle

**Setting:** The courier's sweating horse stands beside the road; its rider lies beneath it, one boot caught in a stirrup.  
**Present:** The blacksmith, the young thief.  
**Situation:** The horse bolts whenever anyone approaches, and the courier's sealed letter case is still strapped to the saddle.  
**Requires:** Wild or Shadow.  
**Echo:** One player with a **Protection or Freedom** Motive may reveal it.

### 3. The Toll of the Dead

**Setting:** The old bridge, where an impromptu funeral party has stopped.  
**Present:** The guild collector, the ferryman.  
**Situation:** The collector claims the courier's possessions against an unpaid debt and holds out a hand for the letter.  
**Requires:** Coin or Words.  
**Echo:** One player with a **Debt or Duty** Motive may reveal it.

### 4. Ink in the Rain

**Setting:** An open road beneath a downpour, the courier's body sheltered under a tilted cart.  
**Present:** The traveling scholar, the shrine keeper.  
**Situation:** Rain threatens the courier's other deliveries while the surrounding travelers demand to know whether their own letters died with him.  
**Requires:** Lore or Shadow.  
**Echo:** One player with a **Knowledge or Duty** Motive may reveal it.

### 5. The Wake at Margot's Inn

**Setting:** The courier lies beneath a clean sheet while neighbors bring candles and weak beer.  
**Present:** Margot, the guild collector.  
**Situation:** A drunken mourner recognizes the noble sigil and loudly toasts the house's return, turning the wake into an argument.  
**Requires:** Words or Shadow.  
**Echo:** One player with a **Secrets or Duty** Motive may reveal it.

### 6. A Knock After Closing

**Setting:** Margot's darkened inn, hours after the last customers left.  
**Present:** Margot, the watch captain.  
**Situation:** Children leave the courier's body on the doorstep; the captain orders the doors opened, and someone inside bolts them.  
**Requires:** Shadow or Words.  
**Echo:** One player with a **Protection or Duty** Motive may reveal it.

### 7. The Procession at the Gate

**Setting:** Market Street, rapidly filling with mourners.  
**Present:** The shrine keeper, the watch captain.  
**Situation:** Mourners carry the body toward the shrine while the captain orders closed the gate leading toward the letter's destination.  
**Requires:** Words or Steel.  
**Echo:** One player with a **Duty or Freedom** Motive may reveal it.

### 8. The Other Envelope

**Setting:** The guildhall steps, where the courier's belongings are laid out beneath an oilcloth.  
**Present:** The traveling scholar, the guild collector.  
**Situation:** A second envelope slips from the courier's boot, unsealed and addressed only to “the heir”; everyone sees it before the scholar can cover it.  
**Requires:** Lore or Shadow.  
**Echo:** One player with a **Secrets or Knowledge** Motive may reveal it.

### 9. The Ferryman's Recognition

**Setting:** The ferry landing, with the river rising against its pilings.  
**Present:** The ferryman, the shrine keeper.  
**Situation:** The ferryman recognizes the courier as someone who once saved his life and refuses to move the body until proper burial rites are promised.  
**Requires:** Wild or Words.  
**Echo:** One player with a **Duty or Debt** Motive may reveal it.

### 10. The Sigil Recognized

**Setting:** The town gate, where the courier's letter is being entered in the watch ledger.  
**Present:** Margot, the watch captain, the guild collector.  
**Situation:** Margot sees the sigil and drops her glass; the captain orders everyone searched as the collector reaches for the letter.  
**Requires:** Shadow or Words.  
**Echo:** One player with a **Secrets or Family** Motive may reveal it.

## 19. Rules Decisions Still to Confirm

1. **Counter-probing:** The original failure text allows the most-involved character to counter-probe a player's hidden layers. This conflicts with the rejection of player-chosen layer probing. The current recommendation is to remove counter-probing and keep all layer revelation on the stage clock.
2. **Final Turn tie:** “Most Escalations, then most revealed layers” can still produce a tie. A final deterministic tie-break is needed so The Turn always resolves without negotiation.
3. **Antagonist Escalations:** Confirm whether Escalations are spent during the finale, remain as a static Difficulty increase, or do both without being double-counted.

## 20. Open Work

1. ~~Draft Stage 1 and Stage 2 deck contents.~~ Initial ten-card drafts are included above; playtesting and revision remain.
2. Build the approximately 14-character cast conflict web, including archetypes, layers, Knacks, Echo categories, foil pairs, and likely Antagonist paths.
3. Write the Event deck: act-breaks for Stages 3–8, approximately 15 Failure Events, and approximately six Escalation types.
4. Create item lists by tag, 10–12 summons, and 12 relics spanning all three types.
5. Write 20 Motive cards with triggers, reveal scripts, conflict tags, fulfillment conditions, and Resolve backs.
6. Write the one-page rulebook.
7. Build an index-card playtest kit and run at least 20 sessions of blind deck draws. Tune Doom, finale math, rare pacing, and tag distribution.
8. Prepare the art and manufacturing plan: deluxe Stage depth, relic foils, and the eight-deck box-insert layout.

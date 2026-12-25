# Deck and Lore — Game Design (Twelve-Stage Model, v2.0)

**Status:** Legacy twelve-stage design reference — design v2.0  
**Original design date:** 2026-12-15  
**Format:** GM-less cooperative storytelling card game  
**Players:** 1–8; designed for 2–4, with solo supported  
**Session length:** 40–60 minutes target; timing for twelve stages is unverified  
**Intended release:** Kickstarter

> **Scope and currency:** This document is the consolidated v2.0 specification for the **twelve-stage story model**, not the current default game in the app. In the current playtester, **Deck & Lore** is the Story Sentence main game and **Prototype 1** enables a broader supporting-deck pool; the 12 legacy Stage CSVs remain in `data/decks/` with `enabled: false`. For current games, deck lists, controls, and counts, see [readme.md](readme.md).
>
> **Related design documents:**
> - [STAGE_1_DESIGN.md](STAGE_1_DESIGN.md) — Stage 1 card-writing rules and template
> - [STAGE_3_DESIGN.md](STAGE_3_DESIGN.md) — Stage 3 card-writing rules and template
> - [STORY_ENGINE_IDEAS.md](STORY_ENGINE_IDEAS.md) — exploratory rationale behind the twelve-stage story engine

## 1. Pitch

Deck and Lore is a tarot- and oracle-inspired storytelling game in which independently drawn cards, generated characters, and player interpretation produce a complete hero's journey. The world has a fantasy-adventure flavor, with no dungeon master, character sheets, or stats.

Every session generates a different cast. An unusual environmental incident harms an ordinary person, a local plea draws the players into a larger disturbance, and a Motive-driven antagonist emerges from the characters created during play. The cards provide story anchors; the players connect them into a coherent narrative.

## 2. Design pillars

1. **No GM.** Cards provide narration, instructions, challenges, and sayable scripts.
2. **Story generation over simulation.** The game creates dramatic situations rather than modeling a complete world.
3. **Beginner-first.** Ordered encounter scripts and read-aloud text make play possible without improvisation expertise.
4. **Generated cast.** Characters are assembled during play from Identity, Stage Role, Motive, and Escalations.
5. **The villain is made, not dealt.** Setup contains no secretly chosen antagonist or canonical hidden plot.
6. **Fail forward.** Outcomes change the story's cost and direction without stopping the journey.
7. **Interpretation is content.** Independent draws create juxtapositions; players create causal and emotional connections.
8. **Sympathetic antagonists.** A Motive explains the antagonist, a deliberate double-down condemns their actions, and a redeeming factor leaves room for change.

## 3. The twelve-stage journey

The target structure is twelve stages. Each stage has a distinct narrative function and supplies one part of the story.

| # | Stage | Function |
|---:|---|---|
| 1 | **The Incident** | An unusual environmental occurrence harms an ordinary local. The players intervene, and the local rewards success with a Rare draw. |
| 2 | **The Call** | The same local acknowledges the intervention, reveals a growing pattern, offers a trailhead, and asks for help while remaining behind. Generate a Destination from the Stage 2 landmark and two Environment cards, then each player reads a Motive Call script. |
| 3 | **The Mentor and the Road** | Resolve a Road Challenge on the way to the Stage 2 destination. A powerful Mentor recognizes the shared journey, offers guidance about that destination, grants a Mythical draw, and departs. |
| 4 | **The Threshold** | The party crosses into a different space: another country, an enchanted region, a hidden society, or territory where old assumptions no longer apply. |
| 5 | **The First Trial** | An NPC and challenge provide the first substantial piece of the truth. |
| 6 | **The Second Trial** | Another NPC and challenge complicate that truth, demand a price, or reveal the cost of the apparent solution. |
| 7 | **The Revelation** | The antagonist and their Motive are revealed. Their connection to the disturbance becomes clear, and they double down despite knowing the harm. |
| 8 | **The Ordeal** | A major group challenge demonstrates the antagonist's power and the cost of opposing them. The party loses ground or learns that its current approach is insufficient. |
| 9 | **The Transformation** | The group changes in response. Motives, relationships, powers, or assumptions gain a new form with a concrete mechanical effect. |
| 10 | **The Confrontation** | The party confronts the antagonist and may defeat, redeem, or otherwise stop them. |
| 11 | **The Restoration** | The party addresses what the antagonist set in motion. Stopping the antagonist and repairing the world are separate decisions. |
| 12 | **The Return** | The party returns to the ordinary world and describes what each character carries home. |

### Original v2.0 prototype status (as of 2026-12-15)

At the v2.0 snapshot, all twelve Stage decks had playable drafts, with Stages 4–12 still early drafts requiring playtesting and refinement.

The v2.0 baseline library contained twelve Stage decks of 10 cards each, a 10-card Road Challenge deck, two Environment decks of 10 cards each, and three hand-card decks of 20 cards each: **210 cards in 18 decks**. Later commits added further supporting CSVs to the repository; see [readme.md](readme.md#prototype-1-csv-inventory) for current inventory and enabled counts.

## 4. Ordered encounter scripts

Read every Stage card from top to bottom in the order players resolve it.

A Stage card presents, as applicable:

1. The current scene.
2. Any supporting-deck draw.
3. Character generation.
4. Destination generation.
5. The encounter.
6. The challenge and roll.
7. The appropriate outcome.
8. Guidance, rewards, and transition text.

This list is an inventory of possible elements, not a required sequence. The printed card controls when each element appears.

A controlling Stage card may instruct the players to draw from a supporting deck. Supporting cards remain independent and contain no instructions for future draws.

**Stage 3 example:** The Stage 3 Mentor card instructs the party to travel toward the destination generated in Stage 2 and draw and resolve a Road Challenge. The Road Challenge card contains only its own situation and outcomes. After resolving it, the players continue reading the Stage 3 card to Generate the Mentor, receive guidance about the same destination, and resolve the Mentor's gift and departure.

## 5. Generated characters

Every important character is assembled during play:

> **Character = Identity + Stage Role + Motive + Escalations**

### Identity

An Identity card provides public personality rather than a fixed story role:

- Name
- Appearance
- Manner or personality
- A small Knack or memorable detail
- Optionally, a redeeming virtue

Identity cards avoid mandatory professions when a Stage card already supplies the role.

### Stage Role

The Stage card defines what the character means to this story: local victim, Mentor, trial NPC, ally, rival, or antagonist. Roles are not permanent identities. A Mentor can become an antagonist, and a local can remain important after being left behind.

### Generate a Character

To **Generate a Character**:

1. Draw an Identity card.
2. Place the character's piece on the board.
3. Attach a face-down Motive.
4. Assign the Stage Role described by the current card.

Identity is public. The Motive remains hidden until its relevant script or reveal is used.

### Board areas

Use physical board space to preserve story state:

- **Party:** Player characters and currently accompanying allies.
- **Home / Left Behind:** The Stage 1 local and other characters who remain behind.
- **Encounter:** Characters present only in the current scene.
- **Antagonist:** The revealed antagonist.
- **Fallen:** Dead or lost characters whose identities and Motives still matter.

Escalations attach directly to character pieces. Allegiance changes are shown by moving or flipping pieces rather than erasing their history.

## 6. Motive cards

Players and antagonists draw from the same emotional foundation. A Motive is not inherently heroic or villainous; choices determine what it becomes.

Each Motive contains:

- **Desire:** What the character wants.
- **Call script:** A short, first-person reason for embarking on the journey.
- **Fulfillment:** What a healthy or successful resolution looks like.
- **Virtue:** What is genuinely good in the desire or character.
- **Corruption:** How the desire can justify harming others.
- **Double-down:** What the antagonist does after learning the cost.
- **Redemption:** What the antagonist must surrender, accept, or trust to change.
- **Resolve:** Any mechanical reward or finale power, if used.

At setup, each player generates a character and attaches a Motive. During Stage 2, each player reads only the Call script without exposing the rest of the Motive.

NPCs receive face-down Motives when generated. Their Motives can remain unknown until a reveal, turning point, death, or other card calls for them.

### Example: The Unfinished Goodbye

**Desire:** Revive someone you loved.

**Call script:**

> “If the world itself can be changed like this, perhaps death is not as final as I believed. I have to find out.”

**Fulfillment:** Recover the person or finally release them.

**Virtue:** The character's love and devotion are genuine.

**Corruption:** Someone else must pay the cost of bringing them back.

**Redemption:** Relinquish the resurrection, ask the revived person what they want, or accept the final goodbye.

## 7. Core resolution

Challenges use the same mechanic:

> **Commit cards, roll 2d6, read the band.**

Any approach may be attempted bare. A `Requires` line, where used, grants a bonus rather than acting as a gate. Stage 1, Stage 2, Stage 3 Mentor cards, and Road Challenges do not use `Requires` lines.

Every Stage card prints one of three challenge levels. Road Challenges use the Medium level specified by their controlling Stage 3 card.

| Printed challenge | Difficulty |
|---|---:|
| **Easy Challenge** | 7 |
| **Medium Challenge** | 8 |
| **Hard Challenge** | 9 |

The twelve-stage distribution follows four waves:

| Wave | First stage | Second stage | Third stage |
|---|---|---|---|
| 1 | Stage 1 — Easy | Stage 2 — Easy | Stage 3 — Medium |
| 2 | Stage 4 — Easy | Stage 5 — Medium | Stage 6 — Hard |
| 3 | Stage 7 — Medium | Stage 8 — Medium | Stage 9 — Hard |
| 4 | Stage 10 — Easy | Stage 11 — Medium | Stage 12 — Hard |

At Difficulty **D**:

- **D−2 or less:** Failure
- **D−1 through D+1:** Success with cost
- **D+2 or more:** Full success

| Difficulty | Failure | Success with cost | Full success |
|---|---|---|---|
| 7 | 5− | 6–8 | 9+ |
| 8 | 6− | 7–9 | 10+ |
| 9 | 7− | 8–10 | 11+ |
| 10 | 8− | 9–11 | 12+ |

### Outcomes

- **Any success:** Draw one Rare card, with a maximum of one Rare earned per stage.
- **Success with cost:** Draw an Event card and apply it. If a Right Tool was committed, treat the result as a full success instead.
- **Failure:** Lose the committed hand card, apply the Failure Event, attach an Escalation to the most-involved character, and advance Doom by 1.

Stage 1 presents its Rare reward as a personal gift from the local. Road Challenges use the standard challenge rules. The Mentor's Mythical gift is an additional milestone reward rather than a challenge reward.

### The six tags

**Steel · Words · Shadow · Lore · Coin · Wild**

Every player card prints one tag. Tags replace stats: capabilities live in the hand, not on a character sheet.

### Right Tool

Committing a card whose tag matches a `Requires` tag gives +2 instead of the normal +1. A Right Tool also makes a success-with-cost result count as a full success.

## 8. Player cards

Player cards have three types, three rarities, and six tags.

- **Types:** Abilities, Items, Weapons.
- **Rarities:** Common ◆, Rare ◆◆, Mythical ◆◆◆.
- **Tags:** Steel, Words, Shadow, Lore, Coin, Wild.

### Card anatomy

**Name — Type · Tag · Rarity — one-sentence effect — flavor line**

Effects use plain sentences interpreted by the table. If an effect needs two sentences, make two cards. No card may require another specific named card to exist.

### Acquisition

- Each player starts with two Commons.
- A successful challenge allows a Rare draw, with a maximum of one Rare earned per stage.
- Mythicals are exceptional milestone rewards, including the Mentor's Stage 3 gift.
- Trading between players is free.

The current hand decks contain 20 cards each: Common, Rare, and Mythical.

## 9. The Draw Law

> **World draws are blind and shared. Personal draws are made from the relevant personal deck.**

- **Blind and shared:** Stage cards, supporting encounter decks, Environment cards, NPC Identities, NPC Motives, Events, and Escalations.
- **Personal:** Hand cards and player Motives.
- **Generation:** Draw components only when the current encounter script calls for them.

There is no hidden setup insertion, secretly chosen villain, or pre-authored canonical mechanism that players must discover.

## 10. Events, Escalations, and Doom

### Events

An Event deck of approximately 30 cards provides the game's voice:

- Act-break Events move the world between stages.
- Failure Events apply additional consequences after failed rolls.
- Escalations are face-up attachments to character pieces.

The timing and quantity of Events for twelve stages remain a playtest question.

### Escalations

Escalations are the physical record of harm. They attach to characters and become the antagonist's power at the Revelation.

Example:

> **Injured:** −1 to all rolls until a recovery scene.

### The Revelation

At Stage 7, count Escalations on eligible characters: players, NPCs, and summons. The most-Escalated character becomes the antagonist.

Working tie rule: if several characters are tied, randomly select one of their pieces. If no character has an Escalation, randomly select an eligible character. In solo play, only NPCs and summons are eligible to turn. This rule requires playtesting but guarantees a deterministic resolution without negotiation.

Reveal the antagonist's Motive and use it to interpret their responsibility for the disturbance. The antagonist then doubles down after understanding the harm.

A player character who turns is not eliminated. Their Motive is revealed, and they play the finale as the antagonist.

### Doom

Doom is the game's only clock. Its track has eight spaces and advances on failed challenge rolls.

If Doom reaches its maximum before Restoration, Stage 11 takes a tragedy route: the players still confront the consequences and complete the Return, but the world cannot be fully restored. Losing never wastes the session.

## 11. Antagonist design

A strong antagonist has:

1. **A human desire:** Their goal is emotionally understandable.
2. **A genuine virtue or good act:** They have loved, protected, healed, or sacrificed.
3. **A plot with a real benefit:** Their actions can genuinely secure something valuable.
4. **A deliberate double-down:** They continue after understanding the harm.
5. **A redemption possibility:** They can surrender the benefit, accept a loss, or trust someone else.

The Motive makes the antagonist understandable. The double-down makes them antagonistic. The redemption price determines whether they can change.

> **Redemption should cost the antagonist the thing their plot was meant to secure.**

The Mentor's later death is one possible outcome if the story returns to them, not a requirement. A Mentor may die, be taken, reveal a failure, refuse further help, or survive with a cost.

## 12. Confrontation, Restoration, and Return

### Stage 10: The Confrontation

Use three beats:

1. **The Approach**
2. **The Clash**
3. **The Choice**

Resolve powers and Mythical cards are available. The antagonist's Escalations increase their power.

Working finale Difficulty: **7 + the antagonist's Escalations**. This applies the Stage 10 card's printed Easy Challenge as the base, then increases it using the antagonist's Escalations.

The confrontation may end in defeat, redemption, or another outcome that stops the antagonist.

### Stage 11: Restoration

Stopping the antagonist does not automatically repair the world. The party must decide what to do with the mechanism, damage, or changed reality:

- Return or destroy a crystal.
- Complete, reverse, or break a ritual.
- Release a river or beast.
- Restore a name or map.
- Accept a changed world and help people live within it.

Redemption cannot be cost-free. If the antagonist changes, the plot's benefit must still be addressed.

### Stage 12: Return

Draw one Stage 12 card and resolve its Hard Challenge. The card supplies a homecoming situation, explicit success and failure states, and a Rare reward on any success. After resolving the challenge, each player answers:

> **Tell the table one thing your character carries home.**

Unresolved Motives are narrated rather than discarded. The board's final arrangement—who returned, who remained, who fell, and who changed—helps shape the epilogue.

## 13. Environment cards

The current prototype uses two 10-card decks: **Environment: Setting** and **Environment: Feature**.

After the local's request in Stage 2, **Generate a Destination**:

1. Use the landmark supplied by the current Stage 2 card.
2. Draw one Environment: Setting and one Environment: Feature.
3. Place both Environment cards with the Stage 2 card. The Setting supplies the landmark's broader location, and the Feature supplies a local detail.
4. Keep the three destination cards together through the Mentor encounter and the investigation that follows.

The resulting combination is:

> **Destination = Stage 2 landmark + Environment: Setting + Environment: Feature**

Environment cards provide narrative context only. They do not replace or invalidate the Stage 2 landmark, add difficulty modifiers, or establish the actual mechanism. With 10 Stage 2 cards, 10 Settings, and 10 Features, the system provides 1,000 destination combinations.

When writing Environment cards:

- A **Setting** supplies a broad region rather than a second investigation landmark.
- A **Feature** supplies a local detail or nearby inhabitants rather than a second destination.
- Every Setting and Feature must work with every Stage 2 landmark.
- Neither deck may establish the actual mechanism or require a particular Stage 1 outcome, Mentor, Identity, or Motive.
- The Stage 2 landmark may introduce any geography it requires; the Environment cards must not contradict or invalidate it.

## 14. Creatures and summons

Creatures exist when a story or card invokes them. There is no creature deck or wandering-monster ecology.

Ability cards with `Summon:` create temporary characters:

- Limit one summon per player per stage.
- The Ability card is spent.
- The summon remains for the stage and counts as Right Tool on its tag once per stage without another commit.
- Each summon has a Nature line.
- Violating its Nature causes an Escalation.

A summon with Escalations remains in the world and is eligible to become the antagonist. Generate or reveal its Motive if it becomes central to the story.

## 15. Player-count scaling

- **Solo:** Supported. Only NPCs and summons can become the antagonist.
- **2–4 players:** Primary design target.
- **5–8 players:** Require more total committed cards rather than increasing dice difficulty.
- Beyond six players, consider two or three shared party hands.
- Use a rotating Lead to roll for the group.

## 16. Original v2.0 and planned components

### Original v2.0 playtest baseline (2026-12-15 snapshot)

| Component | Count | Status |
|---|---:|---|
| Stage decks | 120 cards in 12 decks | All stages have playable drafts; Stages 4–12 require playtesting and refinement. |
| Road Challenges | 10 cards in 1 deck | Independent Medium Challenges used by Stage 3 scripts. |
| Environment decks | 20 cards in 2 decks | Ten Settings and ten Features; drawn with the Stage 2 landmark to generate a Destination. |
| Common hand cards | 20 | Current. |
| Rare hand cards | 20 | Current. |
| Mythical hand cards | 20 | Current. |
| **Total** | **210 cards in 18 decks** | v2.0 baseline files; repository later expanded (see README). |

### Components still to design (as of the v2.0 snapshot)

- Identity deck and generated character pieces.
- Motive deck with Call scripts, fulfillment, corruption, redemption, and Resolve powers.
- Event and Escalation decks.
- Board areas for Party, Home / Left Behind, Encounter, Antagonist, and Fallen.

*Snapshot note:* this checklist reflects 2026-12-15. Later commits added a `Character Motives` CSV and other supporting decks to the repository, but no Identity deck was added. The app's **Add character** control places a position token at a player-chosen point and still does not generate Identity or Motive cards.

A possible full production target is approximately 300 cards: twelve Stage decks, Road Challenges, Environment cards, Identity cards, Motive cards, hand cards, and Events. Counts remain provisional.

## 17. Stage 1 writing rules

Each Stage 1 card introduces the setting through one environmental occurrence with clear, impersonal wrongness. That occurrence causes one specific incident for an incidental local victim.

The card asks for one action, then instructs: **Describe how you help, then make the challenge roll.** Resolve that action with one roll. On success, the local expresses gratitude through a brief in-world gesture broad enough to accommodate any Rare card type, and one player draws a Rare card. On failure, the consequence is final: property, animals, resources, or lives are lost without creating another required rescue or treatment scene.

Present the occurrence's clearest uncanny detail in the opening rather than withholding it for the closing unease. Give each outcome one brief human reaction so the local's relief, gratitude, grief, or physical response accompanies what was saved or lost.

The local survives to deliver Stage 2. Their closing unease concerns the setting rather than a personal mystery.

The ten current openings are **Forest Fire**, **Heavy Snow**, **The Rising River**, **The Red Fog**, **The Locust Sky**, **The Earth Tremor**, **The Long Night**, **The Howling Pack**, **The Sleeping Village**, and **The Whispering Rain**.

See `data/decks/01-the-incident.csv` and `STAGE_1_DESIGN.md`.

## 18. Stage 2 writing rules

Stage 2 is a trailhead, not a hidden explanation.

The local acknowledges the players' effort rather than the outcome of their intervention, uses generic language such as “strange incidents like these,” and explains that incidents have become more frequent ever since an observable event. They offer a limited suspicion and desperately ask the players to investigate while they remain behind.

Every Stage 2 card must work after every Stage 1 card and either outcome. It may rely only on these shared facts: the players met the local, an incident occurred, the players attempted to help, and the local survived. Introduce the trailhead's geography, objects, and earlier events as new information. Use a transition such as “Later” when moving to a new scene, and never assume Stage 1's environment, events, imagery, or outcome.

A landmark must be a specific investigable place, not a broad region or the creature being investigated. The opening must not imply that the local can see or hear a distant destination. Establish knowledge of a distant landmark through reports, travelers, maps, objects, or other plausible sources.

Keep the observable event and the local's suspicion distinct. The request must provide a concrete destination or lead without treating that suspicion as established fact. Avoid fixed deadlines, additional supernatural effects, and metaphysical claims that would constrain the Stage 3 guidance or later mechanisms.

The local does not know the antagonist's identity, Motive, or actual mechanism. A crystal, ritual, or other mechanism is established through later play rather than being a secret answer printed in Stage 2.

Each Stage 2 card supplies the landmark used to **Generate a Destination** after the local's request. Draw one **Environment: Setting** and one **Environment: Feature**, place them with the Stage 2 card, and keep the three destination cards together. The landmark is mandatory; the Environment cards provide its context rather than replacing it.

After generating the destination, each player reads their Motive's Call script. The party then describes how it answers the request and prepares for the journey before making the printed Easy Challenge roll. On success, the party departs with a shared purpose and a workable plan, and one player draws a Rare card. On failure, the party departs with doubts or inadequate preparations, applies the standard failure consequences, and continues to Stage 3.

The ten current Calls are **The Relit Beacon**, **The Road Through the Hill**, **Where the River Turned**, **The Opened Ice House**, **The Empty Barrow**, **The Thirteenth Bell**, **The Surveyor's Map**, **The Sleeping Beast**, **The Glass Rain**, and **The Merchant's Black Seeds**.

See `data/decks/02-the-call.csv` and `STORY_ENGINE_IDEAS.md`.

## 19. Stage 3 writing rules

Stage 3 uses two independent components:

1. A Road Challenge deck with isolated situations and fail-forward outcomes.
2. Mentor Role cards that control the complete encounter in reading order.

Each Mentor appears after the Road Challenge regardless of outcome, demonstrates power, recognizes the shared journey, and offers role-specific guidance about the destination generated in Stage 2. The Mentor does not introduce a replacement destination. They state a limitation and a concrete responsibility that requires them to leave, grant one Mythical draw, and depart. Move the Mentor's piece to **Home / Left Behind** with its Identity and Motive retained for possible later use.

See `data/decks/03-the-mentor-and-the-road.csv`, `data/decks/14-road-challenges.csv`, and `STAGE_3_DESIGN.md`.

## 20. Robustness checklist

Apply these questions to every card:

1. Can a new player execute it in reading order without table debate?
2. Does it avoid dependence on a particular Stage 1, Stage 2, Identity, or Motive draw?
3. If it controls another deck, is the dependency one-way and explicit?
4. If it is a supporting card, is it free of future-draw instructions?
5. Does every failure allow the journey to continue?
6. Does the solo player have a complete interaction?
7. Does it preserve the antagonist's emergence rather than seeding a fixed culprit?
8. Does it leave room for players to create the explanation?

## 21. Explicitly rejected

Do not reintroduce:

- A fixed recurring cast.
- Hidden setup information identifying the antagonist or canonical plot.
- Player stats, character sheets, or classes.
- A Story Points economy.
- Scrutiny tokens or player-chosen layer probing.
- Creature decks or wandering-monster ecology.
- Fixed option menus such as “A) fight, B) flee.”
- “Why are you here?” open-improvisation prompts.
- Selectable or curated Stage draws.
- Mandatory Mentor death.
- Personal targeting as the default Stage 1 mystery.
- `Requires` lines on Stage 1, Stage 2, Stage 3 Mentor cards, or Road Challenges.

## 22. Open work

1. Prototype the Identity deck and Motive deck.
2. Test whether six to twelve Motives support both player Calls and antagonist arcs.
3. Refine Stages 4–12 through blind-draw playtesting, especially Transformation and Restoration.
4. Write Event and Escalation decks and confirm their timing.
5. Playtest twelve-stage session length, Doom pacing, Rare frequency, Mythical power, challenge labels, and finale difficulty.
6. Test the working Revelation tie rule and redemption mechanics.
7. Build an index-card playtest kit and run at least twenty blind-draw sessions.

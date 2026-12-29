# Deck & Lore Playtest Table

A browser-based tabletop card playtester with four independent game modes on a shared pan-and-zoom board: **Deck & Lore** (the new campaign mode and default on load), **Prototype 2** (the former main game), **Prototype 1** (the original enabled deck pool), and **Tarot & Poker**. Decks are loaded from CSV files in the repository; nothing is uploaded through the browser.

## Run locally

Requires Node.js and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other useful scripts:

```bash
npm run build   # Production build (also runs Next.js type checks)
npm run lint    # ESLint
```

### Restarting the dev server (and fixing stale `.next` errors)

> **Do not run `npm run build` while `npm run dev` is running in the same checkout.** Both commands write to `.next`. A production build can overwrite Next’s dev manifests and cause intermittent HTTP 500s or errors such as `SegmentViewNode` missing from the React Client Manifest and `__webpack_modules__[moduleId] is not a function`. To build for production while also testing dev, run the build in a **separate checkout or worktree**—or stop dev, build, then clear `.next` and restart dev.

**Normal restart**

1. Press `Ctrl+C` in the terminal running `npm run dev`.
2. Run `npm run dev` again.

**Clean restart (after a `.next` cache conflict, branch switch, dependency update, or unexplained 500/module errors)**

1. Stop `npm run dev` with `Ctrl+C`. If an old process still holds the port, check and stop that specific process (macOS/Linux: `lsof -i :3000` to find its PID; Windows PowerShell: `Get-NetTCPConnection -LocalPort 3000`). Alternatively start on another port (step 4).
2. Delete the Next build cache using the cross-platform Node command:
   ```bash
   node -e "require('fs').rmSync('.next', { recursive: true, force: true })"
   ```
   (On macOS/Linux, `rm -rf .next` does the same thing.)
3. If `package-lock.json` changed or dependencies look stale, run `npm ci`.
4. Start the dev server on the default or chosen port:
   ```bash
   npm run dev -- --hostname 0.0.0.0 --port 3000
   # Or for a different port:
   # npm run dev -- --port 3001
   ```
5. **Verify with actual HTTP responses, not just the “Ready” log line.** Request the page two or three times and confirm HTTP `200` (e.g. `curl -sS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/`). The first request triggers route compilation and surfaces manifest errors that do not appear at startup.

### Restarting a public tunnel link (when sharing the dev server)

Temporary tunnels such as Cloudflare Quick Tunnel (`trycloudflare.com`) belong to a specific running `cloudflared` process. Restarting `npm run dev` alone **does not** revive an expired tunnel URL:

- **Error 1016 / “Origin DNS error” / domain cannot be resolved:** that quick-tunnel hostname has expired or never finished registering. **Old URLs do not come back.** Start a new tunnel and open its **new full URL** in a fresh tab—close old bookmarks/tabs whose names end in the previous tunnel words.
- **Error 1033 / HTTP 530:** the URL is still registered at Cloudflare, but the `cloudflared` connector is no longer connected. Restart `cloudflared` and use the URL it prints (or a new tunnel if the old hostname was retired).
- **Tunnel returns HTTP 500:** first curl `http://127.0.0.1:3000/` locally two or three times. If local also returns 500, do the **Clean restart** above (often `.next` was overwritten by `next build`). If local is consistently 200, restart the tunnel client.

Example for exposing local port 3000 (HTTP/2 transport works in networks where outbound QUIC/UDP is blocked):

```bash
# Terminal 1 — dev server (keep running)
npm run dev -- --hostname 0.0.0.0 --port 3000

# Terminal 2 — public tunnel (requires cloudflared; gives a new https://….trycloudflare.com URL)
cloudflared tunnel --protocol http2 --url http://127.0.0.1:3000 --no-autoupdate
```

In ephemeral cloud sandboxes, background dev and tunnel processes can be killed after idle time even when project files remain. Always curl the exact public URL before sending it to someone else, and treat every restart as producing a new URL unless you are certain the tunnel process survived.

## Games in the selector

Use the **Game** selector in the top bar to switch between four independent games. Each game keeps its own saved board, draw-pile order, grid settings, and dock-minimised preference in browser `localStorage`. Switching games does not copy cards or progress between them.

| Selector label | Purpose | Decks and cards | Internal game ID |
|---|---|---|---|
| **Deck & Lore** | New campaign-mode game (default on load) | 10 decks, 288 cards (3 Character Development + 7 campaign-only decks) | `deck-and-lore-campaign` |
| **Prototype 2** | Former main game (Story Sentence, Stage Scripts, Motives, Experiments) | 22 decks, 470 cards | `deck-and-lore-main` (ID and storage key unchanged from old Main) |
| **Prototype 1** | Original combined playtest pool controlled by `data/decks.json` | Enabled decks listed in `data/decks.json` | `deck-and-lore` (storage key `deck-and-lore-playtest-v3`) |
| **Tarot & Poker** | Standard Tarot and poker decks for standalone draws | 2 decks, 130 cards | `tarot-and-poker` |

> **Developer note:** Prototype 1 intentionally keeps the internal ID `deck-and-lore` and storage key `deck-and-lore-playtest-v3`, and Prototype 2 keeps `deck-and-lore-main`, so existing browser-saved tables stay attached. Do not rename game IDs casually.

## Deck & Lore (campaign) deck list

The default **Deck & Lore** game (`deck-and-lore-campaign`) loads 10 decks (288 cards) from `CAMPAIGN_DECK_SPECS` in `lib/games.ts`. Three Character Development decks load shared CSVs from `data/decks/`; seven `campaignOnly: true` entries load CSVs from `data/campaign-decks/` so they never leak into Prototype 1 or Prototype 2.

| Group | Deck label | Source CSV | Cards | Card content |
|---|---|---|---:|---|
| Character Development | Attribute Talents | `data/decks/30-attribute-talents.csv` | 20 | `+2`, `+1`, `−1`, `−2` per attribute |
| Character Development | Weapons | `data/decks/34-attribute-weapons.csv` | 30 | Attribute weapons with flavour text |
| Character Development | Abilities | `data/decks/35-abilities.csv` | 30 | Attribute abilities |
| Story Beats | Part Story | `data/campaign-decks/01-part-story.csv` | 20 | Pure scene + character description + NPC dialogue setting the scene and asking the heroes' names and strengths; ends with an NPC mission hand-off |
| Story Beats | Commissions | `data/campaign-decks/02-mission-weird.csv` | 30 | Pure spoken task statements (`typeLabel` `COMMISSION`), placed like any normal card |
| Story Beats | Major Incident | `data/campaign-decks/03-major-incident.csv` | 20 | All 20 `typeLabel` `INCIDENT`: personal-stake hooks that strike the heroes directly and give a reason to take part in a bigger journey; no mechanics text |
| Resources | Supplies | `data/campaign-decks/04-supplies.csv` | 48 | Plain normal cards (`0`–`5`, 8 of each) with zero custom counter logic |
| But & Therefore | Core Story | `data/campaign-decks/05-core-story.csv` | 30 | Short goal clauses (`typeLabel` `CORE`) |
| But & Therefore | BUT | `data/campaign-decks/06-but.csv` | 30 | Obstacle clauses tagged by family (`BEAST`, `LAW`, `SEAL`, `RIVAL`, `OATH`, `TIME` — 5 each) |
| But & Therefore | Therefore | `data/campaign-decks/07-therefore.csv` | 30 | Action clauses tagged by the same six families (5 each) for family-matched chains |

All cards in this game place **face down**; tap a placed card to flip it manually.

## Prototype 2 (former Main) deck list

Prototype 2 (`deck-and-lore-main`) loads 22 decks (470 cards) from `MAIN_DECK_SPECS` in `lib/games.ts`, independent of `data/decks.json`. `mainOnly: true` entries load from `data/main-decks/`. See [STAGE_GUIDE.md](STAGE_GUIDE.md) for its five-part stage rules (Sealed Sentence with `Purpose` in slot 1 and Motives).

| Group | Deck label in Prototype 2 | Source CSV | Cards |
|---|---|---|---:|
| Story | Purpose | `data/main-decks/32-story-purpose.csv` (`mainOnly`) | 20 |
| Story | Task | `data/decks/25-story-seed-task.csv` | 20 |
| Story | Mythic | `data/decks/26-story-seed-mythic.csv` | 20 |
| Story | Source | `data/decks/31-story-source.csv` | 20 |
| Story | Price | `data/decks/33-story-price.csv` | 20 |
| Road | Road Scenario | `data/main-decks/road-scenarios.csv` | 40 |
| Attributes | Attribute | `data/decks/36-story-attributes.csv` | 5 |
| Attributes | Attribute Talents | `data/decks/30-attribute-talents.csv` | 20 |
| Motives | Motive | `data/main-decks/motives.csv` (`mainOnly`) | 25 |
| Weapons & Abilities | Weapons | `data/decks/34-attribute-weapons.csv` | 30 |
| Weapons & Abilities | Abilities | `data/decks/35-abilities.csv` | 30 |
| Oracle | Event | `data/decks/18-oracle-event.csv` | 20 |
| Oracle | Focus | `data/decks/19-oracle-focus.csv` | 20 |

Additional Prototype 2-only groups (all `data/main-decks/`, 20 cards each unless noted):

| Group | Deck label | Source CSV |
|---|---|---|
| Stage Scripts | Part 1: The Call | `part-1-call.csv` |
| Stage Scripts | Part 2: Mythic & Master | `part-2-mythic.csv` |
| Stage Scripts | Part 3: The Villain | `part-3-villain.csv` |
| Stage Scripts | Part 4: The Climax | `part-4-climax.csv` |
| Stage Scripts | Part 5: The Price | `part-5-price.csv` |
| Experiments | Experiment: Setting & Culture | `experiment-setting-culture.csv` |
| Experiments | Test 1A: Setting | `test-story1-setting.csv` |
| Experiments | Test 1B: Culture & Tension | `test-story1-culture.csv` |
| Experiments | Test 1C: Incident | `test-story1-incident.csv` |

Notes:

- Prototype 2's `Purpose` cards carry flavour (`LORE` + `Question`) below the pure fragment, and draw sets list `Purpose` first. Original fragment CSVs in `data/decks/32-story-purpose.csv` are unchanged.
- `test-story1-incident.csv` links Incidents and Threads back to revealed `Purpose` questions.
- Card placement order in multi-card draws follows reading order (left to right, wrapping onto additional rows when the viewport is narrow).

## Controls and board interaction

### Navigating the board

- **Pan:** drag empty board space with the mouse on desktop or **one finger** on a touchscreen. On touchscreens, dragging directly on a card or character token moves that item instead of panning.
- **Zoom:** use the mouse wheel or a **two-finger pinch** on touchscreens. Zoom is centred around the cursor or pinch midpoint. A second finger transitions smoothly from a one-finger pan or item drag into a pinch.
- **Cards:** normal draws place cards **face down**, showing only the shared card back. Tap a card (or its flip button) to turn it face up or face down. Drag cards and tokens to reposition them.
- **Minimising the dock:** click the **Minimise** tab above the bottom dock to collapse it to a small floating up-chevron button with a remaining-card badge. Tap that button to expand the dock again. The preference is saved per game. On mobile layout the collapsed button sits at the bottom right.
- **Mobile action bar and Tools sheet:** on small viewports (and coarse-pointer landscape phones) only the mobile layout is mounted: a one-row bottom bar with a deck selector showing remaining cards (16px select text to prevent iOS focus zoom), a green **Draw card** button, a **Tools** button, and a minimise chevron. **Tools** opens a bottom sheet with grouped actions and inline views for **Find card**, **Draw sets**, **Dice roller**, and **Board settings**, plus Shuffle and confirmed **Reset**. Choosing a search result, draw set, draw, or Add character closes the sheet into placement. Board pan and pinch gestures ignore touches on mobile UI chrome (`.mobile-chrome`). Only one deck `<select>` layout is mounted at a time.
- **Card paragraph layout:** non-fragment card bodies split on blank lines and labelled sections into separate paragraphs with spacing between paragraphs; Story Sentence cards still show only their fragment as a heading.
- **Reset:** asks for confirmation, clears the current game's cards and character tokens, returns to its first deck, and reshuffles every deck. Grid settings are kept. Reloading the page restores the last saved table, draw piles, and grid settings.

### Drawing and placing cards

Drawing is a two-step interaction so cards land where you want them:

1. Click **Draw card** (or choose a Draw set / Find card result). The card or cards are staged for placement—nothing has been removed from a draw pile yet.
2. **Click or tap the board** to place the staged card(s) at that position, respecting grid snap. Pressing Escape or right-clicking cancels card placement, leaving every card in its draw pile.

### Draw sets

The **Draw set** button (or mobile **Tools → Draw sets**) opens multi-deck presets and a custom set builder. All presets live in one pure registry (`DRAW_PRESETS` in `lib/draw-presets.ts`) and appear only when their `requiredDeckIds` exist in the active game. **Every preset places cards face down.** Cancelling placement (Esc or right-click) leaves draw piles untouched.

| Preset | What it draws | Games where shown |
|---|---|---|
| **Story Chain** | One `Core Story` clause plus a random `BUT` and a `Therefore` from the same family per set (`perSet` 3 rows) | Deck & Lore |
| **BUT → THEREFORE** | One random `BUT` plus a matching-family `Therefore` pair to extend a chain (avoids repeating the last `BUT` family on the table where possible) | Deck & Lore |
| **Core Story / BUT / Therefore** | Single card from each of the three `But & Therefore` decks for free mixing | Deck & Lore |
| **Next Story Beat** | Next card of a 4-Part loop counted from placed `tableCards`: `Part Story` → `Commission` → `Major Incident` from full decks, stopping after 4 Incidents | Deck & Lore |
| **Part Story / Commission / Major Incident / Supplies** | Single card from that deck (`Major Incident` draws from all 20 cards with no type filter) | Deck & Lore |
| **Character Loadout** | 5 cards ordered `Weapon, Ability, +2, +1, −1` (Weapon from drawn `+2` card's listed weapons, Ability from drawn `+1` card's listed abilities; `+2`/`+1`/`−1` from three distinct attributes). Always face down. | Deck & Lore, Prototype 2 |
| **Character Attributes** | 3 Talents (`+2`, `+1`, `−1`) from three distinct attributes (`−2` cards stay in deck) | Deck & Lore, Prototype 2 |
| **Hero Motive / Story 1 Test** | One `Motive` card / one card each from `Test 1A`, `Test 1B`, `Test 1C` | Prototype 2 |
| **Complete Story Sentence / Apparent Quest** | Five cards `Purpose + Task + Mythic + Source + Price` (`Purpose` first in placement order) / four cards without `Price` | Prototype 2 |
| **Story Opening / Ordinary Situation** | `Task + Mythic + Source` / `Event + Focus` | Prototype 2 |

Additional rules:

- **Character Attributes** disables once fewer than three distinct attributes have `+2`/`+1`/`−1` cards left in their draw pile; **Character Loadout** disables when matching weapon or ability pools or attribute pools are exhausted. Buttons explain why in their unavailable description.
- The custom set builder lets you pick **two or more decks** in any order and draws one or more sets from that selection (`Sets per draw` stepper 1–4 applies where presets are not single-set).

### Find card

**Find card** searches the remaining (undrawn) cards in the active game by name or card text. Choosing a result stages that specific card for placement **face up** and removes it from its draw pile only when placed.

### Add character

**Add character** places a labelled character token (`A`–`Z` or numbered labels) but does **not** generate an Identity or Motive automatically.

1. Click **Add character** to enter placement mode. A dashed ghost token and a **Placing Character …** banner appear at the top; the dock button changes to **Cancel spawn**. No token exists yet.
2. **Click or tap the board** to spawn the token there, with its centre aligned to grid intersections when snapping is enabled. Dragging empty board space pans instead of spawning.
3. Cancel without spawning using the banner's **Cancel** button, **Cancel spawn** in the dock, **Esc**, or right-click.

Remove a token from the table with its small `×` button.

### Dice

**Dice** rolls 1–12 dice with d4, d6, d8, d10, d12, d20, or d100 sides (default `2d6`). It shows an animated roll, individual results, total, minimum and maximum, and the total's percentage of the possible range. **Shake again** reshuffles only the dice still moving; after a pause, the remaining dice settle from left to right.

### Board settings

**Board settings** (grid icon) toggles grid visibility, changes cell size from **20 to 200 px**, and toggles grid snapping. Snapping is enabled by default and applies when cards are placed, when character placement points are chosen, and when cards or tokens are dragged—even while the grid is hidden. Grid settings are saved per game and retained on **Reset**.

## Deck systems in Prototype 2

### Story Sentence (five 20-card decks)

The story engine builds an apparent quest from five sentence fragments read left to right:

> **Task + Mythic + Source + Purpose + Price**

- **Task** begins the action, such as “The group must destroy the”.
- **Mythic** supplies the target, such as “Rune”.
- **Source** continues “of …” and identifies a creator, guardian, master, subject, or origin—not necessarily a literal owner.
- **Purpose** states an apparent goal beginning with “to” and ending with a comma; it is what the group believes, not guaranteed truth.
- **Price** begins with “but” and names an independent cost, avoiding fixed roles such as “the rightful heir”.

Example:

> The group must destroy the **Rune** of the Dying God to restore the balance, but someone must confess a buried truth.

On the board, face-up Story Sentence cards display their fragment (`cardParagraphs(front)[0]`) as the card heading, with any extra paragraphs below as normal body text — so Prototype 2's flavoured `Purpose` `LORE` / `Question` paragraphs render cleanly below the fragment and shared plain CSVs stay unchanged.

A drawn sentence is an **apparent quest**, not a fixed ending. Play reveals the Mythic's true nature, the Source's relationship to it, whether the Purpose is possible or desirable, how the Price applies, and whether to complete or change the Task. Missing fragments from **Story Opening** or **Apparent Quest** can be drawn later as they emerge.

### Attribute, Attribute Talents, Weapons, and Abilities

The five attributes are **Strength, Dexterity, Intelligence, Perception, and Charisma**. Three related but distinct decks support them:

- **Attribute (5 cards):** narrative lenses for a scene, quest, or dilemma. Each gives story concerns and a guiding question, **without a roll modifier**. (Called *Story Attributes* in Prototype 1.)
- **Attribute Talents (20 cards):** four cards per attribute—`−2`, `−1`, `+1`, `+2`. `−1` and `−2` cards give plain-language usage examples and subtract from that attribute's roll. Every `+1` card lists **six abilities**, and every `+2` card lists **six weapons**.
- **Weapons (30 cards) and Abilities (30 cards):** six weapons and six abilities per attribute, each with a flavour description rather than extra stat text. They correspond to the ability and weapon lists printed on `+1` and `+2` Attribute Talents cards.

### Road Scenario and legacy road decks

- **Road Scenario (Main, 40 cards):** narrative road prompts about a hero's past, relationships, choices, and obligations, each ending with a question for the players to answer. These are story prompts, not Medium Challenges.
- In **Prototype 1**, the library also includes **Road Scenes** (20 prompt cards, the source of the first half of Main's Road Scenario deck) and **Road Challenges** (10 Medium Challenges with explicit success and failure outcomes used by legacy Stage 3 scripts).

### Story Oracle

The Oracle produces story direction rather than pass/fail answers. Interpret drawn words as associated ideas rather than a rigid grammatical sentence:

- **Event:** what happens.
- **Focus:** who or what is involved or affected.
- **Twist:** how or under what circumstances it happens (**Prototype 1 only**; Main uses Event + Focus).

## Prototype 1 CSV inventory

All 39 deck CSVs in `data/decks/` contain **635 cards**. `data/decks.json` currently enables **27 decks (515 cards)** in Prototype 1 and disables the **12 legacy Stage CSVs (120 cards)**, which remain in the repository as design files.

| Config group (`data/decks.json`) | CSV decks | Total CSV cards | Enabled in Prototype 1 |
|---|---:|---:|---|
| Story Stages (`01`–`12` stage files) | 12 | 120 | None (all 12 disabled by default) |
| Challenges & Rewards | 6 | 110 | All 6 (Road Challenges, Common, Rare, Mythical, Weapons, Physical Damage) |
| World & Characters | 8 | 160 | All 8 (Setting, Feature, Motives, Relationship, History, Attribute Talents, Attribute Weapons, Abilities) |
| Story Oracle | 3 | 60 | All 3 (Event, Focus, Twist) |
| Story Sentence | 5 | 100 | All 5 (Task, Mythic, Source, Purpose, Price) |
| Story Support | 5 | 85 | All 5 (Location, Opposition, Complication, Story Attributes, Road Scenes) |
| **Total** | **39** | **635** | **27 decks, 515 cards** |

The legacy 12-stage rules (Easy/Medium/Hard challenges, Common/Rare/Mythical rewards, Environment destination generation, Mentor and Motive scripts) are documented separately in the design references below. They apply to the legacy Stage CSVs, not to the main Story Sentence game.

## Tarot & Poker

Loads `data/tarot-and-poker/tarot.csv` (78 cards: 22 Major Arcana and 56 Minor Arcana) and `data/tarot-and-poker/poker.csv` (52 cards). Select either deck in **Current deck** to draw or shuffle it independently.

## Add or edit decks

### CSV format

Deck CSV files are UTF-8 and require `name` and `front` columns. Optional columns `typeLabel`, `symbol`, `brandLabel`, and `accent` control card presentation; `red` is the only supported value for `accent`.

```csv
name,front,typeLabel,symbol,brandLabel
"The old road","Take the path everyone else avoids.","ROAD SCENE","21","ROAD SCENES"
```

Fields containing commas, double quotes, or line breaks must be enclosed in double quotes (escape a quote by doubling it, `""`). Note that `typeLabel` or `symbol` values can also be read by specialised draw rules—for example, **Character Attributes** reads Attribute Talents tiers (`+2`, `+1`, `−1`) and `typeLabel` attributes.

A card's face-down state shows only the shared card back and never its front text.

### For Prototype 1 (`data/decks.json`)

1. Add the UTF-8 CSV to `data/decks/`.
2. Add or update an entry in `data/decks.json` keyed by the filename **without `.csv`**:
   - `enabled`: `true` or `false` (`true` is the default when an entry exists without `enabled`, and CSVs missing from `decks.json` are also enabled by default).
   - `group`: option-group heading in the **Current deck** selector (default **Other Decks**).
   - `order`: numeric sort order within the full list (unconfigured decks sort alphabetically after configured ones).
   - `name`: optional display-name override.
3. Every key in `data/decks.json` must correspond to an existing CSV in `data/decks/`—the app fails fast at startup/build if a configured file is missing.

### For Deck & Lore (campaign) and Prototype 2

Both games use explicit manifests in `lib/games.ts` rather than `data/decks.json`:

- **Prototype 2:** `MAIN_DECK_SPECS`. Use `mainOnly: true` for CSVs in `data/main-decks/` or omit it to share CSVs from `data/decks/`.
- **Deck & Lore (campaign):** `CAMPAIGN_DECK_SPECS`. Put campaign CSVs in `data/campaign-decks/` with `campaignOnly: true` so they are never auto-loaded into Prototype 1 or Prototype 2.

**Keep deck IDs stable when presets depend on them.** A deck's ID is its CSV filename without `.csv` (loaded via `loadDeck`). Presets in `lib/draw-presets.ts` reference IDs via `requiredDeckIds` (for example `01-part-story`, `02-mission-weird`, `03-major-incident`, `04-supplies`, `05-core-story`, `06-but`, `07-therefore`, `30-attribute-talents`, `34-attribute-weapons`, `35-abilities`). Add new presets directly to `DRAW_PRESETS` using `topOfDeckPreset(...)` or a pure `canPlan`/`plan` pair — do not hardcode preset buttons in components.

## Git and AI chat workflow

Commits, branch switches, pushes, and pull requests are performed **only when the user explicitly asks for them**. The default deliverable after a change is a clean set of local file edits plus a summary and test results. When commits are requested, related changes are committed by **logical topic groups**, each with a clear commit message and body explaining that group. See [AGENTS.md](AGENTS.md) for the full Git-permission rules, token hygiene, multi-chat branch guidance, and verification checklist.

## Design documents

The Markdown design files in the repository root describe different layers and stages of the game's design:

| Document | Status and scope |
|---|---|
| [GAME_DESIGN.md](GAME_DESIGN.md) | Consolidated **design v2.0** specification for the **legacy twelve-stage** model (kept as a design reference; not the active Main Story Sentence specification). |
| [STAGE_1_DESIGN.md](STAGE_1_DESIGN.md) | Card-writing rules, template, and review checklist for legacy **Stage 1 (The Incident)** cards. |
| [STAGE_3_DESIGN.md](STAGE_3_DESIGN.md) | Card-writing rules, template, and review checklist for legacy **Stage 3 (Mentor and the Road)** cards. |
| [STORY_ENGINE_IDEAS.md](STORY_ENGINE_IDEAS.md) | Exploratory rationale, antagonist/Motive principles, and story catalysts for the twelve-stage story model. |
| [STAGE_GUIDE.md](STAGE_GUIDE.md) | Playtest procedures, checks, draws, and rewards for Main's five-part Stage Lore decks (rulebook rules kept off the lore cards). |

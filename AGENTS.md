# AGENTS.md — Repository Rules for AI Chats and Contributors

Read this file at the start of work in this repository. The main project guide is [readme.md](readme.md); this file governs Git permissions, credentials, server hygiene, and project-specific guardrails.

## 1. Git actions require explicit user instruction (highest priority)

**Default to file edits only. Do not create commits, push branches, or open pull requests on your own initiative.**

- **Allowed without asking:** editing project files, creating local scripts/tests, running read-only Git inspection (`git status`, `git diff`, `git log`, `git show`, `git ls-files`), `git fetch` (remote-tracking refs only), running build/lint/type checks, and running or restarting local preview servers/tunnels.
- **Requires an explicit instruction from the user in the current request:** `git commit`, `git push`, creating or switching branches for committing (`git switch` / `git checkout -b`), `git merge`, `git rebase`, `git reset`, `git restore` that discards work, creating or updating or closing pull requests, merging PRs, tags, or releases.
- **What to deliver by default after making changes:** leave the changes uncommitted in the working tree (state the checkout path and branch), and report:
  1. Files changed and what changed in each.
  2. Checks/tests run and their results.
  3. Anything not yet verified or still uncommitted.
  Never present an uncommitted change as committed or pushed.
- **When the user does ask for Git work:** perform only the action and scope they specify. The user decides **when** to commit or push, **which files or topics** belong in a commit, branch naming, whether a PR should be opened or updated, and whether it should be merged. Do not merge a PR unless explicitly asked to merge it. Do not push directly to `main` unless explicitly instructed.
- **Never silently reuse credentials for new Git actions.** Use a supplied token only for the push/PR scope the user just authorised. Do not keep pushing follow-up commits on a previously supplied token without permission.

### How to commit when asked (topic groups + clear message per group)

When the user asks you to commit, **commit by logical groups (topics) and give each commit its own clear message and explanation**:

1. **Group by intent, not file order.** Related files or hunks for one feature, fix, or coherent documentation topic go into one commit; unrelated changes go into separate commits. Each commit should be self-contained and coherent.
2. **Stage deliberately.** Use `git add <specific-paths>` (or hunk-level patch staging when a file spans groups). Never use a blind `git add -A` that sweeps unrelated edits, `.next/`, logs, backup bundles, screenshots, or secrets into a commit.
3. **Write a clear commit subject and comment for every group.** Use an imperative conventional-commit subject (for example `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`), plus a body (`git commit -m "<subject>" -m "<body>"`) explaining **what and why** that group changes. Avoid vague messages such as “update files” or one giant “all changes” commit.
4. **Order commits cleanly.** Commit shared foundations first so later groups build on earlier ones and checks pass. Verify after the last commit that the final working tree matches the tested content and `git status` is clean.
5. **Report by group.** List each commit hash and subject with what it covers. Push or open/update a PR only if the user authorised that step too; do not open duplicate PRs for a branch that already has an open PR—push to update the existing PR unless the user asks for a new one.

### Multiple AI chats on the same repository

- GitHub (`origin/main` and open PR branches) is the shared source of truth—not a previous chat’s sandbox files or running tunnels. Sandboxes can reset and uncommitted `/tmp` work can be lost.
- When the user authorises branch/PR work across parallel chats, use uniquely named branches and never let two chats push to the same branch concurrently. Avoid assigning overlapping edits to `components/playtest-table.tsx` or `app/globals.css` in parallel without coordinating merges.
- Keep changes small and focused. Before user-authorised pushes to an existing PR branch, fetch and inspect the branch on the remote so another chat’s commits are not accidentally overwritten (never force-push without explicit instruction).

## 2. Credentials and token hygiene

- Never write GitHub tokens or secrets into source files, `.env` files that get committed, Markdown docs, scripts, or `.git/config` remote URLs.
- For Git HTTPS pushes, pass credentials through temporary process environment config (`GIT_CONFIG_COUNT` / `GIT_CONFIG_KEY_0` / `GIT_CONFIG_VALUE_0` with an `http.extraHeader` value) or a temporary `GIT_ASKPASS` script deleted afterward—never as a token-bearing remote URL or visible CLI argument where avoidable.
- For the GitHub REST API, send `Authorization: Bearer <token>` in request headers. Scrub tokens from any error strings before printing them.
- After using a token that a user pasted into chat, verify Git remote configs contain no token and remind the user to **revoke** it at <https://github.com/settings/personal-access-tokens>. Revoking a token does not close existing PRs or delete pushed branches.

## 3. Dev server and build hygiene

- Follow the **Restarting the dev server** and **public tunnel** guides in [readme.md](readme.md).
- **Never run `npm run build` in the same directory while `npm run dev` is running.** Both share `.next`, and mixing them breaks dev manifests. Build in a temporary checkout/worktree (or separate native folder with `node_modules`) for verification while leaving the live dev server untouched.
- If `.next` becomes inconsistent (HTTP 500s, missing React Client Manifest modules), stop the dev server, delete `.next`, restart dev, and confirm multiple real HTTP `200` responses locally and through any tunnel URL before sharing the link.
- Tunnel URLs expire and old URLs do not recover when a tunnel or sandbox restarts. Always share the exact newly verified public URL and tell the user to close expired tabs.

### Mandatory end-of-response link check & auto-rebuild

**Whenever you finish responding and a public dev link (or preview link) is part of what the user is using or testing, check that link immediately before writing your final answer.** Do this even for short follow-up turns, pure design/Markdown discussions, or answers that did not touch server code — sandboxes go idle between user turns and kill background processes or wipe `/tmp`.

1. **Check two consecutive public HTTP responses** (not just local `localhost`):
   ```sh
   curl -s -o /dev/null -w "%{http_code}\n" --max-time 15 "<PUBLIC_URL>/"
   sleep 2
   curl -s -o /dev/null -w "%{http_code}\n" --max-time 15 "<PUBLIC_URL>/"
   ```
   Treat anything other than two HTTP `200`s (timeouts, connection refused, Cloudflare `1016`/`1033` pages, or non-200 status) as **down**.
2. **If the link is up:** do nothing further — share or keep the existing URL.
3. **If the link is down — automatically rebuild and replace it (no need to ask permission first; restarting local preview servers/tunnels is pre-authorised):**
   - First check locally on `http://127.0.0.1:3000/`. Diagnose whether `npm run dev` died, the tunnel died, or `/tmp` was wiped (sandbox reset deletes `/tmp` and kills all processes).
   - Stop stale processes **by executable name**, never with `pkill -f "next dev"` / `pkill -f cloudflared` inside a shell command (the pattern matches the shell's own command line and kills your script with exit 143):
     ```sh
     ps -eo pid,comm | awk '$2=="node" || $2=="cloudflared" {print $1}' | xargs -r kill 2>/dev/null || true
     ```
   - Re-sync source into a clean dev directory (if `/tmp` was wiped, copy source from persistent storage such as `/mnt/agents` or a fresh `git clone` — **never rely on `/tmp` alone to survive between turns**, so keep a plain-file source backup under `/mnt/agents` after every edit). Run `npm ci` if `node_modules` is missing, delete `.next`, and start:
     `npm run dev -- --hostname 0.0.0.0 --port 3000`
   - Start a **new** Cloudflare tunnel (download `cloudflared-linux-amd64` to a native path first if `/tmp/cloudflared` was wiped):
     `cloudflared tunnel --url http://127.0.0.1:3000 --protocol http2 --no-autoupdate`
   - Grab the **new** `https://*.trycloudflare.com` URL from the tunnel log and run step 1's two-consecutive-HTTP-200 check against it before replying.
   - In your response, give the user the **new verified URL prominently** and state plainly that the old URL is dead.
4. **Never "fix" a down dev server by running `npm run build` in its directory.** That overwrites `.next` and causes HTTP 500s. Build production/static bundles in a separate temp checkout only.


### Mandatory end-of-message timestamp

At the **very end of every final response** (even short replies, link rebuilds, or pure design/Markdown discussions), include the time of that message on its own final line, after all links and other content. Use the user's timezone (`Asia/Shanghai`, `UTC+08:00`) and read the live clock immediately before sending — never guess or reuse a timestamp from an earlier turn:

- Format: `Time: YYYY-MM-DD HH:MM (UTC+08:00)`
- Command: `TZ=Asia/Shanghai date '+Time: %Y-%m-%d %H:%M (UTC+08:00)'`

## 4. Project guardrails

- **Games in the selector (4 games, in order):**
  - **Deck & Lore** (`deck-and-lore-campaign`) — the new campaign-focused game, listed first and selected by default (`games[0]`). Built from `CAMPAIGN_DECK_SPECS` in `lib/games.ts` — 10 decks (288 cards): the 3 Character Development decks (`Attribute Talents` 20, `Weapons` 30, `Abilities` 30), plus `campaignOnly: true` CSVs from `data/campaign-decks/`: `Part Story` (20, scene + NPC description + dialogue with name/strength intro and mission hand-off), `Commissions` (30, pure spoken task statements, `typeLabel` `COMMISSION`), `Major Incident` (20, all `typeLabel` `INCIDENT` personal-stake hooks with zero mechanics text), `Supplies` (normal 48-card deck of `0`–`5`, 8 copies each, zero counter logic), and `Core Story` / `BUT` / `Therefore` (30 each in `But & Therefore` group; short clauses, `BUT` and `Therefore` share six family tags `BEAST`, `LAW`, `SEAL`, `RIVAL`, `OATH`, `TIME` with 5 per family). New campaign CSVs go in `data/campaign-decks/` with `campaignOnly: true` so Prototype 1 and Prototype 2 stay untouched.
  - **Prototype 2** (`deck-and-lore-main`) — the former Main game loaded from `MAIN_DECK_SPECS` in `lib/games.ts` (22 decks, 470 cards including `Stage Scripts`, `Experiments`, `Motives`, flavoured Main-only `Purpose`). Keeps its `deck-and-lore-main` ID and derived storage key so existing saved tables are not orphaned. `STAGE_GUIDE.md` documents this game's stage procedures.
  - **Prototype 1** (`deck-and-lore`) — the pool controlled by `data/decks.json`. It intentionally keeps the legacy game ID `deck-and-lore` and storage key `deck-and-lore-playtest-v3` so existing browser tables are not orphaned. Do not rename game IDs casually.
  - **Tarot & Poker** (`tarot-and-poker`).
- **Deck files:**
  - Main-only CSVs belong in `data/main-decks/` so they are not auto-loaded into Prototype 1. Prototype 1 CSVs live in `data/decks/` and are configured by `data/decks.json`.
  - Do not change existing card text (`name`, `front`) or CSV counts unless the user explicitly asks. When adding rows, keep UTF-8 CSV quoting valid and run the app’s loader or build to confirm row counts.
  - All draw sets live in the unified registry `DRAW_PRESETS` in `lib/draw-presets.ts` (pure `canPlan`/`plan` functions; simple presets use `topOfDeckPreset`). `DrawSetControls` and `MobileToolsSheet` call `onSelectPreset(presetId, amount)`; custom sets use `onDrawCustomSet`. **All placement is face down only** — `PendingDraw` has `items`, `amount`, `perSet`, `positions` (no `faceUp` flag), and `placePendingDraw` hardcodes `flipped: true`; manual tap-to-flip on the board still works. Only `placePendingDraw` mutates `drawPiles` (Esc/right-click cancel never consumes cards). `Next Story Beat` counts `sourceDeckId` in `tableCards` to draw `Part Story` → `Commission` → `Major Incident` from the full decks (no `CLIMAX` or `filterTypeLabel` filtering anywhere) and disables after 4 incidents. But & Therefore chain presets (`story-chain`, `but-then-therefore`) match `BUT` and `Therefore` by shared `typeLabel` family; single `core-story-card`/`but-card`/`therefore-card` presets allow manual mixing. `Character Loadout` returns 5 cards ordered `Weapon, Ability, +2, +1, −1` placed face down. On load, `playtest-table.tsx` refreshes placed `03-major-incident` cards' text from current CSV rows (preserving position and face-down state). Keep card prose free of standalone `\bor\b` and avoid placing CSS changes without updating `getCardSize` in `lib/board-layout.ts` (cards use `0.716` ratio, `clamp(204px, 17.2vw, 248px)` desktop width).
- **Placement semantics:** drawing or choosing Add character stages a pending placement. Mutations to `drawPiles` or board items happen only when placed on the board; cancelling placement must leave them unchanged.
- **Documentation:** update `readme.md` whenever controls, deck composition, setup commands, or file paths change. Stage procedures and draw/check rules for the five Main Stage Lore decks live in [STAGE_GUIDE.md](STAGE_GUIDE.md) — keep rule text in that guide (or a rulebook), not in Stage Lore card CSVs. Keep the twelve-stage design files clearly labelled as legacy v2.0 references unless the user asks to redesign that model.

## 5. Verification before handing work back

- **Code changes:** run TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint` or on changed files), and a production build in a non-dev checkout. Use a real browser (Playwright/Chromium) to exercise the feature, and test touch behaviour with real pointer/touch events where relevant. Do not claim iOS Safari-specific zoom behaviour was verified on a simulator alone—flag physical iPhone verification honestly.
- **Markdown changes:** verify all relative links and heading anchors resolve, code fences and pipe tables are well-formed, referenced file paths exist, and counts match the code/CSV data. Render with a GFM parser when available.
- Report clearly which checks passed and which tests the user still needs to run on their device.
- **Last step before final answer:** run the Mandatory end-of-response link check (Section 3). Rebuild a fresh tunnel/server automatically if the public link is down, and only paste URLs that returned two HTTP `200`s just now.
- **Final line of every response:** append the live message timestamp per the Mandatory end-of-message timestamp rule (Section 3).

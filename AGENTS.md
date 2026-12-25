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
- Tunnel URLs expire and old URLs do not recover when `npm run dev` restarts. Always share the exact newly verified public URL and tell the user to close expired tabs.

## 4. Project guardrails

- **Games in the selector:**
  - **Deck & Lore** (`deck-and-lore-main`) — the 12-deck, 265-card main Story Sentence game, loaded from `MAIN_DECK_SPECS` in `lib/games.ts`.
  - **Prototype 1** (`deck-and-lore`) — the pool controlled by `data/decks.json`. It intentionally keeps the legacy game ID `deck-and-lore` and storage key `deck-and-lore-playtest-v3` so existing browser tables are not orphaned. Do not rename game IDs casually.
  - **Tarot & Poker** (`tarot-and-poker`).
- **Deck files:**
  - Main-only CSVs belong in `data/main-decks/` so they are not auto-loaded into Prototype 1. Prototype 1 CSVs live in `data/decks/` and are configured by `data/decks.json`.
  - Do not change existing card text (`name`, `front`) or CSV counts unless the user explicitly asks. When adding rows, keep UTF-8 CSV quoting valid and run the app’s loader or build to confirm row counts.
  - Presets and specialised draw rules reference deck IDs and `typeLabel`/`symbol` values. Check `lib/character-attributes.ts` and `components/draw-set-controls.tsx` before renaming files or fields.
- **Placement semantics:** drawing or choosing Add character stages a pending placement. Mutations to `drawPiles` or board items happen only when placed on the board; cancelling placement must leave them unchanged.
- **Documentation:** update `readme.md` whenever controls, deck composition, setup commands, or file paths change. Keep the twelve-stage design files clearly labelled as legacy v2.0 references unless the user asks to redesign that model.

## 5. Verification before handing work back

- **Code changes:** run TypeScript (`npx tsc --noEmit`), ESLint (`npm run lint` or on changed files), and a production build in a non-dev checkout. Use a real browser (Playwright/Chromium) to exercise the feature, and test touch behaviour with real pointer/touch events where relevant. Do not claim iOS Safari-specific zoom behaviour was verified on a simulator alone—flag physical iPhone verification honestly.
- **Markdown changes:** verify all relative links and heading anchors resolve, code fences and pipe tables are well-formed, referenced file paths exist, and counts match the code/CSV data. Render with a GFM parser when available.
- Report clearly which checks passed and which tests the user still needs to run on their device.

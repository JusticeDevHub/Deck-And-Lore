# Deck & Lore Playtest Table

A full-screen tabletop card playtester. Decks are loaded from CSV files in `data/decks/` by the app; nothing is uploaded through the browser. Draw cards directly onto the fixed board, then drag, flip, or remove them. Face-down cards show only the card back design.

The starter library contains 14 decks and 170 cards: 10 cards in each of the eight current Stage decks; 10 **Road Challenge** cards; 10 **Environment: Setting** cards and 10 **Environment: Feature** cards; and 20 cards in each hand-card tier: **Common**, **Rare**, and **Mythical**.

During Stage 2, read the local's scene, acknowledgement, suspicion, and request first. Then **Generate a Destination**: use the landmark on the Stage 2 card, draw one card from each Environment deck, and keep the three destination cards together. The Setting supplies the broader location, and the Feature supplies a local detail. After generating the destination, each player reads their Motive's Call script aloud.

During Stage 3, travel toward that same destination. Read the Stage card from top to bottom: draw and resolve one **Road Challenge**, continue regardless of its outcome, then Generate the Mentor and follow the guidance and Mythical gift instructions. The Mentor offers guidance about the existing destination and departs after the gift. Move the Mentor's piece to **Home / Left Behind**, retaining its Identity and Motive for possible later use. Road Challenge cards are independent and do not instruct future draws.

**Generate a Character** references the Identity and Motive components currently being designed; those decks are not included in the 170-card library. The app's **Add character** control tracks a character's position on the board but does not generate an Identity or Motive.

Players start with two Common hand cards. A successful challenge allows a Rare draw; a failed challenge costs the committed card. Mythical cards are exceptional milestone rewards.

Every deck is shuffled when a new game starts. **Reset** asks for confirmation, clears the board and character tokens, returns the selected deck to Stage 1, and shuffles every deck. Reloading the page restores the saved table and draw-pile order.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The current table and draw-pile state are saved in this browser.

## Add a deck

Add a UTF-8 CSV file to `data/decks/`. Its file name becomes the deck name; for example, `14-my-new-deck.csv` appears as **My New Deck**. Deck files are read by the app on the server when it starts/builds. The numbered starter file names keep the eight Stage decks first, followed by the Environment decks and the Common, Rare, and Mythical hand decks.

Each deck CSV must have `name` and `front` columns:

```csv
name,front
"The old road","Take the path everyone else avoids."
```

Fields may contain commas, quotes, and line breaks when quoted. A flipped card only shows the shared decorative back, not front text or card-specific information.

# Deck & Lore Playtest Table

A full-screen tabletop card playtester. Decks are loaded from CSV files in `data/decks/` by the app; nothing is uploaded through the browser. Draw cards directly onto the fixed board, then drag, flip, or remove them. Face-down cards show only the card back design.

The starter library contains 13 decks and 200 cards: 20 cards each for Stage 1 and Stage 2, ten cards for each of the remaining six Hero's Journey stages; 20 **Environment: Setting** cards and 20 **Environment: Feature** cards; and 20 cards in each hand-card tier: **Common**, **Rare**, and **Mythical**. Draw one from each Environment deck to create a shared setting. Select a deck from the floating control dock to draw from it. Use **Add character** to place a draggable circular token with a random unique letter or number on the board.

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
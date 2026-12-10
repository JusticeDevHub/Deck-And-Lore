# Deck & Lore Playtest Table

A full-screen tabletop card playtester. Decks are loaded from CSV files in `data/decks/` by the app; nothing is uploaded through the browser. Draw cards directly onto the fixed board, then drag, flip, or remove them. Face-down cards show only the card back design.

The starter library contains ten decks and 110 cards: ten cards for each of the eight Hero's Journey stages, plus 15 peaceful **Known Lands** environments and 15 dramatic **The Wilds** environments. Select a deck from the floating control dock to draw from it. Use **Add character** to place a draggable circular token with a random unique letter or number on the board.

**Reset** asks for confirmation, then clears the board and character tokens, returns the selected deck to Stage 1, and restores every deck to its original card order.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The current table and draw-pile state are saved in this browser.

## Add a deck

Add a UTF-8 CSV file to `data/decks/`. Its file name becomes the deck name; for example, `11-my-new-deck.csv` appears as **11 My New Deck**. Deck files are read by the app on the server when it starts/builds. The numbered starter file names keep the eight stage decks in journey order, followed by **Known Lands** and **The Wilds**.

Each deck CSV must have `name` and `front` columns:

```csv
name,front
"The old road","Take the path everyone else avoids."
```

Fields may contain commas, quotes, and line breaks when quoted. A flipped card only shows the shared decorative back, not front text or card-specific information.
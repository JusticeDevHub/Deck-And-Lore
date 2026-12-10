# Deck & Lore Playtest Table

A lightweight tabletop card playtester. Import a deck, shuffle it, draw cards directly onto the field, then drag or flip them. Cards on the field are not organized into hand or discard piles.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Decks and the current table are saved in this browser.

## Deck CSV format

Import a UTF-8 CSV with these required columns:

```csv
name,front,back
"The old road","Take the path everyone else avoids.","You find signs that someone is following your footsteps."
```

Fields may contain commas, quotes, and line breaks when quoted. Use **Export CSV** to download the currently selected deck.
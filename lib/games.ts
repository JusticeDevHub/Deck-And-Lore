import { join } from "node:path";
import type { Deck } from "@/lib/csv";
import { loadDeck, loadDecks } from "@/lib/decks";

export type Game = {
  id: string;
  name: string;
  decks: Deck[];
};

const TAROT_AND_POKER_DIRECTORY = join(process.cwd(), "data", "tarot-and-poker");

export async function loadGames(): Promise<Game[]> {
  const [decks, tarot, poker] = await Promise.all([
    loadDecks(),
    loadDeck(join(TAROT_AND_POKER_DIRECTORY, "tarot.csv"), "Tarot · 78 cards"),
    loadDeck(join(TAROT_AND_POKER_DIRECTORY, "poker.csv"), "Poker · 52 cards"),
  ]);

  return [
    { id: "deck-and-lore", name: "Deck & Lore", decks },
    { id: "tarot-and-poker", name: "Tarot & Poker", decks: [tarot, poker] },
  ];
}

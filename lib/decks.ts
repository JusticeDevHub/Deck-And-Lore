import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import deckConfig from "@/data/decks.json";
import { cardsFromCsv, type Deck } from "@/lib/csv";

const DECK_DIRECTORY = join(process.cwd(), "data", "decks");

type DeckMetadata = {
  enabled: boolean;
  name?: string;
  group: string;
  order: number;
};

const DECK_METADATA: Record<string, DeckMetadata> = deckConfig.decks;

function displayName(fileName: string): string {
  const slug = basename(fileName).replace(/\.csv$/i, "");
  const explicitName = DECK_METADATA[slug]?.name;
  if (explicitName) return explicitName;

  const match = /^(\d{2})-(.+)$/.exec(slug);
  const title = (match?.[2] ?? slug)
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(" ");

  if (!match) return title;
  const order = Number(match[1]);
  if (order >= 1 && order <= 12) return `Stage ${order}: ${title}`;
  return title;
}

export async function loadDeck(filePath: string, name?: string): Promise<Deck> {
  const fileName = basename(filePath);
  const id = fileName.replace(/\.csv$/i, "");
  try {
    const csv = await readFile(filePath, "utf8");
    return {
      id,
      name: name ?? displayName(fileName),
      group: DECK_METADATA[id]?.group,
      cards: cardsFromCsv(csv, id),
    };
  } catch (reason) {
    const detail = reason instanceof Error ? reason.message : String(reason);
    throw new Error(`Could not load deck "${fileName}": ${detail}`);
  }
}

export async function loadDecks(): Promise<Deck[]> {
  const availableFileNames = (await readdir(DECK_DIRECTORY, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".csv"))
    .map((entry) => entry.name);

  if (availableFileNames.length === 0) {
    throw new Error(`No deck CSV files were found in ${DECK_DIRECTORY}.`);
  }

  const availableIds = new Set(availableFileNames.map((fileName) => fileName.replace(/\.csv$/i, "")));
  const missingIds = Object.keys(DECK_METADATA).filter((id) => !availableIds.has(id));
  if (missingIds.length > 0) {
    throw new Error(`Deck configuration references missing CSV files: ${missingIds.map((id) => `${id}.csv`).join(", ")}`);
  }

  const fileNames = availableFileNames
    .filter((fileName) => DECK_METADATA[fileName.replace(/\.csv$/i, "")]?.enabled ?? true)
    .sort((left, right) => {
      const leftId = left.replace(/\.csv$/i, "");
      const rightId = right.replace(/\.csv$/i, "");
      const leftOrder = DECK_METADATA[leftId]?.order ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = DECK_METADATA[rightId]?.order ?? Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder || left.localeCompare(right);
    });

  if (fileNames.length === 0) {
    throw new Error("No decks are enabled. Enable at least one deck in data/decks.json.");
  }

  const decks = await Promise.all(fileNames.map((fileName) => loadDeck(join(DECK_DIRECTORY, fileName))));
  return decks.map((deck) => ({ ...deck, group: deck.group ?? "Other Decks" }));
}

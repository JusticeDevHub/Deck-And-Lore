import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { cardsFromCsv, type Deck } from "@/lib/csv";

const DECK_DIRECTORY = join(process.cwd(), "data", "decks");

type DeckMetadata = {
  name?: string;
  group: string;
  order: number;
};

const DECK_METADATA: Record<string, DeckMetadata> = {
  "01-the-incident": { group: "Story Stages", order: 1 },
  "02-the-call": { group: "Story Stages", order: 2 },
  "03-the-mentor-and-the-road": { group: "Story Stages", order: 3 },
  "04-the-threshold": { group: "Story Stages", order: 4 },
  "05-the-first-trial": { group: "Story Stages", order: 5 },
  "06-the-second-trial": { group: "Story Stages", order: 6 },
  "07-the-revelation": { group: "Story Stages", order: 7 },
  "08-the-ordeal": { group: "Story Stages", order: 8 },
  "09-the-transformation": { group: "Story Stages", order: 9 },
  "10-the-confrontation": { group: "Story Stages", order: 10 },
  "11-the-restoration": { group: "Story Stages", order: 11 },
  "12-the-return": { group: "Story Stages", order: 12 },
  "14-road-challenges": { group: "Challenges & Rewards", order: 13 },
  "11-common": { name: "Common", group: "Challenges & Rewards", order: 14 },
  "12-rare": { name: "Rare", group: "Challenges & Rewards", order: 15 },
  "13-mythical": { name: "Mythical", group: "Challenges & Rewards", order: 16 },
  "15-environment-setting": { name: "Environment: Setting", group: "World & Characters", order: 17 },
  "16-environment-feature": { name: "Environment: Feature", group: "World & Characters", order: 18 },
  "17-character-motives": { group: "World & Characters", order: 19 },
  "21-relationship": { name: "Character Bonds: Relationship", group: "World & Characters", order: 20 },
  "22-history": { name: "Character Bonds: History", group: "World & Characters", order: 21 },
  "18-oracle-event": { name: "Event", group: "Story Oracle", order: 22 },
  "19-oracle-focus": { name: "Focus", group: "Story Oracle", order: 23 },
  "20-oracle-twist": { name: "Twist", group: "Story Oracle", order: 24 },
  "23-weapons": { name: "Weapons", group: "Challenges & Rewards", order: 25 },
  "24-physical-damage": { name: "Physical Damage", group: "Challenges & Rewards", order: 26 },
  "25-story-seed-task": { name: "Task", group: "Story Sentence", order: 27 },
  "26-story-seed-mythic": { name: "Mythic", group: "Story Sentence", order: 28 },
  "31-story-source": { name: "Source", group: "Story Sentence", order: 29 },
  "32-story-purpose": { name: "Purpose", group: "Story Sentence", order: 30 },
  "33-story-price": { name: "Price", group: "Story Sentence", order: 31 },
  "27-story-seed-location": { name: "Location", group: "Story Support", order: 32 },
  "28-story-opposition": { name: "Opposition", group: "Story Support", order: 33 },
  "29-story-complication": { name: "Complication", group: "Story Support", order: 34 },
  "30-attribute-talents": { name: "Attribute Talents", group: "World & Characters", order: 35 },
  "34-attribute-weapons": { name: "Attribute Weapons", group: "World & Characters", order: 36 },
  "35-abilities": { name: "Abilities", group: "World & Characters", order: 37 },
  "36-story-attributes": { name: "Story Attributes", group: "Story Support", order: 38 },
};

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
  const fileNames = (await readdir(DECK_DIRECTORY, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".csv"))
    .map((entry) => entry.name)
    .sort((left, right) => {
      const leftId = left.replace(/\.csv$/i, "");
      const rightId = right.replace(/\.csv$/i, "");
      const leftOrder = DECK_METADATA[leftId]?.order ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = DECK_METADATA[rightId]?.order ?? Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder || left.localeCompare(right);
    });

  if (fileNames.length === 0) {
    throw new Error(`No deck CSV files were found in ${DECK_DIRECTORY}.`);
  }

  const decks = await Promise.all(fileNames.map((fileName) => loadDeck(join(DECK_DIRECTORY, fileName))));
  return decks.map((deck) => ({ ...deck, group: deck.group ?? "Other Decks" }));
}

import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { cardsFromCsv, type Deck } from "@/lib/csv";

const DECK_DIRECTORY = join(process.cwd(), "data", "decks");

function displayName(fileName: string): string {
  const slug = basename(fileName).replace(/\.csv$/i, "");
  const match = /^(\d{2})-(.+)$/.exec(slug);
  const title = (match?.[2] ?? slug)
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(" ");

  if (!match) return title;
  const order = Number(match[1]);
  if (order >= 1 && order <= 8) return `Stage ${order}: ${title}`;
  if (slug === "09-environment-setting") return "Environment: Setting";
  if (slug === "10-environment-feature") return "Environment: Feature";
  return title;
}

export async function loadDecks(): Promise<Deck[]> {
  const fileNames = (await readdir(DECK_DIRECTORY, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".csv"))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));

  if (fileNames.length === 0) {
    throw new Error(`No deck CSV files were found in ${DECK_DIRECTORY}.`);
  }

  return Promise.all(
    fileNames.map(async (fileName) => {
      const id = basename(fileName).replace(/\.csv$/i, "");
      try {
        const csv = await readFile(join(DECK_DIRECTORY, fileName), "utf8");
        return { id, name: displayName(fileName), cards: cardsFromCsv(csv, id) };
      } catch (reason) {
        const detail = reason instanceof Error ? reason.message : String(reason);
        throw new Error(`Could not load deck "${fileName}": ${detail}`);
      }
    }),
  );
}

export type CardDefinition = {
  id: string;
  name: string;
  front: string;
  typeLabel?: string;
  symbol?: string;
  brandLabel?: string;
  accent?: "red";
};

export type Deck = {
  id: string;
  name: string;
  group?: string;
  cards: CardDefinition[];
};

export type TableCard = CardDefinition & {
  sourceDeckId?: string;
  sourceCardId?: string;
  x: number;
  y: number;
  flipped: boolean;
};

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (quoted) throw new Error("CSV has an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

export function cardsFromCsv(text: string, idPrefix = "card"): CardDefinition[] {
  const [headerRow, ...dataRows] = parseCsv(text);
  if (!headerRow) throw new Error("The CSV is empty.");

  const headers = headerRow.map((value) => value.replace(/^\uFEFF/, "").trim().toLowerCase());
  const indexes = {
    name: headers.indexOf("name"),
    front: headers.indexOf("front"),
    typeLabel: headers.indexOf("typelabel"),
    symbol: headers.indexOf("symbol"),
    brandLabel: headers.indexOf("brandlabel"),
    accent: headers.indexOf("accent"),
  };
  const requiredColumns = ["name", "front"] as const;
  const missing = requiredColumns.filter((header) => indexes[header] === -1);
  if (missing.length) {
    throw new Error(`Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.`);
  }

  const cards = dataRows.map((values, index): CardDefinition => {
    const name = values[indexes.name]?.trim() ?? "";
    const front = values[indexes.front]?.trim() ?? "";
    const accent = values[indexes.accent]?.trim() ?? "";
    if (!name || !front) {
      throw new Error(`Row ${index + 2} needs a name and front value.`);
    }
    if (accent && accent !== "red") {
      throw new Error(`Row ${index + 2} has an unsupported accent: ${accent}.`);
    }
    return {
      id: `${idPrefix}-${index + 1}`,
      name,
      front,
      typeLabel: values[indexes.typeLabel]?.trim() || undefined,
      symbol: values[indexes.symbol]?.trim() || undefined,
      brandLabel: values[indexes.brandLabel]?.trim() || undefined,
      accent: accent === "red" ? "red" : undefined,
    };
  });

  if (!cards.length) throw new Error("The CSV has headers but no cards.");
  return cards;
}

export function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

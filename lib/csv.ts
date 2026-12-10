export type CardDefinition = {
  id: string;
  name: string;
  front: string;
  back: string;
};

export type Deck = {
  id: string;
  name: string;
  cards: CardDefinition[];
};

export type TableCard = CardDefinition & {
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

export function cardsFromCsv(text: string): CardDefinition[] {
  const [headerRow, ...dataRows] = parseCsv(text);
  if (!headerRow) throw new Error("The CSV is empty.");

  const headers = headerRow.map((value) => value.replace(/^\uFEFF/, "").trim().toLowerCase());
  const indexes = {
    name: headers.indexOf("name"),
    front: headers.indexOf("front"),
    back: headers.indexOf("back"),
  };
  const missing = Object.entries(indexes)
    .filter(([, index]) => index === -1)
    .map(([header]) => header);
  if (missing.length) {
    throw new Error(`Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.`);
  }

  const cards = dataRows.map((values, index) => {
    const name = values[indexes.name]?.trim() ?? "";
    const front = values[indexes.front]?.trim() ?? "";
    const back = values[indexes.back]?.trim() ?? "";
    if (!name || !front || !back) {
      throw new Error(`Row ${index + 2} needs a name, front, and back value.`);
    }
    return { id: createId(), name, front, back };
  });

  if (!cards.length) throw new Error("The CSV has headers but no cards.");
  return cards;
}

export function toCsv(cards: CardDefinition[]): string {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [
    ["name", "front", "back"].map(escape).join(","),
    ...cards.map((card) => [card.name, card.front, card.back].map(escape).join(",")),
  ].join("\r\n");
}

export function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

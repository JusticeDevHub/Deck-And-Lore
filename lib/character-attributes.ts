import type { CardDefinition, Deck } from "@/lib/csv";

export const ATTRIBUTE_TALENTS_DECK_ID = "30-attribute-talents";

type BonusTier = "+2" | "+1" | "-1";

const TIERS: BonusTier[] = ["+2", "+1", "-1"];

function normalizeBonus(value: string): string {
  return value.replace(/−/g, "-").replace(/\s+/g, "");
}

function bonusTier(card: CardDefinition): BonusTier | null {
  const symbol = normalizeBonus(card.symbol ?? "");
  if (TIERS.includes(symbol as BonusTier)) return symbol as BonusTier;

  const match = normalizeBonus(card.name).match(/([+-][12])$/);
  return match && TIERS.includes(match[1] as BonusTier) ? (match[1] as BonusTier) : null;
}

function attributeOf(card: CardDefinition): string {
  return (card.typeLabel || card.name.replace(/\s*[+−-]\s*[12]$/, "")).trim().toUpperCase();
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function buildPools(deck: Deck, pileIds: string[]): Record<BonusTier, CardDefinition[]> {
  const remainingIds = new Set(pileIds);
  const pools: Record<BonusTier, CardDefinition[]> = { "+2": [], "+1": [], "-1": [] };

  for (const card of deck.cards) {
    if (!remainingIds.has(card.id)) continue;
    const tier = bonusTier(card);
    if (tier) pools[tier].push(card);
  }

  return pools;
}

function chooseFromPools(
  pools: Record<BonusTier, CardDefinition[]>,
  random: () => number,
): CardDefinition[] | null {
  const candidates = {
    "+2": shuffled(pools["+2"], random),
    "+1": shuffled(pools["+1"], random),
    "-1": shuffled(pools["-1"], random),
  };

  function search(slot: number, usedAttributes: Set<string>, chosen: CardDefinition[]): CardDefinition[] | null {
    if (slot === TIERS.length) return [...chosen];

    const tier = TIERS[slot];
    for (const card of candidates[tier]) {
      const attribute = attributeOf(card);
      if (usedAttributes.has(attribute)) continue;

      usedAttributes.add(attribute);
      chosen.push(card);
      const result = search(slot + 1, usedAttributes, chosen);
      if (result) return result;
      chosen.pop();
      usedAttributes.delete(attribute);
    }

    return null;
  }

  return search(0, new Set(), []);
}

export function canDrawCharacterAttributes(deck: Deck | undefined, pileIds: string[]): boolean {
  if (!deck) return false;
  return chooseFromPools(buildPools(deck, pileIds), () => 0) !== null;
}

export function selectCharacterAttributeCards(
  deck: Deck,
  pileIds: string[],
  random: () => number = Math.random,
): CardDefinition[] | null {
  return chooseFromPools(buildPools(deck, pileIds), random);
}

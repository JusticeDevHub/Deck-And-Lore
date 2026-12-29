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


export const WEAPONS_DECK_ID = "34-attribute-weapons";
export const ABILITIES_DECK_ID = "35-abilities";

export type AttributeLoadout = {
  weapon: CardDefinition;
  ability: CardDefinition;
};

function listedNames(front: string, targetNames: Set<string>): string[] {
  const matches = Array.from(front.matchAll(/(?:^|\n)\s*\d+\.\s*([^\n]+)/g));
  const names = new Set<string>();
  for (const match of matches) {
    const name = match[1].trim();
    if (targetNames.has(name)) names.add(name);
  }
  return [...names];
}

function getAttributeLoadoutPools(
  tableTalentCards: CardDefinition[],
  weaponsDeck: Deck | undefined,
  abilitiesDeck: Deck | undefined,
  weaponPileIds: string[],
  abilityPileIds: string[],
): { weapons: CardDefinition[]; abilities: CardDefinition[] } {
  if (!weaponsDeck || !abilitiesDeck) return { weapons: [], abilities: [] };

  const weaponNames = new Set<string>();
  const abilityNames = new Set<string>();
  const allWeaponNames = new Set(weaponsDeck.cards.map((card) => card.name));
  const allAbilityNames = new Set(abilitiesDeck.cards.map((card) => card.name));

  const plusTwoAttributes = new Set<string>();
  const plusOneAttributes = new Set<string>();

  for (const card of tableTalentCards) {
    const tier = bonusTier(card);
    const attribute = attributeOf(card);
    if (tier === "+2") {
      plusTwoAttributes.add(attribute);
      for (const name of listedNames(card.front, allWeaponNames)) weaponNames.add(name);
    } else if (tier === "+1") {
      plusOneAttributes.add(attribute);
      for (const name of listedNames(card.front, allAbilityNames)) abilityNames.add(name);
    }
  }

  const remainingWeapons = new Set(weaponPileIds);
  const remainingAbilities = new Set(abilityPileIds);

  let weapons = weaponsDeck.cards.filter(
    (card) => remainingWeapons.has(card.id) && weaponNames.has(card.name),
  );
  let abilities = abilitiesDeck.cards.filter(
    (card) => remainingAbilities.has(card.id) && abilityNames.has(card.name),
  );

  // Fallback for saved boards whose Talent card objects predate full front text.
  if (weapons.length === 0 && plusTwoAttributes.size > 0) {
    weapons = weaponsDeck.cards.filter(
      (card) =>
        remainingWeapons.has(card.id) &&
        [...plusTwoAttributes].some((attr) => card.typeLabel?.startsWith(attr)),
    );
  }
  if (abilities.length === 0 && plusOneAttributes.size > 0) {
    abilities = abilitiesDeck.cards.filter(
      (card) =>
        remainingAbilities.has(card.id) &&
        [...plusOneAttributes].some((attr) => card.typeLabel?.startsWith(attr)),
    );
  }

  return { weapons, abilities };
}

export function canDrawCharacterLoadoutSet(
  talentDeck: Deck | undefined,
  weaponsDeck: Deck | undefined,
  abilitiesDeck: Deck | undefined,
  talentPileIds: string[],
  weaponPileIds: string[],
  abilityPileIds: string[],
): boolean {
  if (!talentDeck || !weaponsDeck || !abilitiesDeck) return false;
  if (!canDrawCharacterAttributes(talentDeck, talentPileIds)) return false;

  const availableTalentIds = new Set(talentPileIds);
  const candidateTalents = talentDeck.cards.filter(
    (card) => availableTalentIds.has(card.id) && (bonusTier(card) === "+2" || bonusTier(card) === "+1"),
  );
  const pools = getAttributeLoadoutPools(
    candidateTalents, weaponsDeck, abilitiesDeck, weaponPileIds, abilityPileIds,
  );
  return pools.weapons.length > 0 && pools.abilities.length > 0;
}

export function selectCharacterLoadoutSetCards(
  talentDeck: Deck | undefined,
  weaponsDeck: Deck | undefined,
  abilitiesDeck: Deck | undefined,
  talentPileIds: string[],
  weaponPileIds: string[],
  abilityPileIds: string[],
  random: () => number = Math.random,
): CardDefinition[] | null {
  if (!talentDeck || !weaponsDeck || !abilitiesDeck) return null;
  const talents = selectCharacterAttributeCards(talentDeck, talentPileIds, random);
  if (!talents) return null;

  const pools = getAttributeLoadoutPools(
    talents, weaponsDeck, abilitiesDeck, weaponPileIds, abilityPileIds,
  );
  if (pools.weapons.length === 0 || pools.abilities.length === 0) return null;

  const weapon = pools.weapons[Math.floor(random() * pools.weapons.length)];
  const ability = pools.abilities[Math.floor(random() * pools.abilities.length)];
  // Order: Weapon (from +2), Ability (from +1), then +2, +1, -1
  return [weapon, ability, ...talents];
}

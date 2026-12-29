import type { CardDefinition, Deck, TableCard } from "@/lib/csv";
import {
  ABILITIES_DECK_ID,
  ATTRIBUTE_TALENTS_DECK_ID,
  WEAPONS_DECK_ID,
  canDrawCharacterAttributes,
  canDrawCharacterLoadoutSet,
  selectCharacterAttributeCards,
  selectCharacterLoadoutSetCards,
} from "@/lib/character-attributes";

export type DrawContext = {
  decks: Deck[];
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
};

export type DrawPlanItem = {
  deckId: string;
  card: CardDefinition;
};

export type DrawPlan = {
  items: DrawPlanItem[];
  message: string;
  perSet?: number;
};

export type DrawPreset = {
  id: string;
  label: string;
  title: string;
  description: string;
  unavailableDescription: string;
  requiredDeckIds: string[];
  cardsPerSet: number;
  singleSet?: boolean;
  canPlan: (context: DrawContext, amount: number) => boolean;
  plan: (context: DrawContext, amount: number, random?: () => number) => DrawPlan | null;
};

function findDeck(context: DrawContext, deckId: string): Deck | undefined {
  return context.decks.find((deck) => deck.id === deckId);
}

function placeCountMessage(count: number, extra = ""): string {
  const orientation = "face down";
  const lead =
    count === 1
      ? `Move over the grid and click to place the card ${orientation}.`
      : `Move over the grid and click to place ${count} cards ${orientation}.`;
  return `${extra}${lead} Esc or right-click to cancel.`;
}

export function planTopOfDeckDraw(
  context: DrawContext,
  deckIds: string[],
  amount: number,
): DrawPlan | null {
  if (deckIds.length === 0 || amount < 1) return null;

  const selectedDecks = deckIds.map((deckId) => findDeck(context, deckId));
  if (selectedDecks.some((deck) => !deck)) return null;

  for (const deck of selectedDecks as Deck[]) {
    if ((context.drawPiles[deck.id]?.length ?? 0) < amount) return null;
  }

  const items: DrawPlanItem[] = [];
  for (let setIndex = 0; setIndex < amount; setIndex += 1) {
    for (const deck of selectedDecks as Deck[]) {
      const pile = context.drawPiles[deck.id] ?? [];
      const card = deck.cards.find((candidate) => candidate.id === pile[setIndex]);
      if (!card) return null;
      items.push({ deckId: deck.id, card });
    }
  }

  return {
    items,
    message: placeCountMessage(items.length),
  };
}

export function canPlanTopOfDeckDraw(
  context: DrawContext,
  deckIds: string[],
  amount: number,
): boolean {
  if (deckIds.length === 0 || amount < 1) return false;
  return deckIds.every((deckId) => {
    const exists = context.decks.some((deck) => deck.id === deckId);
    return exists && (context.drawPiles[deckId]?.length ?? 0) >= amount;
  });
}

type TopOfDeckPresetSpec = {
  id: string;
  label: string;
  title: string;
  description: string;
  deckIds: string[];
  singleSet?: boolean;
};

function topOfDeckPreset(spec: TopOfDeckPresetSpec): DrawPreset {
  const isSingle = Boolean(spec.singleSet);
  return {
    id: spec.id,
    label: spec.label,
    title: spec.title,
    description: spec.description,
    unavailableDescription: "Not enough cards remaining in one or more decks. Return cards to their decks or reset the table.",
    requiredDeckIds: [...spec.deckIds],
    cardsPerSet: spec.deckIds.length,
    singleSet: isSingle,
    canPlan: (context, amount) => canPlanTopOfDeckDraw(context, spec.deckIds, isSingle ? 1 : amount),
    plan: (context, amount) => planTopOfDeckDraw(context, spec.deckIds, isSingle ? 1 : amount),
  };
}

export const CORE_STORY_DECK_ID = "05-core-story";
export const BUT_DECK_ID = "06-but";
export const THEREFORE_DECK_ID = "07-therefore";
const BT_DECK_IDS = [CORE_STORY_DECK_ID, BUT_DECK_ID, THEREFORE_DECK_ID];

type FamilyPool = {
  family: string;
  buts: CardDefinition[];
  therefores: CardDefinition[];
};

function remainingById(deck: Deck | undefined, pileIds: string[]): CardDefinition[] {
  if (!deck) return [];
  const order = new Map(pileIds.map((id, index) => [id, index]));
  return deck.cards
    .filter((card) => order.has(card.id))
    .sort((x, y) => (order.get(x.id) ?? 0) - (order.get(y.id) ?? 0));
}

function familyPools(context: DrawContext): FamilyPool[] {
  const butDeck = findDeck(context, BUT_DECK_ID);
  const therDeck = findDeck(context, THEREFORE_DECK_ID);
  const buts = remainingById(butDeck, context.drawPiles[BUT_DECK_ID] ?? []);
  const theres = remainingById(therDeck, context.drawPiles[THEREFORE_DECK_ID] ?? []);
  const families = Array.from(new Set(buts.map((card) => card.typeLabel ?? "")));
  return families
    .map((family) => ({
      family,
      buts: buts.filter((card) => (card.typeLabel ?? "") === family),
      therefores: theres.filter((card) => (card.typeLabel ?? "") === family),
    }))
    .filter((pool) => pool.buts.length > 0 && pool.therefores.length > 0);
}

function maxFamilyPairs(context: DrawContext): number {
  return familyPools(context).reduce(
    (total, pool) => total + Math.min(pool.buts.length, pool.therefores.length),
    0,
  );
}

function canPlanStoryChains(context: DrawContext, amount: number): boolean {
  if (amount < 1) return false;
  const coreLeft = (context.drawPiles[CORE_STORY_DECK_ID] ?? []).length;
  return coreLeft >= amount && maxFamilyPairs(context) >= amount;
}

function pickRandom<T>(items: T[], random: () => number): T {
  const index = Math.min(items.length - 1, Math.max(0, Math.floor(random() * items.length)));
  return items[index];
}

function drawFamilyPair(
  pools: FamilyPool[],
  usedIds: Set<string>,
  random: () => number,
  preferredPools?: FamilyPool[],
): { but: CardDefinition; therefore: CardDefinition } | null {
  const available = pools.filter(
    (pool) =>
      pool.buts.some((card) => !usedIds.has(card.id)) &&
      pool.therefores.some((card) => !usedIds.has(card.id)),
  );
  if (available.length === 0) return null;
  const poolSource =
    preferredPools && preferredPools.some((pref) => available.some((pool) => pool.family === pref.family))
      ? available.filter((pool) => preferredPools.some((pref) => pref.family === pool.family))
      : available;
  const pool = pickRandom(poolSource, random);
  const buts = pool.buts.filter((card) => !usedIds.has(card.id));
  const theres = pool.therefores.filter((card) => !usedIds.has(card.id));
  const but = pickRandom(buts, random);
  const therefore = pickRandom(theres, random);
  usedIds.add(but.id);
  usedIds.add(therefore.id);
  return { but, therefore };
}

function planStoryChain(
  context: DrawContext,
  amount: number,
  random: () => number = Math.random,
): DrawPlan | null {
  if (!canPlanStoryChains(context, amount)) return null;
  const coreDeck = findDeck(context, CORE_STORY_DECK_ID);
  const corePool = remainingById(coreDeck, context.drawPiles[CORE_STORY_DECK_ID] ?? []);
  const pools = familyPools(context);
  const usedIds = new Set<string>();
  const items: DrawPlanItem[] = [];

  for (let index = 0; index < amount; index += 1) {
    const coresLeft = corePool.filter((card) => !usedIds.has(card.id));
    if (coresLeft.length === 0) return null;
    const core = pickRandom(coresLeft, random);
    usedIds.add(core.id);
    const pair = drawFamilyPair(pools, usedIds, random);
    if (!pair) return null;
    items.push(
      { deckId: CORE_STORY_DECK_ID, card: core },
      { deckId: BUT_DECK_ID, card: pair.but },
      { deckId: THEREFORE_DECK_ID, card: pair.therefore },
    );
  }

  return { items, perSet: 3, message: placeCountMessage(items.length) };
}

function planButThereforePair(
  context: DrawContext,
  amount: number,
  random: () => number = Math.random,
): DrawPlan | null {
  if (amount < 1 || maxFamilyPairs(context) < amount) return null;
  const pools = familyPools(context);
  const usedIds = new Set<string>();
  const items: DrawPlanItem[] = [];

  const butDeck = findDeck(context, BUT_DECK_ID);
  const lastPlacedBut = [...context.tableCards]
    .reverse()
    .find((card) => card.sourceDeckId === BUT_DECK_ID);
  let lastFamily = lastPlacedBut
    ? butDeck?.cards.find((card) => card.id === lastPlacedBut.sourceCardId)?.typeLabel
    : undefined;

  for (let index = 0; index < amount; index += 1) {
    const nonRepeatPools = lastFamily ? pools.filter((pool) => pool.family !== lastFamily) : pools;
    const pair =
      drawFamilyPair(pools, usedIds, random, nonRepeatPools) ??
      drawFamilyPair(pools, usedIds, random);
    if (!pair) return null;
    lastFamily = pair.but.typeLabel ?? undefined;
    items.push(
      { deckId: BUT_DECK_ID, card: pair.but },
      { deckId: THEREFORE_DECK_ID, card: pair.therefore },
    );
  }

  return { items, perSet: 2, message: placeCountMessage(items.length) };
}

const LOADOUT_UNAVAILABLE =
  "Needs +2, +1, and −1 Talents from 3 distinct attributes plus matching cards left in Weapons and Abilities. Return cards or reset the table.";
const ATTR_UNAVAILABLE =
  "Not enough +2, +1, and −1 cards remain in three distinct attributes. Return cards to the deck or reset the table.";


export const STORY_DECK_ID = "01-part-story";
export const MW_DECK_ID = "02-mission-weird";
export const INCIDENT_DECK_ID = "03-major-incident";
export const SUPPLIES_DECK_ID = "04-supplies";

export function nextStoryBeatStep(tableCards: TableCard[]): "story" | "mission" | "incident" | "done" {
  let s = 0, m = 0, i = 0;
  for (const card of tableCards) {
    if (card.sourceDeckId === STORY_DECK_ID) s += 1;
    else if (card.sourceDeckId === MW_DECK_ID) m += 1;
    else if (card.sourceDeckId === INCIDENT_DECK_ID) i += 1;
  }
  if (s >= 4 && i >= 4) return "done";
  if (s <= i) return "story";
  if (m < s) return "mission";
  return "incident";
}

function planStoryBeat(ctx: DrawContext, random: () => number): DrawPlan | null {
  const step = nextStoryBeatStep(ctx.tableCards);
  if (step === "done") return null;
  const deckId = step === "story" ? STORY_DECK_ID : step === "mission" ? MW_DECK_ID : INCIDENT_DECK_ID;
  const deck = findDeck(ctx, deckId);
  if (!deck) return null;
  const candidates = ctx.drawPiles[deckId] ?? [];
  if (candidates.length === 0) return null;
  const chosenId = candidates[Math.floor(random() * candidates.length)];
  const card = deck.cards.find((c) => c.id === chosenId);
  if (!card) return null;
  const labels = { story: "Part Story", mission: "Commission", incident: "Major Incident" };
  return {
    items: [{ deckId, card }],
    message: `Next beat: ${labels[step]}. Click the board to place face down. Esc or right-click to cancel.`,
  };
}

export const DRAW_PRESETS: DrawPreset[] = [
  {
    id: "story-chain",
    label: "STORY CHAIN",
    title: "Draw Core Story → BUT → Therefore chain",
    description: "Draws 1 Core Story clause plus a matching-family BUT and Therefore clause per set (each set is one row, face down). Read Core, then 'but' + BUT card, then 'therefore' + Therefore card aloud as one sentence.",
    unavailableDescription: "Not enough Core Story cards or matching-family BUT / Therefore pairs remain. Return cards to their decks or reset.",
    requiredDeckIds: BT_DECK_IDS,
    cardsPerSet: 3,
    canPlan: (context, amount) => canPlanStoryChains(context, amount),
    plan: (context, amount, random = Math.random) => planStoryChain(context, amount, random),
  },
  {
    id: "but-then-therefore",
    label: "BUT → THEREFORE",
    title: "Add a BUT + matching Therefore pair",
    description: "Draws 1 random BUT obstacle and 1 Therefore solution from the same obstacle family (avoids repeating the last But family on the table where possible). Use it to grow a chain.",
    unavailableDescription: "Not enough matching-family BUT / Therefore pairs remain. Return cards to their decks or reset.",
    requiredDeckIds: [BUT_DECK_ID, THEREFORE_DECK_ID],
    cardsPerSet: 2,
    canPlan: (context, amount) => amount >= 1 && maxFamilyPairs(context) >= amount,
    plan: (context, amount, random = Math.random) => planButThereforePair(context, amount, random),
  },
  topOfDeckPreset({
    id: "core-story-card",
    label: "CORE STORY",
    title: "Draw a Core Story card",
    description: "Draw 1 goal clause from the Core Story deck. Places face down.",
    deckIds: [CORE_STORY_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "but-card",
    label: "BUT",
    title: "Draw a BUT obstacle card",
    description: "Draw 1 obstacle clause from the BUT deck. Places face down.",
    deckIds: [BUT_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "therefore-card",
    label: "THEREFORE",
    title: "Draw a Therefore action card",
    description: "Draw 1 action clause from the Therefore deck. Mix and match freely. Places face down.",
    deckIds: [THEREFORE_DECK_ID],
    singleSet: true,
  }),
  {
    id: "next-story-beat",
    label: "NEXT STORY BEAT",
    title: "Auto: Story → Commission → Incident",
    description: "Draws the next beat of the 4-Part loop automatically from the cards already on the board: Part Story → Commission → Major Incident. Places face down.",
    unavailableDescription: "All 4 Parts are complete, or that beat's Story deck is empty. Return story cards to their decks to draw again.",
    requiredDeckIds: [STORY_DECK_ID, MW_DECK_ID, INCIDENT_DECK_ID],
    cardsPerSet: 1,
    singleSet: true,
    canPlan: (context) => planStoryBeat(context, () => 0) !== null,
    plan: (context, _amount, random = Math.random) => planStoryBeat(context, random),
  },
  {
    id: "character-attributes",
    label: "CHARACTER ATTRIBUTES",
    title: "Random +2, +1, and −1",
    description: "Three cards from three different attributes in +2, +1, −1 order. Places face down and removes them from Attribute Talents; −2 cards stay in the deck.",
    unavailableDescription: ATTR_UNAVAILABLE,
    requiredDeckIds: [ATTRIBUTE_TALENTS_DECK_ID],
    cardsPerSet: 3,
    singleSet: true,
    canPlan: (context) => {
      const talentDeck = findDeck(context, ATTRIBUTE_TALENTS_DECK_ID);
      return canDrawCharacterAttributes(talentDeck, context.drawPiles[ATTRIBUTE_TALENTS_DECK_ID] ?? []);
    },
    plan: (context, _amount, random = Math.random) => {
      const talentDeck = findDeck(context, ATTRIBUTE_TALENTS_DECK_ID);
      const cards = talentDeck
        ? selectCharacterAttributeCards(talentDeck, context.drawPiles[talentDeck.id] ?? [], random)
        : null;
      if (!talentDeck || !cards) return null;
      return {
        items: cards.map((card) => ({ deckId: talentDeck.id, card })),
        message: placeCountMessage(cards.length),
      };
    },
  },
  {
    id: "character-loadout",
    label: "CHARACTER LOADOUT",
    title: "Weapon, Ability, +2, +1, −1",
    description: "Draws 1 random Weapon from your drawn +2 and 1 random Ability from your drawn +1, plus +2, +1, and −1 Talents from 3 different attributes. Places 5 cards face down in Weapon, Ability, +2, +1, −1 order.",
    unavailableDescription: LOADOUT_UNAVAILABLE,
    requiredDeckIds: [ATTRIBUTE_TALENTS_DECK_ID, WEAPONS_DECK_ID, ABILITIES_DECK_ID],
    cardsPerSet: 5,
    singleSet: true,
    canPlan: (context) =>
      canDrawCharacterLoadoutSet(
        findDeck(context, ATTRIBUTE_TALENTS_DECK_ID),
        findDeck(context, WEAPONS_DECK_ID),
        findDeck(context, ABILITIES_DECK_ID),
        context.drawPiles[ATTRIBUTE_TALENTS_DECK_ID] ?? [],
        context.drawPiles[WEAPONS_DECK_ID] ?? [],
        context.drawPiles[ABILITIES_DECK_ID] ?? [],
      ),
    plan: (context, _amount, random = Math.random) => {
      const talentDeck = findDeck(context, ATTRIBUTE_TALENTS_DECK_ID);
      const cards = selectCharacterLoadoutSetCards(
        talentDeck,
        findDeck(context, WEAPONS_DECK_ID),
        findDeck(context, ABILITIES_DECK_ID),
        context.drawPiles[ATTRIBUTE_TALENTS_DECK_ID] ?? [],
        context.drawPiles[WEAPONS_DECK_ID] ?? [],
        context.drawPiles[ABILITIES_DECK_ID] ?? [],
        random,
      );
      if (!talentDeck || !cards) return null;
      // selectCharacterLoadoutSetCards returns [weapon, ability, ...talents]
      const deckIds = [WEAPONS_DECK_ID, ABILITIES_DECK_ID, talentDeck.id, talentDeck.id, talentDeck.id];
      return {
        items: cards.map((card, index) => ({ deckId: deckIds[index], card })),
        message: placeCountMessage(cards.length),
      };
    },
  },
  topOfDeckPreset({
    id: "part-story",
    label: "PART STORY",
    title: "Draw a Part Story scene",
    description: "Draw 1 Part Story scene with an NPC asking the group their names and strengths. Places face down.",
    deckIds: [STORY_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "mission-weird",
    label: "COMMISSION",
    title: "Draw a commission",
    description: "Draw 1 spoken mission commission from a client. Places face down.",
    deckIds: [MW_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "major-incident-regular",
    label: "MAJOR INCIDENT",
    title: "Draw a regular Major Incident",
    description: "Draw 1 non-climax Major Incident card for Parts 1–3. Places face down.",
    deckIds: [INCIDENT_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "supplies",
    label: "SUPPLIES",
    title: "Draw a Supplies card",
    description: "Draw 1 Supplies card (numbers 0 to 5, 8 of each) from the 48-card Supplies deck like any normal card.",
    deckIds: [SUPPLIES_DECK_ID],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "hero-motive",
    label: "HERO MOTIVE",
    title: "Character Motive",
    description: "Draw a character motive and link its story hook to the open Task and the local culture.",
    deckIds: ["motives"],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "story1-world-test",
    label: "STORY 1 TEST",
    title: "Setting + Culture + Incident",
    description: "Draw one Setting, one Culture & Tension, and one Incident card together to build a Story 1 opening.",
    deckIds: ["test-story1-setting", "test-story1-culture", "test-story1-incident"],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "complete-story-sentence",
    label: "COMPLETE STORY SENTENCE",
    title: "Purpose + Task + Mythic + Source + Price",
    description: "Generate Purpose first, then task, mythic target, source, and independent price.",
    deckIds: ["32-story-purpose", "25-story-seed-task", "26-story-seed-mythic", "31-story-source", "33-story-price"],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "apparent-quest",
    label: "APPARENT QUEST",
    title: "Purpose + Task + Mythic + Source",
    description: "Generate Purpose, task, mythic target, and source without Price. Discover Price later during play.",
    deckIds: ["32-story-purpose", "25-story-seed-task", "26-story-seed-mythic", "31-story-source"],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "story-opening",
    label: "STORY OPENING",
    title: "Task + Mythic + Source",
    description: "Generate only the action, target, and source. Discover Purpose and Price during play.",
    deckIds: ["25-story-seed-task", "26-story-seed-mythic", "31-story-source"],
    singleSet: true,
  }),
  topOfDeckPreset({
    id: "character-bond",
    label: "CHARACTER BOND",
    title: "Relationship + History",
    description: "Generate two parts of a relationship in reading order.",
    deckIds: ["21-relationship", "22-history"],
  }),
  topOfDeckPreset({
    id: "ordinary-situation",
    label: "ORDINARY SITUATION",
    title: "Event + Focus",
    description: "What happens? What is involved or affected?",
    deckIds: ["18-oracle-event", "19-oracle-focus"],
  }),
  topOfDeckPreset({
    id: "important-encounter",
    label: "IMPORTANT ENCOUNTER",
    title: "Event + Focus + Twist",
    description: "Add how or under what circumstances the event happens.",
    deckIds: ["18-oracle-event", "19-oracle-focus", "20-oracle-twist"],
  }),
];

export function presetsForDecks(decks: Deck[]): DrawPreset[] {
  const ids = new Set(decks.map((deck) => deck.id));
  return DRAW_PRESETS.filter((preset) => preset.requiredDeckIds.every((id) => ids.has(id)));
}


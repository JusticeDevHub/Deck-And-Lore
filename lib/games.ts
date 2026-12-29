import { join } from "node:path";
import type { Deck } from "@/lib/csv";
import { loadDeck, loadDecks } from "@/lib/decks";

export type Game = {
  id: string;
  name: string;
  decks: Deck[];
};

const DECK_DIRECTORY = join(process.cwd(), "data", "decks");
const MAIN_DECK_DIRECTORY = join(process.cwd(), "data", "main-decks");
const TAROT_AND_POKER_DIRECTORY = join(process.cwd(), "data", "tarot-and-poker");
const CAMPAIGN_DECK_DIRECTORY = join(process.cwd(), "data", "campaign-decks");

type MainDeckSpec = {
  fileName: string;
  name: string;
  group: string;
  mainOnly?: boolean;
  campaignOnly?: boolean;
};

const MAIN_DECK_SPECS: MainDeckSpec[] = [
  { fileName: "32-story-purpose.csv", name: "Purpose", group: "Story", mainOnly: true },
  { fileName: "25-story-seed-task.csv", name: "Task", group: "Story" },
  { fileName: "26-story-seed-mythic.csv", name: "Mythic", group: "Story" },
  { fileName: "31-story-source.csv", name: "Source", group: "Story" },
  { fileName: "33-story-price.csv", name: "Price", group: "Story" },
  { fileName: "part-1-call.csv", name: "Part 1: The Call", group: "Stage Scripts", mainOnly: true },
  { fileName: "part-2-mythic.csv", name: "Part 2: Mythic & Master", group: "Stage Scripts", mainOnly: true },
  { fileName: "part-3-villain.csv", name: "Part 3: The Villain", group: "Stage Scripts", mainOnly: true },
  { fileName: "part-4-climax.csv", name: "Part 4: The Climax", group: "Stage Scripts", mainOnly: true },
  { fileName: "part-5-price.csv", name: "Part 5: The Price", group: "Stage Scripts", mainOnly: true },
  { fileName: "experiment-setting-culture.csv", name: "Experiment: Setting & Culture", group: "Experiments", mainOnly: true },
  { fileName: "test-story1-setting.csv", name: "Test 1A: Setting", group: "Experiments", mainOnly: true },
  { fileName: "test-story1-culture.csv", name: "Test 1B: Culture & Tension", group: "Experiments", mainOnly: true },
  { fileName: "test-story1-incident.csv", name: "Test 1C: Incident", group: "Experiments", mainOnly: true },
  { fileName: "road-scenarios.csv", name: "Road Scenario", group: "Road", mainOnly: true },
  { fileName: "36-story-attributes.csv", name: "Attribute", group: "Attributes" },
  { fileName: "30-attribute-talents.csv", name: "Attribute Talents", group: "Attributes" },
  { fileName: "motives.csv", name: "Motive", group: "Motives", mainOnly: true },
  { fileName: "34-attribute-weapons.csv", name: "Weapons", group: "Weapons & Abilities" },
  { fileName: "35-abilities.csv", name: "Abilities", group: "Weapons & Abilities" },
  { fileName: "18-oracle-event.csv", name: "Event", group: "Oracle" },
  { fileName: "19-oracle-focus.csv", name: "Focus", group: "Oracle" },
];

const CAMPAIGN_DECK_SPECS: MainDeckSpec[] = [
  { fileName: "30-attribute-talents.csv", name: "Attribute Talents", group: "Character Development" },
  { fileName: "34-attribute-weapons.csv", name: "Weapons", group: "Character Development" },
  { fileName: "35-abilities.csv", name: "Abilities", group: "Character Development" },
  { fileName: "01-part-story.csv", name: "Part Story", group: "Story Beats", campaignOnly: true },
  { fileName: "02-mission-weird.csv", name: "Commissions", group: "Story Beats", campaignOnly: true },
  { fileName: "03-major-incident.csv", name: "Major Incident", group: "Story Beats", campaignOnly: true },
  { fileName: "04-supplies.csv", name: "Supplies", group: "Resources", campaignOnly: true },
  { fileName: "05-core-story.csv", name: "Core Story", group: "But & Therefore", campaignOnly: true },
  { fileName: "06-but.csv", name: "BUT", group: "But & Therefore", campaignOnly: true },
  { fileName: "07-therefore.csv", name: "Therefore", group: "But & Therefore", campaignOnly: true },
];

async function loadSpecDecks(specs: MainDeckSpec[]): Promise<Deck[]> {
  return Promise.all(
    specs.map(async (spec) => {
      const directory = spec.campaignOnly ? CAMPAIGN_DECK_DIRECTORY : spec.mainOnly ? MAIN_DECK_DIRECTORY : DECK_DIRECTORY;
      const deck = await loadDeck(join(directory, spec.fileName), spec.name);
      return { ...deck, group: spec.group };
    }),
  );
}

async function loadMainDecks(): Promise<Deck[]> {
  return loadSpecDecks(MAIN_DECK_SPECS);
}

async function loadCampaignDecks(): Promise<Deck[]> {
  return loadSpecDecks(CAMPAIGN_DECK_SPECS);
}

export async function loadGames(): Promise<Game[]> {
  const [campaignDecks, prototype2Decks, prototypeDecks, tarot, poker] = await Promise.all([
    loadCampaignDecks(),
    loadMainDecks(),
    loadDecks(),
    loadDeck(join(TAROT_AND_POKER_DIRECTORY, "tarot.csv"), "Tarot · 78 cards"),
    loadDeck(join(TAROT_AND_POKER_DIRECTORY, "poker.csv"), "Poker · 52 cards"),
  ]);

  return [
    // New campaign-focused Deck & Lore game; built up incrementally from core character decks.
    { id: "deck-and-lore-campaign", name: "Deck & Lore", decks: campaignDecks },
    // Prototype 2 keeps the previous main id so its saved tables stay attached.
    { id: "deck-and-lore-main", name: "Prototype 2", decks: prototype2Decks },
    // Prototype 1 keeps its original id so existing saved tables remain attached to it.
    { id: "deck-and-lore", name: "Prototype 1", decks: prototypeDecks },
    { id: "tarot-and-poker", name: "Tarot & Poker", decks: [tarot, poker] },
  ];
}

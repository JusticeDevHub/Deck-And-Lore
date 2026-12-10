import { PlaytestTable } from "@/components/playtest-table";
import { loadDecks } from "@/lib/decks";

export default async function Home() {
  const decks = await loadDecks();
  return <PlaytestTable decks={decks} />;
}

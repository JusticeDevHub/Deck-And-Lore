import { PlaytestTable } from "@/components/playtest-table";
import { loadGames } from "@/lib/games";

export default async function Home() {
  const games = await loadGames();
  return <PlaytestTable games={games} />;
}

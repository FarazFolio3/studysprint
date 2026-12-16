import "server-only";
import { getSupabase } from "./supabase";

export type DeckSummary = {
  id: string;
  name: string;
  cardCount: number;
};

export async function listDecks(): Promise<DeckSummary[]> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, cards(count)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load decks: ${error.message}`);

  return data.map((deck) => ({
    id: deck.id,
    name: deck.name,
    cardCount: deck.cards[0]?.count ?? 0,
  }));
}

export async function createDeck(name: string): Promise<void> {
  const { error } = await getSupabase().from("decks").insert({ name });
  if (error) throw new Error(`Could not create deck: ${error.message}`);
}

export type Deck = { id: string; name: string };

// Returns null when no deck has this id, including ids that are not valid uuids.
export async function getDeck(id: string): Promise<Deck | null> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();
  if (error?.code === "22P02") return null; // invalid uuid syntax
  if (error) throw new Error(`Could not load deck: ${error.message}`);
  return data;
}

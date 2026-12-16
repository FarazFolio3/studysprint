import "server-only";
import { getSupabase } from "./supabase";

export type Deck = { id: string; name: string };
export type DeckSummary = Deck & { cardCount: number };

// Postgres error raised when a string isn't valid for the column type,
// e.g. looking up a deck or card by an id that isn't a uuid.
export const INVALID_TEXT_REPRESENTATION = "22P02";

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

// Returns null when no deck has this id, including ids that are not valid uuids.
export async function getDeck(id: string): Promise<Deck | null> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();
  if (error?.code === INVALID_TEXT_REPRESENTATION) return null;
  if (error) throw new Error(`Could not load deck: ${error.message}`);
  return data;
}

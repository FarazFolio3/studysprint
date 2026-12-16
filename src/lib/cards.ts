import "server-only";
import { getSupabase } from "./supabase";
import type { CardInput } from "./validation";

export type CardSummary = {
  id: string;
  front: string;
  back: string;
  box: number;
};

export async function listCards(deckId: string): Promise<CardSummary[]> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("id, front, back, box")
    .eq("deck_id", deckId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Could not load cards: ${error.message}`);
  return data;
}

// Box, due_at and created_at come from the schema defaults: box 1, and both
// times are now() of the same transaction, so a new card is due the moment it
// is created.
export async function createCard(deckId: string, card: CardInput): Promise<void> {
  const { error } = await getSupabase()
    .from("cards")
    .insert({ deck_id: deckId, front: card.front, back: card.back });
  if (error) throw new Error(`Could not create card: ${error.message}`);
}

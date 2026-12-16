import "server-only";
import { INVALID_TEXT_REPRESENTATION } from "./decks";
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
    .insert({ deck_id: deckId, ...card });
  if (error) throw new Error(`Could not create card: ${error.message}`);
}

// Writes only the text, so the card keeps its box and due time. Returns false
// when the deck has no card with this id, including ids that are not uuids.
export async function updateCardText(
  deckId: string,
  cardId: string,
  card: CardInput,
): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("cards")
    .update(card)
    .eq("id", cardId)
    .eq("deck_id", deckId)
    .select("id");
  if (error?.code === INVALID_TEXT_REPRESENTATION) return false;
  if (error) throw new Error(`Could not update card: ${error.message}`);
  return data.length > 0;
}

// Deleting a card that is already gone is not an error.
export async function deleteCard(deckId: string, cardId: string): Promise<void> {
  const { error } = await getSupabase()
    .from("cards")
    .delete()
    .eq("id", cardId)
    .eq("deck_id", deckId);
  if (error?.code === INVALID_TEXT_REPRESENTATION) return;
  if (error) throw new Error(`Could not delete card: ${error.message}`);
}

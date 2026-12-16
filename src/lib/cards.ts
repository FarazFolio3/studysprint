import "server-only";
import { getSupabase, INVALID_TEXT_REPRESENTATION } from "./supabase";
import type { ScheduledCard } from "./scheduler";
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

export type StudyCard = CardSummary & ScheduledCard;

// Every card in the deck with its schedule, for building a session and the
// Study button. Order does not matter: the scheduler sorts.
export async function listStudyCards(deckId: string): Promise<StudyCard[]> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("id, front, back, box, due_at, created_at")
    .eq("deck_id", deckId);
  if (error) throw new Error(`Could not load cards: ${error.message}`);
  return data.map(({ due_at, created_at, ...card }) => ({
    ...card,
    dueAt: new Date(due_at),
    createdAt: new Date(created_at),
  }));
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

// Returns null when the deck has no card with this id, including ids that are
// not uuids.
export async function getCardBox(deckId: string, cardId: string): Promise<number | null> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("box")
    .eq("id", cardId)
    .eq("deck_id", deckId)
    .maybeSingle();
  if (error?.code === INVALID_TEXT_REPRESENTATION) return null;
  if (error) throw new Error(`Could not load card: ${error.message}`);
  return data?.box ?? null;
}

// Writes only the schedule, so the card keeps its text. Returns false when the
// deck has no card with this id.
export async function updateCardSchedule(
  deckId: string,
  cardId: string,
  schedule: { box: number; dueAt: Date },
): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("cards")
    .update({ box: schedule.box, due_at: schedule.dueAt.toISOString() })
    .eq("id", cardId)
    .eq("deck_id", deckId)
    .select("id");
  if (error?.code === INVALID_TEXT_REPRESENTATION) return false;
  if (error) throw new Error(`Could not save the answer: ${error.message}`);
  return data.length > 0;
}

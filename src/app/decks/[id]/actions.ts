"use server";

import { refresh } from "next/cache";
import {
  createCard,
  deleteCard,
  getCardSchedule,
  updateCardSchedule,
  updateCardText,
} from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { readField } from "@/lib/form";
import { reschedule, type AnswerResult } from "@/lib/scheduler";
import { validateCard, type CardErrors, type CardInput } from "@/lib/validation";

// Shared by the add and edit card forms.
type CardFormState = {
  errors: CardErrors;
  formError: string | null;
  values: CardInput;
  // Bumped on every submission so the form remounts and its fields pick up
  // `values`: what was typed after an error, or the saved text after a save.
  resetKey: number;
};

export type NewCardState = CardFormState;
export type EditCardState = CardFormState & { saved: boolean };

const EMPTY_CARD: CardInput = { front: "", back: "" };

function readCardInput(formData: FormData): CardInput {
  return { front: readField(formData, "front"), back: readField(formData, "back") };
}

export async function addCardAction(
  deckId: string,
  prev: NewCardState,
  formData: FormData,
): Promise<NewCardState> {
  const values = readCardInput(formData);
  const resetKey = prev.resetKey + 1;
  const result = validateCard(values);
  if (!result.ok) return { errors: result.error, formError: null, values, resetKey };

  try {
    // deckId comes from the client, so confirm the deck exists before writing.
    if (!(await getDeck(deckId))) {
      return { errors: {}, formError: "This deck no longer exists.", values, resetKey };
    }
    await createCard(deckId, result.value);
  } catch {
    return {
      errors: {},
      formError: "Could not save the card. Please try again.",
      values,
      resetKey,
    };
  }

  refresh();
  return { errors: {}, formError: null, values: EMPTY_CARD, resetKey };
}

export async function editCardAction(
  deckId: string,
  cardId: string,
  prev: EditCardState,
  formData: FormData,
): Promise<EditCardState> {
  const values = readCardInput(formData);
  const resetKey = prev.resetKey + 1;
  const result = validateCard(values);
  if (!result.ok) {
    return { errors: result.error, formError: null, values, resetKey, saved: false };
  }

  try {
    if (!(await updateCardText(deckId, cardId, result.value))) {
      return {
        errors: {},
        formError: "This card no longer exists.",
        values,
        resetKey,
        saved: false,
      };
    }
  } catch {
    return {
      errors: {},
      formError: "Could not save the card. Please try again.",
      values,
      resetKey,
      saved: false,
    };
  }

  refresh();
  return { errors: {}, formError: null, values: result.value, resetKey, saved: true };
}

// The result of an action that either works or reports one error message.
export type ActionState = { error: string | null };

// Used with useActionState; the previous state and form data are not needed.
export async function deleteCardAction(deckId: string, cardId: string): Promise<ActionState> {
  try {
    await deleteCard(deckId, cardId);
  } catch {
    return { error: "Could not delete the card. Please try again." };
  }

  refresh();
  return { error: null };
}

// `skipped` is true when the card can't be answered any more: it was deleted,
// isn't due, or was already answered elsewhere. The session moves past it.
export type RecordAnswerState = ActionState & { skipped: boolean };

// Saves one study answer. Called from the study session, not a form. The box
// and due time are read from the database rather than trusted from the client,
// and the save only lands if the card is still due and unchanged. It does not
// refresh the page, which would rebuild the session the student is in.
export async function recordAnswerAction(
  deckId: string,
  cardId: string,
  result: AnswerResult,
): Promise<RecordAnswerState> {
  if (result !== "got" && result !== "missed") {
    return { error: "Unknown answer.", skipped: false };
  }

  try {
    const now = new Date();
    const current = await getCardSchedule(deckId, cardId);
    if (!current || current.dueAt > now) return { error: null, skipped: true };
    const next = reschedule(current, result, now);
    const saved = await updateCardSchedule(deckId, cardId, current.box, next, now);
    if (!saved) return { error: null, skipped: true };
  } catch {
    return { error: "Could not save your answer. Please try again.", skipped: false };
  }
  return { error: null, skipped: false };
}

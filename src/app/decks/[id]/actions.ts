"use server";

import { refresh } from "next/cache";
import {
  createCard,
  deleteCard,
  getCardBox,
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

export type DeleteCardState = { error: string | null };

// Used with useActionState; the previous state and form data are not needed.
export async function deleteCardAction(
  deckId: string,
  cardId: string,
): Promise<DeleteCardState> {
  try {
    await deleteCard(deckId, cardId);
  } catch {
    return { error: "Could not delete the card. Please try again." };
  }

  refresh();
  return { error: null };
}

export type RecordAnswerState = { error: string | null };

// Saves one study answer. Called from the study session, not a form. The box
// is read from the database rather than trusted from the client. It does not
// refresh the page, which would rebuild the session the student is in.
export async function recordAnswerAction(
  deckId: string,
  cardId: string,
  result: AnswerResult,
): Promise<RecordAnswerState> {
  if (result !== "got" && result !== "missed") return { error: "Unknown answer." };

  try {
    const box = await getCardBox(deckId, cardId);
    if (box === null) return { error: "This card no longer exists." };
    const saved = await updateCardSchedule(deckId, cardId, reschedule({ box }, result, new Date()));
    if (!saved) return { error: "This card no longer exists." };
  } catch {
    return { error: "Could not save your answer. Please try again." };
  }
  return { error: null };
}

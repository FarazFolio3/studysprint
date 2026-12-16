"use server";

import { refresh } from "next/cache";
import { createCard, deleteCard, updateCardText } from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { readField } from "@/lib/form";
import { validateCard, type CardErrors, type CardInput } from "@/lib/validation";

export type NewCardState = {
  errors: CardErrors;
  formError: string | null;
  values: CardInput;
  // Bumped on every submission so the form remounts and its fields pick up
  // `values`: what was typed after an error, or empty after a save.
  resetKey: number;
};

const EMPTY_CARD: CardInput = { front: "", back: "" };

export async function addCardAction(
  deckId: string,
  prev: NewCardState,
  formData: FormData,
): Promise<NewCardState> {
  const values: CardInput = {
    front: readField(formData, "front"),
    back: readField(formData, "back"),
  };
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

export type EditCardState = {
  errors: CardErrors;
  formError: string | null;
  values: CardInput;
  saved: boolean;
  // Bumped on every submission so the form remounts with `values`.
  resetKey: number;
};

export async function editCardAction(
  deckId: string,
  cardId: string,
  prev: EditCardState,
  formData: FormData,
): Promise<EditCardState> {
  const values: CardInput = {
    front: readField(formData, "front"),
    back: readField(formData, "back"),
  };
  const failed = { saved: false, values, resetKey: prev.resetKey + 1 };
  const result = validateCard(values);
  if (!result.ok) return { ...failed, errors: result.error, formError: null };

  try {
    if (!(await updateCardText(deckId, cardId, result.value))) {
      return { ...failed, errors: {}, formError: "This card no longer exists." };
    }
  } catch {
    return { ...failed, errors: {}, formError: "Could not save the card. Please try again." };
  }

  refresh();
  return {
    errors: {},
    formError: null,
    values: result.value,
    saved: true,
    resetKey: prev.resetKey + 1,
  };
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

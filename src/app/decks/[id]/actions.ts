"use server";

import { refresh } from "next/cache";
import { createCard } from "@/lib/cards";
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

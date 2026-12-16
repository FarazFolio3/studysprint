"use server";

import { refresh } from "next/cache";
import { createCard } from "@/lib/cards";
import { validateCard, type CardErrors } from "@/lib/validation";

export type NewCardState = {
  errors: CardErrors;
  formError: string | null;
  front: string;
  back: string;
};

function readField(formData: FormData, name: string): string {
  const field = formData.get(name);
  return typeof field === "string" ? field : "";
}

export async function addCardAction(
  deckId: string,
  _prev: NewCardState,
  formData: FormData,
): Promise<NewCardState> {
  const front = readField(formData, "front");
  const back = readField(formData, "back");
  const result = validateCard({ front, back });
  if (!result.ok) return { errors: result.errors, formError: null, front, back };

  try {
    await createCard(deckId, result.value);
  } catch {
    return {
      errors: {},
      formError: "Could not save the card. Please try again.",
      front,
      back,
    };
  }

  refresh();
  return { errors: {}, formError: null, front: "", back: "" };
}

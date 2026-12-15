"use server";

import { refresh } from "next/cache";
import { createDeck } from "@/lib/decks";
import { validateDeckName } from "@/lib/validation";

export type NewDeckState = { error: string | null; name: string };

export async function createDeckAction(
  _prev: NewDeckState,
  formData: FormData,
): Promise<NewDeckState> {
  const field = formData.get("name");
  const raw = typeof field === "string" ? field : "";
  const result = validateDeckName(raw);
  if (!result.ok) return { error: result.error, name: raw };

  try {
    await createDeck(result.value);
  } catch {
    return { error: "Could not save the deck. Please try again.", name: raw };
  }

  refresh();
  return { error: null, name: "" };
}

import { charLength } from "./validation";

export type CardTextLength = "short" | "medium" | "long";

// Sorts card text by length so the study card can shrink long text and keep
// the answer buttons on a phone screen. Counts characters like the database.
export function cardTextLength(text: string): CardTextLength {
  const length = charLength(text);
  if (length <= 60) return "short";
  if (length <= 120) return "medium";
  return "long";
}

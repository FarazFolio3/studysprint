export const MAX_DECK_NAME_LENGTH = 80;
export const MAX_CARD_SIDE_LENGTH = 200;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

// Counts characters the way Postgres char_length does (code points), so an
// emoji counts as one character rather than two UTF-16 units.
function charLength(text: string): number {
  return [...text].length;
}

export function validateDeckName(name: string): Result<string> {
  const value = name.trim();
  if (value === "") return { ok: false, error: "Name is required" };
  if (charLength(value) > MAX_DECK_NAME_LENGTH) {
    return { ok: false, error: `Name must be ${MAX_DECK_NAME_LENGTH} characters or fewer` };
  }
  return { ok: true, value };
}

export type CardInput = { front: string; back: string };
export type CardErrors = { front?: string; back?: string };
export type CardResult = { ok: true; value: CardInput } | { ok: false; errors: CardErrors };

function checkCardSide(label: string, text: string): string | undefined {
  if (text === "") return `${label} is required`;
  if (charLength(text) > MAX_CARD_SIDE_LENGTH) {
    return `${label} must be ${MAX_CARD_SIDE_LENGTH} characters or fewer`;
  }
  return undefined;
}

export function validateCard(input: CardInput): CardResult {
  const front = input.front.trim();
  const back = input.back.trim();
  const errors: CardErrors = {};
  const frontError = checkCardSide("Front", front);
  const backError = checkCardSide("Back", back);
  if (frontError) errors.front = frontError;
  if (backError) errors.back = backError;
  if (frontError || backError) return { ok: false, errors };
  return { ok: true, value: { front, back } };
}

export const MAX_DECK_NAME_LENGTH = 80;
export const MAX_CARD_SIDE_LENGTH = 200;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateDeckName(name: string): Result<string> {
  const value = name.trim();
  if (value === "") return { ok: false, error: "Name is required" };
  if (value.length > MAX_DECK_NAME_LENGTH) {
    return { ok: false, error: `Name must be ${MAX_DECK_NAME_LENGTH} characters or fewer` };
  }
  return { ok: true, value };
}

export type CardInput = { front: string; back: string };
export type CardErrors = { front?: string; back?: string };
export type CardResult = { ok: true; value: CardInput } | { ok: false; errors: CardErrors };

function checkCardSide(label: string, text: string): string | undefined {
  if (text === "") return `${label} is required`;
  if (text.length > MAX_CARD_SIDE_LENGTH) {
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

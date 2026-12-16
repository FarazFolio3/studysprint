// Leitner scheduler: pure functions, no I/O. The current time is passed in.

export type AnswerResult = "got" | "missed";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_BOX = 5;

// Days until a card in each box is due again, indexed by box.
const INTERVAL_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

// The card's new box and due time after the student answers it.
export function answer(
  card: { box: number },
  result: AnswerResult,
  now: Date,
): { box: number; dueAt: Date } {
  const box = result === "got" ? Math.min(card.box + 1, MAX_BOX) : 1;
  return { box, dueAt: new Date(now.getTime() + INTERVAL_DAYS[box] * DAY_MS) };
}

export type ScheduledCard = { box: number; dueAt: Date; createdAt: Date };

// The cards due at `now`, in session order: lowest box, then earliest due
// time, then oldest card.
export function buildSession<T extends ScheduledCard>(cards: readonly T[], now: Date): T[] {
  return cards
    .filter((card) => card.dueAt <= now)
    .sort(
      (a, b) =>
        a.box - b.box ||
        a.dueAt.getTime() - b.dueAt.getTime() ||
        a.createdAt.getTime() - b.createdAt.getTime(),
    );
}

// The earliest due time after `now`, or null when no card is due later.
export function nextDue(cards: readonly { dueAt: Date }[], now: Date): Date | null {
  let earliest: Date | null = null;
  for (const { dueAt } of cards) {
    if (dueAt > now && (earliest === null || dueAt < earliest)) earliest = dueAt;
  }
  return earliest;
}

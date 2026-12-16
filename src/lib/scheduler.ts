// Leitner scheduler: pure functions, no I/O. The current time is passed in.

export type AnswerResult = "got" | "missed";

// A card's box. The database also enforces 1–5 with a check constraint.
export type Box = 1 | 2 | 3 | 4 | 5;

// Where a card sits in the Leitner system: its box and when it is next due.
export type Schedule = { box: Box; dueAt: Date };

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_BOX: Box = 5;

// Days until a card in each box is due again.
const INTERVAL_DAYS: Record<Box, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

// The card's new schedule after the student answers it.
export function reschedule(card: { box: Box }, result: AnswerResult, now: Date): Schedule {
  const box: Box = result === "got" ? (Math.min(card.box + 1, MAX_BOX) as Box) : 1;
  return { box, dueAt: new Date(now.getTime() + INTERVAL_DAYS[box] * DAY_MS) };
}

export type ScheduledCard = Schedule & { createdAt: Date };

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

// Whether any card is due at `now`, without building a whole session.
export function hasDue(cards: readonly { dueAt: Date }[], now: Date): boolean {
  return cards.some((card) => card.dueAt <= now);
}

// The earliest due time after `now`, or null when no card is due later.
export function nextDue(cards: readonly { dueAt: Date }[], now: Date): Date | null {
  let earliest: Date | null = null;
  for (const { dueAt } of cards) {
    if (dueAt > now && (earliest === null || dueAt < earliest)) earliest = dueAt;
  }
  return earliest;
}

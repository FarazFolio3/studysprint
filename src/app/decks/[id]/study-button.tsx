import Link from "next/link";
import { listCards } from "@/lib/cards";
import { hasDue, nextDue } from "@/lib/scheduler";
import { LocalDateTime } from "./local-date-time";

const buttonClass = "btn-primary min-h-12 w-full px-8 text-lg sm:w-auto sm:self-start";
const disabledClass = "btn-disabled min-h-12 w-full sm:w-auto sm:self-start";

// Links to the study page when cards are due; otherwise a disabled button
// that says why.
export async function StudyButton({ deckId }: { deckId: string }) {
  const cards = await listCards(deckId);
  // Read after the uncached query, so the time is taken per request.
  const now = new Date();

  if (cards.length === 0) {
    return (
      <button type="button" disabled className={disabledClass}>
        Add a card first
      </button>
    );
  }

  if (hasDue(cards, now)) {
    return (
      <Link href={`/decks/${deckId}/study`} className={buttonClass}>
        Study
      </Link>
    );
  }

  // The deck has cards and none is due, so one is due later.
  const next = nextDue(cards, now);
  return (
    <button type="button" disabled className={disabledClass}>
      <span>
        All caught up — next card due {next && <LocalDateTime iso={next.toISOString()} />}
      </span>
    </button>
  );
}

import Link from "next/link";
import { listStudyCards } from "@/lib/cards";
import { buildSession, nextDue } from "@/lib/scheduler";
import { LocalDateTime } from "./local-date-time";

const buttonClass = "self-start rounded bg-zinc-900 px-4 py-2 text-white";
const disabledClass = "self-start rounded bg-zinc-300 px-4 py-2 text-zinc-700";

// Links to the study page when cards are due; otherwise a disabled button
// that says why.
export async function StudyButton({ deckId }: { deckId: string }) {
  const cards = await listStudyCards(deckId);
  // Read after the uncached query, so the time is taken per request.
  const now = new Date();

  if (cards.length === 0) {
    return (
      <button type="button" disabled className={disabledClass}>
        Add a card first
      </button>
    );
  }

  if (buildSession(cards, now).length > 0) {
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
      All caught up — next card due {next && <LocalDateTime iso={next.toISOString()} />}
    </button>
  );
}

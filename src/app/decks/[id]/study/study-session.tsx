"use client";

import Link from "next/link";
import { useState } from "react";
import type { AnswerResult } from "@/lib/scheduler";
import { recordAnswerAction } from "../actions";

type SessionCard = { id: string; front: string; back: string };

const primaryButton = "rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50";
const secondaryButton = "rounded border border-zinc-300 px-4 py-2 disabled:opacity-50";

// Steps through the cards the server put in this session, each shown once.
// Every answer is saved before moving on; a failed save stays on the card.
export function StudySession({ deckId, cards }: { deckId: string; cards: SessionCard[] }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [counts, setCounts] = useState({ got: 0, missed: 0, skipped: 0 });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (index >= cards.length) {
    return (
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Session complete</h2>
        <p className="text-2xl">
          Got {counts.got} · Missed {counts.missed}
        </p>
        {counts.skipped > 0 && (
          <p className="text-sm text-zinc-500">
            Skipped {counts.skipped} {counts.skipped === 1 ? "card that was" : "cards that were"}{" "}
            deleted or already answered elsewhere.
          </p>
        )}
        <Link href={`/decks/${deckId}`} className={`${primaryButton} self-start`}>
          Back to deck
        </Link>
      </section>
    );
  }

  const card = cards[index];

  async function respond(result: AnswerResult) {
    setPending(true);
    setError(null);
    let outcome;
    try {
      outcome = await recordAnswerAction(deckId, card.id, result);
    } catch {
      // The request itself failed (offline, server down): stay on the card.
      outcome = { error: "Could not reach the server. Please try again.", skipped: false };
    }
    setPending(false);
    const { error, skipped } = outcome;
    if (error) {
      setError(error);
      return;
    }
    const counted = skipped ? "skipped" : result;
    setCounts((c) => ({ ...c, [counted]: c[counted] + 1 }));
    setRevealed(false);
    setIndex((i) => i + 1);
  }

  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm text-zinc-500">
        Card {index + 1} of {cards.length}
      </p>
      <div className="flex flex-col gap-3 rounded border border-zinc-200 px-4 py-6">
        <p className="text-xl font-medium break-words">{card.front}</p>
        {revealed && <p className="text-lg text-zinc-700 break-words">{card.back}</p>}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {revealed ? (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => respond("got")}
            disabled={pending}
            className={primaryButton}
          >
            Got it
          </button>
          <button
            type="button"
            onClick={() => respond("missed")}
            disabled={pending}
            className={secondaryButton}
          >
            Missed it
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className={`${primaryButton} self-start`}
        >
          Show answer
        </button>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import { ErrorMessage } from "@/app/error-message";
import type { AnswerResult } from "@/lib/scheduler";
import { recordAnswerAction } from "../actions";
import { FlipCard } from "./flip-card";
import { SessionSummary } from "./session-summary";

type SessionCard = { id: string; front: string; back: string };

// The study screen's large buttons: Show answer, Got it and Missed it.
const bigButton = "min-h-14 text-lg";

// Steps through the cards the server put in this session, each shown once.
// Every answer is saved before moving on; a failed save stays on the card.
export function StudySession({ deckId, cards }: { deckId: string; cards: SessionCard[] }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [counts, setCounts] = useState({ got: 0, missed: 0, skipped: 0 });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (index >= cards.length) {
    return <SessionSummary deckId={deckId} counts={counts} />;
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
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-muted">
          Card {index + 1} of {cards.length}
        </p>
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${(index / cards.length) * 100}%` }}
          />
        </div>
      </div>
      <FlipCard
        key={card.id}
        front={card.front}
        back={card.back}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        focusOnMount={index > 0}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {revealed ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => respond("got")}
            disabled={pending}
            className={`btn-primary ${bigButton}`}
          >
            Got it
          </button>
          <button
            type="button"
            onClick={() => respond("missed")}
            disabled={pending}
            className={`btn-secondary ${bigButton}`}
          >
            Missed it
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className={`btn-primary ${bigButton}`}
        >
          Show answer
        </button>
      )}
    </section>
  );
}

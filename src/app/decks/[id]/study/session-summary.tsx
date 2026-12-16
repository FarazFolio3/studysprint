"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

type Counts = { got: number; missed: number; skipped: number };

// Takes focus when it appears, since the answer buttons it replaces are gone.
export function SessionSummary({ deckId, counts }: { deckId: string; counts: Counts }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="panel flex flex-col gap-4 p-6 sm:p-8">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        Session complete
      </h2>
      <p className="text-4xl font-bold tracking-tight">
        Got {counts.got} · Missed {counts.missed}
      </p>
      {counts.skipped > 0 && (
        <p className="text-sm text-muted">
          Skipped {counts.skipped} {counts.skipped === 1 ? "card that was" : "cards that were"}{" "}
          deleted or already answered elsewhere.
        </p>
      )}
      <Link href={`/decks/${deckId}`} className="btn-primary self-start">
        Back to deck
      </Link>
    </section>
  );
}

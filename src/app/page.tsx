import Link from "next/link";
import { Suspense } from "react";
import { listDecks } from "@/lib/decks";
import { NewDeckForm } from "./new-deck-form";

async function DeckList() {
  const decks = await listDecks();

  if (decks.length === 0) {
    return <p className="text-muted">No decks yet. Create your first one above.</p>;
  }

  return (
    <ul className="panel divide-y divide-line overflow-hidden">
      {decks.map((deck) => (
        <li key={deck.id}>
          <Link
            href={`/decks/${deck.id}`}
            className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 hover:bg-accent-soft focus-visible:-outline-offset-4"
          >
            <span className="min-w-0 text-lg font-semibold wrap-anywhere">{deck.name}</span>
            <span className="shrink-0 text-sm text-muted">
              {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 pt-6 pb-12">
      <h1 className="text-4xl font-bold tracking-tight">Your decks</h1>
      <NewDeckForm />
      <Suspense fallback={<p className="text-muted">Loading decks…</p>}>
        <DeckList />
      </Suspense>
    </main>
  );
}

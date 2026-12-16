import Link from "next/link";
import { Suspense } from "react";
import { listDecks } from "@/lib/decks";
import { NewDeckForm } from "./new-deck-form";

async function DeckList() {
  const decks = await listDecks();

  if (decks.length === 0) {
    return <p className="text-zinc-500">No decks yet. Create your first one above.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {decks.map((deck) => (
        <li
          key={deck.id}
          className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3"
        >
          <Link href={`/decks/${deck.id}`} className="font-medium hover:underline">
            {deck.name}
          </Link>
          <span className="text-sm text-zinc-500">
            {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-10">
      <h1 className="text-3xl font-semibold">StudySprint</h1>
      <NewDeckForm />
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Your decks</h2>
        <Suspense fallback={<p className="text-zinc-500">Loading decks…</p>}>
          <DeckList />
        </Suspense>
      </section>
    </main>
  );
}

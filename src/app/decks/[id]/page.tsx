import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCards } from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { AddCardForm } from "./add-card-form";

async function CardList({ deckId }: { deckId: string }) {
  const cards = await listCards(deckId);

  if (cards.length === 0) {
    return <p className="text-zinc-500">No cards yet. Add your first one above.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {cards.map((card) => (
        <li
          key={card.id}
          className="flex items-start justify-between gap-4 rounded border border-zinc-200 px-4 py-3"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium break-words">{card.front}</span>
            <span className="text-sm text-zinc-600 break-words">{card.back}</span>
          </div>
          <span className="shrink-0 text-sm text-zinc-500">Box {card.box}</span>
        </li>
      ))}
    </ul>
  );
}

async function DeckContent({ params }: { params: PageProps<"/decks/[id]">["params"] }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();

  return (
    <>
      <h1 className="text-3xl font-semibold break-words">{deck.name}</h1>
      <AddCardForm deckId={deck.id} />
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Cards</h2>
        <CardList deckId={deck.id} />
      </section>
    </>
  );
}

export default function DeckPage(props: PageProps<"/decks/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-10">
      <Link href="/" className="text-sm text-zinc-600 hover:underline">
        ← Back to decks
      </Link>
      <Suspense fallback={<p className="text-zinc-500">Loading deck…</p>}>
        <DeckContent params={props.params} />
      </Suspense>
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCards } from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { AddCardForm } from "./add-card-form";
import { CardItem } from "./card-item";
import { StudyButton } from "./study-button";

async function CardList({ deckId }: { deckId: string }) {
  const cards = await listCards(deckId);

  if (cards.length === 0) {
    return <p className="text-zinc-500">No cards yet. Add your first one above.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {cards.map((card) => (
        <CardItem key={card.id} deckId={deckId} card={card} />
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
      <StudyButton deckId={deck.id} />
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

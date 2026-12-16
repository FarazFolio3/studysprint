import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCards } from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { BackLink } from "@/app/back-link";
import { AddCardForm } from "./add-card-form";
import { CardItem } from "./card-item";
import { StudyButton } from "./study-button";

async function CardList({ deckId }: { deckId: string }) {
  const cards = await listCards(deckId);

  if (cards.length === 0) {
    return <p className="text-muted">No cards yet. Add your first one above.</p>;
  }

  return (
    <ul className="panel divide-y divide-line">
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
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight wrap-anywhere sm:text-4xl">{deck.name}</h1>
        <StudyButton deckId={deck.id} />
      </div>
      <AddCardForm deckId={deck.id} />
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Cards</h2>
        <CardList deckId={deck.id} />
      </section>
    </>
  );
}

export default function DeckPage(props: PageProps<"/decks/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 pt-2 pb-12">
      <BackLink href="/">Back to decks</BackLink>
      <Suspense fallback={<p className="text-muted">Loading deck…</p>}>
        <DeckContent params={props.params} />
      </Suspense>
    </main>
  );
}

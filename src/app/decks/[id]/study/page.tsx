import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCards } from "@/lib/cards";
import { BackLink } from "@/app/back-link";
import { getDeck } from "@/lib/decks";
import { buildSession } from "@/lib/scheduler";
import { StudySession } from "./study-session";

async function StudyContent({ params }: { params: PageProps<"/decks/[id]/study">["params"] }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();

  const cards = await listCards(deck.id);
  // Read after the uncached queries, so the session uses the time the page loads.
  const session = buildSession(cards, new Date()).map(({ id, front, back }) => ({
    id,
    front,
    back,
  }));

  return (
    <>
      <BackLink href={`/decks/${deck.id}`}>Back to deck</BackLink>
      <h1 className="text-2xl font-bold tracking-tight wrap-anywhere">Study: {deck.name}</h1>
      {session.length === 0 ? (
        <p className="text-muted">Nothing to study right now.</p>
      ) : (
        <StudySession deckId={deck.id} cards={session} />
      )}
    </>
  );
}

export default function StudyPage(props: PageProps<"/decks/[id]/study">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 pt-2 pb-12">
      <Suspense fallback={<p className="text-muted">Loading cards…</p>}>
        <StudyContent params={props.params} />
      </Suspense>
    </main>
  );
}

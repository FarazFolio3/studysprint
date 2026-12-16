import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listStudyCards } from "@/lib/cards";
import { getDeck } from "@/lib/decks";
import { buildSession } from "@/lib/scheduler";
import { StudySession } from "./study-session";

async function StudyContent({ params }: { params: PageProps<"/decks/[id]/study">["params"] }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();

  const cards = await listStudyCards(deck.id);
  // Read after the uncached queries, so the session uses the time the page loads.
  const session = buildSession(cards, new Date()).map(({ id, front, back }) => ({
    id,
    front,
    back,
  }));

  return (
    <>
      <Link href={`/decks/${deck.id}`} className="text-sm text-zinc-600 hover:underline">
        ← Back to deck
      </Link>
      <h1 className="text-3xl font-semibold break-words">Study: {deck.name}</h1>
      {session.length === 0 ? (
        <p className="text-zinc-500">Nothing to study right now.</p>
      ) : (
        <StudySession deckId={deck.id} cards={session} />
      )}
    </>
  );
}

export default function StudyPage(props: PageProps<"/decks/[id]/study">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-10">
      <Suspense fallback={<p className="text-zinc-500">Loading cards…</p>}>
        <StudyContent params={props.params} />
      </Suspense>
    </main>
  );
}

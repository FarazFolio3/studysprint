"use client";

import { useActionState, useState } from "react";
import type { CardSummary } from "@/lib/cards";
import {
  deleteCardAction,
  editCardAction,
  type DeleteCardState,
  type EditCardState,
} from "./actions";
import { CardField } from "./card-field";

type Mode = "view" | "edit" | "confirm-delete";

const primaryButton = "rounded bg-zinc-900 px-3 py-1.5 text-sm text-white disabled:opacity-50";
const secondaryButton =
  "rounded border border-zinc-300 px-3 py-1.5 text-sm disabled:opacity-50";
const dangerButton = "rounded bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-50";

function EditCardForm({
  deckId,
  card,
  onDone,
}: {
  deckId: string;
  card: CardSummary;
  onDone: () => void;
}) {
  const initialState: EditCardState = {
    errors: {},
    formError: null,
    values: { front: card.front, back: card.back },
    saved: false,
    resetKey: 0,
  };
  const [state, action, pending] = useActionState(
    async (prev: EditCardState, formData: FormData) => {
      const next = await editCardAction(deckId, card.id, prev, formData);
      if (next.saved) onDone();
      return next;
    },
    initialState,
  );
  const idPrefix = `card-${card.id}`;

  return (
    <form action={action} key={state.resetKey} className="flex flex-col gap-3">
      <CardField
        idPrefix={idPrefix}
        name="front"
        label="Front"
        value={state.values.front}
        error={state.errors.front}
      />
      <CardField
        idPrefix={idPrefix}
        name="back"
        label="Back"
        value={state.values.back}
        error={state.errors.back}
      />
      {state.formError && (
        <p role="alert" className="text-sm text-red-600">
          {state.formError}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onDone} disabled={pending} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function DeleteCardConfirm({
  deckId,
  cardId,
  onCancel,
}: {
  deckId: string;
  cardId: string;
  onCancel: () => void;
}) {
  const initialState: DeleteCardState = { error: null };
  const [state, action, pending] = useActionState(
    deleteCardAction.bind(null, deckId, cardId),
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-2">
      <p className="text-sm font-medium">Delete this card?</p>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={dangerButton}>
          {pending ? "Deleting…" : "Yes, delete"}
        </button>
        <button type="button" onClick={onCancel} disabled={pending} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function CardItem({ deckId, card }: { deckId: string; card: CardSummary }) {
  const [mode, setMode] = useState<Mode>("view");
  const backToView = () => setMode("view");

  return (
    <li className="flex flex-col gap-3 rounded border border-zinc-200 px-4 py-3">
      {mode === "edit" ? (
        <EditCardForm deckId={deckId} card={card} onDone={backToView} />
      ) : (
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium break-words">{card.front}</span>
            <span className="text-sm text-zinc-600 break-words">{card.back}</span>
          </div>
          <span className="shrink-0 text-sm text-zinc-500">Box {card.box}</span>
        </div>
      )}
      {mode === "view" && (
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode("edit")} className={secondaryButton}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMode("confirm-delete")}
            className={secondaryButton}
          >
            Delete
          </button>
        </div>
      )}
      {mode === "confirm-delete" && (
        <DeleteCardConfirm deckId={deckId} cardId={card.id} onCancel={backToView} />
      )}
    </li>
  );
}

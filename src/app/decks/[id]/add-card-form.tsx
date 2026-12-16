"use client";

import { useActionState } from "react";
import { addCardAction, type NewCardState } from "./actions";
import { CardField } from "./card-field";

const initialState: NewCardState = {
  errors: {},
  formError: null,
  values: { front: "", back: "" },
  resetKey: 0,
};

export function AddCardForm({ deckId }: { deckId: string }) {
  const [state, action, pending] = useActionState(
    addCardAction.bind(null, deckId),
    initialState,
  );

  return (
    <form action={action} key={state.resetKey} className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Add card</h2>
      <CardField
        idPrefix="card"
        name="front"
        label="Front"
        placeholder="e.g. Basic unit of life"
        value={state.values.front}
        error={state.errors.front}
      />
      <CardField
        idPrefix="card"
        name="back"
        label="Back"
        placeholder="e.g. Cell"
        value={state.values.back}
        error={state.errors.back}
      />
      {state.formError && (
        <p role="alert" className="text-sm text-red-600">
          {state.formError}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}

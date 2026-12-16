"use client";

import { useActionState } from "react";
import { ErrorMessage } from "@/app/error-message";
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
    <form action={action} key={state.resetKey} className="panel flex flex-col gap-4 p-4 sm:p-5">
      <h2 className="text-2xl font-bold">Add card</h2>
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
      {state.formError && <ErrorMessage>{state.formError}</ErrorMessage>}
      <button type="submit" disabled={pending} className="btn-primary self-start">
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { createDeckAction, type NewDeckState } from "./actions";
import { ErrorMessage } from "./error-message";

const initialState: NewDeckState = { error: null, name: "" };

export function NewDeckForm() {
  const [state, action, pending] = useActionState(createDeckAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="deck-name" className="text-sm font-semibold">
        New deck
      </label>
      <div className="flex gap-2">
        <input
          id="deck-name"
          name="name"
          defaultValue={state.name}
          key={state.name}
          placeholder="e.g. Biology"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "deck-name-error" : undefined}
          className="field flex-1"
        />
        <button type="submit" disabled={pending} className="btn-primary shrink-0">
          {pending ? "Saving…" : "Create"}
        </button>
      </div>
      {state.error && <ErrorMessage id="deck-name-error">{state.error}</ErrorMessage>}
    </form>
  );
}

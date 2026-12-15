"use client";

import { useActionState } from "react";
import { createDeckAction, type NewDeckState } from "./actions";

const initialState: NewDeckState = { error: null, name: "" };

export function NewDeckForm() {
  const [state, action, pending] = useActionState(createDeckAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="deck-name" className="text-sm font-medium">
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
          className="flex-1 rounded border border-zinc-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Create"}
        </button>
      </div>
      {state.error && (
        <p id="deck-name-error" role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { addCardAction, type NewCardState } from "./actions";

const initialState: NewCardState = {
  errors: {},
  formError: null,
  values: { front: "", back: "" },
  resetKey: 0,
};

type FieldProps = {
  name: "front" | "back";
  label: string;
  placeholder: string;
  value: string;
  error?: string;
};

function Field({ name, label, placeholder, value, error }: FieldProps) {
  const id = `card-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="rounded border border-zinc-300 px-3 py-2"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function AddCardForm({ deckId }: { deckId: string }) {
  const [state, action, pending] = useActionState(
    addCardAction.bind(null, deckId),
    initialState,
  );

  return (
    <form action={action} key={state.resetKey} className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Add card</h2>
      <Field
        name="front"
        label="Front"
        placeholder="e.g. Basic unit of life"
        value={state.values.front}
        error={state.errors.front}
      />
      <Field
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

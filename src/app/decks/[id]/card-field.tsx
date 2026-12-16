type CardFieldProps = {
  // Makes the input id unique when several card forms share the page.
  idPrefix: string;
  name: "front" | "back";
  label: string;
  placeholder?: string;
  value: string;
  error?: string;
};

export function CardField({ idPrefix, name, label, placeholder, value, error }: CardFieldProps) {
  const id = `${idPrefix}-${name}`;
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

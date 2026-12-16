import { ErrorMessage } from "@/app/error-message";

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
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
      />
      {error && <ErrorMessage id={`${id}-error`}>{error}</ErrorMessage>}
    </div>
  );
}

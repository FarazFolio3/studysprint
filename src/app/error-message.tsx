// A form or field error, announced to screen readers when it appears.
export function ErrorMessage({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="text-sm font-semibold text-danger">
      {children}
    </p>
  );
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateDeckName(name: string): Result<string> {
  const value = name.trim();
  if (value === "") return { ok: false, error: "Name is required" };
  if (value.length > 80) return { ok: false, error: "Name must be 80 characters or fewer" };
  return { ok: true, value };
}

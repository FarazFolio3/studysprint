import "server-only";
import { createClient } from "@supabase/supabase-js";

// Postgres error raised when a string isn't valid for the column type,
// e.g. looking up a deck or card by an id that isn't a uuid.
export const INVALID_TEXT_REPRESENTATION = "22P02";

// Server-only client. Uses the secret key, which bypasses row level security,
// so it must never be imported into a client component.
export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

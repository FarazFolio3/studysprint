"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Shows a UTC time in the student's own time zone, e.g. "Dec 17, 2026, 3:40 PM".
// The server does not know that zone, so it renders nothing and the browser
// fills the text in after hydration.
export function LocalDateTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
    () => null,
  );
  return <time dateTime={iso}>{text}</time>;
}

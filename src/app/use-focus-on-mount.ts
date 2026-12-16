import { useEffect, useRef } from "react";

// Focuses the element when it first appears (if `enabled`), so keyboard and
// screen-reader users land on content that replaced the control they used.
export function useFocusOnMount<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus();
  }, [enabled]);
  return ref;
}

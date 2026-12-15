import { describe, expect, it } from "vitest";
import { validateDeckName } from "@/lib/validation";

describe("validateDeckName", () => {
  it("accepts a name and trims surrounding spaces", () => {
    expect(validateDeckName("  Biology  ")).toEqual({ ok: true, value: "Biology" });
  });

  it("rejects an empty name", () => {
    expect(validateDeckName("")).toEqual({ ok: false, error: "Name is required" });
  });

  it("treats a name of only spaces as empty", () => {
    expect(validateDeckName("   ")).toEqual({ ok: false, error: "Name is required" });
  });

  it("accepts an 80-character name", () => {
    const name = "a".repeat(80);
    expect(validateDeckName(name)).toEqual({ ok: true, value: name });
  });

  it("rejects an 81-character name", () => {
    expect(validateDeckName("a".repeat(81))).toEqual({
      ok: false,
      error: "Name must be 80 characters or fewer",
    });
  });
});

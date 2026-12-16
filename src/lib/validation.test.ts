import { describe, expect, it } from "vitest";
import { validateCard, validateDeckName } from "@/lib/validation";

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

  it("counts each emoji as one character, like the database does", () => {
    const name = "🧪".repeat(80);
    expect(validateDeckName(name)).toEqual({ ok: true, value: name });
  });

  it("rejects an 81-character name", () => {
    expect(validateDeckName("a".repeat(81))).toEqual({
      ok: false,
      error: "Name must be 80 characters or fewer",
    });
  });
});

describe("validateCard", () => {
  it("accepts a card and trims surrounding spaces", () => {
    expect(validateCard({ front: "  cell  ", back: "  unit of life  " })).toEqual({
      ok: true,
      value: { front: "cell", back: "unit of life" },
    });
  });

  it("rejects an empty front", () => {
    expect(validateCard({ front: "", back: "unit of life" })).toEqual({
      ok: false,
      errors: { front: "Front is required" },
    });
  });

  it("rejects an empty back", () => {
    expect(validateCard({ front: "cell", back: "" })).toEqual({
      ok: false,
      errors: { back: "Back is required" },
    });
  });

  it("treats a front of only spaces as empty", () => {
    expect(validateCard({ front: "   ", back: "unit of life" })).toEqual({
      ok: false,
      errors: { front: "Front is required" },
    });
  });

  it("treats a back of only spaces as empty", () => {
    expect(validateCard({ front: "cell", back: "   " })).toEqual({
      ok: false,
      errors: { back: "Back is required" },
    });
  });

  it("rejects a 201-character back", () => {
    expect(validateCard({ front: "cell", back: "b".repeat(201) })).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or fewer" },
    });
  });

  it("accepts a 200-character back", () => {
    const back = "b".repeat(200);
    expect(validateCard({ front: "cell", back })).toEqual({
      ok: true,
      value: { front: "cell", back },
    });
  });

  it("counts each emoji in a card as one character, like the database does", () => {
    const back = "🧪".repeat(200);
    expect(validateCard({ front: "cell", back })).toEqual({
      ok: true,
      value: { front: "cell", back },
    });
  });

  it("rejects a 201-character front", () => {
    expect(validateCard({ front: "f".repeat(201), back: "unit of life" })).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or fewer" },
    });
  });

  it("reports both errors when front and back are empty", () => {
    expect(validateCard({ front: "", back: "" })).toEqual({
      ok: false,
      errors: { front: "Front is required", back: "Back is required" },
    });
  });
});

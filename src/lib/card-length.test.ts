import { describe, expect, it } from "vitest";
import { cardTextLength } from "@/lib/card-length";

describe("cardTextLength", () => {
  it("calls text of up to 60 characters short", () => {
    expect(cardTextLength("Cell")).toBe("short");
    expect(cardTextLength("a".repeat(60))).toBe("short");
  });

  it("calls text of 61 to 120 characters medium", () => {
    expect(cardTextLength("a".repeat(61))).toBe("medium");
    expect(cardTextLength("a".repeat(120))).toBe("medium");
  });

  it("calls text of more than 120 characters long", () => {
    expect(cardTextLength("a".repeat(121))).toBe("long");
    expect(cardTextLength("a".repeat(200))).toBe("long");
  });

  it("counts each emoji as one character", () => {
    expect(cardTextLength("🧪".repeat(60))).toBe("short");
  });
});

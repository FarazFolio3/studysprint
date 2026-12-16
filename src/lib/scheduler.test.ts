import { describe, expect, it } from "vitest";
import { buildSession, hasDue, nextDue, reschedule, type Box } from "@/lib/scheduler";

const now = new Date("2026-01-10T12:00:00.000Z");

function card(id: string, box: Box, dueAt: string, createdAt = "2026-01-01T00:00:00.000Z") {
  return { id, box, dueAt: new Date(dueAt), createdAt: new Date(createdAt) };
}

function ids(cards: { id: string }[]): string[] {
  return cards.map((c) => c.id);
}

describe("reschedule", () => {
  it("moves a box-1 card answered Got it to box 2, due 1 day later", () => {
    expect(reschedule({ box: 1 }, "got", now)).toEqual({
      box: 2,
      dueAt: new Date("2026-01-11T12:00:00.000Z"),
    });
  });

  it("moves a box-2 card answered Got it to box 3, due 3 days later", () => {
    expect(reschedule({ box: 2 }, "got", now)).toEqual({
      box: 3,
      dueAt: new Date("2026-01-13T12:00:00.000Z"),
    });
  });

  it("moves a box-3 card answered Got it to box 4, due 7 days later", () => {
    expect(reschedule({ box: 3 }, "got", now)).toEqual({
      box: 4,
      dueAt: new Date("2026-01-17T12:00:00.000Z"),
    });
  });

  it("moves a box-4 card answered Got it to box 5, due 14 days later", () => {
    expect(reschedule({ box: 4 }, "got", now)).toEqual({
      box: 5,
      dueAt: new Date("2026-01-24T12:00:00.000Z"),
    });
  });

  it("keeps a box-5 card answered Got it in box 5, due 14 days later", () => {
    expect(reschedule({ box: 5 }, "got", now)).toEqual({
      box: 5,
      dueAt: new Date("2026-01-24T12:00:00.000Z"),
    });
  });

  it("moves a box-4 card answered Missed it to box 1, due immediately", () => {
    expect(reschedule({ box: 4 }, "missed", now)).toEqual({
      box: 1,
      dueAt: new Date("2026-01-10T12:00:00.000Z"),
    });
  });

  it("sends a box-5 card answered Missed it all the way back to box 1", () => {
    expect(reschedule({ box: 5 }, "missed", now)).toEqual({
      box: 1,
      dueAt: new Date("2026-01-10T12:00:00.000Z"),
    });
  });

  it("keeps a box-1 card answered Missed it in box 1, due immediately", () => {
    expect(reschedule({ box: 1 }, "missed", now)).toEqual({
      box: 1,
      dueAt: new Date("2026-01-10T12:00:00.000Z"),
    });
  });
});

describe("buildSession", () => {
  it("shows the lowest box first", () => {
    const cards = [
      card("box-3", 3, "2026-01-09T12:00:00.000Z"),
      card("box-1", 1, "2026-01-09T12:00:00.000Z"),
      card("box-2", 2, "2026-01-09T12:00:00.000Z"),
    ];
    expect(ids(buildSession(cards, now))).toEqual(["box-1", "box-2", "box-3"]);
  });

  it("shows the earlier due time first within a box", () => {
    const cards = [
      card("later", 2, "2026-01-10T11:00:00.000Z"),
      card("earlier", 2, "2026-01-09T08:00:00.000Z"),
    ];
    expect(ids(buildSession(cards, now))).toEqual(["earlier", "later"]);
  });

  it("shows the older card first when box and due time are equal", () => {
    const dueAt = "2026-01-09T08:00:00.000Z";
    const cards = [
      card("newer", 2, dueAt, "2026-01-05T00:00:00.000Z"),
      card("older", 2, dueAt, "2026-01-02T00:00:00.000Z"),
    ];
    expect(ids(buildSession(cards, now))).toEqual(["older", "newer"]);
  });

  it("leaves out a card that is due in the future", () => {
    const cards = [
      card("due", 2, "2026-01-09T12:00:00.000Z"),
      card("future", 1, "2026-01-10T12:00:01.000Z"),
    ];
    expect(ids(buildSession(cards, now))).toEqual(["due"]);
  });

  it("includes a card created just now, which is due at that moment", () => {
    const cards = [card("new", 1, "2026-01-10T12:00:00.000Z", "2026-01-10T12:00:00.000Z")];
    expect(ids(buildSession(cards, now))).toEqual(["new"]);
  });
});

describe("nextDue", () => {
  it("returns the earliest upcoming due time, ignoring cards already due", () => {
    const cards = [
      card("in-3-days", 3, "2026-01-13T12:00:00.000Z"),
      card("already-due", 1, "2026-01-09T12:00:00.000Z"),
      card("tomorrow", 2, "2026-01-11T09:30:00.000Z"),
    ];
    expect(nextDue(cards, now)).toEqual(new Date("2026-01-11T09:30:00.000Z"));
  });

  it("returns null when there are no cards", () => {
    expect(nextDue([], now)).toBeNull();
  });

  it("returns null when every card is already due", () => {
    const cards = [card("due", 1, "2026-01-09T12:00:00.000Z")];
    expect(nextDue(cards, now)).toBeNull();
  });
});

describe("hasDue", () => {
  it("is true when at least one card is due", () => {
    const cards = [
      card("later", 3, "2026-01-13T12:00:00.000Z"),
      card("due", 2, "2026-01-10T12:00:00.000Z"),
    ];
    expect(hasDue(cards, now)).toBe(true);
  });

  it("is false when every card is due later", () => {
    const cards = [card("tomorrow", 2, "2026-01-11T12:00:00.000Z")];
    expect(hasDue(cards, now)).toBe(false);
  });
});

# 03: Add cards to a deck, with validation

**What to build:** A student opens a deck from the Home page and sees its cards, each with its box number, and an "Add card" form with a front and a back. A valid card is saved in box 1, due immediately, and appears in the list; an invalid card shows the exact field errors from the spec and saves nothing.

**Blocked by:** 01 (App skeleton: create a deck and list decks)

**Status:** ready-for-agent

- [ ] Card validation is written test-first and covers: empty front shows "Front is required"; empty back shows "Back is required"; whitespace-only counts as empty; a 201-character back shows "Back must be 200 characters or fewer"; a 200-character back is accepted; text is trimmed
- [ ] Saving a valid card shows it on the deck page in box 1
- [ ] A new card's due time is the moment it was created
- [ ] Validation runs in the server action, not only in the browser
- [ ] The Home page card count updates after adding a card

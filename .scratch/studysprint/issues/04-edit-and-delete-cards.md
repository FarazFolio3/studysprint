# 04: Edit and delete cards

**What to build:** On the deck page a student can edit a card's front and back in place, or delete a card. Edits use the same validation as adding a card and never change the card's box or due time. A deleted card disappears from the deck and from future study sessions.

**Blocked by:** 03 (Add cards to a deck, with validation)

**Status:** ready-for-agent

- [ ] Editing a card with an empty front shows "Front is required" and saves nothing
- [ ] Editing a card in box 3 changes its text; it stays in box 3 with the same due time
- [ ] Deleting a card removes it from the deck page and the Home page card count goes down
- [ ] Both actions validate and act on the server

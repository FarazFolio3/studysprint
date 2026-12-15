# 05: Study mode with Leitner boxes and due dates

**What to build:** From the deck page a student starts a session containing only the cards that are due, lowest box first. Each card shows its front; "Show answer" reveals the back; "Got it" or "Missed it" moves the card per the spec's Leitner Rules, sets its next due time from the interval table, and is saved immediately. After the last card the student sees "Got X · Missed Y" and a link back to the deck. The Study button is disabled with "Add a card first" on an empty deck, and with "All caught up — next card due {date}" when nothing is due.

**Blocked by:** 03 (Add cards to a deck, with validation)

**Status:** ready-for-agent

- [ ] The scheduler is written test-first and covers: box 2 + Got it → box 3, due in 3 days; box 5 + Got it → stays in box 5, due in 14 days; box 4 + Missed it → box 1, due immediately; each box's interval (0, 1, 3, 7, 14 days)
- [ ] Session building is tested: given due cards in boxes 3, 1 and 2, the box-1 card is first; ties go to the earlier due time, then the older card; cards due in the future are excluded
- [ ] Next-due is tested: returns the earliest upcoming due time
- [ ] Each answer is saved through a server action as soon as it is given
- [ ] A missed card is not shown again in the same session
- [ ] The summary shows the correct Got and Missed counts
- [ ] Both disabled Study button states show the right text

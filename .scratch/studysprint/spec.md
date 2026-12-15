# Spec: StudySprint

Status: ready-for-agent

## Problem Statement

A student who wants to memorise facts (vocabulary, definitions, formulas) has no simple place to keep question-and-answer cards and review them efficiently. Re-reading every card every time wastes effort on cards they already know, while the cards they keep getting wrong don't get enough repetition.

## Users

One kind of user: a **student** studying on their own, on a laptop or phone. There is no login; everyone using the deployed app shares the same decks.

## Solution

StudySprint is a small web app. The student creates **decks**, adds **cards** to a deck (front = question, back = answer), and **studies** a deck. Studying uses **Leitner boxes** with fixed review intervals: a card the student knows moves up a box and is shown again later; a card they miss goes back to box 1 and is due again straight away. Each study session shows only the cards that are **due**, hardest (lowest box) first.

## Glossary

- **Deck**: a named collection of cards.
- **Card**: a front (question) and back (answer) belonging to one deck, with a box and a due time.
- **Box**: an integer 1–5 recording how well the student knows the card. New cards start in box 1.
- **Due**: a card is due when its due time is at or before now.
- **Session**: one pass through the cards that were due when the Study page opened.
- **Got it / Missed it**: the student's self-grade for a card after revealing its back.

## Leitner Rules

1. A new card starts in **box 1** with **due time = the moment it was created** (so it is due immediately).
2. **Got it**: box becomes `min(box + 1, 5)`. A card in box 5 stays in box 5.
3. **Missed it**: box becomes **1**, whatever box it was in.
4. After either answer, the card's due time becomes **now + the interval of its new box**:

   | Box | Interval |
   |---|---|
   | 1 | 0 (due again immediately) |
   | 2 | 1 day |
   | 3 | 3 days |
   | 4 | 7 days |
   | 5 | 14 days |

5. **Session contents**: only cards whose due time is at or before the moment the Study page loads.
6. **Session order**: lowest box first; within a box, earliest due time first; then oldest created first. No shuffling.
7. Each card in a session is shown **once**. A missed card is not repeated in the same session; it is due again immediately, so it appears in the next session.
8. Editing a card's text does **not** change its box or due time.

## Data Model

**decks**

| Column | Type | Rules |
|---|---|---|
| id | uuid | primary key, generated |
| name | text | required, 1–80 characters after trimming |
| created_at | timestamptz | defaults to now |

**cards**

| Column | Type | Rules |
|---|---|---|
| id | uuid | primary key, generated |
| deck_id | uuid | required, references decks.id, cascade on delete |
| front | text | required, 1–200 characters after trimming |
| back | text | required, 1–200 characters after trimming |
| box | int | 1–5, defaults to 1 |
| due_at | timestamptz | defaults to now |
| created_at | timestamptz | defaults to now |

Row level security is enabled on both tables with no policies: only the server, using the secret key, can read or write. All times are stored in UTC and shown in the student's local time.

## User Stories

1. As a student, I want to create a deck with a name, so that I can group cards by subject.
2. As a student, I want to see all my decks on the home page, so that I can pick one to work on.
3. As a student, I want to see how many cards are in each deck, so that I know how big it is.
4. As a student, I want an error when I try to create a deck with an empty name, so that I don't create unnamed decks.
5. As a student, I want an error when a deck name is longer than 80 characters, so that names stay readable.
6. As a student, I want to open a deck and see its cards with their box numbers, so that I can see what I've learned.
7. As a student, I want to add a card with a front and a back, so that I can build up a deck.
8. As a student, I want to see "Front is required" when I leave the front empty, so that I know what to fix.
9. As a student, I want to see "Back is required" when I leave the back empty, so that I know what to fix.
10. As a student, I want a card made of only spaces to count as empty, so that I don't save blank cards by accident.
11. As a student, I want to see "Front must be 200 characters or fewer" (or "Back …") when text is too long, so that cards stay short enough to study.
12. As a student, I want leading and trailing spaces removed from what I type, so that cards look clean.
13. As a student, I want to edit a card's front and back, so that I can fix mistakes.
14. As a student, I want editing a card to keep its box and due time, so that fixing a typo doesn't reset my progress.
15. As a student, I want to delete a card, so that I can remove cards I no longer need.
16. As a student, I want to start a study session from the deck page, so that I can review the cards that are due.
17. As a student, I want the Study button disabled with "Add a card first" on an empty deck, so that I don't open an empty session.
18. As a student, I want the Study button disabled with "All caught up — next card due {date}" when nothing is due, so that I know when to come back.
19. As a student, I want to see one card's front at a time, so that I can try to recall the answer.
20. As a student, I want a "Show answer" button that reveals the back, so that I can check myself.
21. As a student, I want "Got it" and "Missed it" buttons after revealing the answer, so that I can grade myself honestly.
22. As a student, I want a card I got right to move up one box and come back later, so that I spend less time on what I know.
23. As a student, I want a card in box 5 that I got right to stay in box 5, so that the box never goes past the top.
24. As a student, I want a card I missed to go back to box 1 and be due again immediately, so that I review it soon.
25. As a student, I want the lowest-box cards shown first, so that I work on my weakest cards first.
26. As a student, I want each answer saved as soon as I give it, so that I don't lose progress if I close the tab mid-session.
27. As a student, I want a summary ("Got X · Missed Y") at the end of a session with a link back to the deck, so that I know how I did.
28. As a student, I want the app to work on my phone screen, so that I can study anywhere.

## Acceptance Criteria

1. Creating a deck named "Biology" shows it on the home page with 0 cards.
2. Creating a deck with an empty or whitespace-only name shows "Name is required" and saves nothing.
3. Creating a deck with an 81-character name is rejected; an 80-character name is accepted.
4. Saving a card with an empty front shows "Front is required" and saves nothing.
5. Saving a card with an empty back shows "Back is required" and saves nothing.
6. Saving a card whose front is only spaces shows "Front is required".
7. Saving a card with a 201-character back shows "Back must be 200 characters or fewer"; a 200-character back is accepted.
8. Text is saved trimmed: "  cell  " is saved as "cell".
9. A new card appears on the deck page in box 1 and is due immediately.
10. A card in box 2 answered "Got it" moves to box 3, due 3 days later.
11. A card in box 5 answered "Got it" stays in box 5, due 14 days later.
12. A card in box 4 answered "Missed it" moves to box 1, due immediately.
13. Given due cards in boxes 3, 1 and 2, the session shows the box-1 card first, then box 2, then box 3.
14. Given two due cards in the same box, the one with the earlier due time comes first; if equal, the older card comes first.
15. A card whose due time is in the future is not in the session.
16. On an empty deck the Study button is disabled and reads "Add a card first".
17. When no cards are due, the Study button is disabled and shows "All caught up — next card due {date}" with the earliest upcoming due date.
18. After the last card, the session shows "Got X · Missed Y" and a link back to the deck.
19. Editing a card in box 3 changes its text but it stays in box 3 with the same due time.
20. Deleting a card removes it from the deck page and from future sessions.
21. Validation also runs on the server: a request that skips the form is rejected with the same errors.
22. The Supabase secret key never appears in browser code or network responses.

## Implementation Decisions

- **Leitner scheduler module** (pure, no I/O; the current time is passed in):
  - `answer(card, result, now)` takes `"got"` or `"missed"` and returns the new box and due time, following the Leitner Rules.
  - `buildSession(cards, now)` returns the due cards in session order.
  - `nextDue(cards, now)` returns the earliest upcoming due time, or nothing if no cards exist.
- **Validation module** (pure):
  - `validateCard({ front, back })` returns either the trimmed values or a field-error map with the exact messages above.
  - `validateDeckName(name)` returns either the trimmed name or "Name is required" / "Name must be 80 characters or fewer".
- **Data access** lives in server-only code that creates a Supabase client from `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Client components never import it.
- **Mutations** (create deck, add card, edit card, delete card, record answer) are Next.js server actions. Each validates its input with the validation module before touching the database; recording an answer uses the scheduler module.
- **Pages**: Home (deck list and New deck form), Deck page (cards with box numbers, Add card form, inline edit and delete per card, Study button), Study page (one card at a time: Show answer, then Got it / Missed it, then the summary).
- The Study page builds the session on the server when it loads; the client steps through it and records each answer through the server action.
- Schema is the Data Model above: the assignment's starter SQL plus a `due_at` column on cards.

## Testing Decisions

- Good tests check external behaviour through a module's public functions (inputs → outputs), not internal details. Tests are written first (red → green) with Vitest.
- **Seam 1: Leitner scheduler.** Covers acceptance criteria 9–15 and 17: box moves, the box-5 cap, a miss resets to box 1, each interval, the due filter, session order including tie-breaks, and the next due time.
- **Seam 2: Validation.** Covers acceptance criteria 2–8: required fields, whitespace-only input, the 200/201 and 80/81 boundaries, trimming, and the exact messages.
- Minimum required tests (from the assignment): box 2 → 3 on Got it; box 5 stays 5 on Got it; box 4 → 1 on Missed it; given boxes 3, 1, 2 the next card is the box-1 card; an empty front is rejected with "Front is required"; a 201-character back is rejected.
- Database reads and writes and the pages are checked by running the app by hand (`npm run dev`) and on the live Vercel URL; they are not unit-tested.
- Prior art: none; this is a new repo.

## Out of Scope

- Login, accounts or sharing between users
- Editing or deleting decks (adding is enough; delete is a stretch goal)
- Images, rich text or import/export
- Statistics pages, charts, streaks or reminders
- Anything that needs a paid service or an API key besides Supabase
- Probability-based scheduling (SM-2, FSRS or similar); the MVP uses fixed intervals per box
- Repeating a missed card within the same session
- Typing an answer for the app to check (self-grading only)

## Further Notes

- Stretch goals, in order: rename a deck; delete a deck with "Are you sure? This deletes N cards"; show how many cards are in each box per deck; run `/mattpocock-skills:code-review` and fix findings; a GitHub Action that runs `npm test` on every push.
- Supabase free projects pause after inactivity; restore from the dashboard if the live app stops working.

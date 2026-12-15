# 01: App skeleton: create a deck and list decks

**What to build:** A student opens the app and sees the Home page with their decks (name and card count) and a "New deck" form. Submitting a valid name saves the deck to Supabase and it appears in the list; an invalid name shows an error and saves nothing. This ticket also sets up the Next.js app (App Router, TypeScript, Tailwind), Vitest, the server-only Supabase client, and the database schema from the spec's Data Model (including `due_at` on cards) as SQL checked into the repo.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Deck-name validation is written test-first and covers: empty and whitespace-only names show "Name is required"; an 81-character name shows "Name must be 80 characters or fewer"; an 80-character name is accepted; names are trimmed
- [ ] Creating a deck named "Biology" shows it on the Home page with 0 cards
- [ ] Validation runs in the server action, not only in the browser
- [ ] The Supabase client reads `SUPABASE_URL` and `SUPABASE_SECRET_KEY` from the environment and is only used in server code
- [ ] The schema SQL matches the spec's Data Model, with row level security enabled on both tables
- [ ] `npm test`, `npm run lint` and `npm run build` pass

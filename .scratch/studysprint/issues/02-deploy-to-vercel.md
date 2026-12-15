# 02: Deploy to Vercel

**What to build:** The app from ticket 01 is live on a public Vercel URL, reading and writing the same Supabase database, so a student can create a deck on the live site. After this, every push to `main` redeploys automatically.

**Blocked by:** 01 (App skeleton: create a deck and list decks)

**Status:** ready-for-agent

- [ ] The GitHub repo is imported into Vercel with the Next.js preset
- [ ] `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set as Vercel environment variables, not committed
- [ ] Creating a deck on the live URL saves it and it appears in the list
- [ ] A later push to `main` triggers a new deployment

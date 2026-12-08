# Money Tracker: context for Claude Code

Claude Code reads this file automatically when it starts in this folder.
It holds the project brief, everything done so far, and what to do next.
**Update the "Status" section after every step.**

## About me (read this first)

I'm a beginner developer from Kathmandu, Nepal, learning by building.
- Explain things in simple words with small, plain-language analogies. Avoid heavy jargon.
- Work in SMALL steps. After each step, tell me what we did and why, and what to test.
- Do not dump the whole project at once. Build one step, let me run it, then move on.
- Ask me a short question when a decision is mine to make.
- Keep code simple and readable. Add short comments where something is not obvious.

## What we are building

A simple, phone-friendly web app to track money I have given to others and money I owe others.
Example: Ram owes me 1000 and I owe Ram 200, so the app shows **Ram owes you Rs. 800**.
Users: people in Nepal (friends, family, small shopkeepers) who track this in their head or on paper.
Currency: NPR (Rs.).

## Core rule (most important)

NEVER store a "balance". Every money event is its own row in `transactions`, and the balance is
CALCULATED by adding the rows up (the `contact_balances` view). History is always there and the
total can never get out of sync.

Amounts are always stored POSITIVE; the sign comes from the type:

| type | meaning | sign |
|---|---|---|
| `lent` | I gave them money | + |
| `paid_back` | I paid back what I owed them | + |
| `borrowed` | they gave me money | − |
| `received_back` | they paid me back | − |

Balance per person = sum of signed amounts. Positive = they owe me. Negative = I owe them. 0 = settled.

## Tech stack (ask me before changing any of it)

- Frontend: React 19 + Vite (JavaScript, no TypeScript), react-router-dom for pages
- Backend + database: Supabase (Postgres, Auth, Row Level Security), via `@supabase/supabase-js`
- Hosting: Vercel (free)

Architecture: 3 layers.
1. Frontend (what you see): login, Dashboard, Person page.
2. Backend (the brain): Supabase Auth, Row Level Security, balance math in a SQL view.
3. Database (the notebook): `contacts`, `transactions`, view `contact_balances`.

Architecture diagram (whiteboard, private to me): https://claude.ai/artifact/WBt3Duz67HxZqF3VmUf6oQ

## Status (last updated 2026-12-08)

Done:
- Architecture agreed (see the diagram above).
- Build steps 1–10 written, tested and pushed to https://github.com/Biraj17/money-tracker
  (private repo, branch `main`):
  1. React + Vite project
  2. Supabase client code (`src/supabaseClient.js`, reads `.env`)
  3. Tables + view + RLS in `supabase/schema.sql`
  4. Sign up / log in / log out
  5. Add contact + contact list
  6. Add transaction form
  7. Person page with history and balance
  8. Dashboard totals
  9. Edit and delete (transactions and people)
  10. Mobile-first layout
- `vercel.json` added so refreshing a page like `/person/<id>` works on Vercel.
- Supabase account created (logged in with GitHub), organization **biraj** (Free plan),
  project **money-tracker** created by me in the dashboard.
- Local copy cloned to `~/money-tracker` on this Mac.
- Step A: `supabase/schema.sql` run on the real project ("Success. No rows returned").
- Step B: `.env` created with the Project URL and the **publishable** key (not the secret key).
- Step C: "Confirm email" turned **OFF** for testing (Authentication → Sign In / Providers).
  Turn it back on before real users join.
- Step D: tested locally against the real Supabase project, all passed: sign up → logged in,
  Ram "All settled", lent 1000 + borrowed 200 → "Ram owes you Rs. 800", edit 200→300 → 700,
  delete → 1000, amount 0 rejected, Dashboard 800 / 0 / 800, second account sees no people
  and gets "This person was not found" on Ram's URL (RLS works).
  Test accounts tester.a@example.com and tester.b@example.com exist in Supabase → Authentication
  → Users; delete them whenever you like.

- Step E: deployed to Vercel (Hobby/free, team "j", project **money-tracker**).
  Live at **https://money-tracker-azure-nine.vercel.app**. GitHub app access is limited to
  this one repo. Both `VITE_SUPABASE_*` variables set for Production and Preview.
  Every push to `main` redeploys automatically.
- Step F: Supabase Site URL set to the live address. I signed up on the live site and it works.

NOT done yet:
- Phone test: open the live address on my phone.
- Turn "Confirm email" back ON before real users join.
- Step G (in progress): **due dates**. Part 1 done, tested and pushed (live):
  "Pay back by" date on lent/borrowed (form + DB check `due_date_valid`, already run on the
  real Supabase), history shows "Due …", "Was due …" or red "Late · was due …".
  Late = due date passed AND balance still owed that way (`isLate` in `src/money.js`).
  Part 2 done, tested and pushed (live): red "Late (n)" box on the Dashboard,
  oldest first, "Was due … · N days late" (`daysSince` in `src/money.js`); hidden when no one is late.

## Next steps (do ONE at a time, explain simply, wait for me after each)

A. **Create the database.** In Supabase: SQL Editor → New query → paste all of
   `supabase/schema.sql` → Run. Expect "Success. No rows returned". The warning about
   "destructive operations" comes from the `drop policy if exists` lines and is fine.
   Check: Table Editor shows `contacts` and `transactions`.
B. **Connect the app.** Copy `.env.example` to `.env`. Fill in `VITE_SUPABASE_URL` (Project URL)
   and `VITE_SUPABASE_ANON_KEY` (the "anon" or "publishable" key) from
   Project Settings → API / API Keys. NEVER use the `service_role` / secret key.
C. **Email confirmation (my decision).** Supabase asks new users to confirm their email by default,
   and the free built-in email sender only sends a few emails per hour. For testing, I may turn off
   "Confirm email" (Authentication → Sign In / Providers → Email). Ask me.
D. **Run and test locally:** `npm install`, then `npm run dev`, open http://localhost:5173.
   Test checklist:
   - [ ] Sign up, then log in
   - [ ] Add person "Ram": shows "All settled with Ram"
   - [ ] On Ram's page: "I lent" 1000, then "I borrowed" 200 → "Ram owes you Rs. 800"
   - [ ] Dashboard: receive Rs. 800, give Rs. 0, net Rs. 800
   - [ ] Edit a transaction and delete one → balance updates
   - [ ] Amount 0, -5 or "abc" → error message, nothing saved
   - [ ] Log out, sign up a second account → it sees none of the first account's data (RLS works)
   - [ ] On my phone (same Wi-Fi): `npm run dev -- --host`, open the "Network" address
E. **Deploy to Vercel (step 11):** sign in to vercel.com with GitHub → Add New Project → import
   `Biraj17/money-tracker` (framework preset: Vite) → add the two `VITE_SUPABASE_*` environment
   variables → Deploy.
F. **After deploy:** in Supabase → Authentication → URL Configuration, set Site URL to the Vercel
   address (so confirmation emails link to the live app, not localhost).
G. **Step 12:** let me pick from the "later" list below.

## Decisions already made

These are the defaults I accepted; I can change them later:
- Each user's contacts and transactions are private to them (no sharing between users in V1).
- Dates are English (AD). Nepali BS dates are a later feature.
- Login is email + password (phone OTP costs money).
- Deleting a person deletes all their transactions (`on delete cascade`), after a confirm box.
- The GitHub repo stays private.

## How the code works

```
supabase/schema.sql          tables, checks, contact_balances view, RLS policies (safe to re-run)
src/supabaseClient.js        one shared Supabase connection; isConfigured=false if .env is missing
src/money.js                 paisa helpers, "Rs." formatting (en-IN grouping), amount validation, type labels
src/App.jsx                  checks login session, top bar with Log out, page routes
src/pages/AuthPage.jsx       sign up / log in
src/pages/Dashboard.jsx      totals (receive / give / net), people list with search, add person
src/pages/PersonPage.jsx     balance, add transaction, history with edit/delete, delete person
src/components/AddContactForm.jsx
src/components/TransactionForm.jsx   used for both adding and editing
src/index.css                all styles, phone-first
vercel.json                  sends every page address to index.html (needed for react-router on Vercel)
docs/                        README images (architecture diagram, app screenshots)
```

Conventions (keep these):
- Money is `numeric(12,2)` in the database, and amounts are sent to Supabase as **strings**
  (e.g. "300.50") so nothing is rounded. In JavaScript, money is whole **paisa** integers
  (`toPaisa`), never float maths. Totals per person come from the database view.
- `user_id` is filled by the database (`default auth.uid()`); the frontend never sends it.
- The view uses `security_invoker = true` so it obeys RLS. Without it, the view would show
  everyone's data. Keep it.
- The transactions RLS policy also checks the contact belongs to the same user.
- Validation in two places: the form (friendly messages) and the database (`check` constraints:
  amount > 0, name not blank, type one of the 4).
- Only the Supabase URL + anon/publishable key go in the frontend. Keys live in `.env`,
  which is in `.gitignore`.
- `npx oxlint src` shows 2 harmless "set-state-in-effect" warnings from loading data in `useEffect`.

## Testing done so far

- `supabase/schema.sql` was run twice on a local Postgres 16, with a fake `auth.uid()`:
  Ram +1000 −200 = 800.00; 0.30 − 0.10 = exactly −0.20; amount 0, unknown type and blank name
  are rejected; a second user sees 0 rows, cannot add a transaction to the first user's contact,
  and cannot delete their rows; deleting a contact deletes its transactions.
- The screens were clicked through in a phone-sized browser (Playwright) with fake Supabase
  replies: totals, person balance, amount validation, the insert sent (`amount` as a string),
  and the edit form filling in.
- NOT yet tested against the real Supabase project (see step D).

## Security notes

- A Supabase access token (starts with `sbp_`) was pasted into a chat on 2026-12-08. If it has
  not been deleted yet, remind me to delete it at https://supabase.com/dashboard/account/tokens.
- Never ask me to paste tokens or passwords into chat. Never commit `.env`.

## Ideas to add later (I will pick)

Due dates and reminders (SMS or push) · partial payments with a progress bar · photo proof
(e.g. an eSewa screenshot) · group splits like Splitwise · read-only share link for a friend ·
export to PDF / Excel · Nepali date (BS) · dark mode · auto-create transactions from eSewa/Khalti
SMS (Android) · search and filter (basic name search exists) · multiple currencies.
(The `due_date` column already exists in `transactions` for reminders later.)

## Rules for Claude Code

- Before writing code for a step, say in 2–3 simple sentences what we are about to do.
- After each step, give me a short checklist of what to test.
- Keep money maths correct: `numeric` in the database, no floating-point guesses, never store balances.
- Never commit secrets. Supabase keys go in `.env` (already in `.gitignore`).
- Validate input: amount must be greater than 0, name must not be empty.
- If I seem stuck, give me a hint or ask a targeted question before giving the full solution.
- Tell me before changing the tech stack.

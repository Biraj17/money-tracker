# Money Tracker

A simple web app to track money you lend to and borrow from people (in NPR).
Every lend or repayment is saved as its own transaction, and each person's balance
is calculated from that history. It is never stored.

Stack: React + Vite (frontend), Supabase (database + login), Vercel (hosting).

## Set up (one time)

1. **Supabase:** create a free project at https://supabase.com.
2. **Database:** in Supabase open **SQL Editor**, paste everything from
   [`supabase/schema.sql`](supabase/schema.sql) and press **Run**. This creates the
   `contacts` and `transactions` tables, the `contact_balances` view and the security rules.
3. **Keys:** copy `.env.example` to `.env` and fill in the **Project URL** and the
   **anon public** key from Supabase → Project Settings → API.
   (`.env` is in `.gitignore`, so it is never uploaded.)
4. *(Optional, easier testing)* Supabase → Authentication → Sign In / Providers → Email:
   turn off "Confirm email" so new accounts can log in right away.

## Run it on your computer

You need [Node.js](https://nodejs.org) (version 20 or newer).

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## How the money math works

We never store a balance. Each transaction is saved with a positive amount and a type:

| type | meaning | sign |
|---|---|---|
| `lent` | I gave them money | + |
| `paid_back` | I paid back what I owed | + |
| `borrowed` | They gave me money | − |
| `received_back` | They paid me back | − |

The `contact_balances` view adds up the signed amounts for each person.
Positive = they owe you, negative = you owe them, zero = settled.

## Project map

```
supabase/schema.sql          tables, balance view, Row Level Security
src/supabaseClient.js        connection to Supabase (reads .env)
src/money.js                 money formatting, amount checks, type labels
src/App.jsx                  login check + page routes
src/pages/AuthPage.jsx       sign up / log in
src/pages/Dashboard.jsx      totals + list of people + add person
src/pages/PersonPage.jsx     one person's balance and history, edit/delete
src/components/              forms used by the pages
```

## Build progress

- [x] 1. Create the project (React + Vite)
- [x] 2. Connect to Supabase (code ready; database setup not run yet)
- [x] 3. Create the tables + Row Level Security
- [x] 4. Sign up / log in
- [x] 5. Add contact + contact list
- [x] 6. Add transaction form
- [x] 7. Person page
- [x] 8. Dashboard totals
- [x] 9. Edit and delete
- [x] 10. Mobile-friendly polish
- [ ] 11. Deploy to Vercel

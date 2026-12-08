# Money Tracker

A simple web app to track money you lend to and borrow from people (in NPR).
Every lend or repayment is saved as its own transaction, and each person's balance
is calculated from that history. It is never stored.

Stack: React + Vite (frontend), Supabase (database + login), Vercel (hosting).

## Run it on your computer

You need [Node.js](https://nodejs.org) (version 20 or newer).

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Build progress

- [x] 1. Create the project (React + Vite)
- [ ] 2. Create the Supabase project and connect it
- [ ] 3. Create the tables + Row Level Security
- [ ] 4. Sign up / log in
- [ ] 5. Add contact + contact list
- [ ] 6. Add transaction form
- [ ] 7. Person page
- [ ] 8. Dashboard totals
- [ ] 9. Edit and delete
- [ ] 10. Mobile-friendly polish
- [ ] 11. Deploy to Vercel

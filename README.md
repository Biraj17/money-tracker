<div align="center">

# 💸 Money Tracker

**Know exactly who owes you, and whom you owe. No more paper notebooks, no more "I think it was 500?"**

A simple, phone-friendly web app for tracking money you lend and borrow, built for people in Nepal (amounts in Rs.).

**[🔗 Live app: money-tracker-azure-nine.vercel.app](https://money-tracker-azure-nine.vercel.app)**

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

</div>

---

## 🤔 Why this app exists

### The problem

In Nepal, lending and borrowing money between friends, family and neighbours happens **every day**:
a friend needs Rs. 1,000 for bus fare home for Dashain, a cousin borrows for college fees, a small
shop gives rice and oil on *udhaaro* (credit) until the end of the month.

Almost all of this is tracked **in someone's head, or on paper**:

- 🧠 **People forget.** "Did Ram pay me back the 500, or was that last month?"
- 📒 **Notebooks get lost or messy.** Crossed-out numbers, missing pages, no total.
- 🔁 **Money flows both ways.** Ram owes you 1,000 but you owe Ram 200. Who owes whom, *overall*?
- ⏰ **Nobody remembers due dates** until it becomes awkward.
- 😬 **Asking for money back is uncomfortable** when you're not sure of the exact amount.

Big apps like Splitwise are built for splitting group bills, use foreign currencies by default,
and are more than most people need. What people here want is simpler: **a clear list of who owes what.**

### The solution

**Money Tracker** turns that paper notebook into a small app on your phone:

- ✍️ Write down every money event in two taps: *I lent*, *I borrowed*, *They paid me back*, *I paid them back*.
- 🧮 The app **calculates the balance for you**: *"Ram owes you Rs. 800"*.
- 📜 The **full history** is always there, so you can show the exact dates and amounts if there is ever a doubt.
- ⏰ Optional **"pay back by" dates**, and a red **Late** list so you know whom to remind.
- 🔒 **Your records are private.** Nobody else can see them.

---

## ✨ Features

| | Feature | Details |
|---|---|---|
| 🔐 | **Accounts** | Sign up / log in with email + password |
| 👥 | **People** | Add the people you deal with (name + optional phone, tap to call) |
| 💵 | **4 transaction types** | I lent · I borrowed · They paid me back · I paid them back |
| 🧮 | **Automatic balance** | Per person: "owes you", "you owe" or "all settled" |
| 📊 | **Dashboard** | Total you will receive, total you need to give, and your net |
| ⏰ | **Due dates** | Optional "pay back by" date on loans: *Due*, *Was due* or red *Late* |
| 🚨 | **Late list** | Everyone who is overdue, longest-late first, with "N days late" |
| ✏️ | **Edit & delete** | Fix mistakes in any transaction or remove a person |
| 🔎 | **Search** | Find people by name |
| 📱 | **Phone-first design** | Big buttons, no zooming, works on any phone browser |
| 🇳🇵 | **Made for Nepal** | Rs. with Nepali/Indian digit grouping (Rs. 1,25,000) |

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><b>Dashboard</b><br/><sub>Totals + the Late list</sub></td>
    <td align="center"><b>Person page</b><br/><sub>Full history with a Late tag</sub></td>
  </tr>
  <tr>
    <td><img src="docs/dashboard.png" alt="Dashboard with totals, a Late list and people" width="380"/></td>
    <td valign="top"><img src="docs/person-history.png" alt="Person history with a Late tag" width="380"/></td>
  </tr>
</table>

---

## 🏗️ Architecture

![Money Tracker architecture: frontend, Supabase backend and Postgres database](docs/architecture.png)

The app has **three layers**:

| Layer | What it is | Think of it as… |
|---|---|---|
| **1. Frontend** | React screens hosted on **Vercel** | The shop counter you see |
| **2. Backend** | **Supabase**: login (Auth), security rules (Row Level Security) and the balance math | The shopkeeper's brain |
| **3. Database** | **PostgreSQL** tables `contacts`, `transactions` and the view `contact_balances` | The notebook |

Vercel only serves the screens. All data goes **straight from the browser to Supabase**, which
checks who you are and only lets you touch **your own rows**. That's why there is almost no backend
code to write or maintain.

### 🧠 The core rule: never store a balance

Most simple apps keep a `balance` number and update it every time. That number can easily go
**out of sync** (a crash, a double tap, a bug), and then nobody trusts the app.

Money Tracker does it like an accountant's ledger instead:

> **Every money event is its own row. The balance is always *calculated* by adding up the rows.**

Amounts are always stored **positive**; the *type* decides the sign:

| Type | Meaning | Sign |
|---|---|:---:|
| `lent` | I gave them money | **+** |
| `paid_back` | I paid back what I owed them | **+** |
| `borrowed` | They gave me money | **−** |
| `received_back` | They paid me back | **−** |

**Balance = sum of signed amounts.** Positive → they owe you. Negative → you owe them. Zero → settled.

```
Ram:  lent +1000,  borrowed −200   →   +800   →   "Ram owes you Rs. 800"
```

This is done by a SQL **view** (`contact_balances`), so the total can never be wrong, and the full
history is always there.

### 💰 Money is handled exactly

- The database stores money as `numeric(12,2)`, an exact decimal (no rounding errors).
- Amounts are sent to the database **as text** (`"300.50"`), so nothing gets rounded on the way.
- In JavaScript, money is counted in whole **paisa** (Rs. 12.50 = 1250), never with floating-point maths
  (where `0.1 + 0.2 = 0.30000000000000004`).

---

## 🔒 Security & privacy

| Protection | How |
|---|---|
| **Your data is only yours** | Postgres **Row Level Security**: every row has a `user_id`, and the database itself refuses to show or change rows that aren't yours, even if someone edits the app's code. |
| **The balance view obeys the same rules** | `contact_balances` uses `security_invoker = true`, so it can't leak other users' totals. |
| **No cross-user tricks** | A transaction can only be added to a person who belongs to *you*. |
| **Owner set by the database** | `user_id` is filled in by the database (`auth.uid()`); the app never sends it. |
| **Bad data is blocked twice** | The form shows friendly errors, **and** database `check` rules reject amounts ≤ 0, blank names, unknown types and impossible due dates. |
| **No secrets in the code** | Only the public (publishable/anon) key is used in the browser; it lives in `.env`, which is never committed. |

✅ Tested: a second account sees **zero** of the first account's people, and opening another
user's person page directly by its address shows *"This person was not found."*

---

## 🧰 Tech stack

| Part | Choice | Why |
|---|---|---|
| Frontend | **React 19 + Vite** (JavaScript) | Fast, popular, simple to learn |
| Routing | **react-router-dom** | Separate pages: Dashboard, Person |
| Database | **Supabase Postgres** | Real SQL, exact `numeric` money, views |
| Login | **Supabase Auth** | Email + password, no backend code needed |
| Security | **Row Level Security** | Privacy enforced by the database itself |
| Hosting | **Vercel** (free) | Auto-deploys every push to `main` |

**Cost to run: Rs. 0.** Supabase and Vercel free plans are enough.

---

## 📁 Project structure

```
money-tracker/
├── supabase/
│   └── schema.sql              # tables, checks, contact_balances view, RLS policies (safe to re-run)
├── src/
│   ├── supabaseClient.js       # one shared Supabase connection (reads .env)
│   ├── money.js                # paisa helpers, Rs. formatting, validation, due-date / late logic
│   ├── App.jsx                 # login check, top bar, page routes
│   ├── pages/
│   │   ├── AuthPage.jsx        # sign up / log in
│   │   ├── Dashboard.jsx       # totals, Late list, people + search, add person
│   │   └── PersonPage.jsx      # balance, add transaction, history with edit/delete
│   ├── components/
│   │   ├── AddContactForm.jsx
│   │   └── TransactionForm.jsx # used for both adding and editing
│   └── index.css               # all styles, phone-first
├── docs/                       # README images
├── vercel.json                 # lets page refresh work on Vercel (e.g. /person/<id>)
└── .env.example                # template for your Supabase keys
```

---

## 🚀 Run it yourself

### 1. Set up Supabase (one time)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**.
   You should see *"Success. No rows returned"*. (A "destructive operations" warning is expected:
   it comes from the `drop … if exists` lines that make the file safe to re-run.)
3. *(Optional, for testing)* **Authentication → Sign In / Providers → Email:** turn off **Confirm email**
   so new accounts can log in straight away. Turn it back on before real users join.

### 2. Run locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/Biraj17/money-tracker.git
cd money-tracker
cp .env.example .env      # then fill in the two values below
npm install
npm run dev               # open http://localhost:5173
```

In `.env`, use the values from Supabase → **Project Settings → API Keys**:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

> ⚠️ Never use the `service_role` / secret key here. It bypasses all security rules.

**Test on your phone:** run `npm run dev -- --host` and open the "Network" address on a phone connected to the same Wi-Fi.

### 3. Deploy to Vercel

1. On [vercel.com](https://vercel.com) → **Add New Project** → import this repo (preset: **Vite**).
2. Add the two environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. **Deploy.** Then in Supabase → **Authentication → URL Configuration**, set **Site URL** to your Vercel address.

Every push to `main` redeploys automatically.

---

## 🗺️ Roadmap

- [x] Sign up / log in
- [x] People + 4 transaction types
- [x] Automatic balances and dashboard totals
- [x] Edit and delete
- [x] Phone-first design
- [x] Deployed on Vercel
- [x] Due dates + Late list
- [ ] Partial payments with a progress bar ("paid 600 of 1,000")
- [ ] Reminders (SMS / push)
- [ ] Nepali dates (Bikram Sambat)
- [ ] Export to PDF / Excel
- [ ] Photo proof (e.g. an eSewa screenshot)
- [ ] Read-only share link for a friend
- [ ] Group splits
- [ ] Dark mode
- [ ] Auto-add transactions from eSewa / Khalti SMS (Android)

---

<div align="center">

Built in Kathmandu 🇳🇵 by **[Biraj](https://github.com/Biraj17)**, learning by building.

</div>

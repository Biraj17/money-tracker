-- =====================================================================
-- Money Tracker database setup.
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- It is safe to run again: it only creates what is missing.
-- =====================================================================

-- ---------- contacts: the people you lend to / borrow from ----------
create table if not exists public.contacts (
  id          uuid primary key default gen_random_uuid(),
  -- The owner. Filled in automatically with the logged-in user's id.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),   -- name must not be empty
  phone       text,
  created_at  timestamptz not null default now()
);

-- ---------- transactions: every money event, one row each ----------
-- We NEVER store a balance. The balance is added up from these rows.
create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contact_id  uuid not null references public.contacts (id) on delete cascade,
  type        text not null check (type in ('lent', 'borrowed', 'received_back', 'paid_back')),
  amount      numeric(12, 2) not null check (amount > 0),     -- always positive
  note        text,
  date        date not null default current_date,
  due_date    date,
  created_at  timestamptz not null default now()
);

-- Due dates ("pay back by") only make sense when money goes OUT as a loan
-- (lent / borrowed), and cannot be before the day of the loan.
alter table public.transactions drop constraint if exists due_date_valid;
alter table public.transactions add constraint due_date_valid check (
  due_date is null
  or (type in ('lent', 'borrowed') and due_date >= date)
);

-- Makes "all transactions of this person" fast.
create index if not exists transactions_contact_id_idx on public.transactions (contact_id);
create index if not exists contacts_user_id_idx on public.contacts (user_id);
create index if not exists transactions_user_id_idx on public.transactions (user_id);

-- ---------- contact_balances: the balance, calculated, never stored ----------
-- lent +, paid_back +, borrowed -, received_back -
-- Positive = they owe me. Negative = I owe them. Zero = settled.
-- security_invoker = true makes this view obey the same RLS rules as the tables.
create or replace view public.contact_balances
with (security_invoker = true) as
select
  c.id,
  c.user_id,
  c.name,
  c.phone,
  c.created_at,
  coalesce(sum(
    case t.type
      when 'lent'          then  t.amount
      when 'paid_back'     then  t.amount
      when 'borrowed'      then -t.amount
      when 'received_back' then -t.amount
    end
  ), 0)::numeric(14, 2) as balance,
  count(t.id) as transaction_count
from public.contacts c
left join public.transactions t on t.contact_id = c.id
group by c.id;

-- ---------- Row Level Security (RLS) ----------
-- Think of RLS as a guard standing at the door of each table.
-- For every row, the guard asks: "Is user_id the same as the person logged in?"
-- If yes, you may see / change it. If no, the row is invisible to you.
alter table public.contacts     enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "own contacts" on public.contacts;
create policy "own contacts" on public.contacts
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own transactions" on public.transactions;
create policy "own transactions" on public.transactions
  for all
  using (user_id = auth.uid())
  -- When adding/editing, the row must be yours AND the person must be your contact.
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.contacts c
      where c.id = contact_id and c.user_id = auth.uid()
    )
  );

// Dashboard.jsx — the home screen: totals at the top, then everyone you deal with.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { toPaisa, formatRs, balanceText, isLate, today, niceDate, daysSince } from '../money'
import AddContactForm from '../components/AddContactForm'

export default function Dashboard() {
  const [people, setPeople] = useState(null) // null = still loading
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [pastDueLoans, setPastDueLoans] = useState([]) // loans whose "pay back by" date has passed

  // Read every contact with their calculated balance (contact_balances view),
  // and, at the same time, every loan whose due date is already in the past.
  const load = useCallback(async () => {
    const [b, t] = await Promise.all([
      supabase.from('contact_balances').select('id, name, phone, balance, transaction_count').order('name'),
      supabase.from('transactions').select('contact_id, type, due_date')
        .in('type', ['lent', 'borrowed']).lt('due_date', today()),
    ])
    if (b.error || t.error) return setError((b.error || t.error).message)
    setPeople(b.data.map((p) => ({ ...p, paisa: toPaisa(p.balance) })))
    setPastDueLoans(t.data)
  }, [])

  useEffect(() => { load() }, [load])

  if (error) return <p className="error">Could not load: {error}</p>
  if (!people) return <p className="muted">Loading…</p>

  // Totals: add up positive balances (to receive) and negative ones (to give).
  let toReceive = 0
  let toGive = 0
  for (const p of people) {
    if (p.paisa > 0) toReceive += p.paisa
    if (p.paisa < 0) toGive += -p.paisa
  }
  const net = toReceive - toGive

  // Who is late? Use the same rule as the person page (isLate), and remember the
  // OLDEST missed date for each person. Then sort: longest-late first.
  const lateSince = {} // person id -> oldest missed due date
  for (const tx of pastDueLoans) {
    const person = people.find((p) => p.id === tx.contact_id)
    if (!person || !isLate(tx, person.paisa)) continue
    if (!lateSince[person.id] || tx.due_date < lateSince[person.id]) lateSince[person.id] = tx.due_date
  }
  const latePeople = people
    .filter((p) => lateSince[p.id])
    .sort((a, b) => (lateSince[a.id] < lateSince[b.id] ? -1 : 1))

  const shown = people.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <>
      <section className="totals">
        <div className="total plus">
          <span>You will receive</span>
          <strong>{formatRs(toReceive)}</strong>
        </div>
        <div className="total minus">
          <span>You need to give</span>
          <strong>{formatRs(toGive)}</strong>
        </div>
        <div className="total net">
          <span>Net</span>
          <strong className={net > 0 ? 'plus-text' : net < 0 ? 'minus-text' : ''}>
            {net < 0 ? '− ' : ''}{formatRs(net)}
          </strong>
        </div>
      </section>

      {latePeople.length > 0 && (
        <section className="card late-box">
          <h2>Late ({latePeople.length})</h2>
          <ul className="list">
            {latePeople.map((p) => {
              const days = daysSince(lateSince[p.id])
              return (
                <li key={p.id}>
                  <Link to={`/person/${p.id}`} className="row">
                    <span className="row-main">
                      <strong>{p.name}</strong>
                      <small className="muted">
                        Was due {niceDate(lateSince[p.id])} · {days} {days === 1 ? 'day' : 'days'} late
                      </small>
                    </span>
                    <span className={p.paisa > 0 ? 'plus-text' : 'minus-text'}>
                      {p.paisa > 0 ? 'owes you ' : 'you owe '}{formatRs(p.paisa)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <h2>People</h2>
      {people.length > 3 && (
        <input className="search" placeholder="Search by name…" value={search} onChange={(e) => setSearch(e.target.value)} />
      )}
      {people.length === 0 && <p className="muted">No one yet. Add your first person below.</p>}
      <ul className="list">
        {shown.map((p) => (
          <li key={p.id}>
            <Link to={`/person/${p.id}`} className="row">
              <span className="row-main">
                <strong>{p.name}</strong>
                <small className="muted">{balanceText(p.name, p.paisa)}</small>
              </span>
              <span className={p.paisa > 0 ? 'plus-text' : p.paisa < 0 ? 'minus-text' : 'muted'}>
                {p.paisa === 0 ? '✓' : formatRs(p.paisa)}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <AddContactForm onAdded={load} />
    </>
  )
}

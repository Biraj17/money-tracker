// Dashboard.jsx — the home screen: totals at the top, then everyone you deal with.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { toPaisa, formatRs, balanceText } from '../money'
import AddContactForm from '../components/AddContactForm'

export default function Dashboard() {
  const [people, setPeople] = useState(null) // null = still loading
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  // Read every contact with their calculated balance from the contact_balances view.
  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('contact_balances')
      .select('id, name, phone, balance, transaction_count')
      .order('name')
    if (error) return setError(error.message)
    setPeople(data.map((p) => ({ ...p, paisa: toPaisa(p.balance) })))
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

// PersonPage.jsx — one person: their balance, full history, add / edit / delete.
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { TYPES, toPaisa, formatRs, balanceText, isLate, niceDate, today } from '../money'
import TransactionForm from '../components/TransactionForm'

export default function PersonPage() {
  const { id } = useParams() // the person's id from the address, /person/<id>
  const navigate = useNavigate()
  const [person, setPerson] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [editingId, setEditingId] = useState(null) // which row is being edited
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    // Ask for the person (with balance) and their transactions at the same time.
    const [p, t] = await Promise.all([
      supabase.from('contact_balances').select('id, name, phone, balance').eq('id', id).maybeSingle(),
      supabase.from('transactions').select('*').eq('contact_id', id)
        .order('date', { ascending: false }).order('created_at', { ascending: false }),
    ])
    if (p.error || t.error) return setError((p.error || t.error).message)
    if (!p.data) return setError('This person was not found.')
    setPerson({ ...p.data, paisa: toPaisa(p.data.balance) })
    setTransactions(t.data)
  }, [id])

  useEffect(() => { load() }, [load])

  async function deleteTransaction(tx) {
    if (!window.confirm(`Delete "${TYPES[tx.type].label} ${formatRs(toPaisa(tx.amount))}"?`)) return
    const { error } = await supabase.from('transactions').delete().eq('id', tx.id)
    if (error) return setError(error.message)
    load()
  }

  async function deletePerson() {
    const ok = window.confirm(`Delete ${person.name} and ALL their transactions? This cannot be undone.`)
    if (!ok) return
    const { error } = await supabase.from('contacts').delete().eq('id', id)
    if (error) return setError(error.message)
    navigate('/')
  }

  if (error) return <><p className="error">{error}</p><Link to="/">← Back</Link></>
  if (!person) return <p className="muted">Loading…</p>

  return (
    <>
      <Link to="/" className="back">← All people</Link>
      <h1>{person.name}</h1>
      {person.phone && <p className="muted"><a href={`tel:${person.phone}`}>{person.phone}</a></p>}

      <div className={`card balance ${person.paisa > 0 ? 'plus' : person.paisa < 0 ? 'minus' : ''}`}>
        {balanceText(person.name, person.paisa)}
      </div>

      <TransactionForm contactId={id} onSaved={load} />

      <h2>History</h2>
      {transactions.length === 0 && <p className="muted">No transactions yet.</p>}
      <ul className="list">
        {transactions.map((tx) =>
          editingId === tx.id ? (
            <li key={tx.id}>
              <TransactionForm
                contactId={id}
                existing={tx}
                onSaved={() => { setEditingId(null); load() }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          ) : (
            <li key={tx.id} className="row">
              <span className="row-main">
                <strong>{TYPES[tx.type].label}</strong>
                <small className="muted">{tx.date}{tx.note ? ` · ${tx.note}` : ''}</small>
                {tx.due_date && (
                  isLate(tx, person.paisa)
                    ? <small className="tag late">Late · was due {niceDate(tx.due_date)}</small>
                    : <small className="tag">{tx.due_date < today() ? 'Was due' : 'Due'} {niceDate(tx.due_date)}</small>
                )}
              </span>
              <span className="row-side">
                <span className={TYPES[tx.type].sign > 0 ? 'plus-text' : 'minus-text'}>
                  {TYPES[tx.type].sign > 0 ? '+' : '−'}{formatRs(toPaisa(tx.amount))}
                </span>
                <span className="actions">
                  <button className="link-button" onClick={() => setEditingId(tx.id)}>Edit</button>
                  <button className="link-button danger" onClick={() => deleteTransaction(tx)}>Delete</button>
                </span>
              </span>
            </li>
          ),
        )}
      </ul>

      <p className="center">
        <button className="link-button danger" onClick={deletePerson}>Delete this person</button>
      </p>
    </>
  )
}

// TransactionForm.jsx — used both to ADD a new transaction and to EDIT an old one.
// If "existing" is given, the form starts filled in and saves changes to that row.
import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { TYPES, amountError, today } from '../money'

export default function TransactionForm({ contactId, existing, onSaved, onCancel }) {
  const [type, setType] = useState(existing?.type ?? 'lent')
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '')
  const [date, setDate] = useState(existing?.date ?? today())
  const [note, setNote] = useState(existing?.note ?? '')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = amountError(amount)
    if (problem) return setError(problem)
    if (!date) return setError('Please pick a date.')

    setBusy(true)
    setError(null)
    // amount is sent as text, so the database stores it exactly (no decimal rounding errors).
    const row = { type, amount: amount.trim(), date, note: note.trim() || null }
    const { error } = existing
      ? await supabase.from('transactions').update(row).eq('id', existing.id)
      : await supabase.from('transactions').insert({ ...row, contact_id: contactId })
    setBusy(false)
    if (error) return setError(error.message)

    if (!existing) { setAmount(''); setNote(''); setDate(today()) }
    onSaved()
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      {!existing && <h2>Add a transaction</h2>}

      {/* Four big buttons are easier on a phone than a dropdown. */}
      <div className="type-picker" role="radiogroup" aria-label="Type">
        {Object.entries(TYPES).map(([key, t]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={type === key}
            className={type === key ? 'chosen' : ''}
            onClick={() => setType(key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <label>
        Amount (Rs.)
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 1000" />
      </label>
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>
        Note (optional)
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. for bus fare" />
      </label>

      {error && <p className="error">{error}</p>}
      <div className="buttons">
        <button type="submit" disabled={busy}>{busy ? 'Saving…' : existing ? 'Save changes' : 'Add'}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}

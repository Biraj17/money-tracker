// AddContactForm.jsx — a small form to add a new person.
import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AddContactForm({ onAdded }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (name.trim() === '') {
      setError('Name must not be empty.')
      return
    }
    setBusy(true)
    setError(null)
    // user_id is filled in by the database (default auth.uid()).
    const { error } = await supabase
      .from('contacts')
      .insert({ name: name.trim(), phone: phone.trim() || null })
    setBusy(false)
    if (error) return setError(error.message)
    setName('')
    setPhone('')
    onAdded() // tell the dashboard to reload the list
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Add a person</h2>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ram" />
      </label>
      <label>
        Phone (optional)
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98XXXXXXXX" />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Add person'}</button>
    </form>
  )
}

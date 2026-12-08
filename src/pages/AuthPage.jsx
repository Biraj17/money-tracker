// AuthPage.jsx — sign up and log in with email + password.
import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AuthPage() {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { kind: 'error' | 'info', text }

  async function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    setMessage(null)
    if (password.length < 6) {
      setMessage({ kind: 'error', text: 'Password must be at least 6 characters.' })
      return
    }
    setBusy(true)
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage({ kind: 'error', text: error.message })
      // If email confirmation is on, there is no session yet: tell them to check email.
      else if (!data.session) setMessage({ kind: 'info', text: 'Account created! Check your email to confirm, then log in.' })
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage({ kind: 'error', text: error.message })
      // On success, App.jsx notices the new session and shows the dashboard.
    }
    setBusy(false)
  }

  return (
    <main className="page">
      <h1>Money Tracker</h1>
      <p className="muted">Track money you lend and borrow, so nothing is forgotten.</p>

      <form className="card" onSubmit={handleSubmit}>
        <h2>{mode === 'login' ? 'Log in' : 'Create an account'}</h2>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>
        {message && <p className={message.kind}>{message.text}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>
      </form>

      <p className="center">
        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
        <button
          className="link-button"
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(null) }}
        >
          {mode === 'login' ? 'Sign up' : 'Log in'}
        </button>
      </p>
    </main>
  )
}

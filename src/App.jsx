// App.jsx — decides which screen to show.
// Not logged in -> login screen. Logged in -> dashboard or a person's page.
import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { supabase, isConfigured } from './supabaseClient'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import PersonPage from './pages/PersonPage'

function App() {
  // session = who is logged in (null = nobody). undefined = still checking.
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!isConfigured) return
    // 1. Ask Supabase if someone is already logged in (saved in the browser).
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    // 2. Listen for log in / log out from now on.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!isConfigured) {
    return (
      <main className="page">
        <h1>Money Tracker</h1>
        <div className="card error">
          Supabase is not connected yet. Copy <code>.env.example</code> to <code>.env</code>,
          fill in your project URL and anon key, then restart <code>npm run dev</code>.
        </div>
      </main>
    )
  }

  if (session === undefined) return <main className="page"><p className="muted">Loading…</p></main>
  if (!session) return <AuthPage />

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">Money Tracker</Link>
        <button className="link-button" onClick={() => supabase.auth.signOut()}>
          Log out
        </button>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/person/:id" element={<PersonPage />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </main>
    </>
  )
}

export default App

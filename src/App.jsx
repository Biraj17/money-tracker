// App.jsx — the top-level screen of our app.
// For step 1 it only shows a welcome message, so we know React is running.
// Later steps will add login, the dashboard and the person page here.

function App() {
  return (
    <main className="page">
      <h1>Money Tracker</h1>
      <p>Track money you lend and borrow, so nothing is forgotten.</p>
      <p className="hint">Step 1 done: the app is running. 🎉</p>
    </main>
  )
}

export default App

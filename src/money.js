// money.js — small helpers for money and transaction types.
//
// Computers are bad at decimals (0.1 + 0.2 = 0.30000000000000004).
// So in JavaScript we count money in PAISA (whole numbers): Rs. 12.50 = 1250 paisa.
// The real totals are calculated by the database using exact "numeric" math.

// Turn a value from the database ("1250.50" or 1250.5) into whole paisa.
export function toPaisa(value) {
  return Math.round(Number(value) * 100)
}

// Show paisa as "Rs. 1,25,000" (Nepali/Indian digit grouping). Decimals only if needed.
export function formatRs(paisa) {
  const rupees = Math.abs(paisa) / 100
  const text = rupees.toLocaleString('en-IN', {
    minimumFractionDigits: paisa % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return `Rs. ${text}`
}

// Check what the user typed in the amount box.
// Returns an error message, or null if it is fine.
export function amountError(text) {
  const trimmed = String(text).trim()
  if (trimmed === '') return 'Please enter an amount.'
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return 'Use numbers only, with at most 2 decimals (e.g. 500 or 99.50).'
  if (Number(trimmed) <= 0) return 'Amount must be greater than 0.'
  if (Number(trimmed) >= 10_000_000_000) return 'That amount is too large.'
  return null
}

// The 4 kinds of transaction, with simple labels and their sign (+1 or -1).
export const TYPES = {
  lent:          { label: 'I lent',            sign: +1 },
  borrowed:      { label: 'I borrowed',        sign: -1 },
  received_back: { label: 'They paid me back', sign: -1 },
  paid_back:     { label: 'I paid them back',  sign: +1 },
}

// A friendly sentence for a balance (in paisa) with a person.
export function balanceText(name, paisa) {
  if (paisa > 0) return `${name} owes you ${formatRs(paisa)}`
  if (paisa < 0) return `You owe ${name} ${formatRs(paisa)}`
  return `All settled with ${name}`
}

// Only loans can have a "pay back by" date.
export function canHaveDueDate(type) {
  return type === 'lent' || type === 'borrowed'
}

// Is this loan late? Late = the due date has passed AND the money is still owed
// in that direction (they still owe me for "lent", I still owe them for "borrowed").
// Dates are "YYYY-MM-DD" text, so comparing them as text works.
export function isLate(tx, balancePaisa) {
  if (!tx.due_date || tx.due_date >= today()) return false
  if (tx.type === 'lent') return balancePaisa > 0
  if (tx.type === 'borrowed') return balancePaisa < 0
  return false
}

// How many whole days after "YYYY-MM-DD" today is (e.g. due 5 Dec, today 8 Dec -> 3).
export function daysSince(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number)
  const [ty, tm, td] = today().split('-').map(Number)
  // Date.UTC avoids daylight-saving surprises when counting days.
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 86_400_000)
}

// "2026-12-20" -> "20 Dec 2026" (easier to read than the raw date).
export function niceDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Today's date as "YYYY-MM-DD" in the user's own time zone (for date inputs).
export function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

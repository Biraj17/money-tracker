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

// Today's date as "YYYY-MM-DD" in the user's own time zone (for date inputs).
export function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** ₹ formatting in the Indian numbering system, e.g. 4990000 → "₹49,90,000". */
export const formatINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

/** Compact lakh/crore format, e.g. 4990000 → "₹49.9 L". */
export const formatINRShort = (n) => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2).replace(/\.?0+$/, '')} Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1).replace(/\.0$/, '')} L`
  return formatINR(n)
}

export const formatSqft = (n) => `${new Intl.NumberFormat('en-IN').format(n)} sq ft`

/** A blog post's date, in India time: "21 November 2026" (the same on the server and in the browser). */
export const formatPostDate = (iso) =>
  iso ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : ''

/** Today's date as YYYY-MM-DD in the visitor's local timezone (for <input type="date" min>). */
export const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

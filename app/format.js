// Paycheck Pulse — money and date formatting helpers. One job: turn
// raw numbers and ISO dates into the strings the views show.
export function money(n) {
  const sign = n < 0 ? "−" : "";
  return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  const sign = n < 0 ? "−" : "";
  return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function parseDay(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function isoOf(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(date, n) {
  const out = new Date(date.getTime());
  out.setUTCDate(out.getUTCDate() + n);
  return out;
}

// "Fri, Nov 27" — short, readable on the timeline.
export function shortDate(iso) {
  return parseDay(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

// "Nov 27" — for tight timeline columns.
export function tinyDate(iso) {
  return parseDay(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

// "November 2026" — for page headings.
export function longMonth(iso) {
  return parseDay(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

// Whole days from a to b (b − a). Negative when b is in the past.
export function daysBetween(aIso, bIso) {
  return Math.round((parseDay(bIso).getTime() - parseDay(aIso).getTime()) / 86400000);
}

export function plural(n, word) {
  return n + " " + word + (n === 1 ? "" : "s");
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

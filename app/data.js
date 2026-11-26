// Paycheck Pulse — seed data for the Rivera household.
// Every figure is fictional and fixed, so the site renders the same
// numbers on every load. Amounts are USD; spending is negative,
// income is positive. Dates are ISO calendar days.
export const SEED = {
  household: {
    name: "The Rivera Household",
    members: "Maya & Luis Rivera · Sofia (9) · Mateo (6)",
    tagline: "Two paychecks a month, one heartbeat.",
    paydayAnchor: "2026-11-20",
    payAmount: 3425,
    cycleDays: 14,
    openingBalance: 412.30,
    nextPaydayNote: "Fri, Dec 4",
  },
  categories: [
    { id: "housing", name: "Housing", color: "#0e7c6b", budget: 1500, spent: 1450.0 },
    { id: "groceries", name: "Groceries", color: "#2fa866", budget: 620, spent: 486.2 },
    { id: "transport", name: "Transport", color: "#3a86ff", budget: 260, spent: 178.45 },
    { id: "utilities", name: "Utilities", color: "#e9a426", budget: 320, spent: 211.0 },
    { id: "dining", name: "Dining out", color: "#e4572e", budget: 200, spent: 163.25 },
    { id: "fun", name: "Fun & streaming", color: "#9b5de5", budget: 140, spent: 96.97 },
    { id: "kids", name: "Kids & school", color: "#f15bb5", budget: 220, spent: 187.5 },
    { id: "health", name: "Health", color: "#00b4a2", budget: 160, spent: 94.8 },
    { id: "household", name: "Household", color: "#8d99ae", budget: 180, spent: 121.6 },
    { id: "savings", name: "Savings", color: "#0e7c6b", budget: 500, spent: 500.0 },
  ],
  // Actual spending and income inside the current pay cycle (Nov 20 – Dec 3).
  transactions: [
    { id: "t01", date: "2026-11-20", payee: "Paycheck — Maya & Luis", category: "income", amount: 3425, note: "Biweekly pay, direct deposit" },
    { id: "t02", date: "2026-11-20", payee: "Auto-transfer to savings", category: "savings", amount: -500, note: "Payday rule: save first" },
    { id: "t03", date: "2026-11-20", payee: "GreenMart groceries", category: "groceries", amount: -86.4, note: "Weekly shop" },
    { id: "t04", date: "2026-11-21", payee: "Shell — gas", category: "transport", amount: -45, note: "Luis's car, full tank" },
    { id: "t05", date: "2026-11-21", payee: "GreenMart groceries", category: "groceries", amount: -142.75, note: "Thanksgiving prep" },
    { id: "t06", date: "2026-11-22", payee: "Pizza night — Domino's", category: "dining", amount: -38.5, note: "Friday treat" },
    { id: "t07", date: "2026-11-22", payee: "School lunch top-up", category: "kids", amount: -62, note: "Sofia & Mateo, December lunches" },
    { id: "t08", date: "2026-11-23", payee: "CVS Pharmacy", category: "health", amount: -28.9, note: "Cold medicine" },
    { id: "t09", date: "2026-11-23", payee: "StreamFlix", category: "fun", amount: -15.99, note: "Monthly subscription" },
    { id: "t10", date: "2026-11-24", payee: "City Power — electric", category: "utilities", amount: -132, note: "November bill, autopay" },
    { id: "t11", date: "2026-11-24", payee: "Corner Café", category: "dining", amount: -12.4, note: "Coffee with Maya" },
    { id: "t12", date: "2026-11-25", payee: "GreenMart groceries", category: "groceries", amount: -96.85, note: "Midweek top-up" },
    { id: "t13", date: "2026-11-25", payee: "Bus passes", category: "transport", amount: -32, note: "Kids' monthly passes" },
    { id: "t14", date: "2026-11-26", payee: "Hardware store", category: "household", amount: -54.3, note: "Fix the leaky tap" },
  ],
  // Bills on the 14-day timeline. Paid ones are already in transactions;
  // unpaid ones are still to come and shape the safe-until verdict.
  bills: [
    { id: "b1", date: "2026-11-24", name: "City Power — electric", amount: 132, category: "utilities", paid: true },
    { id: "b2", date: "2026-11-27", name: "FastNet internet", amount: 79, category: "utilities", paid: false },
    { id: "b3", date: "2026-12-01", name: "Rent", amount: 1450, category: "housing", paid: false },
    { id: "b4", date: "2026-12-02", name: "Car insurance", amount: 118, category: "transport", paid: false },
    { id: "b5", date: "2026-12-03", name: "Mobile phones", amount: 96, category: "household", paid: false },
  ],
  goals: [
    { id: "g1", name: "Emergency fund", saved: 4200, target: 10000, monthly: 500, note: "Six months of essentials — the family's safety net." },
    { id: "g2", name: "Beach vacation", saved: 1150, target: 2400, monthly: 150, note: "A week by the sea next summer, flights included." },
    { id: "g3", name: "New laptop for Maya", saved: 640, target: 900, monthly: 65, note: "Her old one dies at 40% battery. Almost there." },
  ],
  // Scenario Lab: what-if events the family can toggle on the Goals page.
  scenarios: [
    { id: "s1", name: "Car repair", desc: "Brakes + tires, quoted by the garage", date: "2026-11-28", amount: -850 },
    { id: "s2", name: "Overtime weekend", desc: "Luis picks up a Saturday warehouse shift", date: "2026-12-04", amount: 420 },
    { id: "s3", name: "Skip dining out", desc: "Cook at home for the rest of the cycle", date: "2026-11-27", amount: 180 },
  ],
  months: [
    { month: "Sep 2026", income: 6850, spending: 5890, saved: 960 },
    { month: "Oct 2026", income: 6850, spending: 6120, saved: 730 },
    { month: "Nov 2026", income: 6850, spending: 5940, saved: 910 },
  ],
  weeks: [
    { label: "Nov 2–8", amount: 1486 },
    { label: "Nov 9–15", amount: 1092 },
    { label: "Nov 16–22", amount: 1274 },
    { label: "Nov 23–29", amount: 1088 },
  ],
};

// Deep-copy the seed so edits never mutate the original.
export function freshSeed() {
  return JSON.parse(JSON.stringify(SEED));
}

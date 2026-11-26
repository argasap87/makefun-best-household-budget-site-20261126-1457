// Paycheck Pulse — the heartbeat math. Given the household state and
// "today", it builds the 14-day pay cycle: the day-by-day balance,
// which bills are still to come, and the safe-until verdict.
import { addDays, isoOf, parseDay } from "./format.js";

// The 14-day cycle that contains `today`, anchored on the payday anchor.
export function cycleFor(todayIso, anchorIso) {
  const today = parseDay(todayIso);
  const anchor = parseDay(anchorIso);
  const gap = Math.floor((today.getTime() - anchor.getTime()) / 86400000);
  const offset = ((gap % 14) + 14) % 14;
  const start = addDays(today, -offset);
  const days = [];
  for (let i = 0; i < 14; i++) days.push(isoOf(addDays(start, i)));
  return { start: days[0], end: days[13], nextPayday: isoOf(addDays(start, 14)), days };
}

// Extra dated events from the active Scenario Lab toggles.
// Amounts are signed: negative costs money, positive adds it.
export function scenarioEvents(state) {
  const on = state.scenariosOn || [];
  return (state.scenarios || [])
    .filter((s) => on.includes(s.id))
    .map((s) => ({ date: s.date, name: s.name, amount: s.amount }));
}

// Walk the cycle day by day: balance after each day's money moves.
// Balance starts at the opening balance, the paycheck lands on day one,
// spending transactions leave, and unpaid bills leave on their due day.
// Returns one row per day plus the verdict.
export function buildPulse(state, todayIso) {
  const cycle = cycleFor(todayIso, state.household.paydayAnchor);
  const inCycle = (iso) => iso >= cycle.start && iso <= cycle.end;
  let balance = state.household.openingBalance;
  const rows = cycle.days.map((day) => {
    const moves = [];
    for (const tx of state.transactions) {
      if (tx.date === day) moves.push({ name: tx.payee, amount: tx.amount, kind: tx.amount >= 0 ? "income" : "spend" });
    }
    for (const bill of state.bills) {
      if (!bill.paid && bill.date === day) {
        moves.push({ name: bill.name, amount: -bill.amount, kind: "bill" });
      }
    }
    for (const ev of scenarioEvents(state)) {
      if (ev.date === day) moves.push({ name: ev.name, amount: ev.amount, kind: ev.amount >= 0 ? "income" : "scenario" });
    }
    for (const m of moves) balance += m.amount;
    return { day, moves, balance: Math.round(balance * 100) / 100 };
  });

  // The verdict: the first day the balance goes below zero, if any.
  const broke = rows.find((r) => r.balance < 0);
  const last = rows[rows.length - 1];
  const spent = state.transactions
    .filter((t) => inCycle(t.date) && t.amount < 0)
    .reduce((s, t) => s + -t.amount, 0);
  const billsLeft = state.bills
    .filter((b) => !b.paid && b.date >= todayIso && inCycle(b.date))
    .reduce((s, b) => s + b.amount, 0);
  const verdict = broke
    ? { safe: false, day: broke.day, left: broke.balance }
    : { safe: true, day: null, left: last.balance };
  return { cycle, rows, verdict, spent: Math.round(spent * 100) / 100, billsLeft: Math.round(billsLeft * 100) / 100 };
}

// Bills still to pay, soonest first, with days-to-go from today.
export function upcomingBills(state, todayIso) {
  return state.bills
    .filter((b) => !b.paid && b.date >= todayIso)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((b) => ({
      ...b,
      daysAway: Math.round((parseDay(b.date).getTime() - parseDay(todayIso).getTime()) / 86400000),
    }));
}

// Spending by category inside the current cycle, for the donut.
export function cycleSpendingByCategory(state, todayIso) {
  const cycle = cycleFor(todayIso, state.household.paydayAnchor);
  const totals = new Map();
  for (const tx of state.transactions) {
    if (tx.date >= cycle.start && tx.date <= cycle.end && tx.amount < 0 && tx.category !== "savings") {
      totals.set(tx.category, (totals.get(tx.category) || 0) + -tx.amount);
    }
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);
}

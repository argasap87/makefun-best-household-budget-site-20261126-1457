// Paycheck Pulse — the household's state: load it, keep it, change it.
// Persistence is localStorage when the browser allows it; the site works
// fully in memory when it does not (private mode, hosted sandbox).
import { freshSeed } from "./data.js";

const KEY = "paycheck-pulse-v1";
let memoryFallback = null;

function storageGet() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function storageSet(text) {
  try {
    window.localStorage.setItem(KEY, text);
    return true;
  } catch {
    return false;
  }
}

function storageRemove() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    memoryFallback = null;
  }
}

export function loadState() {
  const raw = storageGet() ?? memoryFallback;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    } catch {
      // A damaged save falls through to the seed.
    }
  }
  return freshSeed();
}

export function saveState(state) {
  const text = JSON.stringify(state);
  if (!storageSet(text)) memoryFallback = text;
}

export function resetState() {
  storageRemove();
  memoryFallback = null;
  return freshSeed();
}

// --- Mutations: every change goes through one of these, then saveState. ---

export function addTransaction(state, tx) {
  const id = "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return id;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (tx) Object.assign(tx, patch);
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
}

export function setCategoryBudget(state, id, budget) {
  const cat = state.categories.find((c) => c.id === id);
  if (cat) cat.budget = Math.max(0, budget);
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, Math.max(0, goal.saved + amount));
}

export function toggleScenario(state, id) {
  state.scenariosOn = state.scenariosOn || [];
  const i = state.scenariosOn.indexOf(id);
  if (i === -1) state.scenariosOn.push(id);
  else state.scenariosOn.splice(i, 1);
}

export function markBillPaid(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill && !bill.paid) {
    bill.paid = true;
    state.transactions.push({
      id: "t" + Date.now().toString(36),
      date: bill.date,
      payee: bill.name,
      category: bill.category,
      amount: -bill.amount,
      note: "Paid from the timeline",
    });
    state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }
}

export function categoryName(state, id) {
  if (id === "income") return "Income";
  const cat = state.categories.find((c) => c.id === id);
  return cat ? cat.name : id;
}

export function categoryColor(state, id) {
  const cat = state.categories.find((c) => c.id === id);
  return cat ? cat.color : "#8d99ae";
}

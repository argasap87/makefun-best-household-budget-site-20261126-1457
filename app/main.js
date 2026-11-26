// Paycheck Pulse — boot and router. Hash routes, one per page:
//   #/                Overview (the Pulse Line)
//   #/transactions    add / edit / delete transactions
//   #/categories      budgets with progress bars
//   #/goals           savings goals + Scenario Lab
//   #/reports         charts and the monthly table
// ?shot=<page> pins "today" to Nov 26 2026 so screenshots are stable,
// and picks the route. window.__shotReady tells a screenshot script
// the page has finished rendering.
import { loadState, saveState, resetState, addTransaction, updateTransaction, deleteTransaction, setCategoryBudget, addToGoal, toggleScenario, markBillPaid } from "./store.js";
import { viewOverview } from "./views-overview.js";
import { viewTransactions } from "./views-transactions.js";
import { viewCategories } from "./views-categories.js";
import { viewGoals } from "./views-goals.js";
import { viewReports } from "./views-reports.js";
import { isoOf } from "./format.js";

const SHOT_TODAY = "2026-11-26";
const SHOT_ROUTES = { overview: "#/", transactions: "#/transactions", reports: "#/reports", phone: "#/" };

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const DEMO_TODAY = shot && SHOT_TODAY ? SHOT_TODAY : null;

function todayIso() {
  return DEMO_TODAY || isoOf(new Date());
}

let state = loadState();
const app = document.getElementById("app");

const NAV = [
  ["#/", "♥ Overview"],
  ["#/transactions", "Transactions"],
  ["#/categories", "Categories"],
  ["#/goals", "Goals & Lab"],
  ["#/reports", "Reports"],
];

function render() {
  window.__shotReady = false;
  const route = location.hash || "#/";
  const today = todayIso();
  let html = "";
  let title = "Paycheck Pulse";
  if (route.startsWith("#/transactions")) { html = viewTransactions(state, today); title = "Transactions"; }
  else if (route.startsWith("#/categories")) { html = viewCategories(state); title = "Categories"; }
  else if (route.startsWith("#/goals")) { html = viewGoals(state, today); title = "Goals & Scenario Lab"; }
  else if (route.startsWith("#/reports")) { html = viewReports(state, today); title = "Reports"; }
  else { html = viewOverview(state, today); title = "Overview"; }
  document.title = `${title} · Paycheck Pulse — the household budget with a heartbeat`;
  const nav = NAV.map(([href, label]) => {
    const active = (href === "#/" && !route.startsWith("#/t") && !route.startsWith("#/c") && !route.startsWith("#/g") && !route.startsWith("#/r")) || route.startsWith(href) && href !== "#/";
    return `<a href="${href}"${active ? ' class="active" aria-current="page"' : ""}>${label}</a>`;
  }).join("");
  app.innerHTML = `<header class="top">
      <a class="brand" href="#/"><span class="brand-heart">♥</span> Paycheck Pulse</a>
      <nav aria-label="Sections">${nav}</nav>
      <span class="household">${state.household.name} · Nov 20 – Dec 3 cycle</span>
    </header>
    <main>${html}</main>
    <footer><span>Paycheck Pulse — the household budget with a heartbeat. Demo data for a fictional family; your edits save in this browser only.</span>
    <span><button class="link-btn" data-action="reset-demo">Reset demo data</button></span></footer>`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// --- Editing: one delegated listener for clicks, changes and submits. ---

function rerender() {
  saveState(state);
  render();
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "reset-demo") {
    if (window.confirm("Reset all demo data back to the Rivera household's original numbers?")) {
      state = resetState();
      rerender();
    }
  } else if (action === "delete-tx") {
    deleteTransaction(state, el.dataset.id);
    rerender();
  } else if (action === "goal-add") {
    addToGoal(state, el.dataset.id, Number(el.dataset.amount));
    rerender();
  } else if (action === "pay-bill") {
    markBillPaid(state, el.dataset.id);
    rerender();
  } else if (action === "edit-amount") {
    const id = el.dataset.id;
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx) return;
    const raw = window.prompt("New amount for “" + tx.payee + "” (dollars, positive number):", String(Math.abs(tx.amount)));
    if (raw === null) return;
    const value = Math.abs(Number(raw));
    if (!Number.isFinite(value) || value <= 0) return;
    updateTransaction(state, id, { amount: tx.amount < 0 ? -value : value });
    rerender();
  } else if (action === "edit-budget") {
    const id = el.dataset.id;
    const cat = state.categories.find((c) => c.id === id);
    if (!cat) return;
    const raw = window.prompt("New monthly budget for " + cat.name + " (dollars):", String(cat.budget));
    if (raw === null) return;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) return;
    setCategoryBudget(state, id, value);
    rerender();
  }
});

document.addEventListener("change", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  if (el.dataset.action === "set-category") {
    updateTransaction(state, el.dataset.id, { category: el.value });
    rerender();
  } else if (el.dataset.action === "toggle-scenario") {
    toggleScenario(state, el.dataset.id);
    rerender();
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest('form[data-action="add-tx"]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const amount = Math.abs(Number(data.get("amount")));
  const kind = data.get("kind");
  if (!Number.isFinite(amount) || amount <= 0) return;
  addTransaction(state, {
    date: String(data.get("date") || todayIso()),
    payee: String(data.get("payee") || "Untitled").slice(0, 60),
    category: String(data.get("category") || "groceries"),
    amount: kind === "income" ? amount : -amount,
    note: "Added by the family",
  });
  form.reset();
  const dateInput = form.querySelector('input[name="date"]');
  if (dateInput) dateInput.value = todayIso();
  rerender();
});

if (shot && SHOT_ROUTES[shot]) {
  history.replaceState(null, "", SHOT_ROUTES[shot] + location.search);
}
window.addEventListener("hashchange", render);
render();

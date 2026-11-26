// Paycheck Pulse — the Categories page (#/categories): November's budget
// per category with progress bars, over/under, and click-to-edit budgets.
import { money, escapeHtml } from "./format.js";

export function viewCategories(state) {
  const totalBudget = state.categories.reduce((s, c) => s + c.budget, 0);
  const totalSpent = state.categories.reduce((s, c) => s + c.spent, 0);
  const rows = state.categories
    .map((c) => {
      const pct = c.budget > 0 ? Math.round((c.spent / c.budget) * 100) : 0;
      const left = c.budget - c.spent;
      const over = left < 0;
      return `<li class="cat-row">
        <span class="cat-dot" style="background:${c.color}"></span>
        <span class="cat-name">${escapeHtml(c.name)}</span>
        <span class="cat-bar"><span class="cat-fill${over ? " over" : ""}" style="width:${Math.min(pct, 100)}%;background:${c.color}"></span></span>
        <span class="cat-pct">${pct}%</span>
        <span class="cat-nums">spent <strong>${money(c.spent)}</strong> of <button class="amt-btn" data-action="edit-budget" data-id="${c.id}" title="Click to edit this budget">${money(c.budget)}</button></span>
        <span class="cat-left ${over ? "neg" : "pos"}">${over ? money(left) + " over" : money(left) + " left"}</span>
      </li>`;
    })
    .join("");
  return `
  <section class="card page-head">
    <div><h2>Categories — November budgets</h2>
    <p class="page-sub">The Rivera family plans ${money(totalBudget)} for November and has spent ${money(totalSpent)} so far. Click any budget to change it — the bars and the totals move with it.</p></div>
  </section>
  <section class="card">
    <div class="cat-total"><span>November plan</span><strong>${money(totalBudget)}</strong><span>spent ${money(totalSpent)} · ${money(totalBudget - totalSpent)} still unspent</span></div>
    <ul class="cat-list">${rows}</ul>
    <p class="form-hint">Housing is rent, paid on the 1st. Savings is the payday auto-transfer — it counts as spent on purpose, because the money is already gone from the checking account.</p>
  </section>`;
}

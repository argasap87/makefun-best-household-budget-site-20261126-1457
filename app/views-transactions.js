// Paycheck Pulse — the Transactions page (#/transactions): the add form,
// the cycle's money in and out, and inline edit / delete on every row.
import { money, shortDate, escapeHtml } from "./format.js";
import { categoryName, categoryColor } from "./store.js";

function categoryOptions(state, selected) {
  const opts = state.categories
    .map((c) => `<option value="${c.id}"${c.id === selected ? " selected" : ""}>${escapeHtml(c.name)}</option>`)
    .join("");
  return `<option value="income"${selected === "income" ? " selected" : ""}>Income</option>${opts}`;
}

export function viewTransactions(state, todayIso) {
  const rows = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const inTotal = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outTotal = rows.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  const body = rows
    .map(
      (t) => `<tr>
        <td>${shortDate(t.date)}</td>
        <td><strong>${escapeHtml(t.payee)}</strong><br><span class="tx-note">${escapeHtml(t.note || "")}</span></td>
        <td><select class="cat-pick" data-action="set-category" data-id="${t.id}" aria-label="Category for ${escapeHtml(t.payee)}">${categoryOptions(state, t.category)}</select></td>
        <td class="num ${t.amount >= 0 ? "pos" : "neg"}"><button class="amt-btn" data-action="edit-amount" data-id="${t.id}" title="Click to edit amount">${money(t.amount)}</button></td>
        <td><button class="del-btn" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${escapeHtml(t.payee)}">✕</button></td>
      </tr>`,
    )
    .join("");
  return `
  <section class="card page-head">
    <div><h2>Transactions — this pay cycle</h2>
    <p class="page-sub">Nov 20 – Dec 3 · ${rows.length} entries · money in <strong class="pos">${money(inTotal)}</strong> · money out <strong class="neg">${money(-outTotal)}</strong>. Click any amount to change it; pick a category in place; everything saves automatically.</p></div>
  </section>
  <section class="card add-form" aria-label="Add a transaction">
    <h3>Add a transaction</h3>
    <form id="add-tx" data-action="add-tx">
      <label>Date <input type="date" name="date" value="${todayIso}" required></label>
      <label>What <input type="text" name="payee" placeholder="e.g. GreenMart groceries" maxlength="60" required></label>
      <label>Category <select name="category">${categoryOptions(state, "groceries")}</select></label>
      <label>Amount ($) <input type="number" name="amount" step="0.01" min="0.01" placeholder="42.50" required></label>
      <label>Type <select name="kind"><option value="spend">Spending</option><option value="income">Income</option></select></label>
      <button class="btn" type="submit">Add it</button>
    </form>
    <p class="form-hint">Amounts are spending by default — pick “Income” for money coming in. New entries appear in the list and on the Pulse Line at once.</p>
  </section>
  <section class="card">
    <table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </section>`;
}

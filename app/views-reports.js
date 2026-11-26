// Paycheck Pulse — the Reports page (#/reports): hand-drawn SVG charts
// (weekly bars, balance line, budget radar) and the monthly table.
import { money, escapeHtml } from "./format.js";
import { buildPulse } from "./pulse.js";
import { barChart, lineChart, radarChart } from "./charts.js";

export function viewReports(state, todayIso) {
  const pulse = buildPulse(state, todayIso);
  const linePoints = pulse.rows.map((r) => ({ label: r.day.slice(5).replace("-", "/"), value: r.balance }));
  const radarAxes = state.categories
    .filter((c) => c.id !== "savings" && c.id !== "household")
    .map((c) => ({ label: c.name.split(" ")[0], value: c.budget > 0 ? (c.spent / c.budget) * 100 : 0 }));
  const monthRows = state.months
    .map(
      (m) => `<tr><td><strong>${escapeHtml(m.month)}</strong></td><td class="num pos">${money(m.income)}</td><td class="num neg">${money(-m.spending)}</td><td class="num"><strong>${money(m.saved)}</strong></td><td class="num">${Math.round((m.saved / m.income) * 100)}%</td></tr>`,
    )
    .join("");
  return `
  <section class="card page-head">
    <div><h2>Reports — November in charts</h2>
    <p class="page-sub">No spreadsheets, no exports: the whole story of the month's money, drawn from the same numbers as the other pages.</p></div>
  </section>
  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Spending by week</h2><span class="card-note">November, projected through the 29th</span></div>
      ${barChart(state.weeks)}
      <p class="form-hint">The first week is always the biggest — rent lands on the 1st.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Balance across the cycle</h2><span class="card-note">Nov 20 – Dec 3, bills included</span></div>
      ${lineChart(linePoints)}
      <p class="form-hint">The cliff on Dec 1 is rent ($1,450). The line never crosses zero — that is the safe-until verdict, drawn.</p>
    </section>
  </div>
  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Budget use radar</h2><span class="card-note">% of each November budget spent</span></div>
      ${radarChart(radarAxes)}
      <p class="form-hint">Housing is nearly full (rent is fixed). Health has the most slack — good, colds happen.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Month by month</h2><span class="card-note">Take-home pay is $6,850 every month</span></div>
      <table class="tx-table">
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th><th class="num">Save rate</th></tr></thead>
        <tbody>${monthRows}</tbody>
      </table>
      <p class="form-hint">November's spending is projected: it includes the bills still to come before Dec 4.</p>
      <div class="card-head" style="margin-top:16px"><h2>Three months, one line</h2></div>
      <p class="plain-line">September saved $960 · October saved $730 · November is on track to save $910. The family's rule is simple: <strong>payday first, savings second, everything else after.</strong></p>
    </section>
  </div>`;
}

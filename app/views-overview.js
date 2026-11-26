// Paycheck Pulse — the Overview page (#/): the verdict banner, the
// 14-day Pulse Line with the live "today" needle, stat cards, the
// spending donut and the upcoming-bills list.
import { money, money0, shortDate, tinyDate, daysBetween, plural, escapeHtml } from "./format.js";
import { buildPulse, upcomingBills, cycleSpendingByCategory } from "./pulse.js";
import { donutChart, lineChart } from "./charts.js";
import { categoryName, categoryColor } from "./store.js";

function verdictBanner(state, pulse, todayIso) {
  const v = pulse.verdict;
  if (v.safe) {
    return `<section class="verdict safe" aria-label="Safe until payday">
      <div class="verdict-heart" aria-hidden="true">♥</div>
      <div class="verdict-text">
        <h2>SAFE until payday — ${money(v.left)} left after every bill</h2>
        <p>Next payday ${shortDate(pulse.cycle.nextPayday)} · ${money0(state.household.payAmount)} coming in. Every bill through ${shortDate(pulse.cycle.end)} is covered, with ${money(v.left)} to spare.</p>
      </div>
      <div class="verdict-days"><strong>${daysBetween(todayIso, pulse.cycle.nextPayday)}</strong><span>days to<br>payday</span></div>
    </section>`;
  }
  return `<section class="verdict danger" aria-label="Money runs out">
      <div class="verdict-heart" aria-hidden="true">♥</div>
      <div class="verdict-text">
        <h2>NOT SAFE — money runs out ${shortDate(v.day)}</h2>
        <p>The balance goes ${money(v.left)} on ${shortDate(v.day)}, before payday. Move a bill, trim a category, or turn on a Scenario Lab fix on the Goals page.</p>
      </div>
      <div class="verdict-days"><strong>${daysBetween(todayIso, v.day)}</strong><span>days until<br>it runs out</span></div>
    </section>`;
}

// One column per day: balance bar, bill chips, income flag, today needle.
function pulseLine(pulse, todayIso) {
  const maxBal = Math.max(...pulse.rows.map((r) => r.balance), 1);
  const cols = pulse.rows
    .map((row) => {
      const isToday = row.day === todayIso;
      const isBroke = row.balance < 0;
      const height = Math.max((row.balance / maxBal) * 100, 4);
      const chips = row.moves
        .map((m) => {
          const cls = m.kind === "income" ? "chip income" : m.kind === "bill" ? "chip bill" : m.kind === "scenario" ? "chip scenario" : "chip spend";
          return `<span class="${cls}" title="${escapeHtml(m.name)} — ${money(m.amount)}">${money0(m.amount)}</span>`;
        })
        .join("");
      const names = row.moves.map((m) => escapeHtml(m.name)).join(" · ");
      return `<div class="pulse-day${isToday ? " today" : ""}${isBroke ? " broke" : ""}">
        <div class="pulse-bar-wrap"><div class="pulse-bar" style="height:${height.toFixed(0)}%" title="Balance after ${shortDate(row.day)}: ${money(row.balance)}${isBroke ? " — money has run out" : ""}"></div></div>
        <div class="pulse-chips">${chips}</div>
        <div class="pulse-date">${tinyDate(row.day)}${isToday ? ' <span class="today-tag">TODAY</span>' : ""}${isBroke ? ' <span class="today-tag broke-tag">OUT</span>' : ""}</div>
        <div class="pulse-bal">${money0(row.balance)}</div>
        <div class="pulse-names">${names}</div>
      </div>`;
    })
    .join("");
  return `<section class="card pulse-card" aria-label="Fourteen day pulse line">
    <div class="card-head"><h2>♥ The Pulse Line — ${shortDate(pulse.cycle.start)} to ${shortDate(pulse.cycle.end)}</h2>
    <span class="card-note">Each column is one day. Bars are the balance after that day; red chips are bills.</span></div>
    <div class="pulse-line">${cols}</div>
    <p class="pulse-legend"><span class="lg-item"><span class="lg income">■</span> Payday &amp; income</span><span class="lg-item"><span class="lg bill">■</span> Bill due</span><span class="lg-item"><span class="lg spend">■</span> Spending</span><span class="lg-item"><span class="lg scenario">■</span> Scenario Lab event</span></p>
  </section>`;
}

export function viewOverview(state, todayIso) {
  const pulse = buildPulse(state, todayIso);
  const bills = upcomingBills(state, todayIso);
  const byCat = cycleSpendingByCategory(state, todayIso);
  const segments = byCat.map((s) => ({ label: categoryName(state, s.category), amount: s.amount, color: categoryColor(state, s.category) }));
  const balanceNow = pulse.rows.find((r) => r.day === todayIso)?.balance ?? pulse.rows[0].balance;
  const billRows = bills
    .map(
      (b) => `<li><span class="bill-dot" style="background:${categoryColor(state, b.category)}"></span>
        <span class="bill-name">${escapeHtml(b.name)}</span>
        <span class="bill-when">${b.daysAway === 0 ? "today" : b.daysAway === 1 ? "tomorrow" : "in " + plural(b.daysAway, "day")}</span>
        <strong>${money(b.amount)}</strong>
        <button class="mini-btn" data-action="pay-bill" data-id="${b.id}">Mark paid</button></li>`,
    )
    .join("");
  const legend = segments
    .map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} <strong>${money(s.amount)}</strong></li>`)
    .join("");
  const linePoints = pulse.rows.map((r) => ({ label: tinyDate(r.day), value: r.balance }));
  return `
  ${verdictBanner(state, pulse, todayIso)}
  <div class="stat-grid">
    <div class="stat"><span class="stat-label">Balance today</span><strong>${money(balanceNow)}</strong><span class="stat-sub">after all spending so far</span></div>
    <div class="stat"><span class="stat-label">Spent this cycle</span><strong>${money(pulse.spent)}</strong><span class="stat-sub">${shortDate(pulse.cycle.start)} – ${shortDate(todayIso)}</span></div>
    <div class="stat"><span class="stat-label">Bills still to pay</span><strong>${money(pulse.billsLeft)}</strong><span class="stat-sub">${plural(bills.length, "bill")} before payday</span></div>
    <div class="stat"><span class="stat-label">Next payday</span><strong>${shortDate(pulse.cycle.nextPayday)}</strong><span class="stat-sub">${money0(state.household.payAmount)} lands that morning</span></div>
  </div>
  ${pulseLine(pulse, todayIso)}
  <div class="two-col">
    <section class="card" aria-label="Spending by category">
      <div class="card-head"><h2>Where the money went</h2><span class="card-note">This pay cycle, savings transfer excluded</span></div>
      <div class="donut-wrap">${donutChart(segments)}<ul class="donut-legend">${legend}</ul></div>
    </section>
    <section class="card" aria-label="Upcoming bills">
      <div class="card-head"><h2>Coming up before payday</h2><span class="card-note">Tap “Mark paid” when a bill clears</span></div>
      <ul class="bill-list">${billRows || '<li class="empty">No bills left — payday is clear.</li>'}</ul>
      <div class="card-head" style="margin-top:14px"><h2>Balance across the cycle</h2></div>
      ${lineChart(linePoints)}
    </section>
  </div>`;
}

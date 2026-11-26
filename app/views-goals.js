// Paycheck Pulse — the Goals page (#/goals): savings goals with progress
// and add-money buttons, plus the Scenario Lab: what-if toggles that
// replay the Pulse Line with the event applied.
import { money, money0, shortDate, plural, escapeHtml } from "./format.js";
import { buildPulse } from "./pulse.js";

function goalCard(g) {
  const pct = Math.round((g.saved / g.target) * 100);
  const left = g.target - g.saved;
  const months = Math.ceil(left / g.monthly);
  return `<article class="goal-card">
    <div class="goal-head"><h3>${escapeHtml(g.name)}</h3><span class="goal-pct">${pct}%</span></div>
    <div class="goal-bar"><span style="width:${pct}%"></span></div>
    <p class="goal-nums"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${money(left)} to go</p>
    <p class="goal-note">${escapeHtml(g.note)}</p>
    <p class="goal-eta">Saving ${money(g.monthly)}/month gets there in about ${plural(months, "month")}.</p>
    <div class="goal-actions">
      <button class="btn small" data-action="goal-add" data-id="${g.id}" data-amount="25">+ $25</button>
      <button class="btn small" data-action="goal-add" data-id="${g.id}" data-amount="50">+ $50</button>
      <button class="btn small ghost" data-action="goal-add" data-id="${g.id}" data-amount="100">+ $100</button>
    </div>
  </article>`;
}

export function viewGoals(state, todayIso) {
  const base = buildPulse({ ...state, scenariosOn: [] }, todayIso);
  const withLab = buildPulse(state, todayIso);
  const labOn = (state.scenariosOn || []).length > 0;
  const toggles = state.scenarios
    .map((s) => {
      const on = (state.scenariosOn || []).includes(s.id);
      const sign = s.amount >= 0 ? "+" : "−";
      return `<label class="scenario-card${on ? " on" : ""}">
        <input type="checkbox" data-action="toggle-scenario" data-id="${s.id}"${on ? " checked" : ""}>
        <span class="scenario-name">${escapeHtml(s.name)} <strong class="${s.amount >= 0 ? "pos" : "neg"}">${sign}${money0(Math.abs(s.amount))}</strong></span>
        <span class="scenario-desc">${escapeHtml(s.desc)} · ${shortDate(s.date)}</span>
      </label>`;
    })
    .join("");
  const verdictLine = withLab.verdict.safe
    ? `With these turned on, the money stays SAFE until payday — ${money(withLab.verdict.left)} left after every bill.`
    : `With these turned on, the money runs out ${shortDate(withLab.verdict.day)} — ${money(withLab.verdict.left)} short.`;
  const baseLine = base.verdict.safe
    ? `Without them, the plan leaves ${money(base.verdict.left)} after every bill.`
    : `Without them, the plan already runs out ${shortDate(base.verdict.day)}.`;
  return `
  <section class="card page-head">
    <div><h2>Savings goals</h2>
    <p class="page-sub">Three things the Riveras are saving for. Tap +$25, +$50 or +$100 to log a contribution — progress saves automatically.</p></div>
  </section>
  <div class="goal-grid">${state.goals.map(goalCard).join("")}</div>
  <section class="card lab" aria-label="Scenario Lab">
    <div class="card-head"><h2>🔬 Scenario Lab — what if?</h2><span class="card-note">Flip a switch and the Pulse Line replays with that event in it</span></div>
    <div class="scenario-grid">${toggles}</div>
    <p class="lab-verdict ${withLab.verdict.safe ? "pos" : "neg"}">${labOn ? verdictLine : "Nothing switched on yet — flip a scenario above to see the heartbeat change."}</p>
    <p class="lab-base">${baseLine}</p>
  </section>`;
}

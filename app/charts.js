// Paycheck Pulse — hand-drawn SVG charts. No library: every chart is a
// string of SVG built from the numbers, so the site stays tiny and offline.
import { money0 } from "./format.js";

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// Donut: spending by category. segments = [{label, amount, color}].
export function donutChart(segments, size = 190) {
  const total = segments.reduce((s, x) => s + x.amount, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = segments
    .map((s) => {
      const frac = s.amount / total;
      const len = Math.max(frac * circ - 2, 0.5);
      const dash = `${len.toFixed(1)} ${(circ - len).toFixed(1)}`;
      const rot = (offset * 360).toFixed(1);
      offset += frac;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${dash}" stroke-dashoffset="0" transform="rotate(${rot} ${cx} ${cy})"/>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category donut chart">${rings}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="21" font-weight="800" fill="#1f2a2e">${money0(total)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#5c6b70">spent this cycle</text></svg>`;
}

// Vertical bars: values = [{label, amount}]. max sets the scale.
export function barChart(values, width = 560, height = 195) {
  const max = Math.max(...values.map((v) => v.amount), 1);
  const padL = 46;
  const padB = 26;
  const innerW = width - padL - 8;
  const innerH = height - padB - 12;
  const slot = innerW / values.length;
  const barW = Math.min(64, slot * 0.62);
  const grid = [0.25, 0.5, 0.75]
    .map((f) => {
      const y = 12 + innerH * (1 - f);
      return `<line x1="${padL}" y1="${y}" x2="${width - 8}" y2="${y}" stroke="#e7ddd0" stroke-width="1"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#8a9499">${money0(max * f)}</text>`;
    })
    .join("");
  const bars = values
    .map((v, i) => {
      const h = Math.max((v.amount / max) * innerH, 3);
      const x = padL + i * slot + (slot - barW) / 2;
      const y = 12 + innerH - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="5" fill="#0e7c6b"/><text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1f2a2e">${money0(v.amount)}</text><text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#5c6b70">${v.label}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Weekly spending bar chart">${grid}${bars}</svg>`;
}

// Line chart: balance across the 14-day cycle. points = [{label, value}].
export function lineChart(points, width = 560, height = 195) {
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals, 0);
  const max = Math.max(...vals, 1);
  const span = max - min || 1;
  const padL = 46;
  const padB = 26;
  const innerW = width - padL - 8;
  const innerH = height - padB - 12;
  const x = (i) => padL + (i / (points.length - 1)) * innerW;
  const y = (v) => 12 + innerH - ((v - min) / span) * innerH;
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${path} L${x(points.length - 1).toFixed(1)},${(12 + innerH).toFixed(1)} L${x(0).toFixed(1)},${(12 + innerH).toFixed(1)} Z`;
  const grid = [0, 0.5, 1]
    .map((f) => {
      const gy = 12 + innerH * (1 - f);
      return `<line x1="${padL}" y1="${gy}" x2="${width - 8}" y2="${gy}" stroke="#e7ddd0" stroke-width="1"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="10" fill="#8a9499">${money0(min + span * f)}</text>`;
    })
    .join("");
  const dots = points
    .filter((_, i) => i % 3 === 0 || i === points.length - 1)
    .map((p, k, arr) => {
      const i = points.indexOf(p);
      return `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.5" fill="#e4572e" stroke="#fff" stroke-width="1.5"/>`;
    })
    .join("");
  const labels = points
    .filter((_, i) => i % 3 === 0)
    .map((p) => {
      const i = points.indexOf(p);
      return `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#5c6b70">${p.label}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Projected balance line chart"><path d="${area}" fill="#0e7c6b" opacity="0.12"/><path d="${path}" fill="none" stroke="#0e7c6b" stroke-width="2.5" stroke-linejoin="round"/>${grid}${dots}${labels}</svg>`;
}

// Radar: one polygon per series over the same axes.
// axes = [{label, value (0..100)}]. Two series: budget used vs a calm 60% guide.
export function radarChart(series, width = 300, height = 270) {
  const cx = width / 2;
  const cy = height / 2;
  const r = 104;
  const n = series.length;
  const point = (i, frac) => {
    const [px, py] = polar(cx, cy, r * frac, (i / n) * 360);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  };
  const rings = [0.25, 0.5, 0.75, 1]
    .map((f) => `<polygon points="${series.map((_, i) => point(i, f)).join(" ")}" fill="none" stroke="#e7ddd0" stroke-width="1"/>`)
    .join("");
  const spokes = series
    .map((_, i) => {
      const [px, py] = polar(cx, cy, r, (i / n) * 360);
      return `<line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#e7ddd0" stroke-width="1"/>`;
    })
    .join("");
  const labels = series
    .map((s, i) => {
      const [px, py] = polar(cx, cy, r + 24, (i / n) * 360);
      return `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" font-size="11" fill="#1f2a2e">${s.label} ${Math.round(s.value)}%</text>`;
    })
    .join("");
  const poly = `<polygon points="${series.map((s, i) => point(i, Math.min(s.value, 100) / 100)).join(" ")}" fill="#e4572e" fill-opacity="0.22" stroke="#e4572e" stroke-width="2" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Budget use radar chart">${rings}${spokes}${labels}${poly}</svg>`;
}

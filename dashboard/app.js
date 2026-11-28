// Token Radar dashboard: sort, filter, search and detail view over window.RADAR.
const DATA = window.RADAR;
const el = (id) => document.getElementById(id);
const usd = (v) => "$" + Math.round(v).toLocaleString("en-US");
const usdShort = (v) =>
  v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : usd(v);
const pctText = (g) =>
  g === null || g === undefined ? "—" : (g > 0 ? "+" : "") + g.toFixed(1) + "%";
const pctClass = (g) => (g === null || g === undefined ? "flat" : g > 0.5 ? "up" : g < -0.5 ? "down" : "flat");
const ageText = (d) => (d >= 365 ? (d / 365).toFixed(1) + "y" : d + "d");

let active = null;

function fillFilters() {
  const kinds = [...new Set(DATA.rows.map((r) => r.ct || "Uncategorised"))].sort();
  const nets = [...new Set(DATA.rows.flatMap((r) => r.ch))].sort();
  for (const k of kinds) el("cat").insertAdjacentHTML("beforeend", `<option>${k}</option>`);
  for (const n of nets) el("chain").insertAdjacentHTML("beforeend", `<option>${n}</option>`);
}

function visibleRows() {
  const q = el("q").value.trim().toLowerCase();
  const cat = el("cat").value, chain = el("chain").value, st = el("status").value, sort = el("sort").value;
  const rows = DATA.rows.filter((r) => {
    if (q && !(r.nm.toLowerCase().includes(q) || r.id.includes(q))) return false;
    if (cat && (r.ct || "Uncategorised") !== cat) return false;
    if (chain && !r.ch.includes(chain)) return false;
    if (st === "watch" && !r.wl) return false;
    if (st === "early" && r.wl) return false;
    return true;
  });
  const order = {
    value: (a, b) => b.vl - a.vl,
    tvl: (a, b) => b.tv - a.tv,
    growth: (a, b) => (b.g7 ?? -999) - (a.g7 ?? -999),
    age: (a, b) => b.ag - a.ag,
    name: (a, b) => a.nm.localeCompare(b.nm),
  }[sort];
  return rows.sort(order);
}

function drawBoard() {
  const rows = visibleRows();
  el("countLine").textContent = `${rows.length} of ${DATA.rows.length} pre-token protocols shown · ranked by implied value · click any row for its farm plan`;
  el("rows").innerHTML = rows.map((r) => `<tr data-slug="${r.id}" class="${active === r.id ? "picked" : ""}">
    <td>${r.i}</td><td><span class="pname">${r.nm}</span><span class="pslug">${r.id}</span></td>
    <td>${r.ct || "—"}</td><td>${r.ch.slice(0, 3).join(", ")}${r.ch.length > 3 ? " +" + (r.ch.length - 3) : ""}</td>
    <td class="num">${usdShort(r.tv)}</td><td class="num ${pctClass(r.g7)}">${pctText(r.g7)}</td>
    <td class="num">${ageText(r.ag)}</td><td class="num"><b>${usdShort(r.vl)}</b></td>
    <td>${r.wl ? '<span class="tag">WATCHLIST</span>' : '<span class="tag early">EARLY</span>'}</td></tr>`).join("");
  document.querySelectorAll("#rows tr").forEach((tr) =>
    tr.addEventListener("click", () => openDetail(tr.dataset.slug)));
}

function growthOf(r) {
  const g = r.g7 === null || r.g7 === undefined ? 0 : Math.max(-50, Math.min(80, r.g7));
  return 1 + (0.35 * g) / 100;
}
function ageOf(r) { return 0.85 + (0.3 * Math.min(r.ag, 1460)) / 1460; }
function chainOf(r) { return 1 + 0.03 * Math.min(Math.max(r.ch.length - 1, 0), 5); }

function openDetail(slug) {
  const r = DATA.rows.find((x) => x.id === slug);
  if (!r) return;
  active = slug;
  document.querySelectorAll("#rows tr").forEach((tr) => tr.classList.toggle("picked", tr.dataset.slug === slug));
  const gf = growthOf(r), af = ageOf(r), cf = chainOf(r);
  el("panel").innerHTML = `<h2>${r.nm}</h2>
    <p class="sub">#${r.i} · ${r.id} · ${r.ct || "Uncategorised"} · ${r.ch.join(", ")} · ${r.wl ? "on the watchlist" : "below-floor discovery"} · snapshot ${DATA.asOf}</p>
    <div class="mini-grid">
      <div class="mini"><b>${usd(r.vl)}</b><span>Implied value</span></div>
      <div class="mini"><b>${usd(r.tv)}</b><span>TVL</span></div>
      <div class="mini"><b class="${pctClass(r.g7)}">${pctText(r.g7)}</b><span>TVL change, 7 days</span></div>
      <div class="mini"><b>${ageText(r.ag)}</b><span>No-token run</span></div>
    </div>
    <h3>Value breakdown</h3>
    <div class="math">
      ${usdShort(r.tv)} TVL × <b>${r.mu.toFixed(3)}</b> peer multiple (${r.pc} trading peers in ${r.ct || "its category"})<br>
      × <b>${gf.toFixed(3)}</b> growth multiplier (${pctText(r.g7)} over 7 days)<br>
      × <b>${af.toFixed(3)}</b> age multiplier (${r.ag} days with no token recorded)<br>
      × <b>${cf.toFixed(2)}</b> chain multiplier (${r.ch.length} chain${r.ch.length > 1 ? "s" : ""})<br>
      = <b>${usd(r.vl)}</b> implied value
    </div>
    <h3>Farm plan — what to do, what it costs, how long it takes</h3>
    <ol>${r.st.map((s) => `<li>${s}</li>`).join("")}</ol>
    <p class="sub">Costs are estimates for the amounts shown; gas varies by chain congestion. The snapshot records no token for this protocol — that is DefiLlama's record, not proof it has none.</p>`;
}

function drawHeader() {
  el("asOf").textContent = DATA.asOf;
  const wl = DATA.rows.filter((r) => r.wl).length;
  const tvl = DATA.rows.reduce((s, r) => s + r.tv, 0);
  const top = DATA.rows[0];
  el("counts").textContent = `${DATA.totalProtocols} protocols in snapshot · floor $${DATA.floor.toLocaleString("en-US")}`;
  el("kpis").innerHTML = `
    <div class="kpi-card"><b>${DATA.rows.length}</b><span>pre-token protocols ranked</span></div>
    <div class="kpi-card"><b>${wl}</b><span>watchlist covered (${DATA.watchlistCount})</span></div>
    <div class="kpi-card"><b>${usdShort(tvl)}</b><span>combined TVL on the board</span></div>
    <div class="kpi-card"><b>${DATA.globalMultiple.toFixed(3)}×</b><span>global peer multiple</span></div>
    <div class="kpi-card"><b>${top ? top.nm : "—"}</b><span>top pick · ${top ? usdShort(top.vl) : ""} implied</span></div>`;
  el("peers").innerHTML = DATA.comparables.map((c) =>
    `<tr><td>${c.cat}</td><td class="num">${c.mult.toFixed(3)}×</td><td class="num">${c.peers}</td></tr>`).join("");
}

["q", "cat", "chain", "status", "sort"].forEach((id) =>
  el(id).addEventListener("input", drawBoard));
fillFilters();
drawHeader();
drawBoard();
openDetail(DATA.rows[0].id);

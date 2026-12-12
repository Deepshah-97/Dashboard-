// Shared behaviour for every portfolio page. Pages declare what they need with data-* attributes.
{
const S = window.SITE;
const CFG = window.PORTFOLIO_CONFIG || {};
const root = document.body.dataset.root || "";          // "../" on pages inside /projects
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ago = iso => {
  if (!iso) return "no runs yet";
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};
const STATUS_TEXT = { live: "Live", waking: "Waking up (~1 min)", paused: "Demo mode" };

/* ---------- Work cards (home) ---------- */
const cardsEl = $("#cards");
if (cardsEl) {
  const art = {
    "followup-agent": `<div style="position:absolute;inset:14px 14px 0;background:#fff;border-radius:6px 6px 0 0;box-shadow:0 2px 10px #0002;padding:12px;font:10px var(--sans);color:#333;text-align:left"><b>Drafts</b><div style="margin-top:8px;height:8px;width:70%;background:#eee"></div><div style="margin-top:6px;height:46px;border:1px solid #ddd"></div><div style="position:absolute;right:10px;top:10px;width:34%;height:70%;background:#fff6cc"></div></div>`,
    "recruit-ai": `<svg viewBox="0 0 200 50" width="200" aria-hidden="true">${Array.from({ length: 44 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 1.7) * 18 + Math.cos(i * .6) * 12); return `<rect x="${i * 4.5}" y="${25 - h / 2}" width="2" height="${h}" fill="#5e3f78"/>`; }).join("")}</svg>`,
    "driftline-chatbot": `<div style="display:flex;gap:18px;align-items:center"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#8a5a35" stroke-width="1.5" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><div style="background:#fbf3e4;padding:8px 12px;transform:rotate(-4deg);box-shadow:3px 3px 0 #0001;font:600 10px var(--mono);color:#7a4d2a;margin-right:8px">ITEM SELECTION<br>→ CHECKOUT</div></div>`,
  };
  cardsEl.innerHTML = S.projects.map(p => `
    <a class="card" href="${p.page}" data-roles="${p.roles.join(" ")}">
      <div class="thumb" style="background:${p.color}">${art[p.id] || ""}<span class="pn">PROJECT ${p.n}</span></div>
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="tag">${esc(p.kind)}</span><span class="status" data-status="${p.id}">Checking…</span></div>
      <h3>${esc(p.title)} <span aria-hidden="true">↗</span></h3>
      <p>${esc(p.blurb)}</p>
      <div class="stats" data-stats="${p.id}"></div>
    </a>`).join("");
}

/* ---------- Live status + stats from the Control API ---------- */
// Sample numbers shown when the Control API isn't configured or can't be reached.
const SAMPLE = [
  { id: "followup-agent", status: "live", total_runs: 0, runs_7d: 0, avg_latency_ms: null, last_run_at: null },
  { id: "recruit-ai", status: "live", total_runs: 0, runs_7d: 0, avg_latency_ms: null, last_run_at: null },
  { id: "driftline-chatbot", status: "paused", total_runs: 0, runs_7d: 0, avg_latency_ms: null, last_run_at: null },
];
function paint(rows, sample) {
  for (const r of rows) {
    for (const el of $$(`[data-status="${r.id}"]`)) { el.dataset.s = r.status; el.textContent = STATUS_TEXT[r.status] || r.status; }
    for (const el of $$(`[data-stats="${r.id}"]`)) {
      const bits = [[r.total_runs ?? 0, "runs"], [r.runs_7d ?? 0, "this week"]];
      if (r.avg_latency_ms) bits.push([`${(r.avg_latency_ms / 1000).toFixed(1)}s`, "avg response"]);
      if (r.avg_score != null) bits.push([r.avg_score, "avg score"]);
      el.innerHTML = bits.map(([v, k]) => `<span><b>${esc(v)}</b> ${k}</span>`).join("") + `<span>Last run <b>${esc(ago(r.last_run_at))}</b></span>`;
    }
  }
  for (const el of $$("[data-live-note]")) el.hidden = !sample;
}
async function loadStatus() {
  if (!$("[data-status],[data-stats]")) return;
  if (!CFG.controlApi) return paint(SAMPLE, true);
  try {
    const r = await fetch(`${CFG.controlApi.replace(/\/$/, "")}/public/projects`, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    paint(await r.json(), false);
  } catch { paint(SAMPLE, true); }
}
loadStatus();
setInterval(loadStatus, 45000);

// Opening a live demo pings its Render service so it starts waking before the tab loads.
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-wake]");
  if (a) fetch(a.href, { mode: "no-cors" }).catch(() => {});
});

/* ---------- Explore by role (home) ---------- */
for (const b of $$(".roles button")) b.addEventListener("click", () => {
  const on = b.getAttribute("aria-pressed") !== "true";
  $$(".roles button").forEach(x => x.setAttribute("aria-pressed", "false"));
  b.setAttribute("aria-pressed", String(on));
  const role = on ? b.dataset.role : null;
  for (const c of $$(".card")) c.style.opacity = !role || c.dataset.roles.includes(role) ? 1 : .35;
  const first = role && S.skills.findIndex(s => s.role === role);
  if (role && first >= 0) selectSkill(first);
  if (role) $("#work").scrollIntoView();
});

/* ---------- Skills tabs (home) ---------- */
const tabs = $("#skill-tabs");
function selectSkill(i) {
  if (!tabs) return;
  $$("[role=tab]", tabs).forEach((t, j) => { t.setAttribute("aria-selected", String(i === j)); t.tabIndex = i === j ? 0 : -1; });
  const s = S.skills[i];
  $("#skill-panel").innerHTML = `<div class="panel"><span class="tag">${esc(s.name)}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><a class="link" href="${s.link[1]}">${esc(s.link[0])} ↗</a></div>`;
}
if (tabs) {
  tabs.innerHTML = S.skills.map((s, i) => `<button role="tab" id="tab-${i}" aria-controls="skill-panel">${esc(s.name)}<span aria-hidden="true">↗</span></button>`).join("");
  $$("[role=tab]", tabs).forEach((t, i) => {
    t.addEventListener("click", () => selectSkill(i));
    t.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && selectSkill(i));
    t.addEventListener("keydown", e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); const n = (i + d + S.skills.length) % S.skills.length; selectSkill(n); $(`#tab-${n}`).focus(); }
    });
  });
  selectSkill(0);
}

/* ---------- Field traces: card follows the step you're reading ---------- */
for (const host of $$("[data-trace]")) {
  const t = S.traces[host.dataset.trace];
  host.innerHTML = `
    <div class="tcard"><span class="eyebrow">Illustrative field trace</span><h4></h4><div class="box"></div>
      <div class="dots">${t.steps.map((_, i) => `<button aria-label="Step ${i + 1}">${i + 1}</button>`).join("")}</div></div>
    <ol class="steps">${t.steps.map((s, i) => `<li><small>0${i + 1}</small><h3>${esc(s.label)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>`;
  const lis = $$("li", host), dots = $$(".dots button", host);
  const show = i => {
    const s = t.steps[i];
    $("h4", host).textContent = s.label;
    const box = $(".box", host);
    box.innerHTML = `<small>${esc(s.field)}</small><div>${esc(s.value)}</div>`;
    box.style.animation = "none"; box.offsetHeight; box.style.animation = "";
    lis.forEach((l, j) => l.classList.toggle("on", i === j));
    dots.forEach((d, j) => d.setAttribute("aria-current", String(i === j)));
  };
  lis.forEach((l, i) => l.addEventListener("click", () => show(i)));
  dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  const traceObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(lis.indexOf(e.target))), { rootMargin: "-45% 0px -45% 0px" });
  lis.forEach(l => traceObs.observe(l));
  show(0);
}

/* ---------- Side navigation follows the section on screen ---------- */
const side = $(".side");
if (side) {
  const links = $$("a", side);
  const spyObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-30% 0px -60% 0px" });
  links.forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s) spyObs.observe(s); });
}

/* ---------- DSCR calculator (case study + home teaser) ---------- */
const CASH = 180000, LOAN_A = 120000, POLICY = 1.25;
const money = n => "$" + Math.round(n).toLocaleString("en-US");
const calc = $("#calc");
if (calc) {
  const slider = $("#loanB"), chk = $("#incB");
  let stage = 0;
  const stages = [
    { name: "Source", label: "Source schedule", title: "Annual scheduled payments" },
    { name: "LOS field", label: "Loan system", title: "LOS annual debt service" },
    { name: "Report", label: "Credit report", title: "DSCR denominator" },
  ];
  $(".stages", calc).innerHTML = stages.map((s, i) => `<button data-i="${i}">${s.name}</button>`).join("");
  const render = () => {
    const b = +slider.value, inc = chk.checked, debt = LOAN_A + (inc ? b : 0), ratio = CASH / debt;
    $("#bVal").textContent = money(b);
    const st = stages[stage];
    $("#sLabel").textContent = st.label; $("#sTitle").textContent = st.title;
    $("#sched").innerHTML = stage === 0
      ? `<div class="r"><span>Loan A</span><b>${money(LOAN_A)}</b></div><div class="r ${inc ? "hi" : "off"}"><span>Loan B</span><b>${money(b)}</b></div>`
      : stage === 1
      ? `<div class="r"><span>Cash available</span><b>${money(CASH)}</b></div><div class="r hi"><span>Annual debt service</span><b>${money(debt)}</b></div>`
      : `<div class="r"><span>${money(CASH)} ÷ ${money(debt)}</span><b>${ratio.toFixed(2)}×</b></div><div class="r ${ratio >= POLICY ? "hi" : ""}"><span>Policy threshold</span><b>${POLICY.toFixed(2)}×</b></div>`;
    $("#schedNote").textContent = inc ? "Reconciled · Loan A + Loan B" : "Draft · Loan B omitted";
    $$(".stages button", calc).forEach((x, i) => x.setAttribute("aria-current", String(i === stage)));
    const r = $("#ratio");
    r.textContent = ratio.toFixed(2) + "×";
    r.classList.toggle("bad", inc && ratio < POLICY);
    $("#verdict").textContent = !inc ? "Unreconciled: stays in document review" : ratio >= POLICY ? "Passes the 1.25× rule" : "Below 1.25×: deviation review";
    $("#formula").textContent = `${money(CASH)} ÷ ${money(debt)}`;
    $("#nextStep").textContent = stage < 2 ? "Trace next step →" : "Start over ↺";
  };
  slider.addEventListener("input", render);
  chk.addEventListener("change", render);
  calc.addEventListener("click", e => { const b = e.target.closest(".stages button"); if (b) { stage = +b.dataset.i; render(); } });
  $("#nextStep").addEventListener("click", () => {
    if (stage === 0 && !chk.checked) chk.checked = true;   // tracing forward means reconciling Loan B
    stage = (stage + 1) % 3; render();
  });
  let timer;
  $("#replay").addEventListener("click", () => {
    clearInterval(timer); slider.value = 30000; chk.checked = false; stage = 0; render();
    const seq = [() => { chk.checked = true; }, () => { stage = 1; }, () => { stage = 2; }];
    let k = 0; timer = setInterval(() => { seq[k++](); render(); if (k === seq.length) clearInterval(timer); }, 1100);
  });
  render();
}
// Home teaser: the receipt card flips between draft and reconciled coverage.
const rc = $("#receipt-ratio");
if (rc) {
  let on = true;
  const flip = () => { on = !on; rc.textContent = on ? "1.20×" : "1.50×"; $("#receipt-note").textContent = on ? "Includes both scheduled obligations" : "Draft: second obligation missing"; };
  const flipTimer = setInterval(flip, 2600);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) clearInterval(flipTimer);
}

/* ---------- Embedded live demo (loads on click so the Render service isn't woken for nothing) ---------- */
for (const el of $$("[data-embed]")) {
  $("button", el)?.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = el.dataset.embed; f.title = el.dataset.title || "Live demo"; f.loading = "lazy";
    $(".placeholder", el).replaceWith(f);
  });
}

/* ---------- Ask about Deep ---------- */
const fab = document.createElement("button");
fab.className = "chat-fab"; fab.setAttribute("aria-expanded", "false");
fab.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>Ask about Deep`;
const box = document.createElement("div");
box.className = "chat"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Ask about Deep");
box.innerHTML = `<div class="hd">Ask about Deep<button aria-label="Close">×</button></div>
  <div class="info">Answers come from this portfolio, with a link to the source.</div>
  <div class="log" aria-live="polite"><div class="msg bot">Ask about a project, skill or role.</div>
    <div class="sugg">${S.kb.slice(0, 3).map(k => `<button>${esc(k.q)} ↗</button>`).join("")}</div></div>
  <form><input id="chat-q" placeholder="Ask a question…" autocomplete="off" aria-label="Your question"><button aria-label="Send">➤</button></form>`;
document.body.append(fab, box);
const log = $(".log", box), input = $("input", box);
const toggle = open => { box.classList.toggle("open", open); fab.setAttribute("aria-expanded", String(open)); if (open) input.focus(); };
fab.addEventListener("click", () => toggle(!box.classList.contains("open")));
$(".hd button", box).addEventListener("click", () => toggle(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
const words = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2);
function answer(q) {
  const qw = words(q);
  let best = null, score = 0;
  for (const k of S.kb) {
    const kw = new Set(words(k.keys + " " + k.q));
    const s = qw.reduce((n, w) => n + (kw.has(w) ? 1 : [...kw].some(x => x.startsWith(w) || w.startsWith(x)) ? .5 : 0), 0);
    if (s > score) { score = s; best = k; }
  }
  return score >= 1 ? best : null;
}
function ask(q) {
  q = q.trim(); if (!q) return;
  $(".sugg", log)?.remove();
  log.insertAdjacentHTML("beforeend", `<div class="msg me">${esc(q)}</div>`);
  const k = answer(q);
  const html = k
    ? `${esc(k.a)}<br><a href="${root}${k.src[1]}">${esc(k.src[0])} ↗</a>`
    : `I can only answer from this portfolio. Try asking about a project, skills, education or how to get in touch.`;
  setTimeout(() => { log.insertAdjacentHTML("beforeend", `<div class="msg bot">${html}</div>`); log.scrollTop = log.scrollHeight; }, 250);
  log.scrollTop = log.scrollHeight;
}
log.addEventListener("click", e => { const b = e.target.closest(".sugg button"); if (b) ask(b.textContent.replace(" ↗", "")); });
$("form", box).addEventListener("submit", e => { e.preventDefault(); ask(input.value); input.value = ""; });

/* ---------- Footer year + contact links ---------- */
for (const el of $$("[data-year]")) el.textContent = new Date().getFullYear();
for (const el of $$("[data-href]")) el.href = S[el.dataset.href];
}

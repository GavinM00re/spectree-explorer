/* SpecTree v8 structure solver page.
   Live mode talks to the local Python engine (python -m spectree8.web). Stored mode replays a saved run and needs no engine. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const RUNS = [
    {file: "runs/ethyl_acetate_yesno.json", title: "Ethyl acetate, yes/no questions", blurb: "The formula, one peak list, then yes/no questions only, chosen by the engine. Answered from the known structure (ideal spectra, no missing peaks) until one structure is proved."},
    {file: "runs/ethyl_acetate.json", title: "Ethyl acetate, table answers", blurb: "The same compound entered as tables: formula, 13C, DEPT, IR, COSY and HMBC leave two esters; one ADEQUATE answer proves one."},
    {file: "runs/reserpine_historical_B.json", title: "Reserpine from peak assignments", blurb: "Compound C with the historical inputs and rules R1–R4. Conditional: the rules were written knowing the answer."}
  ];
  const TECH = {HRMS: "HRMS", "13C": "Carbon NMR", DEPT: "DEPT", HSQC: "HSQC", "1H": "Proton NMR", COSY: "COSY", HMBC: "HMBC", IR: "Infrared", "1,1-ADEQUATE": "1,1-ADEQUATE", H2BC: "H2BC", "15N HMBC": "15N HMBC", D2O: "D2O exchange"};
  const HINTS = {
    "c13.line_count": "Count the resolved lines. This is kept as a note; one line can hold several carbons.",
    "c13.lines": "One row per carbon line. Tick the carbons it belongs to only if you know them; leave them blank otherwise. A twin needs two carbons and a confirmed symmetry.",
    "dept.types": "Give each carbon (or line) its DEPT type. A line with several carbons only counts if every member is confirmed.",
    "hsqc.peaks": "One row per HSQC spot, by carbon line. Add an integral only if it is the carbon's total H count.",
    "h1.integrals": "Pick the carbons of one group and its whole-number H total. Only confirmed totals constrain the structure.",
    "h1.exchangeable": "Number of NH or OH protons you positively identified (for example by D2O). Zero proves nothing.",
    "cosy.peaks": "One row per spot. On each side, tick every carbon whose H could be the source; the engine keeps all of them.",
    "hmbc.peaks": "One row per spot: H side (P) and carbon side (T). Only spots you confirmed are not one-bond leftovers constrain the structure.",
    "ir.flags": "Only bands you are sure of. A band position alone does not say how many such groups there are."
  };
  // Row editor columns. type: text, number, int, select, check, atoms (multi), atom (single), line.
  const COLUMNS = {
    "c13.lines": [["id", "Line", "text"], ["shift", "Shift (ppm)", "number"], ["kind", "Kind", "select", [["single", "single"], ["overlap", "overlap"], ["twin", "twin"], ["unknown", "unknown"]]], ["atoms", "Carbons on this line", "atoms", "C"], ["symmetry_confirmed", "Symmetry confirmed (twin)", "check"]],
    "dept.types": [["atom", "Carbon", "atom", "C"], ["c_line_id", "or line", "line"], ["carbon_type", "Type", "select", [["CH3", "CH3"], ["CH2", "CH2"], ["CH", "CH"], ["C", "C (quaternary)"]]], ["all_members_confirmed", "All carbons on the line confirmed", "check"]],
    "hsqc.peaks": [["c_line_id", "Carbon line", "line"], ["h_shift", "1H shift (ppm)", "number"], ["atom_id", "Carbon (if known)", "atom", "C"], ["integral", "Integral", "number"], ["integral_is_total", "Integral is the total H", "check"]],
    "h1.integrals": [["atoms", "Atoms in the group", "atoms"], ["integral", "H total", "int"], ["integral_is_total", "Total is confirmed", "check"]],
    "cosy.peaks": [["P1", "One side", "atoms"], ["P2", "Other side", "atoms"], ["class", "Range", "select", [["short", "short (2–3 bonds)"], ["long", "long range"]]]],
    "hmbc.peaks": [["P", "H on (P)", "atoms"], ["T", "Carbon (T)", "atoms", "C"], ["one_bond_leftover", "One-bond leftover?", "select", [["false", "No, confirmed 2–3 bonds"], ["", "Not checked"], ["true", "Yes, a 1J leftover"]]], ["weak_4j", "Allow four bonds", "check"]],
    "ir.flags": [["kind", "Confirmed group", "select", [["carbonyl", "C=O"], ["OH", "O–H"], ["NH", "N–H"], ["OH_or_NH", "O–H or N–H"]]]]
  };

  const climb = window.SpecTreeClimb ? window.SpecTreeClimb.mount($("climb")) : null;
  let engine = null, sid = null, view = null, run = null, frame = 0, chosen = null, busy = false, seconds = 20;
  const asked = new Map(); // qid -> wording, so the path steps can say what was asked
  const YESNO = "yesno";

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const fmt = n => Number(n).toLocaleString("en-US");
  const showError = text => { $("v8-error").textContent = text || ""; $("v8-error").hidden = !text; };

  // ---- engine --------------------------------------------------------------------------------------------------------
  async function probe(base) {
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 1500);
    try {
      const r = await fetch(base + "/v8/health", {signal: ctrl.signal, cache: "no-store"});
      const j = await r.json();
      return r.ok && j.format === "spectree8-web-v1" ? j : null;
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  async function findEngine() {
    const tries = [];
    if (params.get("engine")) tries.push(params.get("engine").replace(/\/$/, ""));
    if (location.protocol.startsWith("http")) tries.push(location.origin);
    tries.push("http://127.0.0.1:8791");
    for (const base of [...new Set(tries)]) {
      const health = await probe(base);
      if (health) { engine = base; seconds = health.time_limit_s; $("v8-time").value = seconds; break; }
    }
    $("v8-engine").classList.toggle("on", Boolean(engine));
    $("v8-engine-text").textContent = engine ? "v8 engine connected on this computer" : "v8 engine not running on this computer: the formula step and the stored runs still work";
    $("v8-offline").hidden = Boolean(engine);
    $("v8-start-form").classList.toggle("v8-disabled", !engine);
    $("v8-formula").disabled = $("v8-start-button").disabled = !engine;
  }
  async function api(path, method = "GET", body) {
    const r = await fetch(engine + path, {method, headers: body ? {"Content-Type": "application/json"} : {}, body: body ? JSON.stringify(body) : undefined});
    const j = await r.json().catch(() => ({error: `The engine answered ${r.status}.`}));
    if (!r.ok) throw new Error(j.error || `The engine answered ${r.status}.`);
    return j;
  }
  async function busyDo(label, action) {
    if (busy) return;
    busy = true; showError(""); setControls();
    $("v8-status").textContent = label;
    if (climb) climb.think();
    try { await action(); } catch (e) { showError(e.message); $("v8-status").textContent = ""; }
    finally { busy = false; setControls(); }
  }

  // ---- start ---------------------------------------------------------------------------------------------------------
  function listRuns() {
    const list = $("v8-run-list");
    list.replaceChildren(...RUNS.map(r => {
      const b = el("button", "v8-run"); b.type = "button";
      b.append(el("strong", "", r.title), el("small", "", r.blurb));
      b.onclick = () => openRun(r);
      return b;
    }));
  }
  async function openRun(r) {
    showError("");
    try {
      const res = await fetch(r.file, {cache: "no-cache"});
      if (!res.ok) throw new Error(`Could not load ${r.title}.`);
      run = await res.json(); sid = null; frame = 0;
      $("v8-mode").textContent = "STORED RUN · " + r.title.toUpperCase();
      $("v8-sub").textContent = `Recorded ${run.recorded} with the v8 engine (${run.settings.time_limit_s} s per step, tiers ${run.settings.tiers.join(", ")}).${run.answered_from ? ` Answers come from ${run.answered_from}.` : ""} Click Next to replay each answer.`;
      enter(run.frames[0], "start");
    } catch (e) { showError(e.message); }
  }
  $("v8-start-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!engine) return;
    startSession($("v8-formula").value.trim());
  });
  function startSession(formula) {
    const time_limit_s = Math.max(1, Math.min(300, Number($("v8-time").value) || 20));
    const filters = [...document.querySelectorAll("#v8-filters input:checked")].map(c => c.value);
    const tiers = $("v8-tier2").checked || filters.length ? [1, 2] : [1];
    const questions = $("v8-tables").checked ? "tables" : YESNO;
    busyDo(`Counting every structure for ${formula}…`, async () => {
      let v = await api("/v8/sessions", "POST", {formula, time_limit_s, tiers, questions});
      run = null; sid = v.id; seconds = time_limit_s; asked.clear();
      // Each structural filter you switched on is one yes/no answer, recorded as a tier-2 assumption.
      for (const name of filters) {
        const qid = "yn:" + JSON.stringify(["filter", name]);
        const q = (v.filters || []).find(x => x.qid === qid);
        asked.set(qid, q ? q.wording : name);
        $("v8-status").textContent = `Adding the assumption: ${q ? q.wording : name}`;
        v = await api(`/v8/sessions/${sid}/answer`, "POST", {qid, answer: "yes"});
      }
      $("v8-mode").textContent = "LIVE ENGINE · " + v.formula;
      $("v8-sub").textContent = "Every structure that fits your answers so far. Counts are proved unless they say “at least”.";
      enter(v, "start");
    });
  }
  function enter(v, via) { $("v8-start").hidden = true; $("v8-formula-phase").hidden = true; $("v8-work").hidden = false; show(v, via); }
  function restart() {
    if (sid && engine) api(`/v8/sessions/${sid}`, "DELETE").catch(() => {});
    sid = null; run = null; view = null; chosen = null;
    $("v8-start").hidden = false; $("v8-work").hidden = true; $("v8-formula-phase").hidden = true; fstate = null; showError("");
    $("v8-mode").textContent = "STRUCTURE SOLVER"; asked.clear();
    $("v8-sub").textContent = "Builds every structure that fits your formula and spectra. No library.";
    if (climb) climb.update({height: 0, neff: 0, phase: "ask", via: "start", label: "Enter a mass to start"});
  }
  $("v8-restart").onclick = restart;
  $("v8-home").onclick = () => { location.href = "../"; };

  // ---- render --------------------------------------------------------------------------------------------------------
  function countLabel(v) {
    const c = v.climb;
    if (v.status.state === "INFEASIBLE") return "No structure fits these answers";
    if (c.exact) return c.count === 1 ? "1 structure fits (proved)" : `${fmt(c.count)} structures fit (proved)`;
    return `At least ${fmt(c.count)} structures fit`;
  }
  function show(v, via) {
    view = v;
    if (climb) climb.update({height: v.climb.height, neff: Math.max(1, v.climb.count), phase: v.climb.phase, via,
      name: "the only structure that fits", label: countLabel(v)});
    renderQuestion(); renderProved(); renderStructures(); renderHistory(); setControls();
    $("v8-status").textContent = v.status.detail && v.status.state === "INCOMPLETE" ? `Search stopped early: ${v.status.detail}.` : "";
  }
  function current() {
    if (run) return null;
    const qs = view.next_questions || [];
    return qs.find(q => q.qid === chosen) || qs[0] || null;
  }
  function renderQuestion() {
    const form = $("v8-form"); form.replaceChildren();
    const state = view.status.state;
    $("v8-other").hidden = true;
    if (run) {
      const next = run.frames[frame + 1];
      $("v8-step").textContent = `Step ${frame + 1} of ${run.frames.length}`;
      if (!next) {
        $("v8-tech").textContent = "DONE";
        $("v8-question").textContent = state === "PROVED_UNIQUE" ? "One structure is proved." : "End of the stored run.";
        $("v8-hint").textContent = state === "PROVED_UNIQUE" ? "No other structure fits these answers, and the solver's proof was checked." : "More evidence would be needed to narrow it further.";
        return;
      }
      const a = next.answers[next.answers.length - 1];
      const q = (view.next_questions || []).find(x => x.qid === a.qid);
      $("v8-tech").textContent = TECH[q ? q.modality : ""] || a.qid.split(/[.:]/)[0].toUpperCase();
      $("v8-question").textContent = q ? q.wording : a.qid;
      $("v8-hint").textContent = q && q.help ? `${q.help} The answer recorded for this run:` : "The answer recorded for this run:";
      form.append(answerTable(a.answer, a.qid));
      return;
    }
    $("v8-step").textContent = `Answer ${view.answers.length}`;
    if (state === "PROVED_UNIQUE" || state === "INFEASIBLE") {
      $("v8-tech").textContent = "DONE";
      $("v8-question").textContent = state === "PROVED_UNIQUE" ? "One structure is proved." : "No structure fits these answers.";
      $("v8-hint").textContent = state === "PROVED_UNIQUE" ? "No other structure fits your answers, and the solver's proof was checked. Stereochemistry is not covered." : (view.status.conflict ? "The smallest set of answers that conflict is listed below. Go Back and revise one." : "Go Back and revise an answer.");
      if (state === "INFEASIBLE" && view.status.conflict) form.append(el("pre", "v8-json", JSON.stringify(view.status.conflict, null, 1)));
      return;
    }
    const q = current();
    if (!q) { $("v8-tech").textContent = ""; $("v8-question").textContent = "No further question can narrow this."; $("v8-hint").textContent = ""; return; }
    chosen = q.qid;
    $("v8-tech").textContent = TECH[q.modality] || q.modality;
    $("v8-question").textContent = q.wording;
    $("v8-hint").textContent = q.kind === "yesno" || q.kind === "peaks" ? [q.help, q.ranking].filter(Boolean).join(" ") :
      HINTS[q.qid] || (q.kind === "next" ? nextHint(q) : q.kind === "assignment" ? "Pick the atom you have confirmed. The counts show how many structures would be left." : "");
    form.append(buildForm(q));
    const others = (view.next_questions || []).filter(x => x.qid !== q.qid);
    $("v8-other").hidden = !others.length;
    $("v8-other-list").replaceChildren(...others.map(x => {
      const b = el("button", "", `${TECH[x.modality] || x.modality}: ${x.wording}`); b.type = "button";
      b.onclick = () => { chosen = x.qid; $("v8-other").open = false; renderQuestion(); setControls(); };
      return b;
    }));
  }
  function nextHint(q) {
    if (q.classes_left_if_present !== undefined) return `If you see it, ${fmt(q.classes_left_if_present)} structure${q.classes_left_if_present === 1 ? "" : "s"} would be left. "No" adds nothing: a missing peak is not proof.`;
    return `A suggested measurement. "No" adds nothing: a missing peak is not proof.`;
  }

  // ---- forms ---------------------------------------------------------------------------------------------------------
  let collect = () => null;
  function buildForm(q) {
    const box = el("div");
    if (q.kind === "peaks") return peakForm(box);
    if (q.kind === "yesno") {
      // One click answers: the next question follows right away.
      const group = el("div", "identify-answers v8-yesno"); group.setAttribute("role", "group"); group.setAttribute("aria-label", "Answer");
      for (const [label, value] of [["Yes", "yes"], ["No", "no"], ["Not sure", "unsure"]]) {
        const b = el("button", "", label); b.type = "button";
        b.onclick = () => { if (!busy) send(value); };
        group.append(b);
      }
      box.append(group);
      if (q.exact && q.if_yes !== undefined) box.append(el("p", "v8-note", q.if_no === null || q.if_no === undefined
        ? `Yes leaves ${fmt(q.if_yes)} of ${fmt(q.structures)} structures. No leaves all of them.`
        : `Yes leaves ${fmt(q.if_yes)}, no leaves ${fmt(q.if_no)}, of ${fmt(q.structures)} structures.`));
      collect = () => { throw new Error("Choose Yes, No or Not sure."); };
      return box;
    }
    if (q.kind === "next") {
      let pick = null;
      const group = el("div", "identify-answers"); group.setAttribute("role", "radiogroup");
      for (const [label, value] of [["Yes", {present: true}], ["No", "no"], ["Not sure", "unsure"]]) {
        const b = el("button", "", label); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
        b.onclick = () => { pick = value; group.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b))); };
        group.append(b);
      }
      box.append(group); collect = () => { if (pick === null) throw new Error("Choose Yes, No or Not sure."); return pick; };
      return box;
    }
    if (q.kind === "assignment") {
      let pick = null;
      const group = el("div", "identify-answers"); group.setAttribute("role", "radiogroup");
      for (const option of q.answers || []) {
        const extra = option.classes_left !== undefined ? ` · ${fmt(option.classes_left)} left` : "";
        const b = el("button", "", option.atom + extra); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
        b.onclick = () => { pick = option.answer; group.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b))); };
        group.append(b);
      }
      box.append(group); collect = () => { if (pick === null) throw new Error("Choose an atom, or Skip."); return pick; };
      return box;
    }
    if (q.answer_type === "integer") {
      const input = el("input"); input.type = "number"; input.min = 0; input.step = 1; input.id = "v8-int"; input.setAttribute("aria-label", q.wording);
      box.append(input);
      collect = () => { if (input.value === "") throw new Error("Enter a whole number, or Skip."); const n = Number(input.value); if (!Number.isInteger(n) || n < 0) throw new Error("Enter a whole number of 0 or more."); return n; };
      return box;
    }
    const cols = COLUMNS[q.qid];
    if (!cols) { const t = el("textarea", "v8-json"); t.rows = 6; box.append(t); collect = () => JSON.parse(t.value); return box; }
    const rows = el("div", "v8-rows"), add = el("button", "v8-add", "+ Add row"); add.type = "button";
    const raw = el("details", "v8-raw"), rawText = el("textarea", "v8-json"); rawText.rows = 6;
    raw.append(el("summary", "", "Edit as JSON"), rawText);
    const editors = [];
    const addRow = () => {
      const card = el("fieldset", "v8-rowcard"), getters = [];
      card.append(el("legend", "", `Row ${editors.length + 1}`));
      for (const [key, label, type, extra] of cols) getters.push([key, field(card, q.qid, key, label, type, extra, editors.length)]);
      const remove = el("button", "v8-remove", "Remove"); remove.type = "button";
      const entry = {card, read: () => { const row = {}; for (const [k, g] of getters) { const v = g(); if (v !== undefined) row[k] = v; } return row; }};
      remove.onclick = () => { editors.splice(editors.indexOf(entry), 1); card.remove(); };
      card.append(remove); rows.append(card); editors.push(entry);
    };
    add.onclick = addRow; addRow();
    box.append(rows, add, raw);
    collect = () => {
      if (raw.open && rawText.value.trim()) return JSON.parse(rawText.value);
      const table = editors.map(e => e.read()).filter(r => Object.keys(r).length);
      if (!table.length) throw new Error("Fill in at least one row, or Skip.");
      return table;
    };
    return box;
  }
  function field(card, qid, key, label, type, extra, index) {
    const wrap = el("label", "v8-field v8-" + type), name = el("span", "", label);
    wrap.append(name);
    const atoms = (view.atoms || []).filter(a => !extra || a.element === extra);
    if (type === "atoms") {
      const chips = el("div", "v8-chips"), picked = new Set();
      const holder = el("div", "v8-field v8-atoms"); holder.append(el("span", "", label), chips);
      for (const a of atoms) {
        const c = el("button", "v8-chip", a.id); c.type = "button"; c.setAttribute("aria-pressed", "false");
        if (a.carbon_type) c.title = a.carbon_type;
        c.onclick = () => { picked.has(a.id) ? picked.delete(a.id) : picked.add(a.id); c.setAttribute("aria-pressed", String(picked.has(a.id))); };
        chips.append(c);
      }
      card.append(holder);
      return () => picked.size ? atoms.map(a => a.id).filter(id => picked.has(id)) : undefined;
    }
    let input;
    if (type === "select" || type === "atom" || type === "line") {
      input = el("select");
      const opts = type === "select" ? extra : [["", "—"], ...(type === "atom" ? atoms.map(a => [a.id, a.id]) : (view.carbon_lines || []).map(l => [l.id, `${l.id}${l.shift != null ? ` (${l.shift})` : ""}`]))];
      for (const [v, t] of opts) { const o = el("option", "", t); o.value = v; input.append(o); }
    } else if (type === "check") { input = el("input"); input.type = "checkbox"; }
    else { input = el("input"); input.type = type === "text" ? "text" : "number"; if (type === "int") input.step = 1; if (type === "number") input.step = "any"; }
    if (key === "id" && qid === "c13.lines") input.value = `L${(view.carbon_lines || []).length + index + 1}`;
    wrap.append(input); card.append(wrap);
    return () => {
      if (type === "check") return input.checked ? true : undefined;
      const v = input.value;
      if (v === "") return undefined;
      if (key === "one_bond_leftover") return v === "true";
      if (type === "number" || type === "int") return Number(v);
      return v;
    };
  }
  // "128.5x2" is a line that holds two carbons. Commas, semicolons, spaces or new lines separate the shifts.
  function parseShifts(text, carbons) {
    const out = [];
    for (const token of text.split(/[\s,;]+/).filter(Boolean)) {
      const m = token.match(/^(-?\d+(?:\.\d+)?)(?:[x×*](\d+))?$/i);
      if (!m) throw new Error(`“${token}” is not a shift. Write numbers such as 128.5, or 128.5x2 for a line with two carbons.`);
      if (m[2] && !carbons) throw new Error("A carbon count (x2) only applies to 13C lines.");
      out.push(m[2] ? {shift: Number(m[1]), carbons: Number(m[2])} : Number(m[1]));
    }
    return out;
  }
  function peakForm(box) {
    const nC = (view.atoms || []).filter(a => a.element === "C").length;
    const c = el("textarea", "v8-peaks"); c.id = "v8-c13"; c.rows = 3; c.placeholder = "For example: 14.2, 21.0, 60.4, 171.1";
    const hText = el("textarea", "v8-peaks"); hText.id = "v8-h1"; hText.rows = 2; hText.placeholder = "Optional. For example: 1.26, 2.05, 4.12";
    const lc = el("label", "", `13C shifts in ppm (${nC} carbons in the formula)`); lc.htmlFor = c.id;
    const lh = el("label", "", "1H shifts in ppm, one per signal (optional; lets COSY and HMBC questions name protons)"); lh.htmlFor = hText.id;
    box.append(lc, c, lh, hText, el("p", "v8-note", "Type only what you measured. Nothing is predicted or filled in for you."));
    collect = () => {
      const c13 = parseShifts(c.value, true), h1 = parseShifts(hText.value, false);
      if (!c13.length) throw new Error("Enter at least one 13C shift.");
      return {c13, h1};
    };
    setTimeout(() => c.focus(), 0);
    return box;
  }
  function answerTable(answer, qid) {
    if (typeof qid === "string" && qid.startsWith("yn:") && answer && answer.c13) return el("p", "v8-answer", `13C: ${answer.c13.map(x => x.shift !== undefined ? `${x.shift}×${x.carbons}` : x).join(", ")}${answer.h1 && answer.h1.length ? ` · 1H: ${answer.h1.join(", ")}` : ""}`);
    if (answer === "yes" || answer === "no" || answer === "unsure") return el("p", "v8-answer", answer === "unsure" ? "Not sure" : answer === "yes" ? "Yes" : "No");
    if (!Array.isArray(answer)) return el("p", "v8-answer", typeof answer === "object" ? (answer && answer.present ? "Yes, observed" : JSON.stringify(answer)) : String(answer));
    const list = el("ol", "v8-answer-list");
    for (const row of answer) list.append(el("li", "", Object.entries(row).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" | ") : v}`).join(" · ")));
    return list;
  }

  // ---- results -------------------------------------------------------------------------------------------------------
  function renderProved() {
    const box = $("v8-proved"); box.replaceChildren();
    const s = view.last_step;
    if (!s) return;
    const notes = (s.analyze || []).filter(t => !/adds no matrix constraint/.test(t));
    if (!s.fills.length) box.append(el("p", "v8-note", notes.length ? "No new bond or H count was forced yet." : "This answer adds no constraint on the structure."));
    else {
      const list = el("ul", "v8-fills");
      for (const f of s.fills) {
        const li = el("li"), d = el("details");
        d.append(el("summary", "", f.label), el("pre", "v8-how", f.how || ""));
        li.append(d); list.append(li);
      }
      box.append(list);
    }
    if (notes.length) {
      const d = el("details", "v8-analysis"); d.append(el("summary", "", `How the answer was read (${notes.length})`));
      const ul = el("ul"); notes.forEach(t => ul.append(el("li", "", t))); d.append(ul); box.append(d);
    }
  }
  function renderStructures() {
    const c = view.climb, list = $("v8-structure-list");
    $("v8-count").textContent = view.status.state === "INFEASIBLE" ? "0" : c.exact ? fmt(c.count) : `≥ ${fmt(c.count)}`;
    const shown = view.structures.length;
    $("v8-count-note").textContent = view.status.state === "INFEASIBLE" ? "No structure fits." :
      `${c.exact ? "Proved complete list" : "Lower bound: the search hit its limit"}${shown < c.count ? `. Showing ${shown}.` : "."} Connectivity only; Kekulé forms of one aromatic ring count once.`;
    list.replaceChildren();
    for (const s of view.structures) {
      const card = el("figure", "v8-structure"), canvas = el("canvas");
      canvas.width = 240; canvas.height = 180;
      card.append(canvas, el("figcaption", "", s.smiles || "(no SMILES)"));
      list.append(card);
      draw(s.smiles, canvas);
    }
  }
  function draw(smiles, canvas) {
    if (!smiles || !window.SmilesDrawer) return;
    try {
      const drawer = new window.SmilesDrawer.Drawer({width: canvas.width, height: canvas.height, padding: 14, bondThickness: 1.2, compactDrawing: false});
      window.SmilesDrawer.parse(smiles, tree => drawer.draw(tree, canvas, "light", false), () => {});
    } catch (e) { /* the SMILES stays as text */ }
  }
  function renderHistory() {
    const list = $("v8-history"); list.replaceChildren();
    const steps = view.history || [];
    $("v8-history-count").textContent = steps.length;
    steps.forEach((h, i) => {
      const a = view.answers[i] || {qid: h.qid};
      const n = h.counts.exact ? fmt(h.counts.n_classes) : `≥ ${fmt(h.counts.lower_bound_classes)}`;
      const li = el("li"); li.append(el("strong", "", stepLabel(a)), el("span", "", `${n} structure${n === "1" ? "" : "s"} · ${h.state.replace("_", " ").toLowerCase()}`));
      list.append(li);
    });
  }
  function stepLabel(a) {
    if (a.qid === "hrms.formula") return `Formula ${a.answer}`;
    if (a.qid === "case.load") return `Loaded case ${a.answer}`;
    if (a.qid === 'yn:["peaks"]') return "Peak list entered";
    const said = a.answer === null ? "Skipped" : a.answer === "yes" ? "Yes" : a.answer === "no" ? "No" : a.answer === "unsure" ? "Not sure" : "";
    const words = asked.get(a.qid) || (run && wordingIn(a.qid)) || a.qid;
    return said ? `${words} ${said}` : words;
  }
  function wordingIn(qid) {
    for (const f of run.frames) { const q = (f.next_questions || []).find(x => x.qid === qid); if (q) return q.wording; }
    return null;
  }
  function setControls() {
    const done = view && ["PROVED_UNIQUE", "INFEASIBLE"].includes(view.status.state);
    if (run) {
      $("v8-back").disabled = busy || frame === 0;
      $("v8-next").disabled = busy || frame >= run.frames.length - 1;
      $("v8-skip").hidden = true; $("v8-next").hidden = false;
    } else {
      const q = view && !done ? current() : null;
      $("v8-skip").hidden = Boolean(q && q.kind === "yesno"); // Not sure is the skip
      $("v8-next").hidden = Boolean(q && q.kind === "yesno");
      $("v8-back").disabled = busy || !view || view.answers.length <= 1;
      $("v8-next").disabled = $("v8-skip").disabled = busy || !view || done || !q;
      document.querySelectorAll(".v8-yesno button").forEach(b => { b.disabled = busy; });
    }
  }

  // ---- controls ------------------------------------------------------------------------------------------------------
  function send(answer) {
    const q = current();
    if (!q) return;
    asked.set(q.qid, q.wording);
    busyDo(`Proving what this answer allows… (up to about ${Math.round(seconds * 3)} s)`, async () => {
      const v = await api(`/v8/sessions/${sid}/answer`, "POST", {qid: q.qid, answer});
      chosen = null; show(v, "answer");
    });
  }
  $("v8-next").onclick = () => {
    if (run) { if (frame < run.frames.length - 1) { frame++; show(run.frames[frame], "answer"); } return; }
    let answer;
    try { answer = collect(); } catch (e) { showError(e.message); return; }
    send(answer);
  };
  $("v8-skip").onclick = () => send(null);
  $("v8-back").onclick = () => {
    if (run) { if (frame > 0) { frame--; show(run.frames[frame], "back"); } return; }
    busyDo("Rebuilding without your last answer…", async () => { const v = await api(`/v8/sessions/${sid}/back`, "POST", {}); chosen = null; show(v, "back"); });
  };

  // ---- step 1: molecular weight -> formula --------------------------------------------------------------------------
  const F = window.SpecTreeFormulas;
  const ELEMENTS = [["C", true, true], ["H", true, true], ["N", true, false], ["O", true, false], ["S", true, false],
    ["P", false, false], ["F", false, false], ["Cl", false, false], ["Br", false, false], ["I", false, false]];
  let fstate = null;
  function setupMass() {
    const mode = $("v8-mass-mode");
    for (const [key, spec] of Object.entries(F.MODES)) { const o = el("option", "", spec.label); o.value = key; mode.append(o); }
    $("v8-element-list").replaceChildren(...ELEMENTS.map(([e, on, fixed]) => {
      const l = el("label", "v8-element"), c = el("input"); c.type = "checkbox"; c.value = e; c.checked = on; c.disabled = fixed;
      l.append(c, el("span", "", e)); return l;
    }));
  }
  $("v8-mass-form").addEventListener("submit", event => {
    event.preventDefault(); showError("");
    const text = $("v8-mass").value.trim(), value = Number(text), mode = $("v8-mass-mode").value;
    const tolText = $("v8-tol").value.trim();
    const elements = [...$("v8-element-list").querySelectorAll("input")].filter(c => c.checked).map(c => c.value);
    try {
      const tolerance = tolText === "" ? F.defaultTolerance(text, mode) : Number(tolText);
      const r = F.candidates({value, mode, tolerance, elements, range: $("v8-extended").checked ? "extended" : "common"});
      if (!r.list.length) throw new Error("No formula fits that mass with these elements and rules. Check the mass type, widen the tolerance or allow more elements.");
      fstate = {result: r, all: r.list, list: r.list, history: [], picked: null, label: `${text} (${F.MODES[mode].label})`};
      $("v8-start").hidden = true; $("v8-formula-phase").hidden = false;
      $("v8-mode").textContent = "STEP 1 · FORMULA";
      showFormula("start");
    } catch (e) { showError(e.message); }
  });
  function replayFormula() {
    let list = fstate.all; const asked = new Set();
    for (const h of fstate.history) { asked.add(h.q.id); list = F.narrow(list, h.q, h.answer); }
    fstate.list = list; fstate.asked = asked;
  }
  function showFormula(via) {
    replayFormula();
    const {list, all, history} = fstate, n = list.length;
    if (fstate.picked && !list.some(x => x.formula === fstate.picked)) fstate.picked = null;
    const height = n <= 1 ? 0.25 : 0.25 * (1 - Math.log(n) / Math.log(Math.max(all.length, 2)));
    if (climb) climb.update({height, neff: n, phase: "ask", via, label: n === 1 ? "1 formula fits" : `${fmt(n)} formulas fit`});
    const q = n > 1 && !fstate.picked ? F.questionsFor(list, fstate.asked)[0] : null;
    $("v8-fq-step").textContent = `Question ${history.length + 1}`;
    const answers = $("v8-fq-answers"); answers.replaceChildren();
    if (q) {
      $("v8-fq-tech").textContent = q.id.startsWith("m1") || /^has:(S|Cl|Br)/.test(q.id) ? "Mass spectrum" : q.id.startsWith("c>") ? "Carbon NMR" : q.id.startsWith("h>") ? "Proton NMR" : "Formula";
      $("v8-fq-text").textContent = q.text;
      $("v8-fq-help").textContent = (q.help || "") + (q.oneSided ? " A No here rules nothing out." : "");
      for (const [label, answer] of [["Yes", "yes"], ["No", "no"], ["Not sure", "unsure"]]) {
        const b = el("button", "", label); b.type = "button";
        b.onclick = () => { fstate.history.push({q, answer, before: n}); showFormula("answer"); };
        answers.append(b);
      }
    } else {
      $("v8-fq-tech").textContent = "Formula";
      const chosen = fstate.picked || (n === 1 ? list[0].formula : null);
      $("v8-fq-text").textContent = chosen ? `The formula is ${chosen}.` : "No yes/no question splits these formulas further.";
      $("v8-fq-help").textContent = chosen ? "This sets the atoms of the bond matrix. Next, the engine works out which bonds are possible." : "Pick the formula below if you know which one it is.";
    }
    const chosen = fstate.picked || (n === 1 ? list[0].formula : null);
    $("v8-fq-use").disabled = !chosen;
    $("v8-fq-back").disabled = !history.length && !fstate.picked;
    $("v8-fq-count").textContent = fmt(n);
    $("v8-fq-note").textContent = `${fstate.label}, ±${fstate.result.tolerance.toPrecision(2)} Da, elements ${fstate.result.elements.join(" ")}. ${fstate.result.truncated ? "Only the first " + fmt(all.length) + " were kept. " : ""}Click one to pick it. Formulas in gray need an element the solver does not handle yet (it takes C, H, N, O).`;
    $("v8-fq-list").replaceChildren(...list.slice(0, 300).map(x => {
      const b = el("button", "v8-formula" + (x.solver ? "" : " v8-unsupported") + (x.formula === chosen ? " on" : ""), x.formula);
      b.type = "button"; b.title = `mass ${x.mass.toFixed(4)}, error ${x.error >= 0 ? "+" : ""}${x.error.toFixed(4)}, rings + double bonds ${x.rdbe}`;
      b.onclick = () => { fstate.picked = x.formula === fstate.picked ? null : x.formula; showFormula("answer"); };
      return b;
    }));
    if (list.length > 300) $("v8-fq-list").append(el("p", "v8-note", `…and ${fmt(list.length - 300)} more. Answer questions to narrow the list.`));
    $("v8-fq-history").replaceChildren(...history.map(h => el("li", "", `${h.q.text} ${h.answer === "unsure" ? "Not sure" : h.answer === "yes" ? "Yes" : "No"} (${fmt(h.before)} formulas before)`)));
  }
  $("v8-fq-back").onclick = () => {
    if (fstate.picked) fstate.picked = null; else fstate.history.pop();
    showFormula("back");
  };
  $("v8-fq-use").onclick = () => {
    const formula = fstate.picked || fstate.list[0].formula;
    const x = fstate.all.find(c => c.formula === formula);
    if (!x.solver) { showError(`${formula} contains an element the v8 solver does not handle yet. It takes C, H, N and O.`); return; }
    if (!engine) { showError("The bond-matrix steps need the v8 engine running on this computer (see the start card). The formula is " + formula + "."); return; }
    $("v8-formula").value = formula;
    startSession(formula);
  };

  $("v8-to-v7").addEventListener("click", () => { try { localStorage.setItem("spectree-engine", "v7"); } catch (e) { /* optional */ } });
  $("v8-offline-v7").addEventListener("click", () => { try { localStorage.setItem("spectree-engine", "v7"); } catch (e) { /* optional */ } location.href = $("v8-to-v7").href; });
  setupMass();
  listRuns();
  if (climb) climb.update({height: 0, neff: 0, phase: "ask", via: "start", label: "Enter a mass to start"});
  findEngine().then(() => {
    const pick = params.get("run");
    const r = RUNS.find(x => x.file.includes(pick || "\u0000"));
    if (r) openRun(r);
  });
})();

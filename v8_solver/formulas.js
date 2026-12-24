/* Candidate molecular formulas from a molecular weight, and yes/no questions that narrow them.
   Filters follow Kind & Fiehn, "Seven Golden Rules" (BMC Bioinformatics 2007, 8:105): element limits (Table 1),
   LEWIS/SENIOR (whole, non-negative ring-plus-double-bond count), H/C and heteroatom/C ratios (Table 2).
   Works in the browser (window.SpecTreeFormulas) and in Node (module.exports). */
(function (root) {
  "use strict";
  const MONO = {C: 12, H: 1.00782503207, N: 14.0030740048, O: 15.99491461956, S: 31.97207100, P: 30.97376163,
    F: 18.99840322, Cl: 34.96885268, Br: 78.9183371, I: 126.904473};
  const AVG = {C: 12.011, H: 1.008, N: 14.007, O: 15.999, S: 32.06, P: 30.974, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904};
  const NOMINAL = {C: 12, H: 1, N: 14, O: 16, S: 32, P: 31, F: 19, Cl: 35, Br: 79, I: 127};
  const VALENCE = {C: 4, H: 1, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1};
  const PROTON = 1.007276467, SODIUM_ION = 22.989218;
  // Table 1, higher of the DNP and Wiley counts per mass range. Iodine is not in the table; 6 is our own cap.
  const LIMITS = [
    [500, {C: 39, H: 72, N: 20, O: 20, P: 9, S: 10, F: 16, Cl: 10, Br: 5, I: 6}],
    [1000, {C: 78, H: 126, N: 25, O: 27, P: 9, S: 14, F: 34, Cl: 12, Br: 8, I: 6}],
    [2000, {C: 156, H: 236, N: 32, O: 63, P: 9, S: 14, F: 48, Cl: 12, Br: 10, I: 6}],
    [3000, {C: 162, H: 208, N: 48, O: 78, P: 9, S: 14, F: 48, Cl: 12, Br: 10, I: 6}]
  ];
  // Table 2: common range covers 99.7% of the reference formulas, extended 99.99%.
  const RATIOS = {
    common: {H: [0.2, 3.1], F: [0, 1.5], Cl: [0, 0.8], Br: [0, 0.8], N: [0, 1.3], O: [0, 1.2], P: [0, 0.3], S: [0, 0.8], I: [0, 0.8]},
    extended: {H: [0.1, 6], F: [0, 6], Cl: [0, 2], Br: [0, 2], N: [0, 4], O: [0, 3], P: [0, 2], S: [0, 3], I: [0, 2]}
  };
  const ORDER = ["C", "H", "N", "O", "S", "P", "F", "Cl", "Br", "I"];
  const SOLVER_ELEMENTS = new Set(["C", "H", "N", "O"]);
  const MODES = {
    average: {label: "Molecular weight (g/mol)", table: AVG},
    exact: {label: "Exact neutral mass (monoisotopic)", table: MONO},
    mh: {label: "[M+H]+ m/z", table: MONO, shift: -PROTON},
    mna: {label: "[M+Na]+ m/z", table: MONO, shift: -SODIUM_ION},
    mminus: {label: "[M−H]− m/z", table: MONO, shift: +PROTON},
    nominal: {label: "Nominal (whole-number) mass", table: NOMINAL}
  };

  const formulaText = c => ORDER.filter(e => c[e]).map(e => e + (c[e] > 1 ? c[e] : "")).join("");
  function parse(text) {
    const counts = {}, re = /([A-Z][a-z]?)(\d*)/g;
    let m, used = 0;
    while ((m = re.exec(text))) { if (!m[0]) break; counts[m[1]] = (counts[m[1]] || 0) + (m[2] ? +m[2] : 1); used += m[0].length; }
    if (used !== text.replace(/\s/g, "").length) throw new Error("Could not read that formula.");
    return counts;
  }
  const massOf = (c, table) => Object.entries(c).reduce((s, [e, n]) => s + table[e] * n, 0);
  // Rings plus double bonds for a neutral molecule; halogens count as H, P as N, S as O.
  const rdbe = c => (c.C || 0) - ((c.H || 0) + (c.F || 0) + (c.Cl || 0) + (c.Br || 0) + (c.I || 0)) / 2 + ((c.N || 0) + (c.P || 0)) / 2 + 1;

  // Default tolerance: for a molecular weight, one unit of its last decimal place and at least 0.02 g/mol, because
  // quoted weights are often truncated and tables use slightly different atomic weights (reserpine: 608.68 vs 608.69).
  // 5 ppm for exact masses; 0 for nominal masses.
  function defaultTolerance(text, mode) {
    if (mode === "nominal") return 0;
    const value = Number(text);
    if (mode !== "average") return Math.max(value * 5e-6, 0.0005);
    const decimals = (String(text).split(".")[1] || "").length;
    return Math.max(Math.pow(10, -decimals), 0.02);
  }

  function candidates({value, mode = "average", tolerance, elements = ["C", "H", "N", "O", "S"], range = "common", maxResults = 5000}) {
    const spec = MODES[mode];
    if (!spec) throw new Error("Unknown mass type.");
    if (!Number.isFinite(value) || value <= 0) throw new Error("Enter a positive mass.");
    const target = value + (spec.shift || 0), table = spec.table;
    const tol = tolerance === undefined ? defaultTolerance(String(value), mode) : tolerance;
    const limits = (LIMITS.find(([top]) => target < top) || LIMITS[LIMITS.length - 1])[1];
    const ratios = RATIOS[range] || RATIOS.common;
    const heavy = ["Br", "I", "Cl", "S", "P", "F", "O", "N"].filter(e => elements.includes(e));
    const out = [];
    let truncated = false;
    const c = {};
    function finish(rest) {
      // Carbon then hydrogen. Remaining mass rest must be C*mC + H*mH within the tolerance.
      const cMax = Math.min(limits.C, Math.floor((rest + tol) / table.C));
      for (let C = 1; C <= cMax; C++) {
        const left = rest - C * table.C;
        const hLow = Math.max(0, Math.ceil((left - tol) / table.H - 1e-9)), hHigh = Math.min(limits.H, Math.floor((left + tol) / table.H + 1e-9));
        for (let H = hLow; H <= hHigh; H++) {
          c.C = C; c.H = H;
          const f = {...c};
          const r = rdbe(f);
          if (r < 0 || r !== Math.floor(r)) continue; // LEWIS/SENIOR for a neutral even-electron molecule
          if (H / C < ratios.H[0] || H / C > ratios.H[1]) continue;
          let ok = true;
          for (const e of heavy) if (f[e] && f[e] / C > ratios[e][1]) { ok = false; break; }
          if (!ok) continue;
          // SENIOR: valence sum at least 2(atoms - 1), so the atoms can form one connected molecule.
          let atoms = 0, valence = 0;
          for (const [e, n] of Object.entries(f)) { atoms += n; valence += VALENCE[e] * n; }
          if (valence < 2 * (atoms - 1)) continue;
          const mass = massOf(f, table);
          if (Math.abs(mass - target) > tol + 1e-9) continue;
          for (const e of Object.keys(f)) if (!f[e]) delete f[e];
          out.push({formula: formulaText(f), counts: f, mass, error: mass - target, rdbe: r,
            solver: Object.keys(f).every(e => SOLVER_ELEMENTS.has(e))});
          if (out.length >= maxResults) { truncated = true; return true; }
        }
      }
      return false;
    }
    (function walk(i, rest) {
      if (i === heavy.length) return finish(rest);
      const e = heavy[i], top = Math.min(limits[e], Math.floor((rest + tol) / table[e]));
      for (let n = 0; n <= top; n++) { c[e] = n; if (walk(i + 1, rest - n * table[e])) return true; }
      c[e] = 0;
      return false;
    })(0, target);
    out.sort((a, b) => Math.abs(a.error) - Math.abs(b.error) || a.formula.localeCompare(b.formula));
    return {target, tolerance: tol, mode, range, elements, list: out, truncated};
  }

  // ---- yes/no questions -------------------------------------------------------------------------------------------
  // Each question is safe to answer from ordinary spectra: a "yes" never claims more than the spectrum shows.
  // test(candidate) says whether the candidate is consistent with "yes".
  function questionsFor(list, asked = new Set()) {
    const qs = [];
    const counts = e => list.map(x => x.counts[e] || 0);
    const split = test => { const y = list.filter(test).length; return Math.min(y, list.length - y); };
    const add = q => { if (!asked.has(q.id)) { const s = split(q.test); if (s > 0) qs.push({...q, score: s}); } };
    add({id: "has:N", text: "Does the compound contain nitrogen?", help: "For example from IR N–H, an amide or amine carbon in 13C, or an odd nominal mass (nitrogen rule).", test: x => (x.counts.N || 0) > 0});
    add({id: "has:S", text: "Does the mass spectrum show an M+2 peak of about 4–5% of M (sulfur)?", help: "34S gives a small M+2 peak; one S adds about 4.4%.", test: x => (x.counts.S || 0) > 0});
    add({id: "has:Cl", text: "Does the mass spectrum show an M+2 peak about one third of M (chlorine)?", help: "35Cl and 37Cl give a 3:1 pair.", test: x => (x.counts.Cl || 0) > 0});
    add({id: "has:Br", text: "Does the mass spectrum show M and M+2 peaks of nearly equal height (bromine)?", help: "79Br and 81Br give a 1:1 pair.", test: x => (x.counts.Br || 0) > 0});
    add({id: "has:P", text: "Is phosphorus present (for example a 31P NMR signal)?", test: x => (x.counts.P || 0) > 0});
    add({id: "has:F", text: "Is fluorine present (for example C–F splitting in 13C or a 19F signal)?", test: x => (x.counts.F || 0) > 0});
    // Thresholds at the median split the list best. Lines and integrals give lower bounds only.
    const median = arr => { const s = [...arr].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
    const cMid = median(counts("C"));
    if (cMid > 1) add({oneSided: true, id: `c>=${cMid}`, text: `Does the 13C spectrum show at least ${cMid} distinct lines?`, help: "Each line is at least one carbon, so this only ever rules out formulas with fewer carbons. If symmetry could merge lines, answer Not sure.", test: x => x.counts.C >= cMid});
    const hMid = median(counts("H"));
    if (hMid > 1) add({oneSided: true, id: `h>=${hMid}`, text: `Do the 1H integrals add up to at least ${hMid} H?`, help: "Use the integral scale where the smallest clean signal is a whole number. Exchangeable OH or NH may be missing, so this is a lower bound.", test: x => x.counts.H >= hMid});
    // Natural-abundance M+1: about 1.08% per C, 0.37% per N, 0.04% per O, 0.79% per S, 0.015% per H.
    const m1 = x => 1.08 * x.counts.C + 0.015 * (x.counts.H || 0) + 0.37 * (x.counts.N || 0) + 0.04 * (x.counts.O || 0) + 0.79 * (x.counts.S || 0);
    const m1Mid = median(list.map(m1));
    if (list.length > 1) add({id: `m1<${m1Mid.toFixed(0)}`, text: `Is the M+1 peak smaller than ${m1Mid.toFixed(0)}% of the M peak?`, help: "Each carbon adds about 1.1% to M+1. Use a clean, unsaturated molecular-ion cluster; answer Not sure if M+H or fragments overlap.", test: x => m1(x) < Math.round(m1Mid)});
    const oMid = median(counts("O"));
    if (oMid > 0) add({oneSided: true, id: `o>=${oMid}`, text: `Do you count at least ${oMid} oxygen-bearing groups (C=O, C–O, OH, OMe)?`, help: "Count each oxygen once: an ester counts as 2.", test: x => (x.counts.O || 0) >= oMid});
    return qs.sort((a, b) => b.score - a.score);
  }
  function narrow(list, question, answer) {
    if (answer === "yes") return list.filter(question.test);
    // A lower bound answered "no" proves nothing: fewer lines or a smaller integral can come from overlap.
    if (answer === "no" && !question.oneSided) return list.filter(x => !question.test(x));
    return list;
  }

  const api = {candidates, questionsFor, narrow, parse, rdbe, formulaText, defaultTolerance, MODES, MONO, AVG, LIMITS, RATIOS};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SpecTreeFormulas = api;
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// The lesson on the way up: what spectroscopy is, then caffeine's four spectra with their key features numbered.
// Each plot marks a feature with a number, and the list under the plot explains it.
{
  const $ = id => document.getElementById(id);
  const W = 380, H = 168, L = 14, R = 14, T = 22, B = 34;
  const INK = "#17383a", GRID = "#e4ece9", AXIS = "#9fb3b0", NOTE = "#6a8284";

  // Caffeine's stored readings from the library (simulated).
  const MS = [[26, 19.6], [28, 13.2], [29, 11.1], [55, 6.6], [57, 8.9], [58, 6.8], [69, 6.5], [80, 15], [81, 9.4], [82, 6.7], [85, 9.5], [95, 5.7], [107, 23], [108, 25.7], [109, 100], [110, 62.8], [112, 7], [122, 21.6], [135, 11.7], [136, 40.9], [137, 89.4], [138, 69.8], [139, 27.1], [140, 36.4], [151, 7.6], [153, 7.6], [164, 9.3], [165, 52.3], [166, 70], [167, 46.4], [168, 15.5], [178, 17.9], [179, 27.8], [192, 5.5], [193, 16.5], [194, 51.2], [195, 5.8]];
  const H1 = [[3.31, 3], [3.68, 3], [4.1, 3], [7.26, 1]];
  const C13 = [27.7, 29.1, 33.1, 105.6, 140.9, 148, 157.1];
  // Infrared is not stored as a curve, so this one is drawn from caffeine's typical bands: [cm-1, depth, width].
  const IR = [[3112, .12, 22], [2955, .16, 30], [1700, .78, 16], [1659, .86, 15], [1548, .46, 12], [1485, .34, 9], [1455, .28, 8], [1358, .3, 9], [1287, .34, 9], [1240, .44, 10], [1026, .22, 9], [974, .2, 7], [861, .14, 8], [745, .46, 9], [610, .22, 9]];

  // u maps a value to 0..1 across the plot; it defaults to a straight scale.
  const frame = (min, max, reversed, ticks, label, u = v => (reversed ? max - v : v - min) / (max - min)) => {
    const x = v => L + u(v) * (W - L - R);
    let s = ticks.map(v => `<path d="M${x(v).toFixed(1)} ${T}V${H - B}" stroke="${GRID}"/><text x="${x(v).toFixed(1)}" y="${H - B + 16}" text-anchor="middle" font-size="12" fill="${NOTE}">${v}</text>`).join("");
    s += `<path d="M${L} ${H - B}H${W - R}" stroke="${AXIS}" stroke-width="1.5"/><text x="${W - R}" y="${H - 3}" text-anchor="end" font-size="12" fill="${NOTE}">${label}</text>`;
    return {x, s};
  };
  const y = v => H - B - v * (H - T - B);
  // A shaded range across the plot, with its name at the top.
  const band = (x, a, b, name, fill) => `<rect x="${Math.min(x(a), x(b)).toFixed(1)}" y="${T - 14}" width="${Math.abs(x(b) - x(a)).toFixed(1)}" height="${H - B - T + 14}" fill="${fill}" rx="4"/>` +
    (name ? `<text x="${((x(a) + x(b)) / 2).toFixed(1)}" y="${T - 3}" text-anchor="middle" font-size="11" font-weight="800" fill="${NOTE}">${name}</text>` : "");
  // A numbered marker that matches the numbered list under the plot.
  const mark = (cx, cy, n) => `<g><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="10" fill="${INK}"/><text x="${cx.toFixed(1)}" y="${(cy + 4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff7e6">${n}</text></g>`;
  const label = (cx, cy, text, color = INK) => `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="${color}">${text}</text>`;
  const plot = (id, body, title, h = H) => {
    const el = $(id); if (!el) return;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}" font-family="Nunito,sans-serif"><title>${title}</title>${body}</svg>`;
  };

  { // Mass spectrum
    const color = "#c2440c", f = frame(0, 210, false, [0, 50, 100, 150, 200], "m/z (mass ÷ charge)");
    let s = f.s + MS.map(([m, i]) => `<path d="M${f.x(m).toFixed(1)} ${y(0)}V${y(i / 100).toFixed(1)}" stroke="${color}" stroke-width="2"/>`).join("");
    s += label(f.x(194), y(.512) - 6, "194") + label(f.x(137), y(.894) - 6, "137") + label(f.x(109), y(1) - 6, "109");
    s += mark(f.x(194) - 11, y(.512) - 30, 1) + mark(f.x(194) + 11, y(.512) - 30, 2) + mark(f.x(123), y(.6), 3);
    plot("plot-ms", s, "Caffeine's simulated mass spectrum, with the molecular ion at m/z 194");
  }
  { // Infrared
    // As on most printed IR spectra, the busy range below 2000 cm⁻¹ is drawn wider.
    const color = "#2e7d6b", f = frame(500, 4000, true, [4000, 3000, 2000, 1500, 1000, 500], "wavenumber (cm⁻¹)", v => v > 2000 ? (4000 - v) / 2000 * .4 : .4 + (2000 - v) / 1500 * .6);
    const t = v => { let a = 0; for (const [c, d, w] of IR) a += d * Math.exp(-((v - c) ** 2) / (2 * w * w)); return .94 - .9 * Math.min(.97, a); };
    let d = ""; for (let v = 4000; v >= 500; v -= 4) d += `${d ? "L" : "M"}${f.x(v).toFixed(1)} ${y(t(v)).toFixed(1)}`;
    let s = band(f.x, 3200, 3550, "O–H, N–H", "#f3ead6") + band(f.x, 1500, 500, "fingerprint", "#eef3ef") + f.s;
    s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    s += mark(f.x(3375), y(.55), 1) + mark(f.x(3030), y(.6), 2) + mark(f.x(1790), y(.3), 3);
    plot("plot-ir", s, "Sketch of caffeine's infrared spectrum: no O–H or N–H band, weak C–H bands and two strong C=O bands near 1700 cm⁻¹");
  }
  { // Carbon NMR
    const color = "#7a4a9e", f = frame(0, 220, true, [200, 150, 100, 50, 0], "chemical shift δ (ppm)");
    let s = band(f.x, 0, 50, "alkyl C", "#f1ebf6") + band(f.x, 100, 160, "ring and C=N", "#f1ebf6") + band(f.x, 160, 220, "other C=O", "#f6f2f9") + f.s;
    s += C13.map(c => `<path d="M${f.x(c).toFixed(1)} ${y(0)}V${y(.72)}" stroke="${color}" stroke-width="2.4"/>`).join("");
    s += mark(f.x(30.4), y(.72) - 16, 1) + mark(f.x(131), y(.72) - 16, 2) + mark(f.x(190), y(.4), 3);
    plot("plot-c13", s, "Caffeine's simulated carbon NMR: three peaks near 30 ppm and four between 105 and 157 ppm");
  }
  { // Proton NMR
    const color = "#1b6ca8", f = frame(0, 10, true, [10, 8, 6, 4, 2, 0], "chemical shift δ (ppm)");
    let s = band(f.x, 6.5, 8.5, "aromatic H", "#e8f1f8") + band(f.x, 0, 2, "plain alkyl H", "#f0f4f7") + f.s;
    s += H1.map(([d, n]) => `<path d="M${f.x(d).toFixed(1)} ${y(0)}V${y(n / 3 * .78).toFixed(1)}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`).join("");
    s += label(f.x(3.7), y(.78) - 6, "3H each", color) + label(f.x(7.26), y(.26) - 6, "1H", color);
    s += mark(f.x(3.7), y(.78) - 30, 1) + mark(f.x(7.26) + 22, y(.18), 2) + mark(f.x(1), y(.3), 3);
    plot("plot-h1", s, "Caffeine's simulated proton NMR: three 3H singlets between 3.3 and 4.1 ppm and one 1H singlet at 7.3 ppm");
  }
  { // What spectroscopy is: energy goes in, the molecule answers, and the answer is plotted.
    const s = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 46c6-12 12-12 18 0s12 12 18 0 12-12 18 0 12 12 18 0" stroke="#f28c28" stroke-width="4"/><path d="M84 46h14m-7-7 8 7-8 7" stroke="#f28c28" stroke-width="4"/>
      <circle cx="146" cy="46" r="27" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M132 52l8-14 12 0 8 14-8 9h-12z" stroke="${INK}" stroke-width="2.6"/>
      <path d="M180 46h30m-7-7 8 7-8 7" stroke="${INK}" stroke-width="3"/>
      <path d="M232 70H370" stroke="${AXIS}" stroke-width="2"/><path d="M236 66c20 0 24-2 30-2 4 0 5-34 8-34 3 0 4 34 8 34 18 0 20-2 26-2 3 0 4-20 6-20s3 20 6 20c16 0 30 2 46 2" stroke="#1b6ca8" stroke-width="3"/></g>
      ${label(46, 82, "energy in", NOTE)}${label(146, 90, "molecule", NOTE)}${label(301, 88, "spectrum", NOTE)}`;
    plot("plot-what", s, "Energy goes into a molecule, and its response is plotted as a spectrum", 96);
  }
}

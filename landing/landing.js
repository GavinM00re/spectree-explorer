"use strict";
{
  const art = window.SpecTreeClimbArt, $ = id => document.getElementById(id);
  const APP = "v7_map/identification.html";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const N = 105328, LAST = 5;
  const LEVELS = ["Forest floor", "Understory", "Canopy", "Treetops", "Above the trees", "Clouds"];
  // Scene height at each level, and the dip in the treetops where the climber slips.
  const PATH = [[0, 2760], [1, 2230], [2, 1700], [3, 1180], [4, 700], [5, 270]];
  const DROP = [[3.02, 0], [3.14, 170], [3.28, 170], [3.6, 0]];
  // Height is 1 - ln(compounds left) / ln(N), the same measure the app uses.
  const HEIGHT = [[0, 0], [1, .28], [2, .52], [2.85, .812], [3.02, .812], [3.14, .669], [3.28, .669], [3.6, .82], [4, .93], [4.8, 1], [5, 1]];
  const SWING = [[0, 0], [1, .28], [2, .52], [3, .8], [4, .93], [4.8, 1], [5, 1]];
  const along = (points, t) => {
    if (t <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) if (t <= points[i][0]) {
      const [a, u] = points[i - 1], [b, v] = points[i];
      return u + (v - u) * (t - a) / (b - a);
    }
    return points[points.length - 1][1];
  };
  const svg = (inner, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`;

  // Rainforest molecules met on the way up. Each one is in the library and its guided climb finds it.
  const leaf = (x, y, r, c) => `<path transform="translate(${x} ${y}) rotate(${r})" fill="${c}" d="M0 0C14-16 40-16 54 0 40 16 14 16 0 0Z"/>`;
  const FINDS = [
    {cid: 969516, name: "Curcumin", text: "Makes turmeric root yellow", side: -1, art:
      `${leaf(62, 52, -115, "#58c472")}${leaf(68, 50, -60, "#2f9e58")}<g fill="#d98a2b"><rect x="20" y="60" width="92" height="34" rx="17"/><rect x="28" y="72" width="26" height="46" rx="13" transform="rotate(18 41 95)"/><rect x="74" y="70" width="25" height="48" rx="12" transform="rotate(-20 86 94)"/></g><circle cx="108" cy="77" r="13" fill="#ffc53d"/><g stroke="#b56d1c" stroke-width="3" stroke-linecap="round"><path d="M46 62v12M64 61v10M80 62v12"/></g>`},
    {cid: 1548943, name: "Capsaicin", text: "Chilli heat. Birds can’t feel it", side: 1, art:
      `<path d="M62 30C58 16 66 8 78 8" fill="none" stroke="#2e8b57" stroke-width="8" stroke-linecap="round"/><path d="M40 36C38 74 62 112 106 118 92 100 90 70 88 38Z" fill="#e23b2e"/><path d="M50 44C50 68 60 88 74 100" fill="none" stroke="#ff8a75" stroke-width="7" stroke-linecap="round"/><path d="M36 40C40 24 88 24 92 42 82 36 76 48 66 40 56 48 46 36 36 40Z" fill="#3aa861"/>`},
    {cid: 6452133, name: "Glucovanillin", text: "Turns into vanilla flavour as the pods cure", side: -1, art:
      `<g stroke="#4b7d2c" stroke-width="10" stroke-linecap="round" fill="none"><path d="M52 66C44 88 44 104 48 122"/><path d="M66 68C66 90 68 106 74 120"/></g><g fill="#fff2b8">${[0, 72, 144, 216, 288].map(r => `<path transform="translate(62 52) rotate(${r})" d="M0 0C-16-16-12-42 0-48 12-42 16-16 0 0Z"/>`).join("")}</g><circle cx="62" cy="52" r="13" fill="#f5b82e"/><circle cx="62" cy="54" r="6" fill="#d98a2b"/>`},
    {cid: 101744, name: "Cinchonidine", text: "From cinchona bark, the source of quinine", side: 1, art:
      `<rect x="38" y="16" width="54" height="104" rx="12" fill="#8a4a2c"/><path d="M50 16h16v104H50z" fill="#a35c39"/><path d="M72 40c16 2 24 12 22 34-2 14-10 20-20 20Z" fill="#f0b98a"/><g stroke="#64331d" stroke-width="4" stroke-linecap="round"><path d="M46 36v14M58 62v16M46 90v12"/></g>${leaf(90, 40, -40, "#3aa861")}`},
    {cid: 14896, name: "Beta-pinene", text: "A scent trees release into the air", side: -1, art:
      `<path d="M65 4 98 52H82L108 92H22L48 52H32Z" fill="#2e8b57"/><path d="M65 4 98 52H82L108 92H65Z" fill="#24734a"/><rect x="57" y="90" width="16" height="26" rx="5" fill="#6b3a24"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M4 40c10-10 18 8 28-2M98 28c10-10 16 8 28-2M2 70c8-8 12 5 20-2"/></g>`}
  ];

  $("scene").innerHTML = ["sky", "far", "main", "fore"].map(k => `<div class="layer" data-k="${k}">${svg(art[k] + (k === "main" ? `<path d="M-900 2990H2300V3700H-900Z" fill="#17302f"/>` : ""), "0 0 1400 3000")}</div>`).join("");
  const layers = [...document.querySelectorAll(".layer")], main = layers[2];
  const ou = document.createElement("div"); ou.id = "ou"; main.append(ou);

  // Signs sit above the scene so that they can be read and clicked; they track the tree in screen space.
  const signs = FINDS.map(f => {
    const a = document.createElement("a");
    a.className = "sign"; a.href = `${APP}?mode=guided&cid=${f.cid}`; a.style.position = "fixed"; a.style.zIndex = 2;
    a.innerHTML = `${svg(f.art, "0 0 130 130")}<span><b>${f.name}</b>${f.text}<u>Climb to it</u></span>`;
    a.querySelector("svg").setAttribute("aria-hidden", "true");
    return a;
  });
  const stops = [...document.querySelectorAll(".stop")];
  stops.forEach((s, i) => { if (signs[i]) s.after(signs[i]); });

  let pose = "";
  const setPose = p => { if (p !== pose) { pose = p; for (const e of ou.children) e.classList.toggle("on", e.dataset.p === p); } };
  // A gibbon rules compounds out for good; an orangutan weighs every answer. The app reads the same choice.
  const KINDS = {gibbon: ["Gibbon", "Fast. Never looks back, so it is wrong more often.", "lar"], orangutan: ["Orangutan", "Slower but smarter. It reconsiders.", "valentino"]};
  const store = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* storage is optional */ } return null; };
  let quick = false;
  function setClimber(key) {
    quick = art.kinds.gibbon.includes(key);
    ou.innerHTML = Object.entries(art.spr[key]).map(([p, s]) => svg(s, "-40 -70 480 530").replace("<svg", `<svg data-p="${p}"`)).join("");
    const p = pose; pose = ""; setPose(p || "idle");
    store("spectree-climber", key);
  }
  const saved = store("spectree-climber"), picked = KINDS[store("spectree-kind")] ? store("spectree-kind") : null;
  const face = k => svg(art.spr[k].idle, "65 15 270 270");
  $("kinds").insertAdjacentHTML("beforeend", Object.entries(KINDS).map(([k, [n, line, who]]) =>
    `<label><input type="radio" name="kind" value="${k}"${k === picked ? " checked" : ""}><span><i>${face(who)}</i><b>${n}</b><em>${line}</em></span></label>`).join(""));
  function setKind(kind, who) {
    $("cast").hidden = art.kinds[kind].length < 2;  // nothing to pick when there is only one
    $("cast").innerHTML = art.kinds[kind].map(k => `<label><input type="radio" name="climber" value="${k}"${k === who ? " checked" : ""}><i>${face(k)}</i>${art.names[k]}</label>`).join("");
    setClimber(who);
  }
  $("kinds").onchange = e => { store("spectree-kind", e.target.value); setKind(e.target.value, KINDS[e.target.value][2]); draw(); };
  $("cast").onchange = e => setClimber(e.target.value);
  if (picked) setKind(picked, art.kinds[picked].includes(saved) ? saved : KINDS[picked][2]);
  else setClimber("valentino");

  $("rail").innerHTML = LEVELS.map((n, i) => `<button type="button" data-go="${i}" aria-label="${n}"><span>${n}</span></button>`).join("");
  const rail = [...$("rail").children];

  // Caffeine's stored readings from the library (simulated).
  const ms = [[28, 13], [55, 7], [80, 15], [109, 100], [110, 63], [122, 22], [136, 41], [137, 89], [138, 70], [165, 52], [166, 70], [167, 46], [179, 28], [194, 51]];
  const h1 = [[3.31, 3], [3.68, 3], [4.1, 3], [7.26, 1]], c13 = [27.7, 29.1, 33.1, 105.6, 140.9, 148, 157.1];
  const sticks = (list, c) => `<path d="M6 54H144" stroke="#9fb3b0" stroke-width="2"/>` + list.map(([x, y]) => `<path d="M${(8 + 134 * x).toFixed(1)} 54V${(54 - 44 * y).toFixed(1)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`).join("");
  $("spectra").innerHTML = [
    ["Mass spec", "How heavy it is, and how it breaks", sticks(ms.map(([x, y]) => [x / 210, y / 100]), "#c2440c")],
    ["Infrared", "Which bonds are inside", `<path d="M6 12C30 12 34 13 40 20 44 26 46 13 54 12H78C84 12 84 50 88 50 91 50 91 30 94 30 97 30 97 54 101 54 105 54 104 18 109 18 113 18 112 38 116 38 120 38 119 16 124 16 128 16 128 28 132 28 136 28 136 14 144 14" fill="none" stroke="#2e7d6b" stroke-width="3" stroke-linejoin="round"/>`],
    ["Proton NMR", "Where the hydrogens sit", sticks(h1.map(([d, n]) => [1 - d / 10, n / 3]), "#1b6ca8")],
    ["Carbon NMR", "How many kinds of carbon", sticks(c13.map(d => [1 - d / 200, .8]), "#7a4a9e")]
  ].map(([n, t, d]) => `<div><p><b>${n}</b>${t}</p>${svg(d, "0 0 150 62")}</div>`).join("");

  const run = [["Molecular ion, to the nearest 50?", "200", 28639], ["Carbon peaks at 0–50 ppm?", "3", 12022], ["Carbon peaks at 100–160 ppm?", "4", 6364], ["…seven questions later", "", 75], ["…five more", "", 1]];
  $("steps").innerHTML = run.map(([q, a, n]) => `<li><div class="q"><span>${q}</span><b>${a}</b></div><div class="bar"><i style="width:${(3 + 65 * Math.log(n) / Math.log(N)).toFixed(1)}%"></i>${n.toLocaleString("en-US")} left</div></li>`).join("")
    + `<li class="fine">Bars use a log scale.</li>`;

  { // Caffeine, drawn from its ring geometry.
    const P = {C5: [134.6, 80], C6: [100, 60], N1: [65.4, 80], C2: [65.4, 120], N3: [100, 140], C4: [134.6, 120], N7: [172.7, 67.6], C8: [196.2, 100], N9: [172.7, 132.4], O6: [100, 20], O2: [30.7, 140], M1: [30.7, 60], M3: [100, 180], M7: [185, 29.6]};
    const bond = (a, b, off = 0, trim = 0) => {
      let [x, y] = P[a], [u, v] = P[b]; const l = Math.hypot(u - x, v - y), dx = (u - x) / l, dy = (v - y) / l;
      return `<path d="M${(x - dy * off + dx * trim).toFixed(1)} ${(y + dx * off + dy * trim).toFixed(1)}L${(u - dy * off - dx * trim).toFixed(1)} ${(v + dx * off - dy * trim).toFixed(1)}"/>`;
    };
    const single = ["C5 C6", "C6 N1", "N1 C2", "C2 N3", "N3 C4", "C5 N7", "N7 C8", "N9 C4", "C4 C5", "C8 N9", "N1 M1", "N3 M3", "N7 M7"].map(s => bond(...s.split(" "))).join("");
    const dbl = bond("C6", "O6", 4) + bond("C6", "O6", -4) + bond("C2", "O2", 4) + bond("C2", "O2", -4) + bond("C4", "C5", 7, 6) + bond("C8", "N9", 7, 6);
    $("caf").innerHTML = `<g stroke="#17383a" stroke-width="4" stroke-linecap="round" fill="none">${single}${dbl}</g>` +
      Object.entries(P).filter(([k]) => /^[NO]/.test(k)).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff7e6"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="20" fill="${k[0] === "N" ? "#1b6ca8" : "#c2440c"}">${k[0]}</text>`).join("");
  }

  const root = document.documentElement, range = () => root.scrollHeight - innerHeight;
  const where = () => Math.max(0, Math.min(LAST, LAST * (1 - scrollY / Math.max(1, range()))));
  let t = 0, lastY = null, travelled = 0, rest = null;

  function show(el, distance, full, gone) {
    const o = Math.max(0, Math.min(1, (gone - Math.abs(distance)) / (gone - full)));
    el.style.opacity = o; el.style.visibility = o > 0 ? "visible" : "hidden";
    return o;
  }
  function restPose() {
    setPose(t > 4.75 ? "celebrate" : t < .25 ? "idle" : !quick && t > 3.08 && t < 3.34 ? "shrug" : "ask");
  }
  function draw() {
    const w = innerWidth, h = innerHeight, phone = w <= 760;
    const s = Math.max(h / (phone ? 1000 : 760), w / 1400);
    const base = along(PATH, t), y = base + (quick ? 0 : along(DROP, t)), half = h / 2 / s;
    let c = base + 110 + (h * .5 - h * (phone ? (h < 720 ? .22 : .3) : .58)) / s;
    if (!phone) c = Math.min(3040 - half, c);
    const trunk = phone ? w * .32 : w * .5, x = trunk - 700 * s;
    for (const l of layers) {
      const k = l.dataset.k, f = still.matches ? 1 : k === "far" ? art.FF : k === "fore" ? art.FG : 1;
      l.style.transform = `translate(${x}px,${h / 2 - c * f * s}px) scale(${s})`;
    }
    $("scene").style.background = t > 2.5 ? "#e6f3fb" : "#17302f";
    ou.style.top = `${y}px`;

    if (lastY !== null && Math.abs(y - lastY) > .5) {
      travelled += Math.abs(y - lastY);
      if (!quick && t > 3 && t < 3.16 && y > lastY) setPose("slip");
      else setPose(Math.floor((still.matches ? 0 : travelled) / 55) % 2 ? "climbB" : "climbA");
      clearTimeout(rest); rest = setTimeout(restPose, 180);
    }
    lastY = y;

    stops.forEach((el, i) => {
      const o = show(el, t - i, .26, .38);
      el.style.setProperty("--dy", still.matches ? "0px" : `${((t - i) * 90 * (o < 1 ? 1 : .5)).toFixed(1)}px`);
    });
    signs.forEach((el, i) => {
      show(el, t - i - .5, .13, .2);
      const sy = h / 2 + (along(PATH, i + .5) + 90 - c) * s;
      const sw = phone ? Math.min(180, w * .5) : 250, reach = Math.min(330 * s, w * .28);
      el.style.width = `${sw}px`;
      el.style.left = `${phone ? w - sw - 36 : trunk + FINDS[i].side * reach - sw / 2}px`;
      el.style.top = `${sy}px`; el.style.transform = "translateY(-50%)";
    });

    const left = Math.max(1, Math.round(Math.pow(N, 1 - along(quick ? SWING : HEIGHT, t))));
    $("left").textContent = left.toLocaleString("en-US");
    $("left-label").textContent = left === 1 ? "compound still fits" : "compounds still fit";
    const near = Math.round(t);
    rail.forEach((b, i) => i === near ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    document.body.classList.toggle("high", t > 2.7);
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; t = where(); draw(); }); } };
  const go = (level, jump) => scrollTo({top: range() * (1 - level / LAST), behavior: jump || still.matches ? "instant" : "smooth"});

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go]");
    if (b) { e.preventDefault(); go(+b.dataset.go); }
  });
  // The page starts at the bottom, so a first scroll down points back to the cue.
  addEventListener("wheel", e => {
    if (e.deltaY > 0 && t < .01) { $("up").classList.remove("nudge"); void $("up").offsetWidth; $("up").classList.add("nudge"); }
  }, {passive: true});
  addEventListener("scroll", queue, {passive: true});
  let size = innerHeight + "x" + innerWidth;
  addEventListener("resize", () => {
    const next = innerHeight + "x" + innerWidth;
    if (next !== size) { size = next; const keep = t; go(keep, true); t = keep; draw(); }
  });
  history.scrollRestoration = "manual";
  go(0, true); t = 0; draw(); setPose("idle");
  addEventListener("load", () => { if (t < .02) { go(0, true); queue(); } });
}

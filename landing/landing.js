"use strict";
{
  const art = window.SpecTreeClimbArt, $ = id => document.getElementById(id);
  const APP = "v7_map/identification.html";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const N = 105328, LAST = 9;
  // Scene height at each level, and the dip in the treetops where the climber slips.
  // The lesson (stops 1 to 5) and the method (6 to 9) share the climb from the forest floor to the clouds.
  const PATH = [[0, 2760], [1, 2466], [2, 2171], [3, 1877], [4, 1583], [5, 1293], [6, 1007], [7, 740], [8, 510], [9, 270]];
  const SLIP = 7, DROP = [[SLIP + .02, 0], [SLIP + .14, 170], [SLIP + .28, 170], [SLIP + .6, 0]];
  const SIGN_AT = [0, 5, 6, 7, 8]; // the gap after each of these stops holds a molecule sign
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
      `<g stroke="#4b7d2c" stroke-width="10" stroke-linecap="round" fill="none"><path d="M52 66C44 88 44 104 48 122"/><path d="M66 68C66 90 68 106 74 120"/></g><g transform="translate(62 50) scale(.98)">${art.flowers.vanilla}</g>`},
    {cid: 101744, name: "Cinchonidine", text: "From cinchona bark, the source of quinine", side: 1, art:
      `<rect x="38" y="16" width="54" height="104" rx="12" fill="#8a4a2c"/><path d="M50 16h16v104H50z" fill="#a35c39"/><path d="M72 40c16 2 24 12 22 34-2 14-10 20-20 20Z" fill="#f0b98a"/><g stroke="#64331d" stroke-width="4" stroke-linecap="round"><path d="M46 36v14M58 62v16M46 90v12"/></g>${leaf(90, 40, -40, "#3aa861")}`},
    {cid: 14896, name: "Beta-pinene", text: "A scent trees release into the air", side: -1, art:
      `<path d="M65 4 98 52H82L108 92H22L48 52H32Z" fill="#2e8b57"/><path d="M65 4 98 52H82L108 92H65Z" fill="#24734a"/><rect x="57" y="90" width="16" height="26" rx="5" fill="#6b3a24"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M4 40c10-10 18 8 28-2M98 28c10-10 16 8 28-2M2 70c8-8 12 5 20-2"/></g>`}
  ];

  $("scene").innerHTML = ["sky", "far", "main", "fore"].map(k => `<div class="layer" data-k="${k}">${svg(art[k] + (k === "main" ? `<path d="M-900 2990H2300V3700H-900Z" fill="#17302f"/>${art.turf}` : ""), "0 0 1400 3000")}</div>`).join("");
  const layers = [...document.querySelectorAll(".layer")], main = layers[2];
  if (art.sway) art.sway(main.querySelector("svg"));
  // The wings are clipped along the edges of the trunk, so a climber inside one looks as if it is behind the tree.
  const wings = ["left", "right"].map(side => { const w = document.createElement("div"); w.className = `wing ${side}`; main.append(w); return w; });
  const shade = document.createElement("div"); shade.className = "layer"; shade.dataset.k = "shade"; main.before(shade); layers.push(shade);
  if (window.SpecTreeBirds) window.SpecTreeBirds(main, still);

  // Signs sit above the scene so that they can be read and clicked; they track the tree in screen space.
  const signs = FINDS.map(f => {
    const a = document.createElement("a");
    a.className = "sign"; a.href = `${APP}?mode=guided&cid=${f.cid}`; a.style.position = "fixed"; a.style.zIndex = 2;
    a.innerHTML = `${svg(f.art, "0 0 130 130")}<span><b>${f.name}</b>${f.text}<u>Climb to it</u></span>`;
    a.querySelector("svg").setAttribute("aria-hidden", "true");
    return a;
  });
  const stops = [...document.querySelectorAll(".stop")];
  signs.forEach((a, i) => stops[SIGN_AT[i]].after(a));

  let ou = null, pose = "", quick = false;
  const setPose = p => { if (p !== pose) { pose = p; for (const e of ou.children) e.classList.toggle("on", e.dataset.p === p); } };
  // A gibbon rules compounds out for good; an orangutan weighs every answer. The app reads the same choice.
  const KINDS = {orangutan: ["Orangutan", "(Smarter, Recommended)", "valentino"], gibbon: ["Gibbon", "(Faster)", "lar"]}; // left to right
  const store = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* storage is optional */ } return null; };
  function dress(key) {
    ou = document.createElement("div"); ou.className = "ou";
    ou.innerHTML = Object.entries(art.spr[key]).map(([p, s]) => svg(s, "-40 -70 480 530").replace("<svg", `<svg data-p="${p}"`)).join("");
    quick = art.kinds.gibbon.includes(key); pose = ""; setPose("idle");
    return ou;
  }
  { // Nobody is on stage at first. Someone who scrolls up without choosing still gets a climber.
    const saved = store("spectree-climber");
    main.append(dress(art.spr[saved] ? saved : "valentino"));
  }

  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
  const tween = (ms, step) => new Promise(done => {
    if (still.matches) { step(1); done(); return; }
    const from = performance.now();
    requestAnimationFrame(function frame(now) {
      const u = Math.min(1, Math.max(0, now - from) / ms);
      step(u); if (u < 1) requestAnimationFrame(frame); else done();
    });
  });
  // Walk sideways with a waddle, in scene units from the middle of the trunk.
  const walk = (el, a, b, ms) => tween(ms, u => {
    const step = u < 1 ? Math.sin(u * ms / 75) : 0;
    el.style.transform = `translate(${(a + (b - a) * ease(u)).toFixed(1)}px,${(-Math.abs(step) * 7).toFixed(1)}px) rotate(${(step * 4).toFixed(1)}deg)`;
  });
  const aside = () => innerWidth <= 760 ? 160 : 195;
  const place = (el, x, y, rest = "") => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) ${rest}`; };
  // Beni rolls: one full turn about the middle of his body, 70 units above his feet.
  const roll = async (el, a, b, ms) => {
    el.classList.add("airborne");
    await tween(ms, u => {
      const e = ease(u), turn = Math.sign(b - a) * 360 * e;
      place(el, a + (b - a) * e, -70 - 6 * Math.abs(Math.sin(turn * Math.PI / 360)), `rotate(${turn.toFixed(1)}deg) translateY(70px)`);
    });
    place(el, b, 0); el.classList.remove("airborne");
  };
  // Cinta leaps, lands hard and squashes.
  const leap = async (el, a, b, ms, high) => {
    setPose("celebrate"); el.classList.add("airborne");
    await tween(ms, u => place(el, a + (b - a) * u, -4 * high * u * (1 - u), `rotate(${(Math.sign(b - a) * 9 * Math.sin(Math.PI * u)).toFixed(1)}deg)`));
    el.classList.remove("airborne"); setPose("idle");
    await tween(240, u => { const k = Math.sin(Math.PI * u); place(el, b, 0, `scale(${(1 + .16 * k).toFixed(3)},${(1 - .24 * k).toFixed(3)})`); });
  };
  // Valentino's face slides across his head, so he seems to look to one side and then the other.
  async function lookAround(el) {
    const skin = el.querySelector("[data-p=idle] path[fill='#4E3A34']"), face = document.createElementNS("http://www.w3.org/2000/svg", "g");
    let next = skin; skin.before(face);
    while (next) { const after = next.nextSibling; face.append(next); next = after; }
    const look = (from, to, ms) => tween(ms, u => { const at = from + (to - from) * ease(u); face.setAttribute("transform", `translate(${(at * 26).toFixed(1)} 0)`); place(el, -aside(), 0, `rotate(${(at * 3).toFixed(1)}deg)`); });
    for (const [from, to, ms] of [[0, -1, 260], [-1, -1, 420], [-1, 1, 420], [1, 1, 420], [1, 0, 220]]) if (wanted === shown) await look(from, to, ms);
    face.removeAttribute("transform");
    if (wanted === shown) { setPose("shrug"); await tween(520, () => {}); setPose("idle"); }
  }
  // Everyone comes out from behind the left of the trunk and ends up in front of it, each in their own way.
  const PACE = {lar: .65, meryl: 1.5};
  async function enter(el, key) {
    const pace = PACE[key] || 1, out = -aside();
    wings[0].append(el);
    if (key === "beni") await roll(el, 25, out, 900);
    else if (key === "cinta") await leap(el, 25, out, 430, 120);
    else await walk(el, 25, out, 950 * pace);
    if (key === "valentino") await lookAround(el);
    main.append(el);
    if (key === "beni") await roll(el, out, 0, 800);
    else if (key === "cinta") await leap(el, out, 0, 400, 90);
    else await walk(el, out, 0, 650 * pace);
    if (el !== ou || t > .05 || still.matches) return;
    setPose("celebrate"); setTimeout(() => { if (el === ou && pose === "celebrate" && t < .25) setPose("idle"); }, 900);
  }
  async function leave(el, key) {
    const go = key === "beni" ? roll : walk;
    await go(el, 0, aside(), 600);
    wings[1].append(el); await go(el, aside(), -25, 750);
    el.remove();
  }
  // The page scrolls only once someone has picked a climber or opened the introduction.
  const lock = on => document.documentElement.classList.toggle("locked", on), locked = () => document.documentElement.classList.contains("locked");
  lock(true);
  // One change at a time: a quick second choice waits its turn, and only the latest one counts.
  // Swaps happen on the forest floor: the page scrolls down first, and a climber left behind by a new scroll catches up after.
  let wanted = null, shown = null, moving = false, grounded = false, lag = 0;
  const FLOOR = along(PATH, 0);
  const comeDown = () => new Promise(done => {
    const limit = performance.now() + 1500;
    go(0);
    (function wait() { if (t < .005 || performance.now() > limit) done(); else requestAnimationFrame(wait); })();
  });
  // On the introduction nobody has chosen yet: the climber just walks in, and nothing is remembered for the app.
  async function callClimber(key, guest) {
    wanted = key;
    if (key) {
      if (!guest) { store("spectree-climber", key); store("spectree-kind", art.kinds.gibbon.includes(key) ? "gibbon" : "orangutan"); }
      document.body.classList.add("chosen"); lock(false);
    }
    if (moving) return;
    moving = true;
    while (shown !== wanted) {
      if (t > 0) { grounded = false; await comeDown(); }
      if (shown === wanted) break;
      grounded = true; draw();
      const old = ou, was = shown, first = !was; shown = wanted;
      if (first) old.remove(); else for (const e of old.children) e.classList.toggle("on", e.dataset.p === "idle");
      if (!wanted) { main.append(dress(was)); draw(); await leave(old, was); continue; } // back to the opening: nobody on stage
      const next = dress(shown);
      next.style.transform = "translate(25px)"; wings[0].append(next); draw();
      await Promise.all([first ? null : leave(old, was), enter(next, guest ? "" : shown)]);
    }
    moving = grounded = false;
    const behind = FLOOR - along(PATH, t) - (quick ? 0 : along(DROP, t));
    if (behind > 1) await tween(600, u => { lag = behind * (1 - ease(u)); draw(); });
  }

  // The opening: Start the climb, Yes or No, then the climbers, drawn as a small decision tree.
  const face = k => svg(art.spr[k].idle, "65 15 270 270"), body = document.body, begin = $("begin");
  $("two").innerHTML = Object.entries(KINDS).map(([k, [n, line, who]]) =>
    `<button type="button" data-kind="${k}" aria-pressed="false"><i>${face(who)}</i><b>${n}</b><em>${line}</em></button>`).join("");
  $("fan").innerHTML = art.kinds.orangutan.map(k => `<button type="button" data-who="${k}" aria-pressed="false"><i>${face(k)}</i><span>${art.names[k]}</span></button>`).join("");
  const [orangutan, gibbon] = $("two").children, faces = [...$("fan").children];
  let phase = "open", pan = 0, trunkEdge = 0;
  const press = (list, on) => { for (const b of list) b.setAttribute("aria-pressed", b === on); };
  const box = el => { // layout position inside the tree, whatever transforms are running
    let x = 0, y = 0; for (let e = el; e && e !== $("ask"); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return {x: x + el.offsetWidth / 2, top: y, bottom: y + el.offsetHeight, mid: y + el.offsetHeight / 2};
  };
  const grown = new Set();
  function twigs() {
    if (phase === "open") return;
    const b = box(begin), y = box($("yes")), n = box($("no")), h = box($("pick-title")), w = box($("who-title")), g = box(gibbon), o = box(orangutan);
    $("ready").style.setProperty("--lift", `${$("who").offsetTop - $("ready").offsetTop}px`); // a gibbon has no second row, so the buttons move up
    const link = (id, a, c, tone, on) => {
      if (!on) { grown.delete(id); return ""; }
      const fresh = !grown.has(id); grown.add(id);
      const m = (a.bottom + c.top) / 2;
      return `<path class="${tone}${fresh ? " grow" : ""}" pathLength="1" d="M${a.x} ${a.bottom + 3}C${a.x} ${m} ${c.x} ${m} ${c.x} ${c.top - 3}"/>`;
    };
    const picking = phase === "pick", fan = body.classList.contains("fanned");
    $("twigs").innerHTML = link("no", b, n, "dead", true) + link("yes", b, y, "live", true) + link("pick", y, h, "live", picking)
      + link("gibbon", h, g, "live", picking) + link("orangutan", h, o, "live", picking)
      + link("who", o, w, "live", fan) + faces.map(f => link(f.dataset.who, w, box(f), "live thin", fan)).join("");
  }
  const setPhase = p => { phase = p; body.dataset.phase = p; };
  let folding = false;
  setPhase("open");
  begin.onclick = () => {
    if (body.classList.contains("under")) return;
    if (phase !== "open" || folding) return;
    if (body.classList.contains("chosen")) { body.classList.remove("chosen"); callClimber(null); lock(true); go(0); } // the introduction's climber makes way for a real choice
    const label = begin.firstElementChild, was = label.getBoundingClientRect(), intro = $("intro"), at = intro.getBoundingClientRect();
    Object.assign(intro.style, {position: "fixed", left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`});
    document.body.append(intro); // fades where it stood while the hero is laid out again
    setPhase("split"); begin.tabIndex = -1;
    const now = label.getBoundingClientRect();
    if (!still.matches) {
      label.animate([{transform: `translate(${was.left - now.left}px,${was.top - now.top}px) scale(${was.width / now.width})`}, {transform: "none"}], {duration: 900, easing: "cubic-bezier(.3,.1,.2,1)"});
    }
    tween(1100, u => { pan = ease(u); draw(); });
    // Yes is already the answer: the branches grow, and its own branch goes straight on to the climbers.
    setTimeout(() => { body.classList.add("forked"); twigs(); }, still.matches ? 0 : 850);
    setTimeout(() => { setPhase("pick"); twigs(); orangutan.focus({preventScroll: true}); }, still.matches ? 0 : 1500);
  };
  // No folds the tree away from its tips to its root, then puts the opening back as it was.
  $("no").onclick = async () => {
    if (phase !== "pick" || folding) return;
    folding = true; for (const i of infos) i.open(false);
    body.classList.add("folding"); callClimber(null); go(0); lock(true);
    await tween(750, () => {});
    const label = begin.firstElementChild, was = label.getBoundingClientRect(), intro = $("intro");
    body.classList.remove("folding", "forked", "fanned", "choosing", "chosen", "solo");
    $("twigs").innerHTML = ""; grown.clear(); press([orangutan, gibbon, ...faces], null);
    intro.style.cssText = ""; $("hero").prepend(intro);
    setPhase("open"); begin.removeAttribute("tabindex"); begin.focus({preventScroll: true});
    if (!still.matches) {
      const now = label.getBoundingClientRect(), timing = {duration: 900, easing: "cubic-bezier(.3,.1,.2,1)"};
      label.animate([{transform: `translate(${was.left - now.left}px,${was.top - now.top}px) scale(${was.width / now.width})`}, {transform: "none"}], timing);
      begin.animate([{background: "transparent", color: "#fff7e6"}, {background: "transparent", color: "#fff7e6", offset: .6}, {}], timing); // the button forms around the words as they land
      intro.animate([{opacity: 0}, {opacity: 1}], {duration: 600, delay: 600, fill: "backwards"});
    }
    await tween(1100, u => { pan = 1 - ease(u); draw(); });
    folding = false;
  };
  gibbon.onclick = () => {
    press([gibbon, orangutan], gibbon); press(faces, null);
    body.classList.remove("fanned", "choosing"); body.classList.add("solo"); twigs(); callClimber(KINDS.gibbon[2]);
  };
  orangutan.onclick = () => {
    press([gibbon, orangutan], orangutan); body.classList.remove("solo");
    if (body.classList.contains("fanned")) return;
    body.classList.add("fanned", "choosing"); twigs();
    const from = box(orangutan);
    faces.forEach((f, i) => {
      const to = box(f);
      if (!still.matches) f.animate([{transform: `translate(${from.x - to.x}px,${from.mid - to.mid}px) scale(.3)`, opacity: 0}, {transform: "none", opacity: 1}], {duration: 520, delay: i * 70, fill: "backwards", easing: "cubic-bezier(.3,1.5,.5,1)"});
    });
    faces[0].focus({preventScroll: true});
  };
  $("fan").onclick = e => { const b = e.target.closest("button"); if (b) { press(faces, b); body.classList.remove("choosing"); callClimber(b.dataset.who); } };

  // Off to the app: the choices fade and the tree slides to where it stands there, so the jungle seems to be one place.
  // The browser then blends the two pages (@view-transition in landing.css and climb.css).
  $("ready").addEventListener("click", e => {
    const link = e.target.closest("a");
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches || body.classList.contains("leaving")) return;
    e.preventDefault(); for (const i of infos) i.open(false);
    body.classList.add("leaving");
    const w = innerWidth, panel = Math.min(470, w * .38) + 16, from = pan, to = w <= 760 ? pan : -panel / 2 / w / .18; // the panel's width in climb.css
    tween(750, u => { pan = from + (to - from) * ease(u); draw(); }).then(() => { location.href = link.href; });
  });
  addEventListener("pageshow", e => { if (e.persisted && body.classList.contains("leaving")) { body.classList.remove("leaving"); pan = 1; draw(); } }); // the Back button, with the page kept as it was

  // A button with a short explanation. Hovering shows it; a click or tap keeps it open.
  function explains(button, tip, show) {
    let pinned = false, timer = 0, shown = false;
    const open = on => {
      clearTimeout(timer); if (!on) pinned = false;
      if (on !== shown) { shown = on; show(on); button.setAttribute("aria-expanded", on); }
    };
    button.onclick = () => { const on = !pinned; open(on); pinned = on; };
    for (const el of [button, tip]) {
      // The mouse itself has to move: a button that slides under a resting cursor must not open.
      el.addEventListener("pointermove", e => { if (e.pointerType === "mouse") open(true); });
      el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !pinned) { clearTimeout(timer); timer = setTimeout(open, 400, false); } });
    }
    document.addEventListener("pointerdown", e => { if (!button.contains(e.target) && !tip.contains(e.target)) open(false); });
    return {button, tip, open};
  }
  const infos = [...document.querySelectorAll(".info")].map(button => {
    const tip = $(button.getAttribute("aria-controls")), row = button.parentNode;
    return explains(button, tip, on => {
      if (on) {
        // Beside the tree on a computer, as wide as the gap before the trunk allows; the upper, longer one may overlap the trunk, above the climber. On a phone it goes above the tree.
        const set = (name, px) => tip.style.setProperty(name, `${px.toFixed(1)}px`), b = button.getBoundingClientRect();
        set("--room", Math.max(row.id === "pick" ? 330 : 230, Math.min(340, trunkEdge - row.getBoundingClientRect().right - 30))); set("--over", row.offsetTop + 8);
        const r = tip.getBoundingClientRect();
        set("--x", b.x + b.width / 2 - r.x); set("--y", b.y + b.height / 2 - r.y); set("--stem", Math.max(0, r.x - b.right));
        for (const other of infos) if (other.button !== button) other.open(false);
      }
      row.classList.toggle("told", on);
    });
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") for (const {button, tip, open} of infos) { if (tip.contains(document.activeElement)) button.focus(); open(false); }
  });

  // Caffeine's stored readings from the library (simulated).
  const ms = [[28, 13], [55, 7], [80, 15], [109, 100], [110, 63], [122, 22], [136, 41], [137, 89], [138, 70], [165, 52], [166, 70], [167, 46], [179, 28], [194, 51]];
  const h1 = [[3.31, 3], [3.68, 3], [4.1, 3], [7.26, 1]], c13 = [27.7, 29.1, 33.1, 105.6, 140.9, 148, 157.1];
  const sticks = (list, c) => `<path d="M6 54H144" stroke="#9fb3b0" stroke-width="2"/>` + list.map(([x, y]) => `<path d="M${(8 + 134 * x).toFixed(1)} 54V${(54 - 44 * y).toFixed(1)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`).join("");
  $("spectra").innerHTML = [
    ["Mass spec", "How heavy it is, and how it breaks", sticks(ms.map(([x, y]) => [x / 210, y / 100]), "#c2440c")],
    ["Infrared", "Which bonds are inside", `<path d="M6 12C30 12 34 13 40 20 44 26 46 13 54 12H78C84 12 84 50 88 50 91 50 91 30 94 30 97 30 97 54 101 54 105 54 104 18 109 18 113 18 112 38 116 38 120 38 119 16 124 16 128 16 128 28 132 28 136 28 136 14 144 14" fill="none" stroke="#2e7d6b" stroke-width="3" stroke-linejoin="round"/>`],
    ["Carbon NMR", "How many kinds of carbon", sticks(c13.map(d => [1 - d / 200, .8]), "#7a4a9e")],
    ["Proton NMR", "Where the hydrogens sit", sticks(h1.map(([d, n]) => [1 - d / 10, n / 3]), "#1b6ca8")]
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

  const shadows = window.SpecTreeShadows(shade, main, still, art);
  const root = document.documentElement, range = () => root.scrollHeight - innerHeight;
  const where = () => Math.max(0, Math.min(LAST, LAST * (1 - scrollY / Math.max(1, range()))));
  const soil = document.createElement("div"); soil.className = "layer"; soil.dataset.k = "soil"; main.after(soil); layers.push(soil);
  const roots = window.SpecTreeRoots(soil, $("under"));
  let dig = 0, digging = false; // 0 on the surface, 1 among the roots
  let t = 0, lastY = null, travelled = 0, rest = null;

  function show(el, distance, full, gone) {
    const o = Math.max(0, Math.min(1, (gone - Math.abs(distance)) / (gone - full)));
    el.style.opacity = o; el.style.visibility = o > 0 ? "visible" : "hidden";
    return o;
  }
  function restPose() {
    setPose(t > LAST - .25 ? "celebrate" : t < .25 ? "idle" : !quick && t > SLIP + .08 && t < SLIP + .34 ? "shrug" : "ask");
  }
  const whole = px => Math.round(px * devicePixelRatio) / devicePixelRatio;
  function draw() {
    const w = innerWidth, h = innerHeight, phone = w <= 760;
    const near = Math.max(h / (phone ? 1000 : 760), w / 1400), back = phone ? .3 : 0, s = near * (1 - back * dig); // a phone steps back underground, to fit the roots
    const base = along(PATH, t), y = grounded ? FLOOR : base + (quick ? 0 : along(DROP, t)) + lag, half = h / 2 / s;
    let c = base + 110 + (h * .5 - h * (phone ? (h < 720 ? .22 : .3) : .58)) / s;
    if (!phone) c = Math.min(3040 - half, c);
    c += (roots.middle(half) - c) * dig;
    // The trunk makes room for the choices on the forest floor, then returns for the climb.
    const low = Math.max(0, 1 - t / .6), trunk = phone ? w * (.32 + .18 * low) : w * (.5 + .18 * pan * low), x = trunk - 700 * s;
    trunkEdge = trunk - 58 * s;
    for (const l of layers) {
      const k = l.dataset.k, f = still.matches ? 1 : k === "far" ? art.FF : k === "fore" ? art.FG : 1;
      // Whole screen pixels keep the sliding drawings sharp.
      l.style.transform = `translate(${whole(x)}px,${whole(h / 2 - c * f * s)}px) scale(${s})`;
    }
    $("scene").style.background = base < 1440 ? "#e6f3fb" : "#17302f"; // the sky shows behind the crown
    ou.style.top = `${y}px`; ou.style.opacity = shown || t > .3 ? 1 : 0;
    $("hint").style.left = `${trunk}px`;
    document.body.classList.toggle("hinting", phase === "open" && body.classList.contains("chosen") && t < .12 && !dig);
    document.body.classList.toggle("quiet", phase !== "open" && !folding && !shown && t < .25);
    shadows.place({w, h, s, x, top: c - half, phone, live: t < .9 && !dig});
    roots.place({w, h, s, deep: near * (1 - back), x, c, phone, dig});

    if (lastY !== null && Math.abs(y - lastY) > .5) {
      travelled += Math.abs(y - lastY);
      if (!quick && t > SLIP && t < SLIP + .16 && y > lastY) setPose("slip");
      else setPose(Math.floor((still.matches ? 0 : travelled) / 55) % 2 ? "climbB" : "climbA");
      clearTimeout(rest); rest = setTimeout(restPose, 180);
    }
    lastY = y;

    stops.forEach((el, i) => {
      const o = show(el, t - i, .26, .38);
      el.style.setProperty("--dy", still.matches ? "0px" : `${((t - i) * 90 * (o < 1 ? 1 : .5)).toFixed(1)}px`);
    });
    signs.forEach((el, i) => {
      const g = SIGN_AT[i]; show(el, t - g - .5, .13, .2);
      const sy = h / 2 + (along(PATH, g + .5) + 90 - c) * s;
      const sw = phone ? Math.min(180, w * .5) : 250, reach = Math.min(330 * s, w * .28);
      el.style.width = `${sw}px`;
      el.style.left = `${phone ? w - sw - 36 : trunk + FINDS[i].side * reach - sw / 2}px`;
      el.style.top = `${sy}px`; el.style.transform = "translateY(-50%)";
    });
    document.body.classList.toggle("high", base < 1336);
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; t = where(); draw(); }); } };
  const go = (level, jump) => scrollTo({top: range() * (1 - level / LAST), behavior: jump || locked() || still.matches ? "instant" : "smooth"});

  const nudge = el => { el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); };
  // Introduction skips the choices: a climber walks in, and a sign on the trunk says to scroll up. The page stays where it is.
  $("tour").onclick = () => {
    if (phase !== "open" || folding || digging || under()) return;
    const saved = store("spectree-climber"), key = wanted || (art.spr[saved] ? saved : "valentino");
    callClimber(key, true); nudge($("hint")); draw();
  };

  // More Info moves the view underground. The page itself does not scroll there.
  const under = () => body.classList.contains("under"), project = $("project");
  // Choosing it splits its root three ways. One of the three is open at a time, like the branches of a decision tree.
  const choices = [...document.querySelectorAll(".choice")];
  const tell = chosen => choices.forEach((c, i) => {
    c.setAttribute("aria-expanded", c === chosen); $(c.getAttribute("aria-controls")).classList.toggle("on", c === chosen);
    document.querySelectorAll(".forks path")[i].classList.toggle("on", c === chosen);
  });
  const split = on => { body.classList.toggle("split", on); project.setAttribute("aria-expanded", on); if (!on) tell(null); };
  project.onclick = () => split(!body.classList.contains("split"));
  for (const c of choices) c.onclick = () => tell(c.getAttribute("aria-expanded") === "true" ? null : c);
  async function moveTo(depth) {
    if (digging || dig === depth || (depth && phase !== "open")) return;
    digging = true; const from = dig;
    if (depth) { lock(true); go(0); body.classList.add("under"); } else split(false);
    await tween(1300, u => { dig = from + (depth - from) * ease(u); draw(); });
    if (!depth) { body.classList.remove("under"); lock(!body.classList.contains("chosen")); }
    digging = false; (depth ? project : $("dig")).focus({preventScroll: true});
  }
  $("dig").onclick = () => moveTo(1);
  $("surface").onclick = () => moveTo(0);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && under()) moveTo(0); });

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go]");
    if (b && under()) { e.preventDefault(); moveTo(0); return; }
    if (b) { e.preventDefault(); go(+b.dataset.go); }
  });
  // A scroll that goes nowhere points to what comes next.
  addEventListener("wheel", e => {
    if (under()) { if (e.deltaY < 0) moveTo(0); return; }
    if (t < .01 && (locked() || e.deltaY > 0)) {
      const cue = phase === "open" ? (locked() ? begin : $("hint")) : !locked() ? $("up") : body.classList.contains("fanned") ? $("who-title") : $("pick-title"); nudge(cue);
    }
  }, {passive: true});
  addEventListener("scroll", queue, {passive: true});
  let size = innerHeight + "x" + innerWidth;
  addEventListener("resize", () => {
    const next = innerHeight + "x" + innerWidth;
    if (next !== size) { size = next; for (const i of infos) i.open(false); const keep = t; go(keep, true); t = keep; draw(); twigs(); }
  });
  history.scrollRestoration = "manual";
  go(0, true); t = 0; draw(); setPose("idle");

  // "Learn more" and "About BOSF" open the same sheet over the page.
  const school = window.SpecTreeSchool($("school"), art, still);
  for (const el of [document.querySelector(".more"), $("bosf")]) el.addEventListener("click", school.open);
  addEventListener("load", () => { if (t < .02) { go(0, true); queue(); } });
  if (document.fonts) document.fonts.ready.then(twigs);
}

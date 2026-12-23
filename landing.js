(function () {
  "use strict";
  // Landing page: scrolling climbs the climber up the tree, from the forest floor (105,328 molecules) to the clouds (one).
  const art = window.SpecTreeClimbArt;
  const scene = document.getElementById("scene");
  if (!art || !scene) return;
  const N = 105328, QUESTIONS = 21, FLOOR_Y = 2760, TOP_Y = 300;
  const BANDS = [[0, "Forest floor"], [.25, "Understory"], [.45, "Canopy"], [.65, "Treetops"], [.85, "Above the trees"], [.985, "In the clouds"]];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const svg = (inner, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const box = "0 0 1400 3000";
  scene.innerHTML =
    `<div class="layer">${svg(art.sky, box)}</div><div class="layer">${svg(art.far, box)}</div>` +
    `<div class="layer">${svg(art.main, box)}<div class="ou"><div class="say"></div></div></div>` +
    `<div class="layer">${svg(art.fore, box)}</div>`;
  const [sky, far, main, fore] = scene.querySelectorAll(".layer");
  const ou = scene.querySelector(".ou"), say = scene.querySelector(".say");
  let climber = "valentino";
  try { const saved = localStorage.getItem("spectree-climber"); if (saved && art.spr[saved]) climber = saved; } catch (e) { /* optional */ }
  for (const [name, inner] of Object.entries(art.spr[climber])) {
    const holder = document.createElement("div");
    holder.innerHTML = svg(inner, "-40 -70 480 530");
    holder.firstChild.dataset.pose = name;
    ou.insertBefore(holder.firstChild, say);
  }
  const setPose = name => ou.querySelectorAll("svg").forEach(el => el.classList.toggle("on", el.dataset.pose === name));

  const band = document.getElementById("hud-band"), left = document.getElementById("hud-left"), asked = document.getElementById("hud-q"), dot = document.getElementById("meter-dot");
  let p = 0, lastToggleY = 0, step = 0, restTimer = null;
  const restPose = () => p < .02 ? "idle" : p > .97 ? "celebrate" : "ask";

  function draw() {
    const vw = window.innerWidth, vh = window.innerHeight, narrow = vw <= 760;
    const s = Math.max(vh / 820, vw / 1400);
    scene.style.setProperty("--s", s.toFixed(4));
    const y = FLOOR_Y + (TOP_Y - FLOOR_Y) * p;
    ou.style.top = `${y}px`;
    // On phones the cards cover the lower part of the screen, so keep the climber in the upper half.
    // Never look below the forest floor.
    const c = Math.min(y + 110 + (narrow ? vh * .18 / s : 0), 3010 - vh / 2 / s + (narrow ? vh * .32 / s : 0));
    const x = (narrow ? vw / 2 : vw * .33) - 700 * s;
    const at = f => `translate(${x}px,${vh / 2 - c * f * s}px) scale(${s})`;
    sky.style.transform = main.style.transform = at(1);
    far.style.transform = at(art.FF);
    fore.style.transform = at(art.FG);
    // Eased so the count falls slowly at first and fast near the top, like a real identification.
    const remaining = Math.max(1, Math.round(Math.exp(Math.log(N) * (1 - Math.pow(p, 1.5)))));
    left.textContent = remaining.toLocaleString("en-US");
    asked.textContent = String(Math.round(QUESTIONS * p));
    let name = BANDS[0][1];
    for (const [at0, label] of BANDS) if (p >= at0) name = label;
    band.textContent = name;
    dot.style.top = `${(1 - p) * 100}%`;
  }
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    draw();
    if (!reduce.matches && Math.abs(window.scrollY - lastToggleY) > 70) {
      lastToggleY = window.scrollY;
      setPose(++step % 2 ? "climbA" : "climbB");
    }
    cardsInView();
    clearTimeout(restTimer);
    restTimer = setTimeout(() => setPose(restPose()), reduce.matches ? 0 : 180);
  }
  window.addEventListener("scroll", onScroll, {passive: true});
  window.addEventListener("resize", onScroll);

  // Cards fade in as they arrive; the climber says the line of the card nearest the middle of the screen.
  const stations = Array.from(document.querySelectorAll(".station"));
  let saying = "";
  function cardsInView() {
    const vh = window.innerHeight;
    let best = null, bestGap = Infinity;
    for (const station of stations) {
      const r = station.querySelector(".card").getBoundingClientRect();
      if (r.top < vh * .9 && r.bottom > vh * .1) station.querySelector(".card").classList.add("in");
      const gap = Math.abs((r.top + r.bottom) / 2 - vh / 2);
      if (gap < bestGap) { bestGap = gap; best = station; }
    }
    const line = best && bestGap < vh * .45 ? best.dataset.say || "" : "";
    if (line !== saying) { saying = line; say.textContent = line; say.classList.toggle("show", Boolean(line)); }
  }

  setPose("idle");
  onScroll();
})();

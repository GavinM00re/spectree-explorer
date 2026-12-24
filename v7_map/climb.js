(function () {
  "use strict";
  // Jungle climb: the climber's height follows how far the model has narrowed the library.
  // height = 1 - ln(effective candidates) / ln(library size); the clouds are reserved for a confident stop.
  const CUT = [0, .25, .45, .65, .85, 1], YS = [2760, 2400, 1900, 1400, 900, 520], TOP_Y = 270, MOVE = 900;
  const BANDS = ["Forest floor", "Understory", "Canopy", "Treetops", "Above the trees"];
  const yOf = h => {
    h = Math.max(0, Math.min(1, h));
    for (let i = 0; i < 5; i++) if (h <= CUT[i + 1]) return YS[i] + (YS[i + 1] - YS[i]) * (h - CUT[i]) / (CUT[i + 1] - CUT[i]);
    return YS[5];
  };
  const bandOf = h => { for (let i = 4; i >= 0; i--) if (h >= CUT[i]) return i; return 0; };
  const svg = (inner, viewBox) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true" focusable="false">${inner}</svg>`;

  const ABOUT = {
    gibbon: {name: "Gibbon", line: "Fast. Trusts every answer and never looks back, so it is wrong more often.", face: "lar"},
    orangutan: {name: "Orangutan", line: "Slower but smarter. Weighs every answer and reconsiders the earlier ones.", face: "valentino"}
  };
  const store = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (error) { /* storage is optional */ } return null; };
  // The kind of climber the visitor has picked, or null if they have not picked one yet.
  const kind = () => { const saved = store("spectree-kind"); return ABOUT[saved] ? saved : null; };

  // Asks for a gibbon or an orangutan before the first climb.
  function choose(done) {
    const art = window.SpecTreeClimbArt, box = document.createElement("div");
    box.className = "climb-choose";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "climb-choose-title");
    box.innerHTML = `<div><h2 id="climb-choose-title">Who should climb?</h2><p>They read the same answers in different ways.</p><div class="climb-kinds">` +
      Object.entries(ABOUT).map(([key, a]) => `<button type="button" data-kind="${key}">${art ? svg(art.spr[a.face].idle, "0 -10 400 470") : ""}<strong>${a.name}</strong><span>${a.line}</span></button>`).join("") + `</div></div>`;
    const behind = [...document.body.children];
    behind.forEach(element => { element.inert = true; });
    document.body.append(box);
    box.onclick = event => {
      const button = event.target.closest("[data-kind]");
      if (!button) return;
      behind.forEach(element => { element.inert = false; });
      box.remove(); store("spectree-kind", button.dataset.kind); done(button.dataset.kind);
    };
    box.querySelector("button").focus();
  }

  function mount(root, {onKind} = {}) {
    const art = window.SpecTreeClimbArt;
    if (!root || !art) return null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    root.classList.add("climb");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Jungle climb: the climber's height shows how far the model has narrowed the library");
    const scene = "0 0 1400 3000";
    root.innerHTML =
      `<div class="climb-layer">${svg(art.sky, scene)}</div><div class="climb-layer">${svg(art.far, scene)}</div>` +
      `<div class="climb-layer">${svg(art.main + art.turf, scene)}<div class="climb-ou"><div class="climb-say" aria-hidden="true"></div></div></div>` +
      `<div class="climb-layer">${svg(art.fore, scene)}</div>` +
      `<div class="climb-hud" aria-live="polite"><strong></strong><span></span><span></span></div>` +
      `<label class="climb-pick">Climber <select aria-label="Choose a climber"></select></label>` +
      `<div class="climb-meter" aria-hidden="true"><div class="climb-dot"></div></div>`;
    const [sky, far, main, fore] = root.querySelectorAll(".climb-layer");
    if (art.sway) art.sway(main.querySelector("svg"));
    const ou = root.querySelector(".climb-ou"), say = root.querySelector(".climb-say"), dot = root.querySelector(".climb-dot");
    const [bandText, heightText, leftText] = root.querySelector(".climb-hud").children;
    const picker = root.querySelector("select");
    let s = .5, curY = YS[0], pose = "idle", timer = null, moveId = 0, sayTimer = null, species = "orangutan";
    const kindOf = key => art.kinds.gibbon.includes(key) ? "gibbon" : "orangutan";
    const time = () => species === "gibbon" ? MOVE * .55 : MOVE;

    function setPose(next) {
      pose = next;
      ou.querySelectorAll("svg").forEach(element => element.classList.toggle("on", element.dataset.pose === next));
    }
    function setClimber(key) {
      if (!art.spr[key]) key = "valentino";
      ou.querySelectorAll("svg").forEach(element => element.remove());
      for (const name of Object.keys(art.spr[key])) {
        const holder = document.createElement("div");
        holder.innerHTML = svg(art.spr[key][name], "-40 -70 480 530");
        holder.firstChild.dataset.pose = name;
        ou.insertBefore(holder.firstChild, say);
      }
      picker.value = key;
      species = kindOf(key);
      root.classList.toggle("quick", species === "gibbon");
      setPose(pose);
      store("spectree-climber", key);
    }
    function camera() {
      const width = root.clientWidth, height = root.clientHeight;
      if (!width || !height) return;
      // Keep the climber clear of a panel that floats over the scene (right-hand column, or a bottom sheet on phones).
      let insetRight = 0, insetBottom = 0;
      const avoid = document.querySelector("[data-climb-avoid]");
      if (avoid) {
        const a = avoid.getBoundingClientRect(), r = root.getBoundingClientRect();
        if (a.width && a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top) {
          if (a.width > r.width * .7) insetBottom = Math.max(0, r.bottom - a.top);
          else insetRight = Math.max(0, r.right - a.left);
        }
      }
      const freeWidth = width - insetRight, freeHeight = Math.max(120, height - insetBottom);
      s = Math.max(freeHeight / (freeHeight < 420 ? 560 : 760), width / 1400);
      root.style.setProperty("--s", s.toFixed(4));
      const half = freeHeight / 2 / s;
      const c = Math.max(-120 + half, Math.min(3040 - half, curY + 110 - half * .12));
      const x = freeWidth / 2 - 700 * s;
      const at = factor => `translate(${x}px,${freeHeight / 2 - c * factor * s}px) scale(${s})`;
      sky.style.transform = main.style.transform = at(1);
      far.style.transform = at(art.FF);
      fore.style.transform = at(art.FG);
    }
    function instantly(action) {
      root.classList.add("noanim"); action(); void root.offsetHeight;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("noanim")));
    }
    function speak(text, sticky) {
      clearTimeout(sayTimer);
      say.textContent = text || "";
      say.classList.toggle("show", Boolean(text));
      if (text && !sticky) sayTimer = setTimeout(() => say.classList.remove("show"), 3200);
    }
    function moveTo(y, endPose, style, after) {
      const id = ++moveId, dy = y - curY;
      clearInterval(timer);
      curY = y; ou.style.top = `${y}px`; camera();
      ou.classList.toggle("slipping", style === "slip" && dy > 8);
      if (Math.abs(dy) < 8 || reduce.matches) { setPose(endPose); if (after) after(); return; }
      say.classList.remove("show");
      if (style === "slip" && dy > 0) setPose("slip");
      else { let step = 0; setPose("climbA"); timer = setInterval(() => setPose(++step % 2 ? "climbB" : "climbA"), species === "gibbon" ? 120 : 170); }
      setTimeout(() => { if (id !== moveId) return; clearInterval(timer); setPose(endPose); if (after) after(); }, time() + 40);
    }
    // update({height, neff, phase, via, name}): phase is "ask", "top" (confident stop) or "stuck" (any other stop);
    // via is "start", "answer" or "back".
    function update(next) {
      const height = Math.max(0, Math.min(1, Number(next.height) || 0));
      const top = next.phase === "top";
      const y = top ? TOP_Y : yOf(height);
      const dropped = next.via === "answer" && y > curY + 8;
      bandText.textContent = top ? "Clouds" : BANDS[bandOf(height)];
      heightText.textContent = `Height ${Math.round(height * 100)}%`;
      leftText.textContent = next.neff < 1.5 ? "1 compound still fits" : `About ${Math.round(next.neff).toLocaleString("en-US")} compounds still fit`;
      dot.style.top = `${(y - TOP_Y) / (YS[0] - TOP_Y) * 100}%`;
      const endPose = top ? "celebrate" : next.phase === "stuck" ? "shrug" : next.via === "start" ? "idle" : "ask";
      const line = top ? (String(next.name).length <= 28 ? `${species === "gibbon" ? "I say" : "It’s"} ${next.name}!` : species === "gibbon" ? "Only one left!" : "I found it!") : next.phase === "stuck" ? "This is my best guess so far." : dropped ? "Whoa, that made me less sure!" : "";
      const finish = () => speak(line, next.phase !== "ask");
      if (next.via === "start") { speak(""); instantly(() => moveTo(y, endPose, "climb", finish)); }
      else moveTo(y, endPose, dropped ? "slip" : "climb", finish);
    }
    function think() { if (pose === "ask" || pose === "idle") setPose("think"); }

    // Switching between a gibbon and an orangutan also changes how the answers are used.
    function setKind(next) {
      const saved = store("spectree-climber");
      setClimber(art.kinds[next].includes(saved) ? saved : ABOUT[next].face);
    }
    for (const [key, about] of Object.entries(ABOUT)) {
      const group = document.createElement("optgroup"); group.label = `${about.name}s`;
      art.kinds[key].forEach(name => group.append(new Option(art.names[name], name)));
      picker.append(group);
    }
    picker.onchange = () => {
      const before = species;
      setClimber(picker.value); store("spectree-kind", species);
      if (species !== before && onKind) onKind(species);
    };
    // The same as choosing that kind in the picker.
    function pickKind(next) { if (next === species) return; setKind(next); store("spectree-kind", next); if (onKind) onKind(next); }
    setKind(kind() || "orangutan");
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => instantly(camera));
      observer.observe(root);
      const avoid = document.querySelector("[data-climb-avoid]");
      if (avoid) observer.observe(avoid);
    }
    window.addEventListener("resize", camera);
    instantly(camera);
    return {update, think, setClimber, setKind, pickKind, say: text => speak(text, true)};
  }
  window.SpecTreeClimb = {mount, choose, kind};
})();

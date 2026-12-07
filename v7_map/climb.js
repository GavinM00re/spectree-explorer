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

  function mount(root) {
    const art = window.SpecTreeClimbArt;
    if (!root || !art) return null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    root.classList.add("climb");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Jungle climb: the climber's height shows how far the model has narrowed the library");
    const scene = "0 0 1400 3000";
    root.innerHTML =
      `<div class="climb-layer">${svg(art.sky, scene)}</div><div class="climb-layer">${svg(art.far, scene)}</div>` +
      `<div class="climb-layer">${svg(art.main, scene)}<div class="climb-ou"><div class="climb-say" aria-hidden="true"></div></div></div>` +
      `<div class="climb-layer">${svg(art.fore, scene)}</div>` +
      `<div class="climb-hud" aria-live="polite"><strong></strong><span></span><span></span></div>` +
      `<label class="climb-pick">Climber <select aria-label="Choose a climber"></select></label>` +
      `<div class="climb-meter" aria-hidden="true"><div class="climb-dot"></div></div>`;
    const [sky, far, main, fore] = root.querySelectorAll(".climb-layer");
    const ou = root.querySelector(".climb-ou"), say = root.querySelector(".climb-say"), dot = root.querySelector(".climb-dot");
    const [bandText, heightText, leftText] = root.querySelector(".climb-hud").children;
    const picker = root.querySelector("select");
    let s = .5, curY = YS[0], pose = "idle", timer = null, moveId = 0, sayTimer = null;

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
      setPose(pose);
      try { localStorage.setItem("spectree-climber", key); } catch (error) { /* storage is optional */ }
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
      else { let step = 0; setPose("climbA"); timer = setInterval(() => setPose(++step % 2 ? "climbB" : "climbA"), 170); }
      setTimeout(() => { if (id !== moveId) return; clearInterval(timer); setPose(endPose); if (after) after(); }, MOVE + 40);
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
      const line = top ? (String(next.name).length <= 28 ? `It’s ${next.name}!` : "I found it!") : next.phase === "stuck" ? "This is my best guess so far." : dropped ? "Whoa, that made me less sure!" : "";
      const finish = () => speak(line, next.phase !== "ask");
      if (next.via === "start") { speak(""); instantly(() => moveTo(y, endPose, "climb", finish)); }
      else moveTo(y, endPose, dropped ? "slip" : "climb", finish);
    }
    function think() { if (pose === "ask" || pose === "idle") setPose("think"); }

    for (const [key, name] of Object.entries(art.names)) picker.add(new Option(name, key));
    picker.onchange = () => setClimber(picker.value);
    let saved = null;
    try { saved = localStorage.getItem("spectree-climber"); } catch (error) { /* storage is optional */ }
    setClimber(saved || "valentino");
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => instantly(camera));
      observer.observe(root);
      const avoid = document.querySelector("[data-climb-avoid]");
      if (avoid) observer.observe(avoid);
    }
    window.addEventListener("resize", camera);
    instantly(camera);
    return {update, think, setClimber, say: text => speak(text, true)};
  }
  window.SpecTreeClimb = {mount};
})();

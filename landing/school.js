"use strict";
// About Orangutan Jungle School, a sheet that slides up over the page. The page behind stays where it is.
window.SpecTreeSchool = (sheet, art, still) => {
  // The real photo on the back of each coin, shown with permission. A coin without an entry here stays on its drawing.
  const CREDIT = "© BOS Foundation", HASH = "#jungle-school";
  const PHOTOS = Object.fromEntries(["valentino", "beni", "alba", "cinta", "meryl"].map(k => [k, {src: `landing/photos/${k}.jpg`, credit: CREDIT}]));
  const FLIP = 700, HOLD = 2000, STEP = 350, WAIT = 750; // ms: one flip, time on the photo, delay from one coin to the next, time for the sheet to arrive
  const row = sheet.querySelector(".coins"), credit = sheet.querySelector(".credit"), name = k => art.names[k];
  row.innerHTML = art.kinds.orangutan.map(k => {
    const front = `<svg viewBox="65 15 270 270" aria-hidden="true">${art.spr[k].idle}</svg>`;
    const coin = PHOTOS[k]
      ? `<button class="coin" type="button" aria-pressed="false" aria-label="Show the real photo of ${name(k)}"><span class="disc">${front}<img alt=""></span></button>`
      : `<span class="coin"><span class="disc">${front}</span></span>`;
    return `<figure>${coin}<figcaption>${name(k)}</figcaption></figure>`;
  }).join("");
  const credits = [...new Set(Object.values(PHOTOS).map(p => p.credit).filter(Boolean))];
  credit.textContent = "Photos: " + credits.join(", "); credit.hidden = !credits.length;
  const coins = [...row.querySelectorAll("button")], shown = art.kinds.orangutan.filter(k => PHOTOS[k]);
  if (!matchMedia("(hover: hover)").matches) // touch screens: tap to flip, tap again to flip back
    for (const c of coins) c.addEventListener("click", () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"));

  let timers = [], visit = 0;
  function reset() { visit++; timers.forEach(clearTimeout); timers = []; for (const c of coins) { c.classList.remove("shown"); c.setAttribute("aria-pressed", "false"); } }
  // The coins turn to their photos one after another, wait, and turn back.
  async function flip() {
    reset(); const mine = visit;
    coins.forEach((c, i) => { const img = c.querySelector("img"); if (!img.src) img.src = PHOTOS[shown[i]].src; });
    if (still.matches) return;
    await Promise.all([new Promise(done => setTimeout(done, WAIT)), ...coins.map(c => c.querySelector("img").decode().catch(() => {}))]);
    if (mine !== visit) return;
    coins.forEach((c, i) => timers.push(setTimeout(() => c.classList.add("shown"), i * STEP), setTimeout(() => c.classList.remove("shown"), i * STEP + FLIP + HOLD)));
  }

  let going = false;
  function open() {
    if (sheet.open) return;
    sheet.showModal(); sheet.scrollTop = 0; holding(true); flip();
    // The browser's Back button closes the sheet instead of leaving the site.
    try { history.pushState({sheet: true}, "", HASH); } catch (e) { /* not allowed in some embedded views */ }
  }
  function hide() {
    if (!sheet.open || going) return;
    going = true; sheet.classList.add("going");
    setTimeout(() => { sheet.classList.remove("going"); sheet.close(); going = false; holding(false); reset(); }, still.matches ? 0 : 300);
  }
  function shut() {
    if (history.state && history.state.sheet) history.back(); // popstate hides it
    hide();
  }
  addEventListener("popstate", hide);
  sheet.addEventListener("cancel", e => { if (e.target === sheet) { e.preventDefault(); shut(); } });
  sheet.querySelector(".shut").addEventListener("click", shut);
  sheet.addEventListener("click", e => { if (e.target === sheet) shut(); }); // the blurred page around it
  // Scrolling over the blurred part does not move the page behind.
  const hold = e => { e.stopPropagation(); if (e.target === sheet || !sheet.contains(e.target)) e.preventDefault(); };
  const holding = on => { for (const type of ["wheel", "touchmove"]) window[on ? "addEventListener" : "removeEventListener"](type, hold, {passive: false, capture: true}); };
  sheet.addEventListener("keydown", e => e.stopPropagation());
  // A link straight to the sheet, which is also where its old page leads.
  if (location.hash === HASH) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* as above */ } open(); }
  return {open};
};

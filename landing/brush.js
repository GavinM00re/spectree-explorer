"use strict";
// The dark leaves between the landing page and the full decision tree. Both pages draw the same leaves in the same places,
// so the cover holds still while one page gives way to the other.
window.SpecTreeBrush = covered => {
  const TONES = [["#0a241c", "#0c2a21"], ["#0f3329", "#0c2b22"], ["#13402f", "#103629"], ["#184a39", "#143f31"]];
  const root = document.createElement("div"); root.className = covered ? "brush covered busy still" : "brush";
  document.body.append(root);

  function draw() {
    const w = innerWidth, h = innerHeight, size = Math.max(230, Math.min(w, h) * .52);
    let seed = 77; const chance = (a, b) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
    const leaf = (x, y, turn, long, [one, two]) => {
      const f = side => `M0 0C${(side * long * .4).toFixed()} ${(-long * .2).toFixed()} ${(side * long * .4).toFixed()} ${(-long * .72).toFixed()} 0 ${-long.toFixed()}Z`;
      return `<g transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${turn.toFixed()})"><path fill="${one}" d="${f(-1)}"/><path fill="${two}" d="${f(1)}"/></g>`;
    };
    // Three layers from each side, the farthest first. Its solid part reaches past the middle, so nothing shows through.
    const layer = (side, depth) => {
      const at = x => side < 0 ? x : w - x, reach = [w * .56, w * .3, w * .02][depth], rows = Math.ceil(h / (size * .36)) + 1;
      let out = depth ? "" : `<path fill="${TONES[0][0]}" d="M${at(-w)} ${-h}H${at(reach)}V${2 * h}H${at(-w)}Z"/>`;
      for (let i = 0; i <= rows; i++) {
        const y = (i + chance(-.25, .25)) * h / rows, tip = 90 + chance(-26, 26) + (y / h - .5) * 26;
        out += leaf(at(reach - size * .35 + chance(-.12, .12) * size), y, -side * tip, size * chance(.85, 1.2), TONES[Math.min(3, depth + (i % 2))]);
      }
      return `<svg aria-hidden="true" style="--from:${side};--wait:${[0, .1, .2][depth] + (side < 0 ? .12 : 0)}s">${out}</svg>`;
    };
    root.querySelectorAll("svg").forEach(el => el.remove());
    root.insertAdjacentHTML("afterbegin", [0, 1, 2].map(d => layer(-1, d) + layer(1, d)).join(""));
  }
  draw();
  root.insertAdjacentHTML("beforeend", `<div class="load" role="progressbar" aria-label="Loading the decision tree" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">Loading the tree<i><u><b></b></u></i></div>`);
  const load = root.lastChild;
  addEventListener("resize", draw);
  const wait = ms => new Promise(done => setTimeout(done, ms));
  return {
    close: () => { root.getBoundingClientRect(); root.classList.add("covered"); return wait(1250).then(() => { root.classList.add("busy"); return wait(300); }); },
    open: () => { root.classList.remove("still", "busy"); root.getBoundingClientRect(); root.classList.remove("covered"); return wait(1300); },
    reset: () => root.classList.remove("covered", "busy"),
    progress: part => { load.style.setProperty("--done", part.toFixed(3)); load.setAttribute("aria-valuenow", Math.round(part * 100)); }
  };
};

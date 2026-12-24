"use strict";
// Below the forest floor: the roots of the tree are a small decision tree about the project itself.
// Everything is drawn in scene units, in line with the trunk (x = 700) and the ground (y = 2990).
window.SpecTreeRoots = (layer, under) => {
  const GROUND = 2990, X = 700, SHADES = ["#5a3423", "#482b20", "#3b251e", "#30211d", "#271e1d"]; // the trunk's brown, then darker for roots farther behind
  const [left, right] = under.querySelectorAll(".node"), choices = [...under.querySelectorAll(".choice")], cards = under.querySelectorAll(".card"), forks = under.querySelector(".forks");
  forks.innerHTML = "<path/>".repeat(choices.length);
  const n = v => v.toFixed(1), turf = window.SpecTreeClimbArt.turf; // the same grass as above, over the edge of the soil

  // The same roots every time: a fixed list of chances instead of new ones on each visit.
  let seed = 1, room = 1; // room: below 1 on narrow windows, where side roots stay shorter
  const chance = (from, to) => { seed = seed * 16807 % 2147483647; return from + (to - from) * seed / 2147483647; };

  // One root along a line of points, thinning from one width to the next.
  function shape(points, from, to) {
    const near = [], far = [], last = points.length - 1;
    points.forEach(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(last, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
      const w = (to + (from - to) * (1 - i / last) ** 1.15) / 2, dx = (by - ay) / l * w, dy = (bx - ax) / l * w;
      near.push(`${n(x + dx)} ${n(y - dy)}`); far.unshift(`${n(x - dx)} ${n(y + dy)}`);
    });
    return `<path d="M${near.join("L")}L${far.join("L")}Z"/>`;
  }

  // Angles are measured from straight down, positive to the right. A root leaves its parent along the parent's
  // own direction, bends to its own angle, sways a little and forks into thinner roots on alternating sides.
  function grow(x, y, start, angle, length, width, forks) {
    const steps = 22, points = [[x, y]], turns = [start], sway = chance(.1, .2) * (chance(0, 1) < .5 ? -1 : 1), phase = chance(0, 2);
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, a = start + (angle - start) * Math.min(1, u * 2.6) + sway * Math.sin(phase + u * 7) * Math.min(1, u * 3);
      x += Math.sin(a) * length / steps; y += Math.cos(a) * length / steps; points.push([x, y]); turns.push(a);
    }
    return shape(points, width, 1.6) + fork(points, turns, length, width, forks);
  }
  function fork(points, turns, length, width, forks, first = .26) {
    let out = "", side = chance(0, 1) < .5 ? -1 : 1;
    const last = points.length - 1;
    for (let k = 0; k < forks; k++, side = -side) {
      const u = first + (.84 - first) * (k + chance(.1, .6)) / forks, i = Math.round(u * last), turn = turns[i];
      // Never back up toward the ground.
      const angle = Math.max(-1.45, Math.min(1.45, turn + side * chance(.36, .62)));
      out += grow(...points[i], turn, angle, length * room * (1 - u * .5) * chance(.52, .78), Math.max(4, width * (1 - u) * .72 + 2), forks > 2 ? forks - 2 : 0);
    }
    return out;
  }

  const soil = (y, dip, fill) => `<path fill="${fill}" d="M-900 ${y}C-500 ${y - dip} -200 ${y + dip} 200 ${y}S900 ${y - dip} 1300 ${y}S2000 ${y + dip} 2300 ${y}V4300H-900Z"/>`;
  const pebbles = [[250, 3130, 20], [330, 3420, 13], [120, 3330, 28], [1010, 3110, 15], [1190, 3300, 26], [1080, 3500, 17], [560, 3590, 15], [860, 3610, 22], [-60, 3180, 18], [1390, 3150, 20], [470, 3100, 9], [900, 3250, 9]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * .68)}" fill="#2b504d"/><ellipse cx="${n(x - r * .2)}" cy="${n(y - r * .2)}" rx="${n(r * .55)}" ry="${n(r * .3)}" fill="#3a6662"/>`).join("");

  let drawn = "";
  function draw(reach, depth) {
    seed = 20261223; room = Math.min(1, reach * 1.35 / depth);
    // Two main roots pass through the choices, in front. They drop from the trunk, then sweep out to the side and level off.
    // Their upper edges carry on the trunk's flare, which crosses the ground 87 from the middle at this slope.
    const FLARE = 87, SLOPE = [.43, .9], CROWN = 74, half = 21;
    const curve = p => Array.from({length: 41}, (_, i) => {
      const u = i / 40, v = 1 - u;
      return [0, 1].map(k => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]);
    });
    const upper = curve([[FLARE, 0], [FLARE + SLOPE[0] * depth * .5, SLOPE[1] * depth * .5], [FLARE + (reach - FLARE) * .5, depth * .84 - half], [reach - 4, depth - half]]);
    const lower = curve([[0, CROWN], [reach * .13, depth * .66], [reach * .44, depth * .9 + half], [reach + 4, depth + half]]);
    const tail = curve([[reach, depth], [reach * 1.16, depth * 1.05], [reach * 1.34, depth * 1.16], [reach * 1.5, depth * 1.5]]);
    const line = (points, side) => points.map(([x, y]) => `${n(X + side * x)} ${n(GROUND + y)}`).join("L");
    const main = side => {
      const points = [...upper.map(([x, y], i) => [(x + lower[i][0]) / 2, (y + lower[i][1]) / 2]), ...tail.slice(1)].map(([x, y]) => [X + side * x, GROUND + y]);
      const turns = points.map((_, i) => { const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(i + 1, points.length - 1)]; return Math.atan2(bx - ax, by - ay); });
      const top = `<path d="M${line([[0, -2], [FLARE - 1, -2], ...upper], side)}L${line([...lower].reverse(), side)}Z"/>`;
      return [top + shape(tail.map(([x, y]) => [X + side * x, GROUND + y]), half * 2, 3), fork(points, turns, depth * 1.9, 62, 6, .3)];
    };
    // Each root: where it leaves the trunk, its angle, length, width, forks and how far behind it is.
    const layers = SHADES.map(() => "");
    for (const [dx, dy, angle, far, width, forks, behind] of [[-62, 44, -1.3, 1.7, 50, 4, 3], [-58, 56, -.98, 1.4, 46, 3, 4], [-48, 10, -.27, 1.75, 50, 4, 3], [4, 10, .04, 2.15, 54, 5, 2], [56, 10, .32, 1.7, 46, 4, 4], [58, 56, 1.02, 1.4, 46, 3, 4], [62, 44, 1.32, 1.65, 50, 4, 3]])
      layers[behind] += grow(X + dx, GROUND + dy, angle * .75, angle, depth * far, width, forks);
    for (const side of [-1, 1]) { const [stem, forks] = main(side); layers[0] += stem; layers[1] += forks; }
    // The trunk's light side runs out along the left root instead of stopping at the ground.
    const thin = upper.slice(0, 28).map(([x, y], i) => [x - 39 * (1 - i / 27) ** 1.4, y + 4 * i / 27]).reverse();
    const glow = `<path fill="url(#fade)" d="M${line([[FLARE - 1, -2], ...upper.slice(0, 28), ...thin, [47, -2]], -1)}Z"/>`;
    // Darker roots start in the trunk's brown and darken as they leave it.
    const fades = SHADES.map((shade, i) => `<linearGradient id="shade${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${GROUND + CROWN * .8}" y2="${n(GROUND + CROWN + depth * .5)}"><stop stop-color="${SHADES[0]}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`).join("")
      + `<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${GROUND}" y2="${n(GROUND + upper[27][1])}"><stop stop-color="#6e4430"/><stop offset="1" stop-color="#6e4430" stop-opacity="0"/></linearGradient>`;
    layer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 3000">
      <path fill="#17302f" d="M-900 ${GROUND}H2300V4300H-900Z"/>${soil(3200, 26, "#142a2a")}${soil(3420, 34, "#112524")}${pebbles}
      <defs>${fades}</defs><clipPath id="below"><path d="M-900 ${GROUND - 1}H2300V4300H-900Z"/></clipPath>
      <g clip-path="url(#below)">${layers.map((paths, i) => `<g fill="url(#shade${i})">${paths}</g>`).reverse().join("")}${glow}</g>${turf}
    </svg>`;
  }

  return {
    // How far below the ground the middle of the window goes: a strip of forest floor stays in sight.
    middle: half => GROUND + half * .82,
    place({w, h, s, deep, x, c, phone, dig}) {
      layer.style.opacity = Math.min(1, dig * 2.5); layer.style.visibility = under.style.visibility = dig ? "visible" : "hidden";
      under.style.opacity = Math.max(0, dig * 2 - 1);
      if (!dig) return;
      // Sizes on screen once the view has arrived, at the scale it arrives with.
      const screen = y => h / 2 + (y - c) * s, reach = phone ? w * .3 : Math.min(440, w * .25), depth = Math.min(phone ? 250 : 300, h * (h < 520 ? .25 : .32));
      const key = [reach / deep, depth / deep].map(n).join();
      if (key !== drawn) { drawn = key; draw(reach / deep, depth / deep); }
      const middle = x + X * s, y = screen(GROUND + depth / deep);
      for (const [el, side] of [[left, -1], [right, 1]]) { el.style.left = `${middle + side * reach}px`; el.style.top = `${y}px`; }
      // The left root's own split: three choices in a row below it, and the open one's text below them.
      const between = phone ? 8 : 16, widths = choices.map(c => c.offsetWidth), row = widths.reduce((a, b) => a + b, between * (choices.length - 1));
      const from = middle - reach, start = Math.max(14, from - row / 2), drop = phone ? 92 : h < 520 ? 66 : 118, tall = Math.max(...choices.map(c => c.offsetHeight));
      forks.style.left = `${from}px`; forks.style.top = `${y}px`; forks.style.height = `${drop}px`;
      let at = start;
      choices.forEach((c, i) => {
        const to = at + widths[i] / 2 - from; at += widths[i] + between;
        c.style.left = `${from + to}px`; c.style.top = `${y + drop}px`;
        const points = Array.from({length: 25}, (_, k) => { const u = k / 24, v = 1 - u; return [to * (3 * v * u * u * .9 + u * u * u + 3 * v * v * u * .1), drop * (3 * v * v * u * .55 + 3 * v * u * u * .5 + u * u * u)]; });
        forks.children[i].setAttribute("d", shape(points, 24, 11).slice(9, -3));
      });
      for (const card of cards) { card.style.width = `${row}px`; card.style.left = `${start}px`; card.style.top = `${y + drop + tall / 2 + 14}px`; }
    }
  };
};

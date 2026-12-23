"use strict";
// Below the forest floor: the roots of the tree are a small decision tree about the project itself.
// Everything is drawn in scene units, in line with the trunk (x = 700) and the ground (y = 2990).
window.SpecTreeRoots = (layer, under) => {
  const GROUND = 2990, X = 700, BARK = "#5a3423";
  const [left, right] = under.querySelectorAll(".node"), card = under.querySelector(".card");
  const n = v => v.toFixed(1);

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
    // Two main roots pass through the choices; the others fan out between and beside them.
    const main = side => {
      const p = [[side * 104, 0], [side * (104 + reach * .18), depth * .42], [side * (reach * .86), depth * .5], [side * reach, depth], [side * (reach * 1.1), depth * 1.42], [side * (reach * .98), depth * 1.6], [side * (reach * 1.12), depth * 2.05]];
      const points = [], turns = [];
      for (const j of [0, 3]) for (let i = j ? 1 : 0; i <= 14; i++) {
        const u = i / 14, v = 1 - u, at = k => v * v * v * p[j][k] + 3 * v * v * u * p[j + 1][k] + 3 * v * u * u * p[j + 2][k] + u * u * u * p[j + 3][k];
        points.push([X + at(0), GROUND + at(1)]);
      }
      points.forEach(([x, y], i) => { const [bx, by] = points[Math.min(i + 1, points.length - 1)], [ax, ay] = points[Math.max(0, i - 1)]; turns.push(Math.atan2(bx - ax, by - ay)); });
      return shape(points, 78, 3) + fork(points, turns, depth * 1.9, 62, 6, .2);
    };
    const fan = [[-168, -1.3, 1.5, 50, 4], [-140, -.98, 1.25, 46, 3], [-48, -.27, 1.8, 50, 4], [4, .04, 2.2, 54, 5], [56, .32, 1.75, 46, 4], [142, 1.02, 1.3, 46, 3], [168, 1.32, 1.45, 50, 4]]
      .map(([dx, angle, long, width, forks]) => grow(X + dx, GROUND - 4, angle * .75, angle, depth * long, width, forks)).join("");
    layer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 3000">
      <path fill="#17302f" d="M-900 ${GROUND}H2300V4300H-900Z"/>${soil(3200, 26, "#142a2a")}${soil(3420, 34, "#112524")}${pebbles}
      <clipPath id="below"><path d="M-900 ${GROUND - 1}H2300V4300H-900Z"/></clipPath>
      <g fill="${BARK}" clip-path="url(#below)"><path d="M520 ${GROUND - 2}H880C842 ${GROUND + 34} 780 ${GROUND + 58} ${X} ${GROUND + 62}C620 ${GROUND + 58} 558 ${GROUND + 34} 520 ${GROUND - 2}Z"/>${fan}${main(-1)}${main(1)}</g>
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
      const screen = y => h / 2 + (y - c) * s, reach = phone ? w * .3 : Math.min(440, w * .25), depth = Math.min(phone ? 250 : 300, h * (h < 520 ? .25 : .32)), gap = phone ? 42 : 46;
      const key = [reach / deep, depth / deep].map(n).join();
      if (key !== drawn) { drawn = key; draw(reach / deep, depth / deep); }
      const middle = x + X * s, y = screen(GROUND + depth / deep);
      for (const [el, side] of [[left, -1], [right, 1]]) { el.style.left = `${middle + side * reach}px`; el.style.top = `${y}px`; }
      const wide = phone ? w - 28 : Math.min(460, w * (h < 520 ? .56 : .42));
      card.style.width = `${wide}px`; card.style.left = `${Math.max(14, middle - reach - wide / 2)}px`; card.style.top = `${y + gap}px`;
    }
  };
};

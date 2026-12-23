"use strict";
// Below the forest floor: the roots of the tree are a small decision tree about the project itself.
// Everything is drawn in scene units, in line with the trunk (x = 700) and the ground (y = 2990).
window.SpecTreeRoots = (layer, under) => {
  const GROUND = 2990, X = 700, BARK = "#5a3423", LIGHT = "#6e4430";
  const [left, right] = under.querySelectorAll(".node"), card = under.querySelector(".card");
  const n = v => v.toFixed(1);

  const along = (p, u, k) => { const v = 1 - u; return v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]; };

  // A root that thins along a cubic curve, with the same light strip on its left side as the trunk.
  // The strip grows in from nothing, unless it carries on from the trunk.
  function root(p, from, to, joined) {
    const edges = [[], [], []];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, v = 1 - u, at = k => along(p, u, k), strip = joined ? -.44 : -1 + .56 * Math.min(1, u * 3);
      const slope = k => v * v * (p[1][k] - p[0][k]) + 2 * v * u * (p[2][k] - p[1][k]) + u * u * (p[3][k] - p[2][k]);
      const dx = slope(0), dy = slope(1), l = Math.hypot(dx, dy) || 1, w = (from + (to - from) * u) / 2;
      [-1, strip, 1].forEach((side, e) => edges[e].push(`${n(at(0) + dy / l * w * side)} ${n(at(1) - dx / l * w * side)}`));
    }
    const between = (a, b, fill) => `<path fill="${fill}" d="M${edges[a].join("L")}L${[...edges[b]].reverse().join("L")}Z"/>`;
    return between(0, 2, BARK) + between(0, 1, LIGHT);
  }

  const soil = (y, dip, fill) => `<path fill="${fill}" d="M-900 ${y}C-500 ${y - dip} -200 ${y + dip} 200 ${y}S900 ${y - dip} 1300 ${y}S2000 ${y + dip} 2300 ${y}V4300H-900Z"/>`;
  const pebbles = [[250, 3130, 20], [330, 3420, 13], [120, 3330, 28], [1010, 3110, 15], [1190, 3300, 26], [1080, 3500, 17], [560, 3590, 15], [860, 3610, 22], [-60, 3180, 18], [1390, 3150, 20], [470, 3100, 9], [900, 3250, 9]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * .68)}" fill="#2b504d"/><ellipse cx="${n(x - r * .2)}" cy="${n(y - r * .2)}" rx="${n(r * .55)}" ry="${n(r * .3)}" fill="#3a6662"/>`).join("");

  let drawn = "";
  function draw(reach, depth, tail) {
    // Where the trunk's flare meets the ground, the roots start with the same width and gather into two.
    const fork = GROUND + 62, node = GROUND + depth;
    const path = side => [[X + side * 26, fork - 14], [X + side * 34, fork + depth * .3], [X + side * reach, node - depth * .5], [X + side * reach, node]];
    const arm = side => root(path(side), 74, 34, side < 0), shoot = (side, dy) => thread(along(path(side), .62, 0), along(path(side), .62, 1), side * reach * .8, dy, 20);
    const thread = (x, y, dx, dy, w) => root([[x, y], [x + dx * .1, y + dy * .5], [x + dx * .7, y + dy * .4], [x + dx, y + dy]], w, 2);
    layer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 3000">
      <path fill="#17302f" d="M-900 ${GROUND}H2300V4300H-900Z"/>${soil(3200, 26, "#142a2a")}${soil(3420, 34, "#112524")}${pebbles}
      ${thread(X, fork, -14, depth * .9, 26)}${thread(X + 6, fork, 34, depth * .62, 15)}
      ${shoot(-1, depth * .14)}${shoot(1, depth * .1)}
      <path fill="${BARK}" d="M520 ${GROUND}H880C804 ${GROUND + 7} 762 ${GROUND + 24} 763 ${fork - 13}L${X} ${fork + 26}L637 ${fork - 13}C638 ${GROUND + 24} 596 ${GROUND + 7} 520 ${GROUND}Z"/>
      ${arm(-1)}${arm(1)}
      <path fill="${LIGHT}" d="M520 ${GROUND}H580C634 ${GROUND + 6} 659 ${GROUND + 24} 657.7 ${fork - 13}H637C638 ${GROUND + 24} 596 ${GROUND + 7} 520 ${GROUND}Z"/>
      ${thread(X + reach, node, reach * .22, depth * .8, 30)}${thread(X + reach, node, -reach * .3, depth * .62, 20)}
      <g class="tail">${root([[X - reach, node], [X - reach, node + tail * .4], [X - reach + 6, node + tail * .6], [X - reach, node + tail]], 32, 20)}</g>
      <g class="tips">${thread(X - reach, node, -reach * .26, depth * .8, 30)}${thread(X - reach, node, reach * .28, depth * .6, 20)}</g>
    </svg>`;
  }

  return {
    // How far below the ground the middle of the window goes: a strip of forest floor stays in sight.
    middle: half => GROUND + half * .82,
    place({w, h, s, x, c, phone, dig}) {
      layer.style.opacity = Math.min(1, dig * 2.5); layer.style.visibility = under.style.visibility = dig ? "visible" : "hidden";
      under.style.opacity = Math.max(0, dig * 2 - 1);
      if (!dig) return;
      const screen = y => h / 2 + (y - c) * s, reach = phone ? w * .25 : Math.min(300, w * .2), depth = Math.min(phone ? 170 : 210, h * .25), gap = phone ? 48 : 58;
      const key = [reach / s, depth / s, gap / s].map(n).join();
      if (key !== drawn) { drawn = key; draw(reach / s, depth / s, gap / s); }
      const middle = x + X * s, y = screen(GROUND) + depth;
      for (const [el, side] of [[left, -1], [right, 1]]) { el.style.left = `${middle + side * reach}px`; el.style.top = `${y}px`; }
      const wide = phone ? w - 28 : Math.min(460, w * (h < 520 ? .56 : .42));
      card.style.width = `${wide}px`; card.style.left = `${Math.max(14, middle - reach - wide / 2)}px`; card.style.top = `${y + gap}px`;
    }
  };
};

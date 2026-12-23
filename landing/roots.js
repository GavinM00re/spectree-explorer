"use strict";
// Below the forest floor: the roots of the tree are a small decision tree about the project itself.
// Everything is drawn in scene units, in line with the trunk (x = 700) and the ground (y = 2990).
window.SpecTreeRoots = (layer, under) => {
  const GROUND = 2990, X = 700, BARK = "#5a3423";
  const [left, right] = under.querySelectorAll(".node"), card = under.querySelector(".card");
  const n = v => v.toFixed(1);

  // A root that thins along a cubic curve.
  function root(p, from, to) {
    const near = [], far = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, v = 1 - u, at = k => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k];
      const slope = k => v * v * (p[1][k] - p[0][k]) + 2 * v * u * (p[2][k] - p[1][k]) + u * u * (p[3][k] - p[2][k]);
      const dx = slope(0), dy = slope(1), l = Math.hypot(dx, dy) || 1, w = (from + (to - from) * u) / 2;
      near.push(`${n(at(0) + dy / l * w)} ${n(at(1) - dx / l * w)}`); far.unshift(`${n(at(0) - dy / l * w)} ${n(at(1) + dx / l * w)}`);
    }
    return `<path d="M${near.join("L")}L${far.join("L")}Z"/>`;
  }
  const thread = (x, y, dx, dy, w) => root([[x, y], [x + dx * .1, y + dy * .5], [x + dx * .7, y + dy * .4], [x + dx, y + dy]], w, 2);

  const soil = (y, dip, fill) => `<path fill="${fill}" d="M-900 ${y}C-500 ${y - dip} -200 ${y + dip} 200 ${y}S900 ${y - dip} 1300 ${y}S2000 ${y + dip} 2300 ${y}V4300H-900Z"/>`;
  const pebbles = [[250, 3130, 20], [330, 3420, 13], [120, 3330, 28], [1010, 3110, 15], [1190, 3300, 26], [1080, 3500, 17], [560, 3590, 15], [860, 3610, 22], [-60, 3180, 18], [1390, 3150, 20], [470, 3100, 9], [900, 3250, 9]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * .68)}" fill="#2b504d"/><ellipse cx="${n(x - r * .2)}" cy="${n(y - r * .2)}" rx="${n(r * .55)}" ry="${n(r * .3)}" fill="#3a6662"/>`).join("");

  let drawn = "";
  function draw(reach, depth, tail) {
    // The two roots carry on outward from the sides of the trunk's flare, which is 360 wide at the ground, and thin out on the way down.
    const node = GROUND + depth, crotch = GROUND + Math.min(112, depth * .6), out = Math.max(reach + 17, 250);
    const arm = side => {
      const at = (dx, y) => `${n(X + side * dx)} ${n(y)}`;
      return `<path d="M${at(-2, GROUND - 2)}L${at(180, GROUND - 2)}C${at(180 + (out - 180) * .75, GROUND + depth * .1)} ${at(out, GROUND + depth * .42)} ${at(reach + 17, node)}H${n(X + side * (reach - 17))}C${at(reach - 22, GROUND + depth * .64)} ${at(reach * .5, GROUND + depth * .3)} ${at(-2, crotch)}Z"/>`;
    };
    layer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 3000">
      <path fill="#17302f" d="M-900 ${GROUND}H2300V4300H-900Z"/>${soil(3200, 26, "#142a2a")}${soil(3420, 34, "#112524")}${pebbles}
      <g fill="${BARK}">
        ${thread(X - 14, crotch - 34, -30, depth * .72, 40)}${thread(X + 20, crotch - 38, 52, depth * .56, 30)}
        ${[-1, 1].map(side => thread(X + side * 190, GROUND + depth * .1, side * (out - 60), depth * .16, 26)).join("")}
        ${arm(-1)}${arm(1)}
        ${thread(X + reach, node, reach * .22, depth * .8, 30)}${thread(X + reach, node, -reach * .3, depth * .62, 20)}
        <g class="tail">${root([[X - reach, node], [X - reach, node + tail * .4], [X - reach + 6, node + tail * .6], [X - reach, node + tail]], 32, 20)}</g>
        <g class="tips">${thread(X - reach, node, -reach * .26, depth * .8, 30)}${thread(X - reach, node, reach * .28, depth * .6, 20)}</g>
      </g>
    </svg>`;
  }

  return {
    // How far below the ground the middle of the window goes: a strip of forest floor stays in sight.
    middle: half => GROUND + half * .82,
    place({w, h, s, x, c, phone, dig}) {
      layer.style.opacity = Math.min(1, dig * 2.5); layer.style.visibility = under.style.visibility = dig ? "visible" : "hidden";
      under.style.opacity = Math.max(0, dig * 2 - 1);
      if (!dig) return;
      const screen = y => h / 2 + (y - c) * s, reach = phone ? w * .3 : Math.min(520, w * .26), depth = Math.min(phone ? 170 : 210, h * .25), gap = phone ? 48 : 58;
      const key = [reach / s, depth / s, gap / s].map(n).join();
      if (key !== drawn) { drawn = key; draw(reach / s, depth / s, gap / s); }
      const middle = x + X * s, y = screen(GROUND) + depth;
      for (const [el, side] of [[left, -1], [right, 1]]) { el.style.left = `${middle + side * reach}px`; el.style.top = `${y}px`; }
      const wide = phone ? w - 28 : Math.min(460, w * (h < 520 ? .56 : .42));
      card.style.width = `${wide}px`; card.style.left = `${Math.max(14, middle - reach - wide / 2)}px`; card.style.top = `${y + gap}px`;
    }
  };
};

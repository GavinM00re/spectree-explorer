"use strict";
// Bornean birds perch high in the tree, on one branch in eight, at new places on each visit. A click shows the bird's name and it flies off.
// Everything is in scene units: the scene is 1400 wide, the trunk is at x = 700 and the ground at y = 2990.
window.SpecTreeBirds = (layer, still, sight) => {
  const NS = "http://www.w3.org/2000/svg", KIND = window.SpecTreeBirdArt || [];
  const at = (line, u) => {
    const f = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), r = f - i, [ax, ay] = line[i], [bx, by] = line[i + 1];
    return {x: ax + (bx - ax) * r, y: ay + (by - ay) * r, turn: Math.atan2(by - ay, bx - ax)};
  };
  // The branches, each from the trunk out to its tip, and this visit's flowers, from climb-art.js. Limbs are about 64 thick
  // at the bottom of the tree and 13 at the top. Birds keep to the upper limbs and the crown, away from where its boughs meet.
  const art = window.SpecTreeClimbArt || {}, limbs = art.limbs || [], boughs = art.boughs || [], TAKEN = [...(art.blooms || [])];
  const HIGH = [...limbs.map((l, n) => ({line: l.points, wide: 64 - 51 * n / 9, from: .35, h: l.h})).filter(l => l.h > .45), ...boughs.map(b => ({line: b.points, wide: b.width, from: .45}))];
  const COUNT = Math.round((limbs.length + boughs.length) / 8);
  // Every place a bird could stand, a little way apart. Feet rest on top of the branch, which thins toward the tip.
  const PERCHES = HIGH.flatMap(branch => {
    const list = [];
    for (let u = branch.from; u <= .96; u += .02) {
      const p = at(branch.line, u), lift = branch.wide * (1 - .55 * u) / 2 - 3, up = Math.cos(p.turn) >= 0 ? 1 : -1;
      let tilt = p.turn * 180 / Math.PI; if (tilt > 90) tilt -= 180; if (tilt < -90) tilt += 180;
      list.push({branch, x: p.x + Math.sin(p.turn) * lift * up, y: p.y - Math.cos(p.turn) * lift * up, tilt, out: branch.line[branch.line.length - 1][0] > 700 ? 1 : -1});
    }
    return list;
  });
  // A random perch where this bird is never behind an info panel or the climber at any point of the climb, on a branch of its
  // own and away from the flowers where there is a choice. On a screen with no such perch, the one that is covered least.
  const settle = (box, others) => {
    const open = PERCHES.map(p => {
      const room = Math.min(...[...TAKEN, ...others.map(o => [o.x, o.y])].map(([x, y]) => Math.hypot(x - p.x, y - p.y)), 999);
      return {...p, room, alone: others.every(o => o.branch !== p.branch), ...sight(p.x + box.x, p.y + box.y, p.x + box.x + box.width, p.y + box.y + box.height)};
    }).filter(p => p.seen && p.room > 70);
    if (!open.length) return null;
    const least = Math.min(...open.map(p => p.behind)), clear = open.filter(p => p.behind <= Math.max(0, least));
    const best = [p => p.alone && p.room > 130, p => p.room > 130, p => p.alone, () => true].map(f => clear.filter(f)).find(l => l.length);
    return best[Math.floor(Math.random() * best.length)];
  };
  const pick = list => list.splice(Math.floor(Math.random() * list.length), 1)[0];
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "birds"); layer.append(svg);
  const kinds = [...KIND], birds = [];

  for (let n = 0; n < COUNT && kinds.length && HIGH.length; n++) {
    const kind = pick(kinds), k = .3 * kind.size, face = Math.random() < .5 ? 1 : -1;
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "bird");
    g.innerHTML = `<g class="body"><g transform="scale(${(k * face).toFixed(3)} ${k.toFixed(3)}) translate(-200 -334)">${kind.art.replace(/id="([^"]+)"/g, `id="b${n}$1"`).replace(/url\(#([^)]+)\)/g, `url(#b${n}$1)`)}<ellipse cx="200" cy="236" rx="140" ry="120" fill="transparent"/></g></g>`;
    svg.append(g);
    const body = g.firstChild, box = body.getBBox(), bird = {spot: null, sit: null};
    let x = 0, y = 0, tilt = 0, out = 1;
    const place = (dx, dy, r, sx, sy) => g.setAttribute("transform", `translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}) rotate(${r.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    // Finds a perch for the window as it is now, and keeps the one it has while that still works.
    bird.sit = () => {
      if (gone) return;
      if (bird.spot) { const now = sight(x + box.x, y + box.y, x + box.x + box.width, y + box.y + box.height); if (now.seen && now.behind <= 0) return; }
      const spot = settle(box, birds.filter(b => b !== bird && b.spot).map(b => b.spot));
      bird.spot = spot; g.style.display = spot ? "" : "none";
      if (spot) { ({x, y, tilt, out} = spot); place(0, 0, tilt * .35, 1, 1); }
    };
    birds.push(bird);
    let gone = false;
    g.addEventListener("click", e => {
      e.stopPropagation();
      if (gone) return; gone = true; bird.spot = null;
      say(kind, x, y - 150 * k);
      if (still.matches) { setTimeout(() => g.animate([{opacity: 1}, {opacity: 0}], {duration: 500, fill: "forwards"}).finished.then(() => g.remove()), 900); return; }
      // A short pause to be read, then off and away from the trunk, beating its wings.
      setTimeout(() => {
        const dir = out, turn = dir === face ? 1 : -1, start = performance.now(), T = 1700;
        const step = now => {
          const v = Math.min(1, (now - start) / T), flap = Math.sin(v * 46);
          place(dir * 760 * v ** 1.4, -60 * Math.sin(Math.min(1, v * 4) * Math.PI / 2) - 620 * v ** 1.6, tilt * .35 * (1 - v) - dir * 18 * Math.min(1, v * 3), turn, 1 - .22 * Math.abs(flap));
          body.style.opacity = v < .7 ? 1 : 1 - (v - .7) / .3;
          if (v < 1) requestAnimationFrame(step); else g.remove();
        };
        requestAnimationFrame(step);
      }, 650);
    });
    bird.sit();
  }

  // A little bubble with the bird's name, above where it sat.
  function say(kind, x, y) {
    const b = document.createElementNS(NS, "g"); b.setAttribute("class", "tag");
    b.innerHTML = `<rect rx="14"/><path d="M-9 0 0 12 9 0Z"/><text class="name" text-anchor="middle"></text><text class="sci" text-anchor="middle"></text>`;
    const [box, tip, name, sci] = b.children; name.textContent = kind.name; sci.textContent = kind.sci;
    svg.append(b);
    const w = Math.max(name.getComputedTextLength(), sci.getComputedTextLength()) + 36, h = 62;
    Object.entries({x: -w / 2, y: -h - 10, width: w, height: h}).forEach(([k, v]) => box.setAttribute(k, v.toFixed(1)));
    tip.setAttribute("transform", "translate(0 -11)");
    name.setAttribute("y", -h + 16); sci.setAttribute("y", -h + 40);
    b.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    b.animate([{opacity: 0, transform: `translate(${x}px,${y + 12}px)`}, {opacity: 1, transform: `translate(${x}px,${y}px)`}], {duration: still.matches ? 1 : 220, easing: "ease-out"});
    setTimeout(() => b.animate([{opacity: 1}, {opacity: 0}], {duration: 400, fill: "forwards"}).finished.then(() => b.remove()), 2600);
  }

  return {settle: () => birds.forEach(b => b.sit())};
};

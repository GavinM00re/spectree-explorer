"use strict";
// Orangutan shadows that swing on vines behind the opening screen. A click makes one lose its grip.
window.SpecTreeShadows = (back, front, still) => {
  const GROUND = 2952, REACH = 195, GRAVITY = 2300;
  // Hanging by one hand at 0,0. One flat colour, no detail.
  const APE = `<path fill="currentColor" d="M13 2L10 -6L5 -12L2 -13L-1 -13L-4 -12L-7 -10L-11 -6L-13 -1L-13 5L-12 11L-18 18L-17 20L-23 24L-25 27L-27 31L-24 32L-31 38L-35 44L-30 46L-35 57L-36 61L-34 61L-36 64L-40 72L-40 76L-36 76L-41 83L-42 92L-36 91L-37 99L-38 107L-34 106L-36 114L-37 122L-31 120L-34 129L-34 137L-27 135L-28 142L-28 150L-25 148L-28 150L-34 155L-35 159L-33 161L-39 167L-40 171L-41 175L-35 175L-37 182L-38 190L-35 189L-39 192L-43 198L-45 202L-41 203L-45 206L-49 213L-50 217L-44 218L-47 225L-48 232L-52 232L-54 234L-55 238L-59 234L-64 233L-67 236L-69 240L-75 241L-78 242L-82 244L-83 247L-90 250L-95 255L-93 258L-99 264L-102 271L-97 272L-98 280L-98 288L-94 287L-94 295L-93 303L-87 300L-87 309L-85 317L-78 312L-73 326L-68 324L-66 332L-68 336L-67 340L-63 343L-56 345L-45 345L-34 342L-27 337L-25 335L-24 331L-25 328L-28 326L-33 324L-39 323L-40 318L-37 316L-42 310L-48 306L-44 303L-49 297L-56 293L-54 293L-60 282L-56 285L-54 285L-50 283L-47 280L-43 286L-39 289L-36 287L-32 283L-28 286L-24 288L-17 285L-14 290L-10 293L-3 289L0 294L4 296L8 294L12 290L15 292L19 294L26 291L30 295L34 297L42 292L45 298L49 301L53 298L56 294L61 306L57 311L55 314L58 316L50 319L47 321L45 324L45 325L48 327L44 333L41 341L43 341L44 346L44 350L48 355L55 359L62 360L69 361L77 361L84 358L88 354L88 350L85 347L81 344L75 341L78 336L81 338L84 339L88 324L92 328L96 328L96 312L100 313L100 297L105 297L102 290L98 282L103 280L98 274L91 270L92 268L91 267L90 267L86 263L79 260L80 257L79 256L72 254L66 253L70 250L65 247L62 246L61 230L66 233L65 227L69 233L73 231L76 228L84 235L90 232L94 236L98 237L105 232L109 236L113 237L119 226L121 228L124 228L129 215L133 217L135 218L137 202L142 204L144 205L142 188L146 189L146 173L152 175L149 158L156 160L154 152L151 144L153 140L155 136L168 123L169 119L166 116L163 115L153 124L152 123L155 108L153 104L150 103L146 105L143 117L140 106L136 105L132 106L131 110L135 124L131 131L131 138L128 141L129 144L126 147L121 154L120 158L126 158L123 162L120 169L119 172L121 173L115 178L113 182L112 185L115 187L107 190L104 192L103 196L98 195L92 197L94 195L94 194L88 190L81 187L85 184L79 179L71 176L73 175L72 175L68 169L62 164L66 164L62 157L66 157L69 156L75 153L80 148L82 142L82 137L80 132L77 128L72 125L70 118L64 111L68 108L62 103L54 100L54 98L53 97L47 95L41 95L37 91L35 90L33 90L31 91L26 95L19 93L16 94L13 96L12 101L8 102L6 103L-1 93L5 92L1 85L-4 78L-1 78L-4 63L1 64L-2 48L2 50L5 51L3 34L5 36L7 36L10 21L14 20L11 13L13 8Z"/><ellipse cx="25" cy="170" rx="105" ry="185" fill="transparent"/>`;
  const NS = "http://www.w3.org/2000/svg";
  const add = (parent, name, inner) => { const e = document.createElementNS(NS, "svg"); e.setAttribute("class", name); e.innerHTML = inner; parent.append(e); return e; };
  // Place across the screen, height of the grip between the top and the ground, size, reach of the swing in scene units, seconds a swing.
  const WIDE = [[.045, .3, .5, 60, 4.4, 1], [.41, .42, .42, 40, 3.7, -1], [.635, .22, .52, 60, 4.8, -1], [.75, .5, .56, 75, 4.2, 1], [.93, .14, .46, 50, 4, -1]];
  const SLIM = [[.17, .42, .4, 40, 4.2, 1], [.72, .3, .38, 40, 3.6, -1]];
  let apes = [], falling = [], bits = [], live = false, running = false, layout = null, last = 0;

  function build(list) {
    apes.forEach(a => a.el.remove());
    apes = list.map(([fx, fy, k, wide, period, flip], i) => {
      const el = add(back, "ape", `<path class="vine" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><g class="body">${APE}</g>`);
      const a = {el, fx, fy, k, wide, swing: 0, period, flip, phase: i * 1.9, angle: 0, spin: 0, drop: 0, held: true};
      a.body = el.querySelector(".body"); a.vine = el.querySelector(".vine");
      a.body.addEventListener("click", () => letGo(a));
      return a;
    });
  }
  function place(view) {
    if (!layout || layout.phone !== view.phone) build(view.phone ? SLIM : WIDE);
    // Keep each vine where it was first hung, so that the shadows pan with the forest.
    if (!layout || layout.w !== view.w || layout.h !== view.h) {
      layout = view;
      for (const a of apes) {
        a.x = (a.fx * view.w - view.x) / view.s; a.y = view.top - 160;
        a.length = 160 + a.fy * (GROUND - view.top - 360 * a.k); a.swing = a.wide / a.length;
        a.vine.setAttribute("d", `M0 0Q14 ${a.length * .5} 0 ${a.length}q-8 40 5 90`);
        paint(a);
      }
    }
    live = view.live; back.style.visibility = live ? "visible" : "hidden";
    if (live && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }
  function paint(a) {
    a.el.style.transform = `translate(${a.x}px,${a.y}px) rotate(${a.angle}rad)`;
    a.body.setAttribute("transform", `translate(0 ${a.length - a.drop}) rotate(${(a.angle * 28).toFixed(2)}) scale(${a.k * a.flip} ${a.k})`);
  }
  function letGo(a) {
    if (!a.held) return;
    a.held = false; a.body.style.display = "none";
    setTimeout(() => { a.body.style.display = ""; a.drop = a.length + 200; a.back = true; }, 6000); // another one slides down the vine
    if (still.matches) return;
    const reach = a.length + REACH * a.k, turn = a.angle * 1.49;
    const el = add(front, "ape", `<g>${APE}</g>`);
    falling.push({el, g: el.firstElementChild, k: a.k, flip: a.flip, x: a.x - Math.sin(a.angle) * reach, y: a.y + Math.cos(a.angle) * reach,
      vx: -a.spin * reach * .8, vy: -150, r: turn, vr: (a.spin >= 0 ? 1 : -1) * (6.5 + Math.random() * 2.5), down: 0});
  }
  function crash(f) {
    const greens = ["#58c472", "#2f9e58", "#8cc63f", "#f5a623"];
    for (let i = 0; i < 9; i++) {
      const size = .35 + Math.random() * .35, up = -Math.PI / 2 + (i - 4) * .24 + (Math.random() - .5) * .2, v = 480 + Math.random() * 380;
      const el = add(front, "bit", `<path fill="${greens[i % 4]}" transform="scale(${size}) translate(-27 0)" d="M0 0C14-16 40-16 54 0 40 16 14 16 0 0Z"/>`);
      bits.push({el, x: f.x + (i - 4) * 9 * f.k, y: GROUND - 8, vx: Math.cos(up) * v, vy: Math.sin(up) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 16, age: 0});
    }
  }
  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (!still.matches) for (const a of apes) {
      const w = 2 * Math.PI / a.period; a.phase += w * dt;
      a.angle = a.swing * Math.sin(a.phase); a.spin = a.swing * w * Math.cos(a.phase);
    }
    for (const a of apes) {
      if (a.back) { a.drop = still.matches ? 0 : Math.max(0, a.drop - 420 * dt); if (!a.drop) { a.back = false; a.held = true; } }
      paint(a);
    }
    falling = falling.filter(f => {
      if (!f.down) {
        f.vy += GRAVITY * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
        if (f.y >= GROUND - 55 * f.k) { f.y = GROUND - 55 * f.k; f.down = .001; f.r = (f.vr > 0 ? 1 : -1) * Math.PI / 2; crash(f); } // lands on its side
      } else f.down += dt;
      // Squash on impact, spring back, lie there a moment, fade.
      const q = f.down ? Math.exp(-7 * f.down) * Math.cos(22 * f.down) * .45 : 0;
      f.el.style.transform = `translate(${f.x}px,${f.y + 70 * f.k * q}px) scale(${1 + q * .6},${1 - q}) rotate(${f.r}rad)`;
      f.g.setAttribute("transform", `scale(${f.k * f.flip} ${f.k}) translate(-10 ${-REACH - 15})`);
      f.el.style.opacity = Math.min(1, Math.max(0, (2.2 - f.down) / .5));
      if (f.down > 2.2) { f.el.remove(); return false; }
      return true;
    });
    bits = bits.filter(b => {
      b.age += dt; b.vy += 1000 * dt; b.vx *= 1 - 1.4 * dt; b.vy = Math.min(b.vy, 210); b.vr *= 1 - .8 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.r}rad)`; b.el.style.opacity = Math.min(1, (1.9 - b.age) / .5);
      if (b.age > 1.9 || (b.vy > 0 && b.y > GROUND + 12)) { b.el.remove(); return false; }
      return true;
    });
    running = live || falling.length > 0 || bits.length > 0;
    if (running) requestAnimationFrame(frame);
  }
  return {place};
};

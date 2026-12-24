"use strict";
// Orangutan shadows that swing past on vines behind the opening screen. A click makes one lose its grip, and now and then one slips by itself.
window.SpecTreeShadows = (back, front, still, art) => {
  const FLOOR = 2885, GRAVITY = 2300, SLIPS = 1 / 20, MIDDLE = [200, 250];
  const NS = "http://www.w3.org/2000/svg", between = (a, b) => a + Math.random() * (b - a);
  const add = (parent, name, inner) => { const e = document.createElementNS(NS, "svg"); e.setAttribute("class", name); e.innerHTML = inner; parent.append(e); return e; };
  // The five orangutans' own drawings, filled in with one flat colour. The ground shadow is left out.
  const flat = drawing => drawing.replace(/<ellipse[^>]*opacity="0\.18"[^>]*>/g, "").replace(/ opacity="[^"]*"/g, "").replace(/(fill|stroke)="#[^"]*"/g, '$1="currentColor"');
  const cast = art.kinds.orangutan, any = list => list[Math.floor(Math.random() * list.length)];
  // Poses with a raised hand: where that hand is, and the tilt that lets the body hang below it.
  const HANG = [["climbA", 142, -25, 11], ["climbB", 258, -25, -11], ["celebrate", 322, 55, -20]], FALL = ["slip", "shrug"];
  // Where along the visible height each one holds on, and how much vine hangs below, so that no two in a row match.
  const HOLD = [[.3, 330], [.85, 90], [.05, 520], [.6, 210], [.4, 60], [.95, 160], [.18, 420]];
  let view = null, pass = null, wait = 1.2, turn = Math.floor(Math.random() * 7), side = 1, who = "", falling = [], bits = [], running = false, last = 0;

  // One pass: a long vine swings in from one side, crosses, and leaves on the other.
  function begin() {
    const [pose, gx, gy, tilt] = any(HANG), [height, tail] = HOLD[turn % HOLD.length]; turn++; side = -side; who = any(cast.filter(k => k !== who));
    const k = view.phone ? between(.28, .33) : between(.36, .45), left = -view.x / view.s, right = (view.w - view.x) / view.s;
    const half = (right - left) / 2 + 420 * k + 40, radius = half * (view.phone ? 2.1 : 1.75);
    const y = view.top + (view.phone ? 40 : 10) + height * (FLOOR - 40 - view.top - 500 * k - (view.phone ? 40 : 10));
    const el = add(back, "ape", `<path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M0 0V${radius}q12 ${tail * .5} -4 ${tail}"/><g class="body"><g transform="rotate(${tilt}) scale(${k}) translate(${-gx} ${-gy})">${flat(art.spr[who][pose])}<ellipse cx="200" cy="200" rx="190" ry="270" fill="transparent"/></g></g>`);
    pass = {el, who, k, mx: (MIDDLE[0] - gx) * k, my: (MIDDLE[1] - gy) * k, tilt: tilt * Math.PI / 180, side, radius, x: (left + right) / 2, y: y - radius, reach: Math.asin(half / radius), time: 0, length: view.phone ? 3.6 : 4.8, angle: 0, speed: 0, held: true, body: el.querySelector(".body")};
    // Settled before the swing starts: whether this one slips, and where. That is anywhere in the middle half of the screen.
    const quarter = (right - left) / 4;
    pass.slip = Math.random() < SLIPS ? {at: between(left + quarter, right - quarter), from: left + quarter, to: right - quarter} : null;
    const p = pass; p.body.addEventListener("click", () => letGo(p));
    if (still.matches) { p.angle = -side * p.reach * .4; paint(p); }
  }
  function paint(p) {
    p.el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.angle}rad)`;
    p.body.setAttribute("transform", `translate(0 ${p.radius}) rotate(${(p.speed * 16).toFixed(2)})`); // the body trails the vine a little
  }
  // Where the middle of the body is: found from the hand, turned with the pose and then with the vine
  function middle(p) {
    const c = Math.cos(p.tilt), n = Math.sin(p.tilt), mx = p.mx * c - p.my * n, reach = p.radius + p.mx * n + p.my * c, r = p.angle;
    return {reach, x: p.x + mx * Math.cos(r) - reach * Math.sin(r), y: p.y + mx * Math.sin(r) + reach * Math.cos(r)};
  }
  function letGo(p, slip) {
    if (!p.held) return;
    p.held = false; p.body.remove(); // the vine swings on without it
    if (still.matches) return;
    const {x, y, reach} = middle(p), vy = -170; let vx = -p.speed * reach * .55;
    if (slip) { // it also lands inside the middle half
      const time = (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * Math.max(0, FLOOR - y))) / GRAVITY;
      vx = Math.max((slip.from - x) / time, Math.min((slip.to - x) / time, vx));
    }
    const el = add(back, "ape", `<g transform="scale(${p.k}) translate(${-MIDDLE[0]} ${-MIDDLE[1]})">${flat(art.spr[p.who][any(FALL)])}</g>`);
    falling.push({el, k: p.k, x, y, vx, vy, r: p.angle + p.tilt, vr: (p.speed > 0 ? -1 : 1) * between(6, 9), crashed: false});
  }
  function crash(f) {
    const greens = ["#58c472", "#2f9e58", "#8cc63f", "#f5a623"];
    for (let i = 0; i < 10; i++) {
      const size = between(.35, .7), up = -Math.PI / 2 + (i - 4.5) * .22 + between(-.1, .1), v = between(480, 860);
      const el = add(front, "bit", `<path fill="${greens[i % 4]}" transform="scale(${size}) translate(-27 0)" d="M0 0C14-16 40-16 54 0 40 16 14 16 0 0Z"/>`);
      bits.push({el, x: f.x + (i - 4.5) * 10, y: FLOOR, vx: Math.cos(up) * v, vy: Math.sin(up) * v, r: between(0, 6), vr: between(-8, 8), age: 0});
    }
  }
  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (view.live && !still.matches) {
      wait -= dt;
      if (wait <= 0 && !pass) { begin(); wait = between(7, 15); }
    }
    if (pass && !still.matches) {
      const p = pass, u = (p.time += dt) / p.length;
      p.angle = p.side * p.reach * Math.cos(Math.PI * u); p.speed = -p.side * p.reach * Math.PI / p.length * Math.sin(Math.PI * u);
      if (p.held && p.slip && p.side * (middle(p).x - p.slip.at) >= 0) letGo(p, p.slip);
      if (u >= 1) { p.el.remove(); pass = null; } else paint(p);
    }
    falling = falling.filter(f => {
      f.vy += GRAVITY * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
      f.el.style.transform = `translate(${f.x}px,${f.y}px) rotate(${f.r}rad)`;
      if (!f.crashed && f.y > FLOOR) { f.crashed = true; crash(f); }
      if (f.y > FLOOR + 260) { f.el.remove(); return false; } // out of sight behind the leaves and the ground
      return true;
    });
    bits = bits.filter(b => {
      b.age += dt; b.vy = Math.min(b.vy + 1000 * dt, 210); b.vx *= 1 - 1.4 * dt; b.vr *= 1 - .8 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.r}rad)`; b.el.style.opacity = Math.min(1, (1.9 - b.age) / .5);
      if (b.age > 1.9 || (b.vy > 0 && b.y > 2964)) { b.el.remove(); return false; }
      return true;
    });
    running = view.live || falling.length > 0 || bits.length > 0;
    if (running) requestAnimationFrame(frame);
  }
  function place(next) {
    view = next; back.style.visibility = view.live ? "visible" : "hidden";
    if (still.matches && !pass) begin(); // without motion, one just hangs there
    if (view.live && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }
  return {place};
};

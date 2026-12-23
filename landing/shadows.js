"use strict";
// Orangutan shadows that swing past on vines behind the opening screen. A click makes one lose its grip.
window.SpecTreeShadows = (back, front, still) => {
  const FLOOR = 2885, GRAVITY = 2300, GRIP = [150, -22], MIDDLE = [205, 270];
  const NS = "http://www.w3.org/2000/svg", between = (a, b) => a + Math.random() * (b - a);
  const add = (parent, name, inner) => { const e = document.createElementNS(NS, "svg"); e.setAttribute("class", name); e.innerHTML = inner; parent.append(e); return e; };
  // The climbers' round heads, ears, pear bodies and long arms in one flat colour, with each one's own hair.
  const HANG = "M12 131L13 134L20 136L21 138L19 150L18 163L23 168L21 181L22 193L23 194L29 195L31 197L30 210L32 222L35 223L43 222L45 222L54 244L63 246L73 268L76 269L81 267L84 268L88 280L93 289L98 290L101 294L106 296L107 298L100 314L98 321L100 326L94 338L93 344L92 351L97 354L98 356L95 364L84 369L79 377L66 378L56 383L54 387L54 395L45 404L38 416L39 421L34 433L32 446L40 450L41 464L44 476L47 477L57 474L62 482L61 485L55 490L51 495L51 500L53 505L57 508L64 510L79 512L95 509L112 502L119 502L122 489L120 483L120 476L122 471L110 458L110 443L112 441L118 443L122 443L132 435L136 434L139 435L143 445L150 454L153 454L163 449L178 459L191 457L198 462L206 464L220 457L227 462L235 464L248 449L255 450L258 449L268 437L276 434L281 435L284 434L296 440L303 440L305 442L302 451L301 459L290 467L287 473L287 476L292 481L295 488L294 492L296 496L302 503L317 510L334 514L351 513L358 511L362 508L365 503L365 498L362 493L356 487L355 485L360 474L366 473L368 471L375 447L377 445L381 445L382 443L381 436L373 417L374 415L378 411L378 408L368 399L355 392L353 388L352 386L340 380L329 376L326 370L323 367L312 365L311 363L311 355L312 353L315 353L323 358L336 351L343 355L351 357L365 354L371 358L378 359L393 349L395 349L400 353L406 354L407 353L416 332L417 331L422 331L424 329L428 305L430 303L435 303L437 300L431 275L433 273L438 272L440 269L435 257L428 247L430 242L430 240L421 217L425 211L415 197L416 188L414 178L422 158L422 154L420 151L415 149L407 151L404 144L399 142L395 143L391 148L382 146L379 147L377 150L376 154L379 177L376 189L377 201L374 219L378 225L375 237L374 249L375 251L379 253L380 255L374 265L370 280L362 284L354 279L336 277L334 275L335 269L331 265L321 263L310 262L306 257L292 249L286 241L288 235L287 233L279 228L278 226L280 224L292 217L299 210L302 199L300 189L297 184L292 179L285 175L277 172L272 167L272 153L269 143L265 134L258 124L246 113L230 105L211 102L194 103L176 110L162 120L151 134L147 142L144 152L137 157L133 165L134 175L141 184L140 192L141 199L144 206L149 214L148 217L147 219L144 219L132 210L123 206L122 204L123 201L122 199L117 194L103 185L103 182L105 179L104 176L96 168L87 161L87 155L81 134L82 132L86 131L87 129L86 106L88 104L94 105L97 103L98 79L100 78L106 76L114 55L116 54L122 55L126 54L135 32L138 32L144 36L148 35L156 12L158 10L162 10L163 8L164 -3L168 -10L171 -18L171 -30L168 -38L164 -43L159 -47L153 -49L145 -48L139 -43L133 -37L129 -26L119 -23L114 -19L113 -15L114 -10L113 -8L98 1L93 6L91 11L80 17L75 20L70 26L69 32L58 38L49 46L49 49L51 54L51 56L40 70L36 77L36 81L28 91L24 96L22 103L25 107L25 109L17 120Z";
  const FALL = "M-33 198L-32 200L-26 203L-24 205L-28 217L-29 230L-25 236L-26 249L-26 261L-24 263L-19 264L-17 265L-15 279L-12 291L-8 292L-1 289L1 289L16 305L27 305L34 312L41 317L55 313L62 320L70 323L87 314L97 318L100 325L94 338L91 353L82 355L79 356L71 364L58 364L48 368L45 373L45 380L36 390L28 402L29 407L23 418L19 431L20 433L24 435L25 437L21 450L20 461L10 472L6 481L6 487L9 491L16 493L25 493L40 488L55 479L61 482L66 481L74 458L76 457L82 458L85 455L79 434L80 431L82 430L90 430L105 422L117 431L121 432L125 432L128 435L136 433L138 434L143 445L150 454L153 454L163 449L178 459L191 457L198 462L206 464L220 457L227 462L231 464L235 464L247 449L250 448L255 450L259 449L272 433L274 432L279 435L283 434L286 427L290 424L292 425L298 430L306 433L318 425L320 425L322 426L329 444L334 445L335 447L333 464L334 471L343 472L349 480L352 483L356 484L360 483L371 489L381 492L394 493L399 491L403 488L404 482L401 473L394 466L381 455L383 450L388 449L390 446L384 420L385 418L390 415L391 411L384 402L374 392L373 386L362 378L351 371L349 364L346 362L339 360L324 360L322 359L318 353L318 349L317 343L310 325L311 322L316 320L318 316L321 314L328 317L336 318L351 313L357 317L364 318L380 307L387 311L394 312L405 293L407 292L412 292L415 291L424 268L426 267L431 268L434 266L434 240L436 238L442 237L444 234L436 210L436 208L438 206L438 203L430 180L431 177L435 175L435 172L422 150L423 147L427 145L428 142L424 136L416 127L416 119L414 110L422 88L421 85L419 82L414 81L407 83L404 76L399 74L394 76L391 80L382 78L378 80L376 83L379 109L376 120L377 132L374 140L372 152L373 154L377 156L378 158L374 171L373 184L376 186L382 186L384 189L381 206L380 213L382 217L375 226L371 231L368 239L366 240L356 240L344 245L339 240L332 237L315 241L311 233L305 230L296 230L287 233L279 228L278 226L279 224L292 217L300 208L302 197L299 187L291 178L285 175L277 172L272 167L271 152L268 140L263 130L254 120L244 112L233 106L220 103L208 102L197 103L185 106L175 110L166 116L159 123L152 131L148 140L144 152L138 155L135 159L133 166L134 173L136 178L141 183L140 192L141 200L144 206L149 214L146 223L135 228L129 232L114 233L107 235L100 240L91 237L82 237L70 244L65 238L57 235L45 240L43 240L29 223L29 221L32 218L33 216L26 194L28 191L34 190L36 188L31 163L35 157L33 133L34 120L31 109L34 84L33 81L30 79L26 78L20 80L16 76L12 74L6 76L3 83L-6 81L-10 83L-12 86L-12 90L-4 110L-6 120L-5 130L-11 141L-11 146L-19 156L-22 162L-24 169L-21 173L-20 176L-28 186Z";
  const HAIR = [
    "M176 104Q168 74 146 62M192 98Q190 64 176 44M208 97Q210 62 226 42M224 100Q234 74 256 66", // Valentino
    "M196 98Q194 78 184 66M212 98Q216 78 226 68", // Beni
    "M172 106Q160 82 142 78M188 99Q182 72 168 58M205 97V54M222 99Q228 72 242 58M238 106Q250 84 266 80", // Alba
    "M150 124Q178 78 250 92M160 112Q196 70 262 104M176 102Q220 76 272 122", // Cinta
    "M207 100Q203 80 210 64" // Meryl
  ];
  const ape = (shape, who) => `<path fill="currentColor" d="${shape}"/><path fill="none" stroke="currentColor" stroke-width="${who === 3 ? 20 : who === 4 ? 22 : 7}" stroke-linecap="round" stroke-linejoin="round" d="${HAIR[who]}"/>`;
  // Where along the visible height each one holds on, and how much vine hangs below, so that no two in a row match.
  const HOLD = [[.3, 330], [.85, 90], [.05, 520], [.6, 210], [.4, 60], [.95, 160], [.18, 420]];
  let view = null, pass = null, wait = 1.2, turn = Math.floor(Math.random() * 35), side = 1, falling = [], bits = [], running = false, last = 0;

  // One pass: a long vine swings in from one side, crosses, and leaves on the other.
  function begin() {
    const who = turn % HAIR.length, [height, tail] = HOLD[turn % HOLD.length]; turn++; side = -side;
    const k = view.phone ? between(.28, .33) : between(.36, .45), left = -view.x / view.s, right = (view.w - view.x) / view.s;
    const half = (right - left) / 2 + 420 * k + 40, radius = half * (view.phone ? 2.1 : 1.75);
    const y = view.top + (view.phone ? 40 : 10) + height * (FLOOR - 40 - view.top - 500 * k - (view.phone ? 40 : 10));
    const el = add(back, "ape", `<path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M0 0V${radius}q12 ${tail * .5} -4 ${tail}"/><g class="body"><g transform="scale(${k * side} ${k}) translate(${-GRIP[0]} ${-GRIP[1]})">${ape(HANG, who)}<ellipse cx="205" cy="220" rx="190" ry="270" fill="transparent"/></g></g>`);
    pass = {el, who, k, side, radius, x: (left + right) / 2, y: y - radius, reach: Math.asin(half / radius), time: 0, length: view.phone ? 3.6 : 4.8, angle: 0, speed: 0, held: true, body: el.querySelector(".body")};
    const p = pass; p.body.addEventListener("click", () => letGo(p));
    if (still.matches) { p.angle = -side * p.reach * .4; paint(p); }
  }
  function paint(p) {
    p.el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.angle}rad)`;
    p.body.setAttribute("transform", `translate(0 ${p.radius}) rotate(${(p.speed * 16).toFixed(2)})`); // the body trails the vine a little
  }
  function letGo(p) {
    if (!p.held) return;
    p.held = false; p.body.remove(); // the vine swings on without it
    if (still.matches) return;
    const mx = (MIDDLE[0] - GRIP[0]) * p.k * p.side, my = (MIDDLE[1] - GRIP[1]) * p.k, r = p.angle, reach = p.radius + my;
    const el = add(back, "ape", `<g transform="scale(${p.k * p.side} ${p.k}) translate(${-MIDDLE[0]} ${-MIDDLE[1]})">${ape(FALL, p.who)}</g>`);
    falling.push({el, k: p.k, x: p.x + mx * Math.cos(r) - reach * Math.sin(r), y: p.y + mx * Math.sin(r) + reach * Math.cos(r),
      vx: -p.speed * reach * .55, vy: -170, r, vr: (p.speed > 0 ? -1 : 1) * between(6, 9), crashed: false});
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

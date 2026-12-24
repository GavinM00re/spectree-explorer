"use strict";
{
  const art = window.SpecTreeClimbArt, $ = id => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const N = 105328, LAST = 9;
  // Scene height at each level, and the dip in the treetops where the climber slips.
  // The lesson (stops 1 to 5) and the method (6 to 9) share the climb from the forest floor to the clouds.
  const PATH = [[0, 2760], [1, 2466], [2, 2171], [3, 1877], [4, 1583], [5, 1293], [6, 1007], [7, 740], [8, 510], [9, 270]];
  const SLIP = 7, DROP = [[SLIP + .02, 0], [SLIP + .14, 170], [SLIP + .28, 170], [SLIP + .6, 0]];
  const along = (points, t) => {
    if (t <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) if (t <= points[i][0]) {
      const [a, u] = points[i - 1], [b, v] = points[i];
      return u + (v - u) * (t - a) / (b - a);
    }
    return points[points.length - 1][1];
  };
  const svg = (inner, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`;

  $("scene").innerHTML = ["sky", "far", "main", "fore"].map(k => `<div class="layer" data-k="${k}">${svg(art[k] + (k === "main" ? `<path d="M-900 2990H2300V3700H-900Z" fill="#17302f"/>${art.turf}` : ""), "0 0 1400 3000")}</div>`).join("");
  const layers = [...document.querySelectorAll(".layer")], main = layers[2];
  if (art.sway) art.sway(main.querySelector("svg"));
  // The wings are clipped along the edges of the trunk, so a climber inside one looks as if it is behind the tree.
  const wings = ["left", "right"].map(side => { const w = document.createElement("div"); w.className = `wing ${side}`; main.append(w); return w; });
  const shade = document.createElement("div"); shade.className = "layer"; shade.dataset.k = "shade"; main.before(shade); layers.push(shade);

  // A wooden sign on the forest floor, its words painted on, points the way to the whole decision tree. It stands at the origin of its own small drawing, in scene units.
  const post = document.createElement("a"); post.className = "post"; post.href = "v7_map/paths.html"; post.setAttribute("aria-label", "Tree View: the full decision tree");
  post.innerHTML = `<svg viewBox="-110 -230 220 240" aria-hidden="true">
    <path fill="#5a3423" d="M-13 -188Q0 -194 13 -188L16 2H-16Z"/><path fill="#744230" d="M-13 -188Q-8 -191 -3 -191L-4 2H-16Z"/>
    <g class="board"><path fill="#4a2a1c" d="M-98 -163Q-104 -164 -104 -157L-102 -98Q-102 -92 -95 -92Q-10 -96 66 -92Q71 -92 75 -96L106 -126V-134Z"/>
    <path fill="#8a5236" d="M-98 -171Q-20 -176 66 -172Q71 -172 75 -168L104 -138Q108 -134 104 -130L75 -102Q71 -98 66 -98Q-20 -102 -95 -98Q-102 -98 -102 -104Q-98 -118 -103 -133Q-100 -148 -104 -164Q-104 -171 -98 -171Z"/>
    <path fill="#744230" d="M-102 -118Q-20 -123 40 -119T91 -118L75 -102Q71 -98 66 -98Q-20 -102 -95 -98Q-102 -98 -102 -104Q-100 -110 -102 -118Z"/>
    <g fill="none" stroke="#6a3b29" stroke-width="2.6" stroke-linecap="round"><path d="M-90 -161Q-60 -164 -34 -162M10 -164Q36 -165 60 -162M-88 -107Q-62 -109 -40 -107M18 -108Q40 -110 62 -107"/></g>
    <path fill="#fff7e6" stroke="#fff7e6" stroke-width="1.6" stroke-linejoin="round" d="M-77.8 -144.9Q-77.9 -144 -77.9 -143Q-77.9 -141.3 -78.1 -139.9Q-78.3 -138.4 -78.4 -137.9Q-78.4 -137.4 -78.5 -136.9V-136.6Q-78.5 -135.7 -78.9 -134.8L-79.1 -132.6L-79.3 -128V-125.5Q-79.3 -123.7 -79.5 -123.5L-79.4 -122.3V-121.7L-79.5 -121.1Q-79.5 -121 -79.6 -121Q-79.5 -120.4 -80 -119.7Q-80.6 -119 -81.4 -118.9L-82.3 -118.7Q-82.5 -118.7 -82.8 -118.7Q-83.2 -118.7 -83.4 -118.8Q-83.7 -118.9 -83.9 -119Q-84.4 -119.3 -84.6 -120.1Q-84.7 -120.4 -85.2 -123.1Q-85.2 -123.7 -85.3 -124.6L-85.1 -125.7V-126.7Q-85.1 -127.6 -84.9 -127.9Q-85.1 -128.2 -84.7 -129.2Q-85 -129.6 -84.6 -131.1Q-84.8 -131.8 -84.6 -131.9Q-84.5 -132.2 -84.5 -133.3L-84.5 -133.8Q-84.5 -135.2 -84.2 -136.4Q-84.3 -136.5 -84.2 -137.2Q-84.1 -137.8 -84.1 -138.7V-139Q-84 -139.8 -84 -140.6L-84 -141Q-84 -141.3 -83.8 -142.2Q-83.7 -143.1 -83.6 -144.1H-83.7Q-88.9 -142.7 -90.1 -142.7L-90.9 -142.6Q-91.6 -142.6 -92.4 -142.8Q-92.8 -143 -93 -143.9Q-93 -145.5 -92.3 -146.2Q-91.6 -147 -89.6 -147.6Q-89.1 -147.6 -83.6 -149.6L-81.5 -150.1Q-80.9 -150.3 -79.6 -150.3Q-78.3 -150.3 -77.5 -150.6Q-76.6 -151 -75.6 -151.1Q-74.6 -151.3 -73.5 -151.5Q-72.9 -151.7 -71.5 -151.4Q-71 -151.4 -69.8 -150.3L-69.5 -149.6Q-69.5 -149.3 -69.3 -149.2Q-69.2 -147.8 -69.9 -147.4Q-70.2 -147.3 -71 -147.1Q-71.9 -147.1 -75.8 -146.1Q-76 -146.1 -77.8 -145.8L-77.8 -145.1ZM-68 -132.8Q-68 -133.3 -68.1 -133.9V-134.2Q-68.1 -134.5 -68.2 -134.9Q-68.2 -135.4 -68.1 -135.8Q-68.1 -136.8 -67.8 -137.1Q-67.8 -137.3 -67.1 -138.2Q-67 -138.4 -66.4 -138.8Q-65.6 -139.1 -65.3 -139.1Q-65.1 -139.3 -64 -139Q-63.5 -138.9 -62.5 -138.6Q-62.2 -138.5 -61.6 -137.9Q-61.7 -137.7 -61.9 -136.4Q-62.2 -135.2 -62.1 -134.4Q-61.8 -134.6 -61.1 -135.4Q-60.4 -136.2 -60.3 -136.2Q-59 -136.8 -57.8 -137.1Q-56.1 -137.2 -55.5 -136.8Q-55.1 -136.7 -54.8 -136.4Q-54.4 -136 -54.1 -135.1Q-53.8 -134.1 -54.1 -133.9Q-54.4 -133.6 -56.1 -133.5Q-56.2 -133.5 -56.8 -133.1L-59.3 -131.1Q-60.1 -130.7 -60.4 -130.4L-61.3 -128.7Q-61.4 -128.6 -61.4 -127.4Q-61.5 -126.2 -61.4 -125.7Q-61.4 -125.2 -61.4 -122.4V-120.3Q-61.4 -118.6 -61.5 -118.3Q-61.5 -118.1 -61.9 -117.4Q-62 -117.1 -62.8 -117.1Q-64.7 -115.7 -65.2 -117.3L-65.9 -117.7Q-66.3 -117.9 -66.4 -118.2Q-66.8 -118.7 -66.8 -118.8L-67 -119.5L-67.2 -120.1Q-67.4 -120.1 -67.5 -122Q-67.6 -123.8 -67.6 -124.2Q-67.6 -124.6 -67.7 -125.1Q-67.3 -125.4 -67.4 -126.3Q-67.4 -127.1 -67.5 -127.6Q-67.6 -128 -67.5 -128.2Q-67.4 -128.3 -67.5 -129.5Q-67.7 -129.7 -67.6 -130.2ZM-41.9 -134.1Q-41.7 -134.8 -41.9 -135.9Q-42.3 -136.2 -42.9 -136.2Q-43.6 -136.2 -44.2 -134.8Q-45 -133.7 -45.4 -132.2H-45.4Q-45.9 -130.2 -45.9 -130Q-45.2 -129.8 -44.7 -129.9Q-44.2 -129.9 -43.5 -130.4Q-42.4 -131.5 -41.9 -134.1ZM-42 -127 -43.8 -126.9Q-45.4 -126.9 -46.2 -127.2L-46.1 -126.2Q-45.9 -122.2 -43.8 -120.9Q-43.2 -120.7 -42.9 -120.7Q-42.5 -120.7 -41.8 -121.1Q-41.6 -121.2 -41.5 -121.6Q-41.4 -122 -41 -122Q-39 -124.5 -38 -124Q-36.9 -123.3 -36.9 -122.9Q-36.9 -122.7 -37.2 -122.5V-122.2Q-37.2 -121.7 -37.8 -120.4Q-38.4 -119.1 -39.1 -118.3Q-39.4 -117.5 -40 -117.2Q-41.5 -116.3 -43.3 -116.5Q-43.7 -116.5 -43.8 -116.7Q-44.2 -116.7 -44.4 -116.7L-44.8 -116.7Q-45.3 -116.7 -45.5 -116.9Q-46 -117.2 -46.2 -117.2Q-47.5 -117.7 -47.8 -118Q-48 -118.2 -48.2 -118.3Q-48.4 -118.4 -49.2 -119.3Q-49.8 -119.9 -49.9 -120Q-50.2 -120.5 -50.4 -120.7Q-50.6 -120.9 -50.7 -121.5Q-50.9 -121.8 -50.9 -122.2L-51.1 -122.6Q-51.1 -122.9 -51.4 -123.1Q-51.7 -123.4 -51.7 -123.8V-124.2Q-51.9 -124.3 -51.8 -124.8V-126.1L-51.8 -126.5V-126.9Q-51.9 -127.1 -51.7 -127.7L-51.8 -128.1Q-51.7 -128.2 -51.6 -128.9Q-51.4 -129.9 -51.2 -130.2V-130.6Q-51.1 -130.8 -51.1 -131Q-51.1 -131.3 -51 -131.6Q-50.9 -131.9 -50.2 -133.8L-49.5 -135.5Q-49.1 -136.2 -48.4 -137.1Q-48.3 -137.3 -48 -138L-47.4 -138.5Q-47.1 -139 -46.5 -139.2Q-45.8 -139.5 -45.4 -139.5L-44.1 -139.7Q-43.8 -139.7 -43.7 -139.7H-43.1Q-42 -139.6 -41.3 -139.2Q-39.9 -138.8 -39.2 -138.1Q-37.7 -136.4 -37.7 -134.8Q-37.7 -133.3 -38.2 -132.1Q-39.4 -129.4 -39.9 -128.6Q-40.8 -127 -42 -127ZM-23.3 -134.1Q-23.1 -134.8 -23.4 -135.9Q-23.7 -136.2 -24.3 -136.2Q-25 -136.2 -25.6 -134.8Q-26.4 -133.7 -26.8 -132.2H-26.8Q-27.4 -130.2 -27.4 -130Q-26.6 -129.8 -26.1 -129.9Q-25.6 -129.9 -25 -130.4Q-23.8 -131.5 -23.3 -134.1ZM-23.5 -127 -25.3 -126.9Q-26.8 -126.9 -27.7 -127.2L-27.5 -126.2Q-27.4 -122.2 -25.3 -120.9Q-24.7 -120.7 -24.3 -120.7Q-23.9 -120.7 -23.3 -121.1Q-23.1 -121.2 -22.9 -121.6Q-22.9 -122 -22.4 -122Q-20.4 -124.5 -19.4 -124Q-18.4 -123.3 -18.4 -122.9Q-18.4 -122.7 -18.6 -122.5V-122.2Q-18.6 -121.7 -19.2 -120.4Q-19.8 -119.1 -20.5 -118.3Q-20.9 -117.5 -21.4 -117.2Q-23 -116.3 -24.7 -116.5Q-25.1 -116.5 -25.3 -116.7Q-25.7 -116.7 -25.9 -116.7L-26.2 -116.7Q-26.7 -116.7 -27 -116.9Q-27.5 -117.2 -27.7 -117.2Q-28.9 -117.7 -29.2 -118Q-29.5 -118.2 -29.7 -118.3Q-29.9 -118.4 -30.6 -119.3Q-31.2 -119.9 -31.3 -120Q-31.6 -120.5 -31.8 -120.7Q-32.1 -120.9 -32.1 -121.5Q-32.3 -121.8 -32.3 -122.2L-32.5 -122.6Q-32.5 -122.9 -32.8 -123.1Q-33.1 -123.4 -33.1 -123.8V-124.2Q-33.3 -124.3 -33.2 -124.8V-126.1L-33.2 -126.5V-126.9Q-33.3 -127.1 -33.1 -127.7L-33.2 -128.1Q-33.1 -128.2 -33 -128.9Q-32.8 -129.9 -32.6 -130.2V-130.6Q-32.5 -130.8 -32.5 -131Q-32.5 -131.3 -32.4 -131.6Q-32.3 -131.9 -31.7 -133.8L-30.9 -135.5Q-30.5 -136.2 -29.8 -137.1Q-29.8 -137.3 -29.4 -138L-28.8 -138.5Q-28.5 -139 -27.9 -139.2Q-27.2 -139.5 -26.9 -139.5L-25.5 -139.7Q-25.3 -139.7 -25.2 -139.7H-24.5Q-23.5 -139.6 -22.8 -139.2Q-21.3 -138.8 -20.6 -138.1Q-19.1 -136.4 -19.1 -134.8Q-19.1 -133.3 -19.6 -132.1Q-20.8 -129.4 -21.4 -128.6Q-22.2 -127 -23.5 -127ZM1 -140.8 1.4 -138.4V-137.3Q1.9 -136 2 -134.6Q2.8 -130.1 2.9 -129.5Q3 -128.8 3.1 -128.2Q3.3 -127.6 3.2 -127.5Q3.2 -127.1 3.2 -126.8Q3.3 -126.6 3.3 -126.4Q3.4 -126.2 3.5 -126.2Q3.6 -126.1 3.7 -126.2Q4 -126.4 4.5 -128.2Q5.1 -129.5 5.3 -130.5Q5.4 -131.1 5.7 -132.3Q6.1 -133.4 6.3 -134.3Q6.7 -135.1 6.8 -136.1Q7 -137 7 -137.2Q7 -137.3 7.2 -137.6Q7.7 -139 7.7 -139.8Q7.7 -140.6 7.9 -141.4Q7.9 -142.7 8.5 -144.7Q8.5 -144.8 8.8 -145.9Q9.1 -147 9.6 -147.9Q10.4 -150 12.4 -150.7Q13.2 -151 14.2 -151Q15.2 -151 15.6 -150.7Q16 -150.5 16 -149.6Q15.9 -149.3 15.9 -148.7L14.4 -144L13.7 -142.4L13.1 -141.2Q13.1 -141.1 12.9 -140.6L12.4 -139Q12.3 -138.3 12.2 -138.1L11.3 -135.3Q11.1 -135.1 11 -134.1Q10.6 -132.8 10.3 -132.3Q10 -131.3 10 -130.9Q10 -130.5 9.7 -129.8Q9.5 -129.1 9.4 -129Q9.3 -129 9.2 -128.4Q9 -127.8 9 -127.2Q8.8 -127.1 8.8 -126.3Q8.5 -125.7 8.4 -124.5Q8.2 -124.1 8.2 -123.2Q7.7 -121.4 6.9 -120.3Q6.1 -119.3 4.6 -119Q3.2 -118.7 2.6 -119Q2.4 -119 1.9 -119.1Q1.7 -119.1 1.6 -119.2Q1.3 -119.2 0.5 -119.7Q-0 -119.9 -0.4 -120.3Q-0.8 -120.8 -1.3 -121.4Q-1.4 -121.7 -1.9 -122.4Q-2.1 -123.7 -2.3 -123.9Q-2.4 -124.2 -2.4 -124.3L-2.7 -125.4Q-2.6 -125.4 -2.6 -125.3Q-2.7 -126.7 -2.6 -127.6Q-2.8 -128.1 -2.6 -129.1Q-2.6 -129.8 -2.8 -130.4Q-3.3 -131.8 -3.4 -132.3Q-3.4 -132.9 -3.5 -134.1Q-3.5 -135.3 -3.6 -136.2L-4.5 -140.9Q-4.7 -142.5 -4.7 -142.8Q-4.6 -143 -4.7 -143.1Q-4.7 -143.2 -4.7 -143.4Q-4.7 -143.7 -4.8 -144.1Q-5.1 -144.9 -5.2 -145.3Q-6.9 -149.6 -4.5 -150.1Q-4.2 -150.2 -3.2 -150.2Q-2.2 -150.2 -1.9 -150.2Q-1.6 -150.1 -1.2 -149.8Q-0.1 -149.1 0.4 -144.3Q0.8 -141.8 0.9 -141.5Q1 -141.1 1 -140.8ZM20.6 -149.1Q23.8 -149.1 25.2 -147.7Q25.2 -146.9 24 -144.4Q23.8 -143.5 23.4 -143L22.8 -142.4Q22.5 -142.3 22.3 -142.3Q20.5 -141.8 19.5 -142.9Q19.3 -143.2 19.1 -143.4Q18.8 -143.5 18.7 -144.3Q18.2 -144.9 18.2 -145.2Q18.1 -148.3 20.4 -149.1ZM20.2 -137.5Q20.7 -137.8 22.5 -137Q22.7 -136.8 23.1 -136.6L23.8 -136Q24 -135.8 24 -135.4V-131.1Q24 -130.1 23.9 -129.3V-129Q23.8 -127 24.2 -120Q24.3 -118.6 23.5 -118.3Q22.7 -118.3 22.5 -118.6Q22.3 -118.7 22.1 -118.7H21.8L21.5 -118.6Q21.4 -118.6 21 -118.8Q20.6 -119 20.4 -119.2Q20.3 -119.5 20 -119.5Q19.5 -119.7 19.4 -120.3Q18.8 -121.6 18.7 -121.8Q18.7 -122.1 18.6 -122.4L18.3 -126.6Q18.3 -127.4 18.4 -127.7V-128.9Q18.5 -129.5 18.5 -130.9Q18.6 -132.3 18.7 -133.2Q18.6 -134.5 18.6 -134.9Q18.6 -135.4 18.6 -135.6Q18.1 -136.1 18.7 -137Q19.3 -137.5 19.9 -137.5ZM38.8 -134.1Q39 -134.8 38.8 -135.9Q38.5 -136.2 37.9 -136.2Q37.1 -136.2 36.5 -134.8Q35.8 -133.7 35.4 -132.2H35.3Q34.8 -130.2 34.8 -130Q35.6 -129.8 36.1 -129.9Q36.5 -129.9 37.2 -130.4Q38.3 -131.5 38.8 -134.1ZM38.7 -127 36.9 -126.9Q35.4 -126.9 34.5 -127.2L34.6 -126.2Q34.8 -122.2 36.9 -120.9Q37.5 -120.7 37.9 -120.7Q38.3 -120.7 38.9 -121.1Q39.1 -121.2 39.2 -121.6Q39.3 -122 39.7 -122Q41.7 -124.5 42.8 -124Q43.8 -123.3 43.8 -122.9Q43.8 -122.7 43.5 -122.5V-122.2Q43.5 -121.7 42.9 -120.4Q42.3 -119.1 41.6 -118.3Q41.3 -117.5 40.8 -117.2Q39.2 -116.3 37.4 -116.5Q37 -116.5 36.9 -116.7Q36.5 -116.7 36.3 -116.7L35.9 -116.7Q35.5 -116.7 35.2 -116.9Q34.7 -117.2 34.5 -117.2Q33.2 -117.7 33 -118Q32.7 -118.2 32.5 -118.3Q32.3 -118.4 31.6 -119.3Q30.9 -119.9 30.8 -120Q30.5 -120.5 30.3 -120.7Q30.1 -120.9 30 -121.5Q29.9 -121.8 29.9 -122.2L29.7 -122.6Q29.7 -122.9 29.4 -123.1Q29.1 -123.4 29.1 -123.8V-124.2Q28.9 -124.3 29 -124.8V-126.1L28.9 -126.5V-126.9Q28.9 -127.1 29 -127.7L29 -128.1Q29 -128.2 29.1 -128.9Q29.3 -129.9 29.6 -130.2V-130.6Q29.6 -130.8 29.6 -131Q29.6 -131.3 29.7 -131.6Q29.9 -131.9 30.5 -133.8L31.3 -135.5Q31.6 -136.2 32.3 -137.1Q32.4 -137.3 32.7 -138L33.4 -138.5Q33.7 -139 34.3 -139.2Q34.9 -139.5 35.3 -139.5L36.6 -139.7Q36.9 -139.7 37 -139.7H37.6Q38.7 -139.6 39.4 -139.2Q40.8 -138.8 41.5 -138.1Q43 -136.4 43 -134.8Q43 -133.3 42.6 -132.1Q41.3 -129.4 40.8 -128.6Q39.9 -127 38.7 -127ZM53.3 -132.3 53.3 -130.2V-128.7L53.4 -126.8Q53.4 -124.8 53.8 -122.3L54.1 -121.9Q54.1 -122.4 54.3 -122.8Q54.4 -123.2 54.4 -123.7L55.1 -126.3Q55.1 -126.4 55.4 -126.9Q55.6 -127.4 56 -128.7Q56.4 -130.1 56.5 -131.1Q56.6 -132.1 56.7 -132.5Q56.8 -132.9 56.6 -133.6L56.9 -135.6Q56.9 -136.2 57.1 -136.5Q59.1 -136.8 59.8 -136.9Q59.8 -136.6 60.1 -136.1Q60.1 -135.9 60.4 -135.2L60.6 -134.3Q60.9 -133.7 61.4 -128.3Q61.4 -126.6 62.3 -123.6Q62.5 -124 62.5 -124.5Q62.8 -124.8 62.8 -126.1L63.3 -127.4L64.2 -132.4L64.4 -134.6L64.8 -136.1Q64.9 -136.7 65.2 -137Q65.5 -137.3 66.3 -137.2H67.5Q67.8 -137 68.4 -137L69 -136.8Q69 -136.2 68.9 -135.5Q68.9 -134.9 68.5 -132.8Q67.9 -125.8 67.6 -124.4Q67.6 -124.1 67.5 -123.9Q67.4 -123.2 66.8 -120.6Q66.8 -120.2 65.8 -119.1Q65.4 -118.6 64.7 -118.4Q64.5 -118.2 63.8 -118.1Q63.1 -118 62.4 -118.3Q61.7 -118.6 61.6 -118.7Q61.1 -119.1 60.3 -119.3L59.6 -119.6Q59 -120.3 58.9 -120.4Q58.7 -120.7 58.6 -121.8Q58.5 -121.8 58.3 -123.1Q57.8 -121 57.8 -120.7Q57.5 -119.9 57.4 -119.8Q57.4 -119.6 57.3 -119.4Q57.3 -119.2 57.2 -119Q57.2 -118.7 56.9 -118.4Q56.6 -118 55.7 -117.8Q54.8 -117.6 53.4 -117.8L52.8 -117.7Q52.5 -117.7 52.1 -117.8Q51.5 -118.2 51.3 -118.8Q50.7 -119.6 50.2 -120.6Q49.9 -120.9 49.5 -122.6Q49 -123.6 49 -123.7V-124.2Q48.8 -124.4 48.6 -125.4Q48.4 -126.3 48.5 -126.8Q48.3 -127 48.3 -127.8Q48.2 -128.3 48.2 -129.4Q48.1 -131.2 47.9 -131.8Q47.9 -132.4 47.5 -133.5Q47.1 -135.7 47.3 -136.1Q47.1 -136.4 47.5 -137.3Q47.5 -137.5 48.7 -138.6Q49.4 -138.8 49.7 -138.6Q50.1 -138.4 50.6 -138.4L52.3 -137.9Q53.8 -137.5 53.5 -134.6L53.3 -132.7Q53.3 -132.6 53.3 -132.5Z"/></g>
    <path fill="#1f6a3a" d="M-40 6Q-34 -14 -40 -26Q-26 -14 -25 0Q-22 -20 -12 -34Q-13 -14 -9 0Q-4 -12 4 -20Q3 -8 7 0Q12 -22 24 -32Q20 -14 24 0Q30 -12 40 -18Q34 -6 38 6Z"/><path fill="#2f8a45" d="M-30 8Q-28 -6 -34 -14Q-20 -8 -17 3Q-13 -10 -4 -14Q-6 -4 -2 4Q6 -12 14 -16Q11 -4 15 4Q22 -6 32 -8Q26 0 28 8Z"/></svg>`;
  main.append(post);
  const stops = [...document.querySelectorAll(".stop")];

  let ou = null, pose = "", quick = false;
  const setPose = p => { if (p !== pose) { pose = p; for (const e of ou.children) e.classList.toggle("on", e.dataset.p === p); } };
  // A gibbon rules compounds out for good; an orangutan weighs every answer. The app reads the same choice.
  const KINDS = {orangutan: ["Orangutan", "(Smarter, Recommended)", "valentino"], gibbon: ["Gibbon", "(Faster)", "lar"]}; // left to right
  const store = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* storage is optional */ } return null; };
  function dress(key) {
    ou = document.createElement("div"); ou.className = "ou";
    ou.innerHTML = Object.entries(art.spr[key]).map(([p, s]) => svg(s, "-40 -70 480 530").replace("<svg", `<svg data-p="${p}"`)).join("");
    quick = art.kinds.gibbon.includes(key); pose = ""; setPose("idle");
    return ou;
  }
  { // Nobody is on stage at first. Someone who scrolls up without choosing still gets a climber.
    const saved = store("spectree-climber");
    main.append(dress(art.spr[saved] ? saved : "valentino"));
  }

  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
  const tween = (ms, step) => new Promise(done => {
    if (still.matches) { step(1); done(); return; }
    const from = performance.now();
    requestAnimationFrame(function frame(now) {
      const u = Math.min(1, Math.max(0, now - from) / ms);
      step(u); if (u < 1) requestAnimationFrame(frame); else done();
    });
  });
  // Walk sideways with a waddle, in scene units from the middle of the trunk.
  const walk = (el, a, b, ms) => tween(ms, u => {
    const step = u < 1 ? Math.sin(u * ms / 75) : 0;
    el.style.transform = `translate(${(a + (b - a) * ease(u)).toFixed(1)}px,${(-Math.abs(step) * 7).toFixed(1)}px) rotate(${(step * 4).toFixed(1)}deg)`;
  });
  const aside = () => innerWidth <= 760 ? 160 : 195;
  const place = (el, x, y, rest = "") => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) ${rest}`; };
  // Beni rolls: one full turn about the middle of his body, 70 units above his feet.
  const roll = async (el, a, b, ms) => {
    el.classList.add("airborne");
    await tween(ms, u => {
      const e = ease(u), turn = Math.sign(b - a) * 360 * e;
      place(el, a + (b - a) * e, -70 - 6 * Math.abs(Math.sin(turn * Math.PI / 360)), `rotate(${turn.toFixed(1)}deg) translateY(70px)`);
    });
    place(el, b, 0); el.classList.remove("airborne");
  };
  // Cinta leaps, lands hard and squashes.
  const leap = async (el, a, b, ms, high) => {
    setPose("celebrate"); el.classList.add("airborne");
    await tween(ms, u => place(el, a + (b - a) * u, -4 * high * u * (1 - u), `rotate(${(Math.sign(b - a) * 9 * Math.sin(Math.PI * u)).toFixed(1)}deg)`));
    el.classList.remove("airborne"); setPose("idle");
    await tween(240, u => { const k = Math.sin(Math.PI * u); place(el, b, 0, `scale(${(1 + .16 * k).toFixed(3)},${(1 - .24 * k).toFixed(3)})`); });
  };
  // Valentino's face slides across his head, so he seems to look to one side and then the other.
  async function lookAround(el) {
    const skin = el.querySelector("[data-p=idle] path[fill='#4E3A34']"), face = document.createElementNS("http://www.w3.org/2000/svg", "g");
    let next = skin; skin.before(face);
    while (next) { const after = next.nextSibling; face.append(next); next = after; }
    const look = (from, to, ms) => tween(ms, u => { const at = from + (to - from) * ease(u); face.setAttribute("transform", `translate(${(at * 26).toFixed(1)} 0)`); place(el, -aside(), 0, `rotate(${(at * 3).toFixed(1)}deg)`); });
    for (const [from, to, ms] of [[0, -1, 260], [-1, -1, 420], [-1, 1, 420], [1, 1, 420], [1, 0, 220]]) if (wanted === shown) await look(from, to, ms);
    face.removeAttribute("transform");
    if (wanted === shown) { setPose("shrug"); await tween(520, () => {}); setPose("idle"); }
  }
  // Everyone comes out from behind the left of the trunk and ends up in front of it, each in their own way.
  const PACE = {lar: .65, meryl: 1.5};
  async function enter(el, key) {
    const pace = PACE[key] || 1, out = -aside();
    wings[0].append(el);
    if (key === "beni") await roll(el, 25, out, 900);
    else if (key === "cinta") await leap(el, 25, out, 430, 120);
    else await walk(el, 25, out, 950 * pace);
    if (key === "valentino") await lookAround(el);
    main.append(el);
    if (key === "beni") await roll(el, out, 0, 800);
    else if (key === "cinta") await leap(el, out, 0, 400, 90);
    else await walk(el, out, 0, 650 * pace);
    if (el !== ou || t > .05 || still.matches) return;
    setPose("celebrate"); setTimeout(() => { if (el === ou && pose === "celebrate" && t < .25) setPose("idle"); }, 900);
  }
  async function leave(el, key) {
    const go = key === "beni" ? roll : walk;
    await go(el, 0, aside(), 600);
    wings[1].append(el); await go(el, aside(), -25, 750);
    el.remove();
  }
  // The page scrolls only once someone has picked a climber or opened the introduction.
  const lock = on => document.documentElement.classList.toggle("locked", on), locked = () => document.documentElement.classList.contains("locked");
  lock(true);
  // One change at a time: a quick second choice waits its turn, and only the latest one counts.
  // Swaps happen on the forest floor: the page scrolls down first, and a climber left behind by a new scroll catches up after.
  let wanted = null, shown = null, moving = false, grounded = false, lag = 0;
  const FLOOR = along(PATH, 0);
  const comeDown = () => new Promise(done => {
    const limit = performance.now() + 1500;
    go(0);
    (function wait() { if (t < .005 || performance.now() > limit) done(); else requestAnimationFrame(wait); })();
  });
  // On the introduction nobody has chosen yet: the climber just walks in, and nothing is remembered for the app.
  async function callClimber(key, guest) {
    wanted = key;
    if (key) {
      if (!guest) { store("spectree-climber", key); store("spectree-kind", art.kinds.gibbon.includes(key) ? "gibbon" : "orangutan"); }
      document.body.classList.add("chosen"); lock(false);
    }
    if (moving) return;
    moving = true;
    while (shown !== wanted) {
      if (t > 0) { grounded = false; await comeDown(); }
      if (shown === wanted) break;
      grounded = true; draw();
      const old = ou, was = shown, first = !was; shown = wanted;
      if (first) old.remove(); else for (const e of old.children) e.classList.toggle("on", e.dataset.p === "idle");
      if (!wanted) { main.append(dress(was)); draw(); await leave(old, was); continue; } // back to the opening: nobody on stage
      const next = dress(shown);
      next.style.transform = "translate(25px)"; wings[0].append(next); draw();
      await Promise.all([first ? null : leave(old, was), enter(next, guest ? "" : shown)]);
    }
    moving = grounded = false;
    const behind = FLOOR - along(PATH, t) - (quick ? 0 : along(DROP, t));
    if (behind > 1) await tween(600, u => { lag = behind * (1 - ease(u)); draw(); });
  }

  // The opening: Start the climb, Yes or No, then the climbers, drawn as a small decision tree.
  const face = k => svg(art.spr[k].idle, "65 15 270 270"), body = document.body, begin = $("begin");
  $("two").innerHTML = Object.entries(KINDS).map(([k, [n, line, who]]) =>
    `<button type="button" data-kind="${k}" aria-pressed="false"><i>${face(who)}</i><b>${n}</b><em>${line}</em></button>`).join("");
  $("fan").innerHTML = art.kinds.orangutan.map(k => `<button type="button" data-who="${k}" aria-pressed="false"><i>${face(k)}</i><span>${art.names[k]}</span></button>`).join("");
  const [orangutan, gibbon] = $("two").children, faces = [...$("fan").children];
  let phase = "open", pan = 0, trunkEdge = 0;
  const press = (list, on) => { for (const b of list) b.setAttribute("aria-pressed", b === on); };
  const box = el => { // layout position inside the tree, whatever transforms are running
    let x = 0, y = 0; for (let e = el; e && e !== $("ask"); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return {x: x + el.offsetWidth / 2, top: y, bottom: y + el.offsetHeight, mid: y + el.offsetHeight / 2};
  };
  const grown = new Set();
  function twigs() {
    if (phase === "open") return;
    const b = box(begin), y = box($("yes")), n = box($("no")), h = box($("pick-title")), w = box($("who-title")), g = box(gibbon), o = box(orangutan);
    $("ready").style.setProperty("--lift", `${$("who").offsetTop - $("ready").offsetTop}px`); // a gibbon has no second row, so the buttons move up
    const link = (id, a, c, tone, on) => {
      if (!on) { grown.delete(id); return ""; }
      const fresh = !grown.has(id); grown.add(id);
      const m = (a.bottom + c.top) / 2;
      return `<path class="${tone}${fresh ? " grow" : ""}" pathLength="1" d="M${a.x} ${a.bottom + 3}C${a.x} ${m} ${c.x} ${m} ${c.x} ${c.top - 3}"/>`;
    };
    const picking = phase === "pick", fan = body.classList.contains("fanned");
    $("twigs").innerHTML = link("no", b, n, "dead", true) + link("yes", b, y, "live", true) + link("pick", y, h, "live", picking)
      + link("gibbon", h, g, "live", picking) + link("orangutan", h, o, "live", picking)
      + link("who", o, w, "live", fan) + faces.map(f => link(f.dataset.who, w, box(f), "live thin", fan)).join("");
  }
  const setPhase = p => { phase = p; body.dataset.phase = p; };
  let folding = false;
  setPhase("open");
  begin.onclick = () => {
    if (body.classList.contains("under")) return;
    if (phase !== "open" || folding) return;
    if (body.classList.contains("chosen")) { body.classList.remove("chosen"); callClimber(null); lock(true); go(0); } // the introduction's climber makes way for a real choice
    const label = begin.firstElementChild, was = label.getBoundingClientRect(), intro = $("intro"), at = intro.getBoundingClientRect();
    Object.assign(intro.style, {position: "fixed", left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`});
    document.body.append(intro); // fades where it stood while the hero is laid out again
    setPhase("split"); begin.tabIndex = -1;
    const now = label.getBoundingClientRect();
    if (!still.matches) {
      label.animate([{transform: `translate(${was.left - now.left}px,${was.top - now.top}px) scale(${was.width / now.width})`}, {transform: "none"}], {duration: 900, easing: "cubic-bezier(.3,.1,.2,1)"});
    }
    tween(1100, u => { pan = ease(u); draw(); });
    // Yes is already the answer: the branches grow, and its own branch goes straight on to the climbers.
    setTimeout(() => { body.classList.add("forked"); twigs(); }, still.matches ? 0 : 850);
    setTimeout(() => { setPhase("pick"); twigs(); orangutan.focus({preventScroll: true}); }, still.matches ? 0 : 1500);
  };
  // No folds the tree away from its tips to its root, then puts the opening back as it was.
  $("no").onclick = async () => {
    if (phase !== "pick" || folding) return;
    folding = true; for (const i of infos) i.open(false);
    body.classList.add("folding"); callClimber(null); go(0); lock(true);
    await tween(750, () => {});
    const label = begin.firstElementChild, was = label.getBoundingClientRect(), intro = $("intro");
    body.classList.remove("folding", "forked", "fanned", "choosing", "chosen", "solo");
    $("twigs").innerHTML = ""; grown.clear(); press([orangutan, gibbon, ...faces], null);
    intro.style.cssText = ""; $("hero").prepend(intro);
    setPhase("open"); begin.removeAttribute("tabindex"); begin.focus({preventScroll: true});
    if (!still.matches) {
      const now = label.getBoundingClientRect(), timing = {duration: 900, easing: "cubic-bezier(.3,.1,.2,1)"};
      label.animate([{transform: `translate(${was.left - now.left}px,${was.top - now.top}px) scale(${was.width / now.width})`}, {transform: "none"}], timing);
      begin.animate([{background: "transparent", color: "#fff7e6"}, {background: "transparent", color: "#fff7e6", offset: .6}, {}], timing); // the button forms around the words as they land
      intro.animate([{opacity: 0}, {opacity: 1}], {duration: 600, delay: 600, fill: "backwards"});
    }
    await tween(1100, u => { pan = 1 - ease(u); draw(); });
    folding = false;
  };
  gibbon.onclick = () => {
    press([gibbon, orangutan], gibbon); press(faces, null);
    body.classList.remove("fanned", "choosing"); body.classList.add("solo"); twigs(); callClimber(KINDS.gibbon[2]);
  };
  orangutan.onclick = () => {
    press([gibbon, orangutan], orangutan); body.classList.remove("solo");
    if (body.classList.contains("fanned")) return;
    body.classList.add("fanned", "choosing"); twigs();
    const from = box(orangutan);
    faces.forEach((f, i) => {
      const to = box(f);
      if (!still.matches) f.animate([{transform: `translate(${from.x - to.x}px,${from.mid - to.mid}px) scale(.3)`, opacity: 0}, {transform: "none", opacity: 1}], {duration: 520, delay: i * 70, fill: "backwards", easing: "cubic-bezier(.3,1.5,.5,1)"});
    });
    faces[0].focus({preventScroll: true});
  };
  $("fan").onclick = e => { const b = e.target.closest("button"); if (b) { press(faces, b); body.classList.remove("choosing"); callClimber(b.dataset.who); } };

  // Off to the app: the choices fade and the tree slides to where it stands there, so the jungle seems to be one place.
  // The browser then blends the two pages (@view-transition in landing.css and climb.css).
  $("ready").addEventListener("click", e => {
    const link = e.target.closest("a");
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches || body.classList.contains("leaving")) return;
    e.preventDefault(); for (const i of infos) i.open(false);
    body.classList.add("leaving");
    const w = innerWidth, panel = Math.min(470, w * .38) + 16, from = pan, to = w <= 760 ? pan : -panel / 2 / w / .18; // the panel's width in climb.css
    tween(750, u => { pan = from + (to - from) * ease(u); draw(); }).then(() => { location.href = link.href; });
  });
  addEventListener("pageshow", e => { if (e.persisted && body.classList.contains("leaving")) { body.classList.remove("leaving"); pan = 1; draw(); } }); // the Back button, with the page kept as it was

  // A button with a short explanation. Hovering shows it; a click or tap keeps it open.
  function explains(button, tip, show) {
    let pinned = false, timer = 0, shown = false;
    const open = on => {
      clearTimeout(timer); if (!on) pinned = false;
      if (on !== shown) { shown = on; show(on); button.setAttribute("aria-expanded", on); }
    };
    button.onclick = () => { const on = !pinned; open(on); pinned = on; };
    for (const el of [button, tip]) {
      // The mouse itself has to move: a button that slides under a resting cursor must not open.
      el.addEventListener("pointermove", e => { if (e.pointerType === "mouse") open(true); });
      el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !pinned) { clearTimeout(timer); timer = setTimeout(open, 400, false); } });
    }
    document.addEventListener("pointerdown", e => { if (!button.contains(e.target) && !tip.contains(e.target)) open(false); });
    return {button, tip, open};
  }
  const infos = [...document.querySelectorAll(".info")].map(button => {
    const tip = $(button.getAttribute("aria-controls")), row = button.parentNode;
    return explains(button, tip, on => {
      if (on) {
        // Beside the tree on a computer, as wide as the gap before the trunk allows; the upper, longer one may overlap the trunk, above the climber. On a phone it goes above the tree.
        const set = (name, px) => tip.style.setProperty(name, `${px.toFixed(1)}px`), b = button.getBoundingClientRect();
        set("--room", Math.max(row.id === "pick" ? 330 : 230, Math.min(340, trunkEdge - row.getBoundingClientRect().right - 30))); set("--over", row.offsetTop + 8);
        const r = tip.getBoundingClientRect();
        set("--x", b.x + b.width / 2 - r.x); set("--y", b.y + b.height / 2 - r.y); set("--stem", Math.max(0, r.x - b.right));
        for (const other of infos) if (other.button !== button) other.open(false);
      }
      row.classList.toggle("told", on);
    });
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") for (const {button, tip, open} of infos) { if (tip.contains(document.activeElement)) button.focus(); open(false); }
  });

  // Caffeine's stored readings from the library (simulated).
  const ms = [[28, 13], [55, 7], [80, 15], [109, 100], [110, 63], [122, 22], [136, 41], [137, 89], [138, 70], [165, 52], [166, 70], [167, 46], [179, 28], [194, 51]];
  const h1 = [[3.31, 3], [3.68, 3], [4.1, 3], [7.26, 1]], c13 = [27.7, 29.1, 33.1, 105.6, 140.9, 148, 157.1];
  const sticks = (list, c) => `<path d="M6 54H144" stroke="#9fb3b0" stroke-width="2"/>` + list.map(([x, y]) => `<path d="M${(8 + 134 * x).toFixed(1)} 54V${(54 - 44 * y).toFixed(1)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`).join("");
  $("spectra").innerHTML = [
    ["Mass spec", "How heavy it is, and how it breaks", sticks(ms.map(([x, y]) => [x / 210, y / 100]), "#c2440c")],
    ["Infrared", "Which bonds are inside", `<path d="M6 12C30 12 34 13 40 20 44 26 46 13 54 12H78C84 12 84 50 88 50 91 50 91 30 94 30 97 30 97 54 101 54 105 54 104 18 109 18 113 18 112 38 116 38 120 38 119 16 124 16 128 16 128 28 132 28 136 28 136 14 144 14" fill="none" stroke="#2e7d6b" stroke-width="3" stroke-linejoin="round"/>`],
    ["Carbon NMR", "How many kinds of carbon", sticks(c13.map(d => [1 - d / 200, .8]), "#7a4a9e")],
    ["Proton NMR", "Where the hydrogens sit", sticks(h1.map(([d, n]) => [1 - d / 10, n / 3]), "#1b6ca8")]
  ].map(([n, t, d]) => `<div><p><b>${n}</b>${t}</p>${svg(d, "0 0 150 62")}</div>`).join("");

  const run = [["Molecular ion, to the nearest 50?", "200", 28639], ["Carbon peaks at 0–50 ppm?", "3", 12022], ["Carbon peaks at 100–160 ppm?", "4", 6364], ["…seven questions later", "", 75], ["…five more", "", 1]];
  $("steps").innerHTML = run.map(([q, a, n]) => `<li><div class="q"><span>${q}</span><b>${a}</b></div><div class="bar"><i style="width:${(3 + 65 * Math.log(n) / Math.log(N)).toFixed(1)}%"></i>${n.toLocaleString("en-US")} left</div></li>`).join("")
    + `<li class="fine">Bars use a log scale.</li>`;

  { // Caffeine, drawn from its ring geometry.
    const P = {C5: [134.6, 80], C6: [100, 60], N1: [65.4, 80], C2: [65.4, 120], N3: [100, 140], C4: [134.6, 120], N7: [172.7, 67.6], C8: [196.2, 100], N9: [172.7, 132.4], O6: [100, 20], O2: [30.7, 140], M1: [30.7, 60], M3: [100, 180], M7: [185, 29.6]};
    const bond = (a, b, off = 0, trim = 0) => {
      let [x, y] = P[a], [u, v] = P[b]; const l = Math.hypot(u - x, v - y), dx = (u - x) / l, dy = (v - y) / l;
      return `<path d="M${(x - dy * off + dx * trim).toFixed(1)} ${(y + dx * off + dy * trim).toFixed(1)}L${(u - dy * off - dx * trim).toFixed(1)} ${(v + dx * off - dy * trim).toFixed(1)}"/>`;
    };
    const single = ["C5 C6", "C6 N1", "N1 C2", "C2 N3", "N3 C4", "C5 N7", "N7 C8", "N9 C4", "C4 C5", "C8 N9", "N1 M1", "N3 M3", "N7 M7"].map(s => bond(...s.split(" "))).join("");
    const dbl = bond("C6", "O6", 4) + bond("C6", "O6", -4) + bond("C2", "O2", 4) + bond("C2", "O2", -4) + bond("C4", "C5", 7, 6) + bond("C8", "N9", 7, 6);
    $("caf").innerHTML = `<g stroke="#17383a" stroke-width="4" stroke-linecap="round" fill="none">${single}${dbl}</g>` +
      Object.entries(P).filter(([k]) => /^[NO]/.test(k)).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff7e6"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="20" fill="${k[0] === "N" ? "#1b6ca8" : "#c2440c"}">${k[0]}</text>`).join("");
  }

  const shadows = window.SpecTreeShadows(shade, main, still, art);
  const root = document.documentElement, range = () => root.scrollHeight - innerHeight;
  const where = () => Math.max(0, Math.min(LAST, LAST * (1 - scrollY / Math.max(1, range()))));
  const soil = document.createElement("div"); soil.className = "layer"; soil.dataset.k = "soil"; main.after(soil); layers.push(soil);
  const roots = window.SpecTreeRoots(soil, $("under"));
  let dig = 0, digging = false; // 0 on the surface, 1 among the roots
  let t = 0, lastY = null, travelled = 0, rest = null;

  function show(el, distance, full, gone) {
    const o = Math.max(0, Math.min(1, (gone - Math.abs(distance)) / (gone - full)));
    el.style.opacity = o; el.style.visibility = o > 0 ? "visible" : "hidden";
    return o;
  }
  function restPose() {
    setPose(t > LAST - .25 ? "celebrate" : t < .25 ? "idle" : !quick && t > SLIP + .08 && t < SLIP + .34 ? "shrug" : "ask");
  }
  const whole = px => Math.round(px * devicePixelRatio) / devicePixelRatio;
  // The scene height at the middle of the screen, for a climber at this height.
  const aim = (base, h, phone, s) => {
    const c = base + 110 + (h * .5 - h * (phone ? (h < 720 ? .22 : .3) : .58)) / s;
    return phone ? c : Math.min(3040 - h / 2 / s, c);
  };
  // How a box in the scene fares over the whole climb: whether it is ever on screen, and how deep it gets behind an info panel or the climber, in pixels.
  function sight(x0, y0, x1, y1) {
    const w = innerWidth, h = innerHeight, phone = w <= 760, s = Math.max(h / (phone ? 1000 : 760), w / 1400), trunk = w * (phone ? .32 : .5);
    const gap = 8, l = trunk + (x0 - 700) * s, r = trunk + (x1 - 700) * s; // a little air around the bird
    if (l < 0 || r > w) return {seen: false, behind: 0};
    // The climber passes in front of anything near the trunk.
    let seen = false, behind = Math.max(0, Math.min(x1 - 625, 810 - x0) * s);
    for (let t = .6; t <= LAST + .001; t += .04) {
      const c = aim(along(PATH, t), h, phone, s), top = h / 2 + (y0 - c) * s, low = h / 2 + (y1 - c) * s, i = Math.round(t), el = stops[i];
      if (top > 0 && low < h) seen = true;
      if (low < 0 || top > h || Math.abs(t - i) > .4) continue;
      const y = el.offsetTop - (phone ? 0 : el.offsetHeight / 2) + (still.matches ? 0 : (t - i) * (Math.abs(t - i) > .26 ? 90 : 45));
      behind = Math.max(behind, gap + Math.min(r - el.offsetLeft, el.offsetLeft + el.offsetWidth - l, low - y, y + el.offsetHeight - top));
    }
    return {seen, behind};
  }
  function draw() {
    const w = innerWidth, h = innerHeight, phone = w <= 760;
    const near = Math.max(h / (phone ? 1000 : 760), w / 1400), back = phone ? .3 : 0, s = near * (1 - back * dig); // a phone steps back underground, to fit the roots
    const base = along(PATH, t), y = grounded ? FLOOR : base + (quick ? 0 : along(DROP, t)) + lag, half = h / 2 / s;
    let c = aim(base, h, phone, s);
    c += (roots.middle(half) - c) * dig;
    // The trunk makes room for the choices on the forest floor, then returns for the climb.
    const low = Math.max(0, 1 - t / .6), trunk = phone ? w * (.32 + .18 * low) : w * (.5 + .18 * pan * low), x = trunk - 700 * s;
    trunkEdge = trunk - 58 * s;
    for (const l of layers) {
      const k = l.dataset.k, f = still.matches ? 1 : k === "far" ? art.FF : k === "fore" ? art.FG : 1;
      // Whole screen pixels keep the sliding drawings sharp.
      l.style.transform = `translate(${whole(x)}px,${whole(h / 2 - c * f * s)}px) scale(${s})`;
    }
    $("scene").style.background = base < 1440 ? "#e6f3fb" : "#17302f"; // the sky shows behind the crown
    ou.style.top = `${y}px`; ou.style.opacity = shown || t > .3 ? 1 : 0;
    // The sign stands to the right of the trunk, closer and smaller where the window is narrow.
    const size = phone ? Math.min(1, 108 / (200 * near)) : 1;
    post.style.transform = `translate(${Math.min(1166, 700 + w / 2 / near - 100 * size - 10).toFixed(1)}px,2976px) scale(${size.toFixed(3)})`;
    post.style.display = c + half > 2745 && c - half < 2976 ? "" : "none"; // off screen, the keyboard skips it too
    $("hint").style.left = `${trunk}px`;
    document.body.classList.toggle("hinting", phase === "open" && body.classList.contains("chosen") && t < .12 && !dig);
    document.body.classList.toggle("quiet", phase !== "open" && !folding && !shown && t < .25);
    shadows.place({w, h, s, x, top: c - half, phone, live: t < .9 && !dig});
    roots.place({w, h, s, deep: near * (1 - back), x, c, phone, dig});

    if (lastY !== null && Math.abs(y - lastY) > .5) {
      travelled += Math.abs(y - lastY);
      if (!quick && t > SLIP && t < SLIP + .16 && y > lastY) setPose("slip");
      else setPose(Math.floor((still.matches ? 0 : travelled) / 55) % 2 ? "climbB" : "climbA");
      clearTimeout(rest); rest = setTimeout(restPose, 180);
    }
    lastY = y;

    stops.forEach((el, i) => {
      const o = show(el, t - i, .26, .38);
      el.style.setProperty("--dy", still.matches ? "0px" : `${((t - i) * 90 * (o < 1 ? 1 : .5)).toFixed(1)}px`);
    });
    document.body.classList.toggle("high", base < 1336);
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; t = where(); draw(); }); } };
  const go = (level, jump) => scrollTo({top: range() * (1 - level / LAST), behavior: jump || locked() || still.matches ? "instant" : "smooth"});

  const nudge = el => { el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); };
  // Introduction skips the choices: a climber walks in, and a sign on the trunk says to scroll up. The page stays where it is.
  $("tour").onclick = () => {
    if (phase !== "open" || folding || digging || under()) return;
    const saved = store("spectree-climber"), key = wanted || (art.spr[saved] ? saved : "valentino");
    callClimber(key, true); nudge($("hint")); draw();
  };

  // More Info moves the view underground. The page itself does not scroll there.
  const under = () => body.classList.contains("under"), project = $("project");
  // Choosing it splits its root three ways. One of the three is open at a time, like the branches of a decision tree.
  const choices = [...document.querySelectorAll(".choice")];
  const tell = chosen => choices.forEach((c, i) => {
    c.setAttribute("aria-expanded", c === chosen); $(c.getAttribute("aria-controls")).classList.toggle("on", c === chosen);
    document.querySelectorAll(".forks path")[i].classList.toggle("on", c === chosen);
  });
  const split = on => { body.classList.toggle("split", on); project.setAttribute("aria-expanded", on); if (!on) tell(null); };
  project.onclick = () => split(!body.classList.contains("split"));
  for (const c of choices) c.onclick = () => tell(c.getAttribute("aria-expanded") === "true" ? null : c);
  async function moveTo(depth) {
    if (digging || dig === depth || (depth && phase !== "open")) return;
    digging = true; const from = dig;
    if (depth) { lock(true); go(0); body.classList.add("under"); } else split(false);
    await tween(1300, u => { dig = from + (depth - from) * ease(u); draw(); });
    if (!depth) { body.classList.remove("under"); lock(!body.classList.contains("chosen")); }
    digging = false; (depth ? project : $("dig")).focus({preventScroll: true});
  }
  $("dig").onclick = () => moveTo(1);
  $("surface").onclick = () => moveTo(0);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && under()) moveTo(0); });

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go]");
    if (b && under()) { e.preventDefault(); moveTo(0); return; }
    if (b) { e.preventDefault(); go(+b.dataset.go); }
  });
  // A scroll that goes nowhere points to what comes next.
  addEventListener("wheel", e => {
    if (under()) { if (e.deltaY < 0) moveTo(0); return; }
    if (t < .01 && (locked() || e.deltaY > 0)) {
      const cue = phase === "open" ? (locked() ? begin : $("hint")) : !locked() ? $("up") : body.classList.contains("fanned") ? $("who-title") : $("pick-title"); nudge(cue);
    }
  }, {passive: true});
  addEventListener("scroll", queue, {passive: true});
  let size = innerHeight + "x" + innerWidth;
  addEventListener("resize", () => {
    const next = innerHeight + "x" + innerWidth;
    if (next !== size) { size = next; for (const i of infos) i.open(false); const keep = t; go(keep, true); t = keep; draw(); twigs(); if (birds) birds.settle(); }
  });
  const birds = window.SpecTreeBirds ? window.SpecTreeBirds(main, still, sight) : null;
  history.scrollRestoration = "manual";
  go(0, true); t = 0; draw(); setPose("idle");

  // "Learn more" and "About BOSF" open the same sheet over the page.
  const school = window.SpecTreeSchool($("school"), art, still);
  for (const el of [document.querySelector(".more"), $("bosf")]) el.addEventListener("click", school.open);
  addEventListener("load", () => { if (t < .02) { go(0, true); queue(); } });
  if (document.fonts) document.fonts.ready.then(() => { twigs(); if (birds) birds.settle(); });
}

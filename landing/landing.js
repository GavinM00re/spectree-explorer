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
    <g transform="rotate(2.5)"><path fill="#5a3423" d="M-12 -190Q-9 -195 -3 -195L6 -191Q11 -194 13 -191L13 -120L17 -60L15 3H-16L-14 -70L-15 -130Z"/><path fill="#744230" d="M-12 -190Q-9 -195 -3 -195L-2 -120L-5 -60L-4 3H-16L-14 -70L-15 -130Z"/></g>
    <g transform="rotate(-5 0 -135) skewX(-4)"><g class="board"><path fill="#4a2a1c" transform="translate(0 7)" d="M-100.6 -165.3Q-99 -170 -94.1 -171.0L-84.9 -173.0Q-80 -174 -75.0 -173.3L-63.0 -171.7Q-58 -171 -53.1 -171.9L-35.9 -175.1Q-31 -176 -26.0 -175.4L-9.0 -173.6Q-4 -173 0.9 -173.7L19.1 -176.3Q24 -177 28.9 -176.1L41.1 -173.9Q46 -173 50.9 -174.0L61.1 -176.0Q66 -177 69.7 -173.7L72.3 -171.3Q76 -168 78.9 -163.9L80.1 -162.1Q83 -158 87.1 -155.2L91.9 -151.8Q96 -149 99.5 -145.5L106.5 -138.5Q110 -135 106.3 -131.6L101.7 -127.4Q98 -124 95.1 -119.9L93.9 -118.1Q91 -114 86.8 -111.2L80.2 -106.8Q76 -104 72.7 -100.3L70.3 -97.7Q67 -94 62.2 -95.5L55.8 -97.5Q51 -99 46.3 -97.2L42.7 -95.8Q38 -94 33.1 -94.8L16.9 -97.2Q12 -98 7.1 -96.9L-9.1 -93.1Q-14 -92 -18.9 -92.9L-36.1 -96.1Q-41 -97 -45.7 -95.3L-47.3 -94.7Q-52 -93 -57.0 -93.6L-73.0 -95.4Q-78 -96 -82.8 -94.7L-92.2 -92.3Q-97 -91 -98.5 -95.8L-100.5 -102.2Q-102 -107 -98.1 -110.1L-95.9 -111.9Q-92 -115 -95.9 -118.2L-99.1 -120.8Q-103 -124 -101.1 -128.6L-98.9 -134.4Q-97 -139 -100.3 -142.7L-102.7 -145.3Q-106 -149 -104.4 -153.7Z"/>
    <path fill="#8a5236" d="M-100.6 -165.3Q-99 -170 -94.1 -171.0L-84.9 -173.0Q-80 -174 -75.0 -173.3L-63.0 -171.7Q-58 -171 -53.1 -171.9L-35.9 -175.1Q-31 -176 -26.0 -175.4L-9.0 -173.6Q-4 -173 0.9 -173.7L19.1 -176.3Q24 -177 28.9 -176.1L41.1 -173.9Q46 -173 50.9 -174.0L61.1 -176.0Q66 -177 69.7 -173.7L72.3 -171.3Q76 -168 78.9 -163.9L80.1 -162.1Q83 -158 87.1 -155.2L91.9 -151.8Q96 -149 99.5 -145.5L106.5 -138.5Q110 -135 106.3 -131.6L101.7 -127.4Q98 -124 95.1 -119.9L93.9 -118.1Q91 -114 86.8 -111.2L80.2 -106.8Q76 -104 72.7 -100.3L70.3 -97.7Q67 -94 62.2 -95.5L55.8 -97.5Q51 -99 46.3 -97.2L42.7 -95.8Q38 -94 33.1 -94.8L16.9 -97.2Q12 -98 7.1 -96.9L-9.1 -93.1Q-14 -92 -18.9 -92.9L-36.1 -96.1Q-41 -97 -45.7 -95.3L-47.3 -94.7Q-52 -93 -57.0 -93.6L-73.0 -95.4Q-78 -96 -82.8 -94.7L-92.2 -92.3Q-97 -91 -98.5 -95.8L-100.5 -102.2Q-102 -107 -98.1 -110.1L-95.9 -111.9Q-92 -115 -95.9 -118.2L-99.1 -120.8Q-103 -124 -101.1 -128.6L-98.9 -134.4Q-97 -139 -100.3 -142.7L-102.7 -145.3Q-106 -149 -104.4 -153.7Z"/>
    <path fill="#744230" d="M-94.0 -116.0Q-96 -117 -91.1 -116.2L-74.9 -113.8Q-70 -113 -65.1 -113.9L-48.9 -117.1Q-44 -118 -39.1 -117.1L-16.9 -112.9Q-12 -112 -7.1 -112.8L15.1 -116.2Q20 -117 24.9 -116.1L47.1 -111.9Q52 -111 57.0 -111.5L85.0 -114.5Q90 -115 86.1 -111.9L79.9 -107.1Q76 -104 72.7 -100.3L70.3 -97.7Q67 -94 62.2 -95.5L55.8 -97.5Q51 -99 46.3 -97.2L42.7 -95.8Q38 -94 33.1 -94.8L16.9 -97.2Q12 -98 7.1 -96.9L-9.1 -93.1Q-14 -92 -18.9 -92.9L-36.1 -96.1Q-41 -97 -45.7 -95.3L-47.3 -94.7Q-52 -93 -57.0 -93.6L-73.0 -95.4Q-78 -96 -82.8 -94.7L-92.2 -92.3Q-97 -91 -98.5 -95.8L-100.5 -102.2Q-102 -107 -98.1 -110.1L-95.9 -111.9Q-92 -115 -94.0 -116.0Z"/>
    <path fill="#4a2a1c" d="M-105 -149Q-86 -149 -68 -152Q-84 -144 -100 -144ZM59 -176Q57 -166 46 -159Q51 -168 52 -175Z"/>
    <g fill="none" stroke="#6a3b29" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-88 -164L-66 -162L-47 -165M-12 -166L12 -163L34 -167M-84 -104L-60 -106L-38 -103M6 -106L30 -104L58 -108M88 -143Q94 -138 92 -131"/></g>
    <g fill="#3c2116"><circle cx="-4" cy="-168" r="3.2"/><circle cx="3" cy="-102" r="3.2"/></g>
    <path fill="#fff7e6" d="M-92.3 -136.5Q-92.4 -136.8 -92.4 -137Q-92.5 -137.3 -92.6 -137.6Q-92.8 -138 -92.9 -138.6Q-93 -139.1 -93 -139.8Q-92.9 -140.2 -92.8 -140.3Q-92.7 -140.5 -92.5 -140.6L-92.3 -141.3L-91.8 -141.2Q-91.5 -141.2 -91.2 -141.2Q-90.8 -141.2 -90.5 -141.1Q-89.1 -141.1 -87.6 -141.1Q-86.1 -141.1 -84.5 -141.2Q-82.8 -141.3 -80.8 -141.4Q-80.6 -141.8 -80.5 -141.9Q-80.5 -142 -80.4 -142.1L-79.9 -142.3Q-79.1 -142.3 -78.8 -142.1Q-78.4 -141.8 -78.3 -141.6Q-77.3 -141.6 -76.3 -141.7Q-75.2 -141.7 -74.1 -141.8Q-72.6 -141.9 -71.1 -142Q-69.5 -142.2 -68.1 -142.1Q-67.4 -142 -66.9 -142Q-66.3 -141.9 -65.8 -141.8L-65.3 -141.4Q-65.2 -141.2 -65 -140.9Q-64.8 -140.7 -64.5 -140.5Q-64 -140 -63.4 -139.3Q-62.9 -138.6 -63.2 -137.3L-63.4 -136.9Q-63.5 -136.8 -63.8 -136.6L-64.2 -136.2L-64.6 -136.2Q-64.9 -136.2 -65.1 -136.1Q-65.3 -136.1 -65.6 -136Q-65.7 -135.9 -65.9 -135.9Q-66.1 -135.8 -66.4 -135.8Q-66.8 -135.8 -67 -135.8Q-67.2 -135.9 -67.5 -135.9Q-68.6 -135.9 -70 -135.9Q-71.3 -135.8 -72.5 -135.6Q-73.4 -135.6 -74.3 -135.5Q-75.1 -135.5 -75.8 -135.4Q-76.2 -134.5 -76.6 -133.8Q-76.9 -133 -77.3 -132.3Q-77.7 -131.5 -78 -130.8Q-78.3 -130 -78.6 -129.1Q-79.1 -128.5 -79.5 -127.9Q-79.8 -127.3 -80 -126.5Q-80.6 -125.9 -80.9 -125.1Q-81.2 -124.4 -81.4 -123.9L-81.6 -123.3Q-81.9 -123.1 -81.9 -122.9Q-82 -122.8 -82.1 -122.6Q-82.3 -122.1 -82.5 -121.7Q-82.6 -121.5 -82.7 -121.3Q-82.8 -121.1 -82.7 -121Q-82.8 -120.6 -83 -120.3Q-83 -120.1 -83 -119.9Q-83.1 -119.7 -83.1 -119.5Q-83.2 -119.2 -83.3 -119Q-83.3 -118.8 -83.3 -118.6Q-83.2 -118.4 -83.1 -118.3Q-82.9 -118.1 -82.9 -117.9Q-82.8 -117.8 -82.7 -117.8Q-82.6 -117.7 -82.5 -117.6Q-82.2 -117.4 -82 -117.3L-81.6 -116.8Q-81.5 -115.5 -82.1 -114.8Q-82.9 -113.9 -84.4 -114L-85 -114.1Q-85.2 -114.4 -85.2 -114.4Q-85.6 -114.6 -85.8 -114.7Q-86 -114.8 -86.2 -115.1Q-86.3 -115.2 -86.4 -115.2Q-86.5 -115.2 -86.6 -115.3Q-86.9 -115.4 -87.1 -115.6L-87.5 -115.8Q-87.5 -116.2 -87.5 -116.4Q-87.8 -116.8 -87.9 -117.3Q-88 -117.8 -88.1 -118.3Q-88.2 -118.7 -88.3 -119.1Q-88.4 -119.4 -88.5 -119.7Q-88.5 -122.3 -87.8 -124.1Q-87.2 -125.8 -86.4 -127.5Q-86 -128.4 -85.6 -129.3Q-85.2 -130.2 -84.9 -131.2L-84.5 -131.6Q-84.2 -131.8 -84.1 -131.8Q-84.1 -132.3 -83.9 -132.8Q-83.7 -133.2 -83.4 -133.7Q-83.2 -134 -83.1 -134.3Q-83 -134.6 -82.9 -134.8Q-83.2 -134.8 -83.4 -134.8Q-83.6 -134.8 -83.8 -134.8Q-84.3 -134.7 -84.8 -134.7Q-85.1 -134.7 -85.2 -134.8Q-85.5 -134.6 -85.8 -134.6Q-86.1 -134.6 -86.3 -134.6L-86.8 -134.7L-87.2 -134.7Q-87.7 -134.7 -88 -134.6Q-88.5 -134.6 -88.6 -134.6Q-88.8 -134.7 -89 -134.7L-89.4 -134.7L-89.9 -134.7Q-90.2 -134.7 -90.5 -134.8Q-90.9 -134.9 -91.3 -135.1L-91.6 -135.4Q-91.8 -135.9 -92 -135.9L-92.4 -136ZM-67.3 -120.2Q-67.5 -118.9 -67.7 -118.2Q-67.9 -117.5 -68.4 -116.7Q-68.9 -116.7 -69 -116.6Q-69.2 -116.4 -69.4 -116.2Q-69.6 -116.1 -69.8 -116.2Q-69.9 -116.2 -70 -116.3Q-70.1 -116.4 -70.3 -116.5Q-70.4 -116.5 -70.7 -116.5Q-70.8 -116.8 -70.9 -117Q-71 -117.2 -71.4 -117.1Q-71.3 -117.4 -71.4 -117.5Q-71.4 -117.7 -71.5 -117.9Q-71.6 -118 -71.6 -118.2Q-71.6 -118.3 -71.6 -118.5Q-71.8 -118.5 -71.9 -118.7Q-72 -119 -72.2 -119.2Q-72.1 -119.8 -72.1 -120.3Q-72 -120.8 -71.9 -121.3Q-71.8 -121.8 -71.7 -122.3Q-71.7 -122.7 -71.9 -123.2Q-71.8 -123.1 -71.7 -123.3Q-71.7 -123.4 -71.7 -123.7Q-71.6 -123.9 -71.7 -124.2Q-71.7 -124.4 -71.7 -124.6Q-71.5 -125.4 -71.3 -126.4Q-71.2 -127.3 -71.1 -128.2Q-71 -129.1 -70.9 -130Q-70.8 -130.8 -70.5 -131.6Q-70.1 -131.7 -69.7 -131.6Q-69.2 -131.5 -69.1 -131.2Q-68.3 -132 -67.7 -133Q-67.2 -133.9 -66.6 -134.9Q-65.9 -135.8 -65.2 -136.6Q-64.4 -137.4 -63.1 -137.6Q-62.4 -137.2 -61.6 -136.7Q-60.7 -136.3 -60.1 -135.5Q-59.9 -135.4 -59.7 -135.3Q-59.5 -135.2 -59.2 -135L-59.2 -134.6Q-58.7 -134.3 -58.5 -133.8Q-58.2 -133.4 -57.9 -132.9Q-57.7 -132.3 -57.4 -131.8Q-57.2 -131.3 -56.9 -130.8Q-56.9 -130.7 -56.9 -130.5Q-56.9 -130.4 -56.9 -130.3Q-56.8 -130.2 -56.8 -130Q-56.7 -129.9 -56.7 -129.7Q-56.7 -128.2 -57.5 -127.3Q-58.2 -126.3 -59.3 -125.6Q-60.5 -125 -61.8 -124.4Q-63.1 -123.9 -64.1 -123.4Q-64.1 -123.3 -64 -123.3Q-63.9 -123.3 -63.9 -123.1Q-63.1 -122.7 -62.6 -122.4Q-62.1 -122.2 -61.7 -122Q-61.3 -121.9 -60.8 -121.7Q-60.3 -121.6 -59.4 -121.5Q-58.5 -121.4 -58.1 -121.3Q-57.6 -121.3 -57.2 -121.2Q-56.8 -121.2 -56.4 -121.1Q-55.9 -121.1 -55.2 -121.1Q-54.9 -120.9 -54.6 -120.5Q-54.4 -120.1 -54.3 -119.7Q-54.2 -119.3 -54.2 -118.9Q-54.2 -118.5 -54.3 -118.3Q-54.3 -118.2 -54.2 -118.2Q-54.1 -118.2 -53.9 -118.2Q-54.1 -118.1 -54.2 -117.8Q-54.3 -117.6 -54.5 -117.4Q-54.6 -117.2 -54.7 -117.1Q-54.9 -116.9 -55.2 -116.8Q-56.2 -116.4 -57.7 -116.6Q-59.3 -116.8 -61.7 -117.5Q-63 -117.8 -63.7 -118.1Q-64.5 -118.4 -65.1 -118.7Q-65.6 -119 -66.1 -119.3Q-66.6 -119.7 -67.3 -120.2ZM-63.6 -131.9Q-63.9 -131.3 -64.3 -130.8Q-64.7 -130.4 -65 -129.9Q-65.4 -129.4 -65.7 -128.8Q-66 -128.3 -66 -127.5Q-64.9 -127.8 -63.7 -128.4Q-62.5 -129 -61.4 -129.6Q-61.7 -130.6 -62.3 -131.1Q-62.9 -131.7 -63.6 -131.9ZM-32.7 -132.8Q-32.7 -132.6 -32.7 -132.5Q-32.8 -132.3 -32.8 -132.2Q-32.8 -132.1 -32.8 -132Q-32.8 -131.9 -32.8 -131.6Q-33.7 -130.5 -34.7 -130.2Q-35.7 -129.9 -36.8 -129.8Q-38 -129.7 -39.2 -129.6Q-40.4 -129.5 -41.6 -129Q-42 -129.2 -42.4 -129Q-42.8 -128.9 -43.5 -129Q-43.7 -128.9 -44.1 -128.8Q-44.4 -128.7 -44.7 -128.7Q-44.6 -128.3 -44.6 -128Q-44.7 -127.7 -44.6 -127.5Q-43.4 -127.2 -41.9 -127.2Q-40.4 -127.2 -39 -127.1Q-38.9 -126.9 -39 -126.9Q-39.1 -126.8 -39.1 -126.7Q-38.8 -126.5 -38.6 -126.2Q-38.4 -125.9 -38.2 -125.6Q-38 -125.3 -37.7 -125.2Q-37.5 -125 -37.1 -125Q-37 -124.7 -37 -124.3Q-37 -124 -37.1 -123.7Q-37.7 -123.3 -38.4 -123Q-39 -122.7 -39.6 -122.4Q-40.2 -122.1 -41 -122Q-41.7 -121.9 -42.5 -122Q-42.7 -122 -42.8 -122.1Q-42.8 -122.1 -43 -122.2Q-43.3 -122 -43.8 -122.2Q-44.3 -122.3 -44.6 -122.1Q-44.9 -122.4 -45.5 -122.4Q-46 -122.4 -46.4 -122.6Q-47.1 -121.9 -47.6 -121.2Q-48.2 -120.4 -48.6 -119.4Q-47.4 -119.1 -46.6 -119.1Q-45.9 -119.1 -45.1 -119.1Q-44.4 -119.1 -43.7 -119.1Q-42.9 -119.1 -41.8 -118.9Q-41.1 -119.3 -40.1 -119.3Q-39.1 -119.3 -38.3 -119.5Q-38 -119.4 -37.8 -119.1Q-37.7 -118.8 -37.5 -118.5Q-37.3 -118.3 -37.1 -118.1Q-36.9 -117.9 -36.6 -117.9Q-36.5 -117.8 -36.5 -117.6Q-36.4 -117.4 -36.4 -117.2Q-36.4 -117 -36.3 -116.9Q-36.2 -116.7 -36 -116.7Q-36.7 -115.6 -37.4 -115.1Q-38.2 -114.6 -39.1 -114.3Q-40 -114.1 -41.1 -114.1Q-42.2 -114 -43.5 -113.9Q-43.8 -113.8 -44 -114Q-44.2 -114.1 -44.5 -114.1Q-45.3 -114 -46.5 -114Q-47.6 -114 -48.7 -114.1Q-49.9 -114.3 -50.9 -114.6Q-51.9 -115 -52.5 -115.8Q-52.8 -116 -52.9 -116.4Q-52.9 -116.7 -53.3 -116.9Q-53.3 -117.4 -53.3 -118Q-53.4 -118.5 -53.4 -119.2Q-53.4 -119.8 -53.4 -120.4Q-53.4 -121 -53.3 -121.5Q-53.1 -122 -52.7 -122.4Q-52.3 -122.7 -52.4 -123.2Q-52.2 -123.3 -52.2 -123.4Q-52.1 -123.6 -51.9 -123.5Q-51.6 -124.1 -51.3 -124.7Q-51 -125.2 -50.7 -125.7Q-50.3 -126.2 -50 -126.7Q-49.7 -127.2 -49.4 -127.9Q-49.8 -128.4 -50 -128.9Q-50.2 -129.5 -50.2 -130.1Q-50.3 -130.6 -50.3 -131.2Q-50.3 -131.8 -50.4 -132.4Q-50 -132.9 -49.5 -133.2Q-48.9 -133.4 -48.3 -133.6Q-47.7 -133.7 -47 -133.8Q-46.2 -133.9 -45.5 -134Q-44 -134.3 -42.9 -134.4Q-41.7 -134.5 -40.7 -134.6Q-39.6 -134.6 -38.4 -134.6Q-37.2 -134.7 -35.7 -134.8Q-35.4 -134.4 -35.2 -134.4Q-35 -134.7 -34.8 -134.6Q-34.6 -134.4 -34.6 -134.7Q-34.3 -134.1 -33.8 -133.7Q-33.3 -133.2 -32.7 -132.8ZM-19.9 -136.4Q-19.8 -136.2 -19.8 -136.1Q-19.8 -135.9 -19.8 -135.8Q-19.8 -135.7 -19.8 -135.6Q-19.8 -135.5 -19.7 -135.3Q-20.3 -134.2 -21.1 -133.7Q-21.9 -133.2 -22.9 -132.9Q-23.9 -132.6 -25 -132.3Q-26 -132 -27 -131.3Q-27.4 -131.4 -27.7 -131.2Q-28.1 -131 -28.7 -131Q-28.9 -130.8 -29.1 -130.7Q-29.4 -130.6 -29.7 -130.4Q-29.5 -130.2 -29.5 -129.9Q-29.5 -129.6 -29.4 -129.4Q-28.3 -129.4 -26.9 -129.7Q-25.6 -129.9 -24.3 -130.1Q-24.3 -130 -24.3 -129.9Q-24.4 -129.9 -24.3 -129.7Q-24.1 -129.6 -23.8 -129.4Q-23.6 -129.2 -23.4 -129Q-23.1 -128.8 -22.9 -128.6Q-22.6 -128.5 -22.3 -128.6Q-22.1 -128.4 -22.1 -128.1Q-22 -127.8 -22.1 -127.4Q-22.5 -127 -23 -126.6Q-23.5 -126.2 -24 -125.9Q-24.5 -125.5 -25.1 -125.3Q-25.7 -125 -26.5 -125Q-26.7 -125 -26.7 -125Q-26.8 -124.9 -27 -125Q-27.2 -124.8 -27.7 -124.9Q-28.1 -124.9 -28.4 -124.7Q-28.7 -124.8 -29.2 -124.7Q-29.7 -124.7 -30.1 -124.8Q-30.5 -124 -30.9 -123.2Q-31.2 -122.4 -31.4 -121.5Q-30.3 -121.5 -29.6 -121.6Q-28.9 -121.7 -28.3 -121.9Q-27.7 -122 -27 -122.2Q-26.3 -122.3 -25.3 -122.4Q-24.7 -122.8 -23.9 -123Q-23 -123.2 -22.3 -123.5Q-22 -123.5 -21.8 -123.2Q-21.6 -123 -21.4 -122.8Q-21.2 -122.6 -21 -122.5Q-20.8 -122.4 -20.5 -122.4Q-20.4 -122.3 -20.3 -122.2Q-20.2 -122 -20.2 -121.8Q-20.2 -121.7 -20.1 -121.6Q-20 -121.5 -19.8 -121.5Q-20.1 -120.4 -20.7 -119.8Q-21.3 -119.2 -22 -118.8Q-22.8 -118.4 -23.7 -118.2Q-24.7 -117.9 -25.8 -117.6Q-26.1 -117.5 -26.3 -117.5Q-26.5 -117.6 -26.8 -117.6Q-27.5 -117.3 -28.5 -117.1Q-29.5 -116.9 -30.5 -116.8Q-31.6 -116.7 -32.6 -116.9Q-33.5 -117 -34.2 -117.5Q-34.5 -117.7 -34.6 -118Q-34.7 -118.3 -35.1 -118.4Q-35.1 -118.8 -35.3 -119.3Q-35.4 -119.8 -35.6 -120.4Q-35.8 -120.9 -35.9 -121.5Q-36 -122 -35.9 -122.5Q-35.9 -122.9 -35.6 -123.3Q-35.3 -123.8 -35.5 -124.2Q-35.3 -124.2 -35.3 -124.4Q-35.3 -124.5 -35.1 -124.5Q-34.9 -125.1 -34.8 -125.6Q-34.6 -126.2 -34.4 -126.7Q-34.2 -127.2 -34 -127.7Q-33.9 -128.2 -33.7 -128.8Q-34.2 -129.2 -34.4 -129.7Q-34.7 -130.1 -34.8 -130.6Q-35 -131.1 -35.1 -131.6Q-35.2 -132.1 -35.4 -132.7Q-35.2 -133.2 -34.8 -133.5Q-34.3 -133.9 -33.8 -134.1Q-33.3 -134.4 -32.7 -134.6Q-32 -134.8 -31.4 -135Q-30.1 -135.5 -29.2 -135.9Q-28.2 -136.2 -27.2 -136.4Q-26.3 -136.7 -25.2 -136.9Q-24.2 -137.1 -22.9 -137.5Q-22.6 -137.3 -22.3 -137.3Q-22.2 -137.6 -22.1 -137.5Q-21.9 -137.4 -21.9 -137.7Q-21.6 -137.2 -21 -136.9Q-20.5 -136.6 -19.9 -136.4ZM-7.7 -130.1Q-8 -131.1 -8 -132.3Q-8 -133.4 -8.1 -134.5Q-8.2 -135.5 -8.4 -136.7Q-8.6 -137.8 -8.8 -138.9Q-8.9 -140 -9 -140.8Q-9 -141.7 -8.8 -142.3Q-8.6 -142.9 -8.1 -143.2Q-7.7 -143.6 -7.3 -144Q-6.8 -144 -6.4 -143.8Q-6 -143.6 -5.7 -143.3Q-5.4 -143 -5.2 -142.7Q-5 -142.3 -5.1 -142Q-4.1 -141.5 -3.4 -140.5Q-2.8 -139.6 -2.4 -138.5Q-2 -137.3 -1.7 -136Q-1.5 -134.8 -1.3 -133.5Q-1.1 -132.2 -1 -131.1Q-0.8 -130 -0.5 -129.2Q1 -131.7 2.1 -133.7Q3.1 -135.7 4.2 -137.5Q5.2 -139.3 6.6 -141.2Q7.9 -143.1 10 -145.5Q10.5 -145.5 10.8 -145.4Q11.1 -145.3 11.4 -145.2Q11.6 -145.1 12 -145.1Q12.3 -145 12.8 -145.2Q13 -144.7 13.1 -144.5Q13.2 -144.3 13.3 -144.1Q13.4 -143.9 13.6 -143.6Q13.7 -143.3 14 -142.7Q14.1 -142.6 14.1 -142.3Q14.1 -142.1 14.1 -141.9Q14 -141.7 14.1 -141.6Q14.1 -141.5 14.3 -141.6Q14.2 -141 13.9 -140.4Q13.6 -139.9 13.7 -139.2Q12.7 -137.7 11.6 -136.2Q10.4 -134.6 9.3 -133Q8.1 -131.3 7.1 -129.5Q6 -127.7 5.4 -125.8Q5.1 -125.7 5 -125.6Q4.9 -125.5 4.8 -125.3Q4.8 -125.2 4.7 -125Q4.6 -124.9 4.4 -124.8Q4.4 -123.6 3.6 -122.5Q2.9 -121.3 2.1 -120.5Q2.2 -120.2 2.2 -120Q2.2 -119.8 2.2 -119.6Q2.2 -119.4 2.2 -119.2Q2.2 -119 2.2 -118.7Q1.9 -117.8 1.4 -117.1Q0.9 -116.5 0.3 -116.1Q-0.3 -115.8 -1 -115.8Q-1.7 -115.8 -2.4 -116.2Q-2.6 -116.3 -2.8 -116.6Q-3.1 -116.8 -3.3 -117Q-3.5 -117.3 -3.7 -117.5Q-4 -117.7 -4.3 -117.7Q-4.2 -118.1 -4.3 -118.5Q-4.4 -118.9 -4.5 -119.3Q-4.7 -119.6 -4.8 -119.8Q-5 -120 -5.2 -120Q-5.4 -121 -5.7 -122.1Q-6 -123.2 -6.4 -124.3Q-6.7 -125.4 -6.9 -126.4Q-7.1 -127.5 -7.2 -128.4Q-7.2 -128.9 -7.4 -129.2Q-7.6 -129.6 -7.7 -130.1ZM18.1 -118.5Q18.2 -117.5 17.9 -117Q17.5 -116.5 17 -116.2Q16.5 -116 15.9 -116Q15.2 -116.1 14.6 -116.2Q14.4 -116.7 14.2 -117.4Q14 -118.1 13.8 -118.8Q13.6 -119.6 13.5 -120.3Q13.4 -121 13.3 -121.6Q13.5 -121.9 13.6 -122.4Q13.7 -122.9 13.8 -123.4Q13.8 -123.9 13.9 -124.5Q14 -125 14.1 -125.5Q14.4 -126.8 15 -128Q15.5 -129.2 15.9 -130.5Q16 -130.7 15.9 -131Q15.8 -131.3 15.9 -131.5Q15.9 -131.6 16.1 -131.7Q16.2 -131.7 16.3 -131.8Q16.4 -132.2 16.4 -132.4Q16.3 -132.7 16.5 -133Q16.7 -133.2 17 -133.7Q17.3 -134.2 17.3 -134.7Q17.6 -134.9 17.9 -135.1Q18.1 -135.3 18.4 -135.5Q18.7 -135.7 19.1 -135.8Q19.4 -136 19.9 -135.9Q20.1 -135.6 20.2 -135.2Q20.2 -134.8 20.3 -134.4Q20.3 -134 20.4 -133.7Q20.6 -133.3 20.9 -133.1Q20.9 -132.8 20.9 -132.4Q20.9 -132.1 20.9 -131.7Q20.9 -131.3 20.9 -131Q21 -130.7 21.3 -130.6Q20.6 -129.1 19.9 -127.6Q19.3 -126.2 18.8 -124.7Q18.4 -123.2 18.2 -121.6Q18 -120.1 18.1 -118.5ZM39.5 -136.7Q39.6 -136.4 39.6 -136.3Q39.6 -136.2 39.6 -136.1Q39.6 -136 39.6 -135.8Q39.6 -135.7 39.7 -135.5Q39 -134.2 38.1 -133.7Q37.2 -133.2 36.1 -132.9Q34.9 -132.6 33.8 -132.2Q32.6 -131.9 31.5 -131.1Q31 -131.3 30.7 -131Q30.3 -130.8 29.6 -130.8Q29.4 -130.6 29.1 -130.5Q28.8 -130.4 28.5 -130.2Q28.6 -129.9 28.6 -129.6Q28.7 -129.3 28.8 -129.1Q30 -129.1 31.5 -129.3Q33 -129.6 34.5 -129.8Q34.5 -129.6 34.5 -129.5Q34.4 -129.5 34.4 -129.3Q34.7 -129.2 35 -128.9Q35.2 -128.7 35.5 -128.5Q35.8 -128.2 36.1 -128.1Q36.3 -128 36.7 -128Q36.9 -127.8 36.9 -127.4Q37 -127.1 36.9 -126.7Q36.4 -126.3 35.9 -125.8Q35.3 -125.4 34.7 -125Q34.1 -124.6 33.5 -124.4Q32.8 -124.1 31.9 -124.1Q31.8 -124.1 31.7 -124.1Q31.6 -124.1 31.4 -124.1Q31.2 -123.9 30.6 -124Q30.1 -124 29.9 -123.8Q29.4 -123.9 28.9 -123.9Q28.4 -123.8 27.9 -123.9Q27.4 -123.1 27 -122.2Q26.6 -121.3 26.4 -120.3Q27.6 -120.3 28.4 -120.4Q29.2 -120.5 29.9 -120.6Q30.6 -120.8 31.3 -120.9Q32.1 -121.1 33.2 -121.2Q33.9 -121.6 34.8 -121.8Q35.8 -122 36.6 -122.4Q36.9 -122.3 37.1 -122.1Q37.3 -121.8 37.6 -121.6Q37.8 -121.4 38 -121.2Q38.2 -121.1 38.6 -121.1Q38.7 -121 38.8 -120.8Q38.8 -120.6 38.9 -120.4Q38.9 -120.3 39 -120.2Q39.1 -120 39.4 -120.1Q38.9 -118.9 38.3 -118.2Q37.7 -117.5 36.8 -117.1Q35.9 -116.7 34.9 -116.4Q33.8 -116.2 32.5 -115.8Q32.2 -115.7 32 -115.8Q31.8 -115.9 31.5 -115.8Q30.7 -115.6 29.6 -115.3Q28.4 -115.1 27.3 -115Q26.1 -115 25 -115.1Q23.9 -115.3 23.2 -115.9Q22.9 -116.1 22.8 -116.5Q22.6 -116.8 22.2 -116.9Q22.2 -117.4 22 -118Q21.8 -118.5 21.7 -119.1Q21.5 -119.7 21.4 -120.3Q21.3 -120.9 21.4 -121.4Q21.4 -122 21.7 -122.4Q22 -122.9 21.9 -123.4Q22.1 -123.4 22.1 -123.6Q22.1 -123.8 22.4 -123.7Q22.5 -124.4 22.7 -125Q22.9 -125.6 23.1 -126.1Q23.3 -126.7 23.6 -127.3Q23.8 -127.8 24 -128.5Q23.4 -128.9 23.2 -129.5Q22.9 -130 22.7 -130.5Q22.6 -131.1 22.4 -131.7Q22.3 -132.2 22.1 -132.8Q22.4 -133.4 22.9 -133.8Q23.4 -134.2 24 -134.4Q24.5 -134.7 25.2 -134.9Q25.9 -135.1 26.7 -135.3Q28.1 -135.9 29.2 -136.3Q30.3 -136.6 31.3 -136.9Q32.4 -137.1 33.6 -137.4Q34.7 -137.6 36.2 -138Q36.5 -137.7 36.8 -137.8Q36.9 -138.1 37.1 -138Q37.3 -137.9 37.3 -138.2Q37.7 -137.6 38.3 -137.3Q38.8 -136.9 39.5 -136.7ZM60.1 -114.7Q58.9 -115.3 58.3 -116.5Q57.6 -117.6 57 -119Q56.9 -119.2 56.8 -119.4Q56.7 -119.6 56.7 -119.8L56.2 -120.8L56 -121.3L55.5 -121L54.9 -120.5L54.5 -120.1Q53.5 -119.4 52.5 -118.6Q51.5 -117.8 50.5 -117.3Q49.4 -116.7 48.2 -116.4Q47 -116 45.7 -116.1L44.9 -116.5Q44.3 -116.9 43.9 -117.2Q43.4 -117.6 42.9 -118.2Q42.7 -118.5 42.6 -118.8Q42.5 -119.1 42.4 -119.4Q42 -120.1 41.8 -120.7Q41.6 -121.3 41.4 -122Q41.6 -122.5 41.9 -123.7Q42.2 -124.8 42.6 -126.2Q43 -127.6 43.4 -129Q43.8 -130.4 44.3 -131.4Q44.6 -132.3 45.1 -133.3Q45.6 -134.3 46.1 -135.1Q46.7 -136 47.3 -136.5Q47.9 -137.1 48.5 -137.2Q48.7 -136.9 48.9 -136.8Q49.1 -136.7 49.2 -136.6Q49.7 -135.8 50.1 -135.3Q50.6 -134.8 51.2 -134.3Q50.9 -133.4 50.5 -132.3Q50.1 -131.3 49.7 -130.2Q49.2 -129.2 48.8 -128.2Q48.4 -127.2 48.1 -126.5Q47.9 -125.9 47.7 -125.2Q47.3 -123.9 46.8 -121.7Q47.2 -121.7 47.8 -122.1Q48.3 -122.4 48.8 -122.7Q49.3 -123.1 49.9 -123.6Q50.6 -124.2 51.1 -124.8Q51.6 -125.3 52 -125.9Q52.5 -126.4 53 -127.1Q53.4 -127.8 54.1 -128.8Q54.7 -129.6 55.3 -130.5Q56 -131.4 56.6 -132.3Q57.3 -133.1 57.9 -133.8Q58.5 -134.5 59 -134.9Q59.2 -134.5 59.7 -134.2Q60.1 -133.8 60.6 -133.6Q60.7 -133.3 60.9 -133Q61.1 -132.8 61.3 -132.5Q61.4 -132.2 61.6 -131.9Q61.8 -131.6 61.9 -131.3Q61.9 -131.1 61.8 -130.7Q61.7 -130.3 61.6 -129.9Q61.5 -129.4 61.3 -128.9Q61.2 -128.5 61 -128.1Q60.7 -126.7 60.5 -126.1Q60.3 -125.4 60.2 -125Q60.1 -124.7 60.1 -124.4Q60.1 -124.1 60 -123.7Q60 -123.3 60 -123Q60 -122.7 60.1 -122.3Q60.2 -121.9 60.3 -121.6L61.8 -122.6Q62.5 -123 63.1 -123.8Q63.7 -124.6 64.2 -125.6Q64.8 -126.6 65.4 -127.8Q66 -128.9 66.6 -130.2Q67.4 -132 68.3 -133.7Q69.2 -135.4 70 -136.3Q70.7 -135.8 71.2 -135.2Q71.8 -134.7 72.2 -134Q72.5 -133.4 72.8 -132.6Q73 -131.8 73 -130.8Q72.3 -129.6 71.6 -128.3Q70.9 -127 70.3 -125.8Q69.5 -124.1 68.6 -122.5Q67.8 -120.9 66.7 -119.4Q65.7 -117.9 64.5 -116.7Q63.3 -115.5 61.7 -114.8Q61.4 -114.9 61.1 -114.9Q60.5 -115 60.1 -114.7Z"/></g></g>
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
    post.style.transform = `translate(${Math.min(1166, 700 + w / 2 / near - 118 * size - 6).toFixed(1)}px,2976px) scale(${size.toFixed(3)})`;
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

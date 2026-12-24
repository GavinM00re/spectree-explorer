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

  // A wooden sign on the forest floor, its words painted on, stands among the bushes and points the way to the whole decision tree. It stands at the origin of its own small drawing, in scene units.
  const post = document.createElement("a"); post.className = "post"; post.href = "v7_map/paths.html"; post.setAttribute("aria-label", "Tree View: the full decision tree");
  post.innerHTML = `<svg viewBox="-110 -160 220 170" aria-hidden="true">
    <g transform="translate(-66 2) rotate(-20)"><path fill="#226E37" d="M0 0C-55 -28 -55 -99 0 -138Z"/><path fill="#1E6434" d="M0 0C55 -28 55 -99 0 -138Z"/></g><g transform="translate(66 2) rotate(22)"><path fill="#1B5A3A" d="M0 0C-54 -27 -54 -96 0 -134Z"/><path fill="#185437" d="M0 0C54 -27 54 -96 0 -134Z"/></g><g transform="rotate(-3)"><path fill="#5a4334" d="M-9 -130Q0 -135 9 -130L11 4H-11Z"/><path fill="#6b5040" d="M-9 -130Q-4.5 -133 -1.8 -133L-2.6999999999999997 4H-11Z"/></g>
    <g transform="translate(0 -90) rotate(4) skewX(3) scale(0.72)"><g class="board"><path fill="#432f24" transform="translate(0 6)" d="M-100.6 -30.3Q-99 -35 -94.1 -36.0L-84.9 -38.0Q-80 -39 -75.0 -38.3L-63.0 -36.7Q-58 -36 -53.1 -36.9L-35.9 -40.1Q-31 -41 -26.0 -40.4L-9.0 -38.6Q-4 -38 0.9 -38.7L19.1 -41.3Q24 -42 28.9 -41.1L41.1 -38.9Q46 -38 50.9 -39.0L61.1 -41.0Q66 -42 69.7 -38.7L72.3 -36.3Q76 -33 78.9 -28.9L80.1 -27.1Q83 -23 87.1 -20.2L91.9 -16.8Q96 -14 99.5 -10.5L106.5 -3.5Q110 0 106.3 3.4L101.7 7.6Q98 11 95.1 15.1L93.9 16.9Q91 21 86.8 23.8L80.2 28.2Q76 31 72.7 34.7L70.3 37.3Q67 41 62.2 39.5L55.8 37.5Q51 36 46.3 37.8L42.7 39.2Q38 41 33.1 40.2L16.9 37.8Q12 37 7.1 38.1L-9.1 41.9Q-14 43 -18.9 42.1L-36.1 38.9Q-41 38 -45.7 39.7L-47.3 40.3Q-52 42 -57.0 41.4L-73.0 39.6Q-78 39 -82.8 40.3L-92.2 42.7Q-97 44 -98.5 39.2L-100.5 32.8Q-102 28 -98.1 24.9L-95.9 23.1Q-92 20 -95.9 16.8L-99.1 14.2Q-103 11 -101.1 6.4L-98.9 0.6Q-97 -4 -100.3 -7.7L-102.7 -10.3Q-106 -14 -104.4 -18.7Z"/><path fill="#86604a" d="M-100.6 -30.3Q-99 -35 -94.1 -36.0L-84.9 -38.0Q-80 -39 -75.0 -38.3L-63.0 -36.7Q-58 -36 -53.1 -36.9L-35.9 -40.1Q-31 -41 -26.0 -40.4L-9.0 -38.6Q-4 -38 0.9 -38.7L19.1 -41.3Q24 -42 28.9 -41.1L41.1 -38.9Q46 -38 50.9 -39.0L61.1 -41.0Q66 -42 69.7 -38.7L72.3 -36.3Q76 -33 78.9 -28.9L80.1 -27.1Q83 -23 87.1 -20.2L91.9 -16.8Q96 -14 99.5 -10.5L106.5 -3.5Q110 0 106.3 3.4L101.7 7.6Q98 11 95.1 15.1L93.9 16.9Q91 21 86.8 23.8L80.2 28.2Q76 31 72.7 34.7L70.3 37.3Q67 41 62.2 39.5L55.8 37.5Q51 36 46.3 37.8L42.7 39.2Q38 41 33.1 40.2L16.9 37.8Q12 37 7.1 38.1L-9.1 41.9Q-14 43 -18.9 42.1L-36.1 38.9Q-41 38 -45.7 39.7L-47.3 40.3Q-52 42 -57.0 41.4L-73.0 39.6Q-78 39 -82.8 40.3L-92.2 42.7Q-97 44 -98.5 39.2L-100.5 32.8Q-102 28 -98.1 24.9L-95.9 23.1Q-92 20 -95.9 16.8L-99.1 14.2Q-103 11 -101.1 6.4L-98.9 0.6Q-97 -4 -100.3 -7.7L-102.7 -10.3Q-106 -14 -104.4 -18.7Z"/><path fill="#724f3c" d="M-94.0 19.0Q-96 18 -93.0 18.5L-73.0 21.5Q-70 22 -67.1 21.4L-46.9 17.6Q-44 17 -41.1 17.6L-14.9 22.4Q-12 23 -9.0 22.5L17.0 18.5Q20 18 22.9 18.6L49.1 23.4Q52 24 55.0 23.7L87.0 20.3Q90 20 87.6 21.9L78.4 29.1Q76 31 74.0 33.2L69.0 38.8Q67 41 64.1 40.1L53.9 36.9Q51 36 48.2 37.1L40.8 39.9Q38 41 35.0 40.5L15.0 37.5Q12 37 9.1 37.7L-11.1 42.3Q-14 43 -16.9 42.5L-38.1 38.5Q-41 38 -43.8 39.0L-49.2 41.0Q-52 42 -55.0 41.7L-75.0 39.3Q-78 39 -80.9 39.8L-94.1 43.2Q-97 44 -97.9 41.1L-101.1 30.9Q-102 28 -99.7 26.1L-94.3 21.9Q-92 20 -94.0 19.0Z"/><g fill="none" stroke="#724f3c" stroke-width="3" stroke-linecap="round"><path d="M-88 -28L-62 -26L-44 -29M8 -30L34 -27L52 -30"/></g><g fill="none" stroke="#432f24" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"><path d="M-80 33L-56 31M18 31L46 29"/></g><path fill="#f6edd2" d="M-94.3 -3.2Q-94.3 -3.5 -94.4 -3.8Q-94.5 -4 -94.6 -4.3Q-94.8 -4.8 -94.9 -5.4Q-95 -5.9 -95 -6.7Q-94.9 -7.1 -94.8 -7.2Q-94.6 -7.4 -94.5 -7.5L-94.3 -8.2L-93.7 -8.2Q-93.4 -8.1 -93.1 -8.1Q-92.8 -8.1 -92.5 -8.1Q-91 -8 -89.4 -8Q-87.9 -8 -86.2 -8.1Q-84.4 -8.3 -82.3 -8.3Q-82.1 -8.7 -82.1 -8.8Q-82 -8.9 -81.9 -9.1L-81.5 -9.3Q-80.6 -9.3 -80.2 -9Q-79.9 -8.7 -79.7 -8.5Q-78.7 -8.5 -77.6 -8.6Q-76.6 -8.7 -75.5 -8.8Q-73.9 -8.9 -72.3 -9Q-70.7 -9.1 -69.2 -9Q-68.5 -9 -67.9 -8.9Q-67.3 -8.8 -66.8 -8.7L-66.3 -8.4Q-66.2 -8.1 -66 -7.8Q-65.8 -7.6 -65.5 -7.3Q-64.9 -6.8 -64.4 -6.1Q-63.9 -5.4 -64.1 -4L-64.3 -3.7Q-64.5 -3.5 -64.7 -3.4L-65.1 -2.9L-65.5 -2.9Q-65.9 -2.9 -66.1 -2.9Q-66.3 -2.8 -66.6 -2.7Q-66.8 -2.7 -67 -2.6Q-67.2 -2.6 -67.4 -2.5Q-67.8 -2.6 -68.1 -2.6Q-68.3 -2.6 -68.6 -2.6Q-69.8 -2.7 -71.1 -2.6Q-72.5 -2.5 -73.8 -2.4Q-74.7 -2.3 -75.6 -2.2Q-76.5 -2.2 -77.2 -2.1Q-77.6 -1.2 -78 -0.4Q-78.3 0.4 -78.7 1.1Q-79.1 1.9 -79.4 2.7Q-79.8 3.5 -80.1 4.4Q-80.6 5.1 -81 5.7Q-81.3 6.3 -81.6 7.1Q-82.2 7.8 -82.5 8.5Q-82.8 9.3 -83 9.8L-83.2 10.4Q-83.5 10.7 -83.5 10.8Q-83.6 11 -83.8 11.2Q-83.9 11.7 -84.1 12.1Q-84.2 12.3 -84.3 12.5Q-84.4 12.7 -84.4 12.8Q-84.5 13.3 -84.6 13.5Q-84.6 13.7 -84.7 14Q-84.7 14.2 -84.8 14.4Q-84.9 14.7 -84.9 14.9Q-85 15.1 -84.9 15.3Q-84.8 15.5 -84.7 15.6Q-84.6 15.8 -84.5 16Q-84.4 16.1 -84.3 16.2Q-84.2 16.2 -84.1 16.3Q-83.8 16.6 -83.6 16.6L-83.2 17.1Q-83 18.5 -83.8 19.3Q-84.5 20.1 -86.1 20L-86.7 20Q-86.9 19.7 -87 19.6Q-87.3 19.4 -87.5 19.3Q-87.8 19.2 -87.9 18.9Q-88 18.9 -88.1 18.8Q-88.3 18.8 -88.3 18.7Q-88.7 18.6 -88.9 18.4L-89.3 18.2Q-89.3 17.8 -89.3 17.6Q-89.6 17.2 -89.7 16.7Q-89.9 16.1 -90 15.6Q-90 15.2 -90.1 14.8Q-90.2 14.5 -90.4 14.2Q-90.3 11.4 -89.6 9.6Q-89 7.8 -88.2 6.1Q-87.7 5.2 -87.3 4.2Q-86.9 3.3 -86.6 2.3L-86.2 1.9Q-85.9 1.7 -85.8 1.6Q-85.8 1.1 -85.5 0.6Q-85.3 0.2 -85.1 -0.3Q-84.9 -0.6 -84.7 -0.9Q-84.6 -1.2 -84.5 -1.5Q-84.8 -1.5 -85 -1.5Q-85.2 -1.5 -85.5 -1.4Q-86 -1.4 -86.5 -1.4Q-86.8 -1.4 -87 -1.4Q-87.3 -1.3 -87.5 -1.3Q-87.8 -1.3 -88.1 -1.3L-88.6 -1.3L-89 -1.4Q-89.5 -1.4 -89.8 -1.3Q-90.3 -1.3 -90.5 -1.3Q-90.6 -1.3 -90.8 -1.3L-91.3 -1.4L-91.8 -1.4Q-92.1 -1.4 -92.5 -1.5Q-92.8 -1.6 -93.3 -1.8L-93.5 -2.1Q-93.7 -2.6 -93.9 -2.6L-94.3 -2.8ZM-68.3 13.6Q-68.6 15 -68.8 15.8Q-69 16.5 -69.5 17.3Q-70 17.2 -70.1 17.4Q-70.3 17.6 -70.5 17.8Q-70.8 17.9 -70.9 17.8Q-71.1 17.7 -71.2 17.7Q-71.3 17.6 -71.5 17.5Q-71.6 17.5 -71.9 17.5Q-72 17.2 -72.1 17Q-72.2 16.8 -72.6 16.9Q-72.5 16.6 -72.6 16.4Q-72.7 16.2 -72.7 16.1Q-72.8 15.9 -72.8 15.8Q-72.9 15.6 -72.8 15.4Q-73 15.4 -73.1 15.2Q-73.2 14.9 -73.4 14.7Q-73.3 14.1 -73.3 13.5Q-73.2 13 -73.1 12.5Q-73 12 -73 11.5Q-72.9 11 -73.1 10.5Q-73 10.6 -72.9 10.5Q-72.9 10.3 -72.9 10.1Q-72.9 9.8 -72.9 9.5Q-72.9 9.3 -73 9.1Q-72.7 8.2 -72.6 7.3Q-72.4 6.3 -72.3 5.4Q-72.2 4.4 -72.1 3.5Q-72 2.6 -71.7 1.9Q-71.3 1.8 -70.8 1.9Q-70.4 2 -70.2 2.2Q-69.4 1.5 -68.8 0.4Q-68.2 -0.6 -67.6 -1.6Q-67 -2.6 -66.2 -3.3Q-65.4 -4.1 -64.1 -4.4Q-63.3 -3.9 -62.4 -3.5Q-61.6 -3 -61 -2.2Q-60.7 -2.1 -60.5 -2Q-60.3 -1.8 -60 -1.7L-59.9 -1.3Q-59.5 -1 -59.2 -0.5Q-58.9 -0 -58.7 0.5Q-58.4 1.1 -58.2 1.6Q-57.9 2.2 -57.6 2.6Q-57.6 2.8 -57.6 2.9Q-57.6 3.1 -57.6 3.2Q-57.5 3.3 -57.4 3.5Q-57.4 3.6 -57.4 3.8Q-57.4 5.3 -58.2 6.3Q-59 7.3 -60.1 8Q-61.3 8.7 -62.7 9.2Q-64 9.8 -65.1 10.3Q-65.1 10.5 -65 10.5Q-64.8 10.5 -64.9 10.6Q-64 11.1 -63.5 11.3Q-63 11.6 -62.6 11.8Q-62.1 11.9 -61.6 12Q-61.1 12.2 -60.2 12.3Q-59.3 12.4 -58.8 12.5Q-58.3 12.6 -57.9 12.6Q-57.5 12.7 -57 12.7Q-56.6 12.7 -55.8 12.7Q-55.5 13 -55.2 13.4Q-55 13.8 -54.9 14.2Q-54.8 14.6 -54.8 15Q-54.8 15.4 -54.9 15.7Q-54.9 15.8 -54.8 15.7Q-54.7 15.7 -54.5 15.7Q-54.7 15.9 -54.8 16.1Q-55 16.3 -55.1 16.5Q-55.2 16.7 -55.3 16.9Q-55.5 17.1 -55.8 17.1Q-56.8 17.6 -58.4 17.4Q-60.1 17.2 -62.6 16.5Q-63.9 16.1 -64.7 15.8Q-65.5 15.5 -66 15.2Q-66.6 14.9 -67.1 14.5Q-67.6 14.2 -68.3 13.6ZM-64.5 1.6Q-64.8 2.1 -65.2 2.6Q-65.7 3.1 -66 3.6Q-66.4 4.1 -66.7 4.7Q-67 5.3 -67.1 6Q-65.9 5.8 -64.7 5.2Q-63.4 4.5 -62.3 3.9Q-62.5 2.9 -63.2 2.3Q-63.8 1.7 -64.5 1.6ZM-32.5 0.6Q-32.5 0.8 -32.6 0.9Q-32.6 1.1 -32.6 1.2Q-32.6 1.3 -32.7 1.4Q-32.7 1.5 -32.6 1.8Q-33.5 2.9 -34.6 3.3Q-35.6 3.6 -36.8 3.7Q-38 3.8 -39.2 3.9Q-40.5 4 -41.7 4.6Q-42.2 4.3 -42.6 4.5Q-43 4.6 -43.7 4.5Q-43.9 4.7 -44.3 4.7Q-44.6 4.8 -45 4.9Q-44.8 5.2 -44.9 5.5Q-45 5.9 -44.9 6.1Q-43.6 6.4 -42 6.4Q-40.5 6.4 -39 6.5Q-39 6.7 -39.1 6.8Q-39.1 6.8 -39.1 6.9Q-38.9 7.2 -38.7 7.5Q-38.4 7.8 -38.2 8Q-38 8.3 -37.7 8.5Q-37.5 8.7 -37.1 8.7Q-37 9 -37 9.4Q-36.9 9.7 -37.1 10.1Q-37.8 10.4 -38.4 10.8Q-39 11.1 -39.7 11.4Q-40.3 11.6 -41.1 11.8Q-41.8 11.9 -42.7 11.8Q-42.9 11.7 -42.9 11.7Q-43 11.7 -43.2 11.6Q-43.5 11.7 -44 11.6Q-44.5 11.5 -44.8 11.6Q-45.2 11.4 -45.8 11.4Q-46.3 11.3 -46.8 11.1Q-47.4 11.8 -48 12.7Q-48.5 13.5 -49 14.4Q-47.8 14.7 -47 14.8Q-46.2 14.8 -45.4 14.8Q-44.7 14.8 -43.9 14.8Q-43.1 14.8 -42 14.9Q-41.2 14.6 -40.2 14.6Q-39.2 14.6 -38.3 14.4Q-38 14.5 -37.8 14.8Q-37.7 15.1 -37.5 15.4Q-37.3 15.6 -37.1 15.8Q-36.9 16 -36.6 16Q-36.5 16.2 -36.4 16.4Q-36.4 16.6 -36.4 16.8Q-36.4 17 -36.3 17.1Q-36.2 17.2 -36 17.2Q-36.6 18.4 -37.4 18.9Q-38.2 19.5 -39.1 19.7Q-40.1 20 -41.2 20Q-42.3 20.1 -43.7 20.2Q-44 20.2 -44.2 20.1Q-44.5 20 -44.7 20Q-45.6 20.1 -46.8 20.1Q-48 20.1 -49.1 20Q-50.3 19.8 -51.4 19.4Q-52.5 19 -53.1 18.3Q-53.3 18 -53.4 17.6Q-53.5 17.3 -53.8 17Q-53.8 16.6 -53.9 16Q-53.9 15.4 -54 14.7Q-54 14.1 -54 13.5Q-54 12.8 -53.8 12.3Q-53.7 11.8 -53.3 11.4Q-52.9 11 -52.9 10.5Q-52.7 10.5 -52.7 10.3Q-52.6 10.2 -52.4 10.2Q-52.1 9.6 -51.8 9Q-51.5 8.5 -51.1 8Q-50.8 7.4 -50.5 6.9Q-50.1 6.4 -49.8 5.7Q-50.3 5.2 -50.5 4.6Q-50.6 4 -50.7 3.4Q-50.7 2.9 -50.7 2.3Q-50.8 1.6 -50.9 1Q-50.4 0.5 -49.9 0.2Q-49.3 -0.1 -48.7 -0.2Q-48 -0.4 -47.3 -0.4Q-46.6 -0.5 -45.7 -0.6Q-44.2 -0.9 -43.1 -1.1Q-41.9 -1.2 -40.8 -1.3Q-39.6 -1.3 -38.4 -1.3Q-37.2 -1.3 -35.7 -1.5Q-35.4 -1.1 -35.1 -1.1Q-34.9 -1.4 -34.7 -1.2Q-34.5 -1.1 -34.5 -1.4Q-34.2 -0.8 -33.7 -0.3Q-33.2 0.2 -32.5 0.6ZM-19.2 -3.1Q-19.2 -2.9 -19.2 -2.8Q-19.2 -2.7 -19.2 -2.6Q-19.2 -2.5 -19.2 -2.3Q-19.2 -2.2 -19.1 -2Q-19.7 -0.8 -20.5 -0.3Q-21.4 0.2 -22.4 0.5Q-23.4 0.8 -24.5 1.1Q-25.6 1.4 -26.6 2.2Q-27.1 2.1 -27.4 2.3Q-27.7 2.5 -28.4 2.5Q-28.6 2.7 -28.8 2.8Q-29.1 2.9 -29.4 3Q-29.2 3.3 -29.2 3.6Q-29.2 3.9 -29.1 4.1Q-27.9 4.1 -26.6 3.8Q-25.2 3.5 -23.8 3.4Q-23.8 3.5 -23.8 3.6Q-23.9 3.6 -23.9 3.8Q-23.6 3.9 -23.3 4.1Q-23.1 4.4 -22.8 4.6Q-22.6 4.8 -22.3 4.9Q-22.1 5 -21.7 4.9Q-21.6 5.2 -21.5 5.5Q-21.4 5.8 -21.5 6.2Q-22 6.6 -22.5 7Q-23 7.4 -23.5 7.8Q-24.1 8.1 -24.7 8.4Q-25.3 8.6 -26.1 8.7Q-26.3 8.7 -26.3 8.7Q-26.4 8.7 -26.6 8.6Q-26.8 8.8 -27.3 8.8Q-27.8 8.8 -28 9Q-28.4 8.9 -28.9 8.9Q-29.4 9 -29.8 8.9Q-30.3 9.7 -30.6 10.5Q-31 11.3 -31.2 12.3Q-30.1 12.3 -29.3 12.2Q-28.6 12.1 -27.9 11.9Q-27.3 11.8 -26.6 11.6Q-25.9 11.5 -24.9 11.4Q-24.3 11 -23.4 10.8Q-22.5 10.5 -21.7 10.2Q-21.5 10.3 -21.3 10.5Q-21 10.7 -20.8 10.9Q-20.6 11.1 -20.4 11.3Q-20.2 11.4 -19.9 11.3Q-19.8 11.5 -19.7 11.6Q-19.6 11.8 -19.6 12Q-19.5 12.1 -19.4 12.2Q-19.3 12.3 -19.1 12.3Q-19.5 13.4 -20.1 14.1Q-20.7 14.7 -21.5 15.1Q-22.3 15.5 -23.2 15.7Q-24.2 16 -25.4 16.4Q-25.7 16.5 -25.9 16.4Q-26.1 16.3 -26.4 16.4Q-27.1 16.6 -28.2 16.9Q-29.2 17.1 -30.3 17.2Q-31.4 17.3 -32.4 17.1Q-33.4 17 -34.1 16.4Q-34.4 16.2 -34.5 15.9Q-34.6 15.6 -35 15.5Q-35.1 15.1 -35.2 14.5Q-35.4 14 -35.5 13.5Q-35.7 12.9 -35.8 12.3Q-35.9 11.8 -35.9 11.3Q-35.8 10.8 -35.5 10.4Q-35.3 10 -35.4 9.5Q-35.2 9.5 -35.2 9.3Q-35.2 9.2 -35 9.2Q-34.8 8.6 -34.7 8Q-34.5 7.5 -34.3 6.9Q-34.1 6.4 -33.9 5.9Q-33.7 5.3 -33.6 4.7Q-34.1 4.3 -34.3 3.8Q-34.6 3.3 -34.7 2.8Q-34.9 2.3 -35 1.8Q-35.1 1.3 -35.4 0.7Q-35.1 0.2 -34.6 -0.2Q-34.2 -0.5 -33.7 -0.8Q-33.1 -1 -32.5 -1.2Q-31.8 -1.4 -31.1 -1.7Q-29.9 -2.2 -28.9 -2.6Q-27.8 -2.9 -26.9 -3.2Q-25.9 -3.4 -24.8 -3.7Q-23.7 -3.9 -22.4 -4.3Q-22.1 -4.1 -21.8 -4.1Q-21.7 -4.4 -21.5 -4.3Q-21.3 -4.2 -21.4 -4.5Q-21 -4 -20.4 -3.6Q-19.9 -3.3 -19.2 -3.1ZM-6.7 3.4Q-6.9 2.3 -6.9 1.1Q-6.9 -0 -7 -1.2Q-7.1 -2.2 -7.3 -3.4Q-7.5 -4.6 -7.7 -5.7Q-7.9 -6.8 -7.9 -7.7Q-8 -8.7 -7.8 -9.2Q-7.5 -9.8 -7.1 -10.2Q-6.6 -10.6 -6.2 -11Q-5.7 -11 -5.3 -10.8Q-4.8 -10.6 -4.5 -10.3Q-4.2 -10 -4 -9.6Q-3.9 -9.3 -3.9 -8.9Q-2.9 -8.4 -2.2 -7.4Q-1.5 -6.5 -1.1 -5.3Q-0.7 -4.1 -0.4 -2.8Q-0.2 -1.4 -0 -0.1Q0.2 1.2 0.4 2.3Q0.5 3.5 0.9 4.3Q2.4 1.7 3.5 -0.4Q4.6 -2.4 5.7 -4.3Q6.8 -6.2 8.2 -8.1Q9.6 -10.1 11.8 -12.6Q12.3 -12.6 12.6 -12.5Q12.9 -12.4 13.1 -12.3Q13.4 -12.2 13.8 -12.1Q14.1 -12.1 14.6 -12.2Q14.9 -11.7 15 -11.5Q15.1 -11.3 15.2 -11.1Q15.3 -10.9 15.4 -10.6Q15.5 -10.3 15.8 -9.7Q16 -9.6 16 -9.3Q16 -9 15.9 -8.8Q15.9 -8.6 15.9 -8.5Q16 -8.4 16.2 -8.5Q16.1 -7.9 15.8 -7.3Q15.4 -6.7 15.5 -6Q14.6 -4.5 13.4 -2.9Q12.2 -1.3 11 0.4Q9.8 2.2 8.7 4Q7.6 5.9 6.9 7.9Q6.7 7.9 6.6 8Q6.5 8.2 6.4 8.3Q6.3 8.5 6.2 8.7Q6.1 8.8 5.9 8.8Q5.9 10.1 5.1 11.3Q4.3 12.5 3.5 13.3Q3.6 13.6 3.6 13.8Q3.7 14 3.6 14.2Q3.6 14.4 3.6 14.7Q3.6 14.9 3.7 15.2Q3.4 16.2 2.8 16.8Q2.3 17.5 1.7 17.9Q1 18.2 0.3 18.2Q-0.4 18.2 -1.1 17.8Q-1.4 17.7 -1.6 17.4Q-1.8 17.2 -2 16.9Q-2.3 16.7 -2.5 16.5Q-2.7 16.3 -3.1 16.2Q-3 15.8 -3.1 15.4Q-3.2 15 -3.3 14.6Q-3.5 14.3 -3.7 14Q-3.8 13.8 -4 13.8Q-4.2 12.8 -4.6 11.7Q-4.9 10.5 -5.2 9.4Q-5.6 8.3 -5.8 7.2Q-6 6.1 -6.1 5.1Q-6.1 4.7 -6.3 4.3Q-6.5 3.9 -6.7 3.4ZM20.1 15.4Q20.2 16.4 19.9 17Q19.5 17.5 19 17.8Q18.5 18 17.8 18Q17.1 17.9 16.5 17.8Q16.2 17.3 16 16.6Q15.8 15.8 15.7 15.1Q15.5 14.3 15.4 13.6Q15.3 12.8 15.2 12.2Q15.4 11.9 15.5 11.3Q15.6 10.8 15.6 10.3Q15.7 9.8 15.8 9.2Q15.8 8.7 15.9 8.2Q16.3 6.8 16.9 5.6Q17.4 4.4 17.8 3Q17.9 2.7 17.8 2.4Q17.7 2.2 17.8 1.9Q17.8 1.8 18 1.8Q18.2 1.7 18.2 1.6Q18.4 1.2 18.3 1Q18.3 0.7 18.5 0.4Q18.7 0.2 19 -0.3Q19.3 -0.8 19.3 -1.4Q19.6 -1.6 19.9 -1.8Q20.1 -2 20.5 -2.2Q20.8 -2.4 21.1 -2.6Q21.5 -2.7 22 -2.7Q22.2 -2.3 22.3 -1.9Q22.3 -1.5 22.4 -1.1Q22.4 -0.7 22.5 -0.3Q22.7 0.1 23.1 0.3Q23 0.6 23 1Q23 1.4 23 1.7Q23 2.1 23.1 2.5Q23.1 2.8 23.4 2.9Q22.7 4.4 22 6Q21.4 7.5 20.9 9Q20.4 10.6 20.2 12.2Q20 13.8 20.1 15.4ZM42.3 -3.4Q42.4 -3.2 42.4 -3Q42.4 -2.9 42.4 -2.8Q42.4 -2.7 42.4 -2.6Q42.4 -2.4 42.5 -2.2Q41.8 -0.9 40.9 -0.3Q39.9 0.2 38.7 0.5Q37.6 0.8 36.4 1.2Q35.1 1.5 34 2.3Q33.5 2.2 33.1 2.4Q32.8 2.6 32 2.6Q31.8 2.9 31.5 3Q31.2 3.1 30.9 3.2Q31 3.6 31 3.9Q31.1 4.3 31.2 4.5Q32.5 4.5 34 4.2Q35.6 3.9 37.1 3.7Q37.1 3.9 37.1 4Q37 4 37 4.2Q37.3 4.3 37.6 4.6Q37.9 4.8 38.2 5.1Q38.4 5.3 38.7 5.5Q39 5.6 39.4 5.5Q39.6 5.8 39.6 6.2Q39.7 6.5 39.6 6.9Q39.1 7.3 38.5 7.8Q38 8.3 37.3 8.7Q36.7 9.1 36 9.3Q35.3 9.6 34.4 9.6Q34.3 9.6 34.2 9.6Q34.1 9.7 33.9 9.6Q33.6 9.8 33.1 9.7Q32.6 9.7 32.3 9.9Q31.9 9.8 31.3 9.8Q30.7 9.9 30.3 9.8Q29.8 10.6 29.4 11.5Q29 12.5 28.7 13.5Q29.9 13.6 30.8 13.5Q31.6 13.4 32.3 13.2Q33 13 33.8 12.9Q34.6 12.7 35.8 12.7Q36.5 12.2 37.4 12Q38.4 11.8 39.3 11.4Q39.6 11.5 39.8 11.7Q40.1 12 40.3 12.2Q40.5 12.4 40.7 12.6Q41 12.8 41.3 12.7Q41.5 12.8 41.5 13Q41.6 13.2 41.7 13.4Q41.7 13.6 41.8 13.7Q41.9 13.8 42.1 13.8Q41.7 15 41 15.7Q40.4 16.4 39.5 16.8Q38.6 17.3 37.5 17.5Q36.4 17.8 35.1 18.2Q34.7 18.3 34.5 18.2Q34.3 18.2 34 18.2Q33.1 18.4 32 18.7Q30.8 18.9 29.6 19Q28.4 19.1 27.3 18.9Q26.1 18.7 25.4 18.1Q25.1 17.8 24.9 17.5Q24.8 17.2 24.4 17Q24.3 16.5 24.2 16Q24 15.4 23.8 14.8Q23.7 14.1 23.6 13.5Q23.4 12.9 23.5 12.4Q23.6 11.8 23.9 11.3Q24.2 10.9 24 10.3Q24.2 10.3 24.2 10.1Q24.3 10 24.5 10Q24.7 9.3 24.9 8.7Q25.1 8.1 25.3 7.5Q25.6 6.9 25.8 6.3Q26 5.7 26.2 5Q25.6 4.6 25.4 4Q25.1 3.5 24.9 2.9Q24.7 2.4 24.6 1.8Q24.5 1.2 24.3 0.6Q24.6 -0 25.1 -0.4Q25.6 -0.8 26.2 -1.1Q26.8 -1.4 27.5 -1.6Q28.2 -1.8 29 -2Q30.5 -2.6 31.6 -3Q32.7 -3.4 33.8 -3.6Q34.9 -3.9 36.1 -4.1Q37.3 -4.4 38.8 -4.8Q39.2 -4.5 39.5 -4.5Q39.6 -4.9 39.8 -4.8Q40 -4.7 40 -5Q40.4 -4.4 41 -4Q41.6 -3.7 42.3 -3.4ZM63.6 19.4Q62.4 18.7 61.7 17.5Q61.1 16.4 60.4 14.9Q60.3 14.7 60.3 14.5Q60.2 14.2 60.1 14L59.6 13.1L59.4 12.5L58.9 12.8L58.2 13.4L57.8 13.7Q56.8 14.5 55.8 15.3Q54.8 16.1 53.6 16.7Q52.5 17.3 51.3 17.6Q50.1 18 48.7 17.9L47.9 17.4Q47.3 17 46.8 16.7Q46.4 16.4 45.8 15.7Q45.6 15.4 45.5 15.1Q45.4 14.8 45.3 14.5Q44.9 13.7 44.7 13.1Q44.5 12.5 44.3 11.8Q44.4 11.3 44.7 10.1Q45.1 8.9 45.5 7.4Q45.9 6 46.3 4.5Q46.8 3.1 47.2 2Q47.6 1.1 48.1 0.1Q48.6 -1 49.1 -1.8Q49.7 -2.7 50.3 -3.3Q51 -3.9 51.6 -3.9Q51.8 -3.7 52 -3.5Q52.2 -3.4 52.4 -3.3Q52.8 -2.6 53.3 -2Q53.8 -1.5 54.4 -0.9Q54.1 -0 53.7 1.1Q53.3 2.2 52.8 3.2Q52.4 4.3 51.9 5.4Q51.5 6.4 51.2 7.1Q50.9 7.7 50.8 8.5Q50.3 9.8 49.9 12.1Q50.3 12 50.9 11.7Q51.4 11.4 51.9 11Q52.5 10.6 53.1 10.1Q53.8 9.5 54.3 8.9Q54.8 8.4 55.3 7.8Q55.7 7.2 56.2 6.5Q56.7 5.8 57.4 4.8Q58 3.9 58.7 3Q59.4 2 60 1.1Q60.7 0.3 61.3 -0.5Q62 -1.2 62.5 -1.6Q62.7 -1.2 63.2 -0.9Q63.6 -0.5 64.1 -0.3Q64.3 0.1 64.5 0.4Q64.7 0.6 64.8 0.9Q65 1.2 65.2 1.5Q65.4 1.8 65.5 2.1Q65.5 2.4 65.4 2.8Q65.3 3.2 65.2 3.6Q65 4.1 64.9 4.6Q64.8 5.1 64.6 5.5Q64.2 6.9 64 7.6Q63.8 8.2 63.8 8.6Q63.7 9 63.6 9.3Q63.6 9.6 63.6 10Q63.5 10.4 63.5 10.8Q63.6 11.1 63.6 11.5Q63.7 11.9 63.9 12.2L65.4 11.1Q66.1 10.7 66.7 9.9Q67.3 9.1 67.9 8.1Q68.5 7.1 69.1 5.8Q69.7 4.6 70.3 3.3Q71.2 1.4 72.1 -0.3Q73.1 -2.1 73.9 -3Q74.6 -2.5 75.2 -1.9Q75.7 -1.3 76.1 -0.7Q76.5 -0 76.7 0.8Q77 1.6 77 2.7Q76.3 3.9 75.6 5.2Q74.9 6.6 74.2 7.9Q73.4 9.6 72.5 11.3Q71.6 12.9 70.5 14.5Q69.4 16 68.2 17.2Q66.9 18.5 65.3 19.3Q64.9 19.1 64.6 19.1Q64.1 19.1 63.6 19.4Z"/><path fill="#4c9650" d="M-100 -36L-80 -40L-58 -37L-31 -42Q-34 -30 -46 -31Q-50 -20 -62 -26Q-72 -12 -82 -24Q-96 -18 -104 -22Z"/><path fill="#66ad5c" d="M-98 -37L-80 -41L-60 -38Q-62 -31 -72 -32Q-80 -24 -88 -31Q-96 -28 -100 -31Z"/><path fill="#4c9650" d="M40 42L67 42L80 30Q70 28 66 33Q56 28 52 35Q44 33 40 42Z"/></g></g>
    <g transform="translate(-64 4) rotate(-16)"><path fill="#226E37" d="M0 0C-38 -19 -38 -68 0 -94Z"/><path fill="#1E6434" d="M0 0C38 -19 38 -68 0 -94Z"/></g><g transform="translate(-38 5) rotate(-38)"><path fill="#2C8A45" d="M0 0C-24 -12 -24 -43 0 -60Z"/><path fill="#267A40" d="M0 0C24 -12 24 -43 0 -60Z"/></g><g transform="translate(64 4) rotate(16)"><path fill="#2C8A45" d="M0 0C-36 -18 -36 -65 0 -90Z"/><path fill="#267A40" d="M0 0C36 -18 36 -65 0 -90Z"/></g><g transform="translate(38 5) rotate(40)"><path fill="#1B5A3A" d="M0 0C-23 -12 -23 -42 0 -58Z"/><path fill="#185437" d="M0 0C23 -12 23 -42 0 -58Z"/></g><g transform="translate(4 5) rotate(4)"><path fill="#226E37" d="M0 0C-17 -8 -17 -30 0 -42Z"/><path fill="#1E6434" d="M0 0C17 -8 17 -30 0 -42Z"/></g><g transform="translate(4 6) scale(0.95)"><path fill="#1f6a3a" d="M-40 6Q-34 -14 -40 -26Q-26 -14 -25 0Q-22 -20 -12 -34Q-13 -14 -9 0Q-4 -12 4 -20Q3 -8 7 0Q12 -22 24 -32Q20 -14 24 0Q30 -12 40 -18Q34 -6 38 6Z"/><path fill="#2a7d3f" d="M-30 8Q-28 -6 -34 -14Q-20 -8 -17 3Q-13 -10 -4 -14Q-6 -4 -2 4Q6 -12 14 -16Q11 -4 15 4Q22 -6 32 -8Q26 0 28 8Z"/></g></svg>`;
  main.append(post);
  // The scenery says nothing to a screen reader, but the sign is a link.
  $("scene").removeAttribute("aria-hidden");
  for (const el of [...$("scene").children, ...main.children]) if (el !== main && el !== post) el.setAttribute("aria-hidden", "true");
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
  let phase = "open", pan = 0, dive = 0, trunkEdge = 0;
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
  addEventListener("pageshow", e => { if (e.persisted && body.classList.contains("leaving")) { body.classList.remove("leaving"); pan = phase === "open" ? 0 : 1; dive = 0; brush.reset(); draw(); } }); // the Back button, with the page kept as it was

  // Through the brush to the tree view: one long slide to the right, and the last of the brush fills the screen.
  const brush = window.SpecTreeBrush(false);
  post.addEventListener("click", e => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches) return;
    e.preventDefault(); if (body.classList.contains("leaving")) return;
    body.classList.add("leaving");
    const from = pan;
    tween(2400, u => { dive = ease(u); pan = from; draw(); brush.slide(dive); if (u === 1) brush.arrive().then(() => { location.href = post.href; }); });
  });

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
  const infos = [...document.querySelectorAll(".info:not(.own)")].map(button => {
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
  // The solving engine, in the corner of the climb screen. v7 matches a library in the browser; v8 needs the engine on this computer.
  // Both climbs and both data links follow it. The choice is kept, like the climber.
  {
    const box = $("engine"), picks = [...box.querySelectorAll("[data-engine]")], state = $("engine-state");
    const links = [...document.querySelectorAll("a[data-v8]")];
    for (const a of links) a.dataset.v7 = a.getAttribute("href");
    let probed = false;
    const probe = async () => { // asked only once v8 is chosen, so visitors who stay on v7 never reach for this computer
      if (probed) return; probed = true; state.textContent = "looking for the engine…"; state.className = "engine-state";
      const bases = [...new Set([...(location.protocol.startsWith("http") ? [location.origin] : []), "http://127.0.0.1:8791"])];
      for (const base of bases) {
        const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 1500);
        try {
          const r = await fetch(base + "/v8/health", {signal: ctrl.signal, cache: "no-store"});
          if (r.ok && (await r.json()).format === "spectree8-web-v1") { state.textContent = "engine found"; state.className = "engine-state on"; return; }
        } catch (e) { /* not here */ } finally { clearTimeout(timer); }
      }
      state.textContent = "engine not running"; state.className = "engine-state off"; probed = false;
    };
    const use = (engine, save) => {
      press(picks, picks.find(b => b.dataset.engine === engine));
      for (const a of links) a.setAttribute("href", engine === "v8" ? a.dataset.v8 : a.dataset.v7);
      body.dataset.engine = engine;
      if (save) store("spectree-engine", engine);
      if (engine === "v8") probe(); else { state.textContent = ""; state.className = "engine-state"; }
    };
    use(store("spectree-engine") === "v8" ? "v8" : "v7", false);
    for (const b of picks) b.onclick = () => use(b.dataset.engine, true);
    // The two buttons act as one switch: arrow keys move between them.
    box.querySelector(".engine-pick").addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault(); const next = picks[(picks.indexOf(document.activeElement) + 1) % 2] || picks[0];
      next.focus(); use(next.dataset.engine, true);
    });
    const button = box.querySelector(".info"), tip = $("engine-tip");
    const own = explains(button, tip, on => {
      if (on) {
        const b = button.getBoundingClientRect(), r = tip.getBoundingClientRect();
        tip.style.setProperty("--x", `${(b.x + b.width / 2 - r.x).toFixed(1)}px`); tip.style.setProperty("--y", `${(b.y + b.height / 2 - r.y).toFixed(1)}px`);
        for (const other of infos) other.open(false);
      }
      box.classList.toggle("told", on);
    });
    infos.push(own);
  }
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
    const low = Math.max(0, 1 - t / .6), stand = phone ? w * (.32 + .18 * low) : w * (.5 + .18 * pan * low);
    // On the way to the tree view the scene slides left, past the sign and all the way into the brush.
    const size = phone ? Math.min(1, 116 / (155 * near)) : 1, sign = Math.min(1172, 700 + w / 2 / near - 84 * size - 6);
    const trunk = stand - brush.reach() * dive, x = trunk - 700 * s;
    trunkEdge = trunk - 58 * s;
    for (const l of layers) {
      const k = l.dataset.k, f = still.matches ? 1 : k === "far" ? art.FF : k === "fore" ? art.FG : 1;
      // Whole screen pixels keep the sliding drawings sharp.
      l.style.transform = `translate(${whole(x)}px,${whole(h / 2 - c * f * s)}px) scale(${s})`;
    }
    $("scene").style.background = base < 1440 ? "#e6f3fb" : "#17302f"; // the sky shows behind the crown
    ou.style.top = `${y}px`; ou.style.opacity = shown || t > .3 ? 1 : 0;
    // The sign stands to the right of the trunk, closer and smaller where the window is narrow.
    post.style.transform = `translate(${sign.toFixed(1)}px,2984px) scale(${size.toFixed(3)})`;
    post.style.display = c + half > 2745 && c - half < 2976 ? "" : "none"; // off screen, the keyboard skips it too
    $("hint").style.left = `${trunk}px`;
    if (phase === "open" || !body.classList.contains("chosen")) intro = false;
    document.body.classList.toggle("hinting", intro && t < .12 && !dig);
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
  // Introduction, beside the two climbs, does not move the page: a sign on the trunk says to scroll up.
  let intro = false;
  // For a first visit the button pulses, until it is used or a climb is started.
  const met = () => { store("spectree-met", "1"); $("up").classList.remove("fresh"); };
  if (!store("spectree-met")) $("up").classList.add("fresh");
  $("up").onclick = () => { met(); intro = true; draw(); nudge($("hint")); };
  document.querySelectorAll("#ready a.go").forEach(link => link.addEventListener("click", met));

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

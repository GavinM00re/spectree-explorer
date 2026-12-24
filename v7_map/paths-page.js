"use strict";
// The jungle around the tree: pale spots of light, and dark leaves (the cover's own, from brush.js) reaching in from the edges.
function drawJungle() {
  const w = innerWidth, h = innerHeight, size = Math.max(130, Math.min(w, h) * .24);
  let seed = 41; const chance = (a, b) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
  let out = "";
  for (let i = 0; i < 12; i++) out += `<circle cx="${chance(0, w).toFixed()}" cy="${chance(0, h).toFixed()}" r="${(size * chance(.4, 1.1)).toFixed()}" fill="#fff" opacity=".035"/>`;
  for (const side of [-1, 1]) for (let y = 0, i = 0; y < h + size; y += size * .5, i++) {
    // The leaves reach farthest in at the corners and leave the middle of the screen open.
    const reach = size * (.1 + .5 * Math.abs(y / h - .5) * 2), x = reach - size * .75;
    out += leaf(side < 0 ? x : w - x, y, -side * (90 + chance(-22, 22) + (y / h - .5) * 40), size * chance(.9, 1.15), TONES[1 + i % 3]);
  }
  document.querySelector(".tree-jungle").innerHTML = `<svg>${out}</svg>`;
}

(async function () {
  const host = document.getElementById("path-tree"), cover = window.SpecTreeCover, began = performance.now();
  // The leaves part once the tree is drawn, but never before the loading bar could be seen.
  // Drawing the tree holds the page up, so the bar gets a frame to catch up first; without it, it would jump back before it fills.
  const reveal = () => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    cover.progress(1); setTimeout(cover.open, Math.max(550, 1100 - (performance.now() - began)));
  })), 30);
  drawJungle();
  addEventListener("resize", drawJungle);
  try {
    const responses = await Promise.all([fetch("data/meta.json"), fetch("data/library.json")]);
    if (responses.some(r => !r.ok)) throw new Error("The v7 model metadata or compound library could not load.");
    const [meta, library] = await Promise.all(responses.map(r => r.json()));
    cover.progress(.1);
    if (library.id.length !== meta.N || meta.questions.length !== meta.Q) throw new Error("The model and library counts do not match.");
    await Promise.all(["500 16px Fredoka", "700 16px Nunito"].map(font => document.fonts.load(font))).catch(() => {}); // the tree's labels are painted once, so the lettering comes first
    if (!window.SpecTreePathTree) throw new Error("The decision tree viewer script could not load.");
    const cid = new URLSearchParams(location.search).get("cid");
    const selected = cid ? library.id.findIndex(id => String(id) === cid) : -1;
    const tree = SpecTreePathTree.create({container:host, meta, library,
      manifestUrl:"data/path_tree_all/schema.json",
      onProgress:part => cover.progress(.1 + .8 * part),
      onReady:() => { if (selected >= 0) tree.selectCompound(selected); }});
    await tree.load();
    tree.show();
    reveal();
  } catch (error) {
    host.replaceChildren();
    const box = document.createElement("div"); box.className = "paths-boot";
    const heading = document.createElement("h1"); heading.textContent = "Could not open the path tree";
    const message = document.createElement("p"); message.textContent = error.message;
    const retry = document.createElement("button"); retry.textContent = "Try again"; retry.onclick = () => location.reload();
    box.append(heading, message, retry); host.append(box); console.error(error); reveal();
  }
})();

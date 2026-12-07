"use strict";
// Preserve demo and compound links from the first static release.
const entryParams = new URLSearchParams(location.search);
if (entryParams.has("demo")) location.replace("identification.html?mode=guided&cid=2519");
else if (entryParams.has("cid")) location.replace("architecture.html" + location.search);
else {
  const scene = window.SpecTreeClimb ? window.SpecTreeClimb.mount(document.getElementById("home-climb")) : null;
  if (scene) {
    scene.update({height: 0, neff: 105328, phase: "ask", via: "start"});
    scene.say("Pick a way to start!");
  }
  const evidence = document.getElementById("home-evidence");
  const links = {own: document.getElementById("go-own"), synthetic: document.getElementById("go-synthetic")};
  const refresh = () => {
    for (const [mode, link] of Object.entries(links)) {
      link.href = `identification.html?mode=${mode}${evidence.value === "all" ? "" : `&evidence=${evidence.value}`}`;
    }
  };
  evidence.onchange = refresh;
  refresh();
}

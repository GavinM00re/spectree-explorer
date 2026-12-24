"use strict";
// Moving between the main page and the Learn more page. Browsers with page transitions follow the rules in passage.css;
// in the others, this fades one page out and the next one in.
(() => {
  const KEY = "spectree-passage";
  if ("onpagereveal" in window || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  try { if (sessionStorage.getItem(KEY)) { sessionStorage.removeItem(KEY); root.classList.add("arriving"); } } catch (e) { return; }
  document.addEventListener("click", e => {
    const link = e.target.closest(".more, #bosf, .back");
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); sessionStorage.setItem(KEY, "1"); root.classList.replace("arriving", "leaving") || root.classList.add("leaving");
    setTimeout(() => { location.href = link.href; }, 280);
  });
  addEventListener("pageshow", e => { if (e.persisted) root.classList.remove("leaving"); }); // the browser kept the page as it was
})();

// Reload button (Av, 20 Nov: on the top bar, far left; kept for release; one
// in the drill app too). Goes first in the dev bar while it exists; in the
// drill app, first in its header; with no bar of ours (on release, when FC
// supplies the site bar), in a slim bar of its own at the top of the page.
(() => {
  const add = () => {
    if (document.querySelector(".pc-reload")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "pc-reload";
    b.title = b.ariaLabel = "Reload this page";
    b.innerHTML = '<span aria-hidden="true">&#x21bb;</span> Reload';
    b.addEventListener("click", () => location.reload());
    const host = document.querySelector(".devbar .wrap") || document.querySelector(".app-top");
    if (host) { host.prepend(b); return; }
    const bar = document.createElement("div"); bar.className = "pc-reload-bar";
    const wrap = document.createElement("div"); wrap.className = "wrap";
    wrap.append(b); bar.append(wrap); document.body.prepend(bar);
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", add) : add();
})();

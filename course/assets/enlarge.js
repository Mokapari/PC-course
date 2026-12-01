/* Full screen for diagrams and videos on a phone (Av, 2 Nov, option 1).
   Diagrams are drawn wide, so on a narrow screen their labels shrink to a
   few pixels. On a phone each diagram, chart, interactive exercise and
   video gets a Full screen button. It moves the piece itself (not a copy,
   so taps and playback carry on) into a layer that fills the screen. Held
   upright, the layer turns sideways, so it reads with the phone turned
   even when rotation is locked; with the phone already sideways it sits
   straight. Close puts the piece back where it was. Nothing changes on
   wider screens. */
(() => {
  const phone = matchMedia("(max-width: 700px), (max-height: 500px)");  // a phone held either way
  // Interactive exercises go whole, so their questions come along.
  const PICK = [".two-traders", ".draw-recovery", "figure.visual", ".kt-dg"];
  const pieces = root => {
    const out = [];
    root.querySelectorAll(PICK.join(",")).forEach(e => {
      if (e.matches("figure.visual") && e.closest(".two-traders, .draw-recovery")) return;
      out.push(e);
    });
    root.querySelectorAll(".vid, .pv").forEach(v => v.parentElement && !out.includes(v.parentElement) && out.push(v.parentElement));
    return out;
  };
  let layer = null, box = null, held = null, spot = null, scrollY = 0;
  const close = () => {
    if (!held) return;
    spot.replaceWith(held);
    held.classList.remove("enl-in");
    held = spot = null;
    const p = layer.querySelector(".enl-play");
    if (p) { p._watch.disconnect(); p.remove(); }
    layer.hidden = true;
    document.documentElement.classList.remove("enl-lock");
    window.scrollTo(0, scrollY);
  };
  const open = piece => {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "enl";
      layer.setAttribute("role", "dialog");
      layer.setAttribute("aria-label", "Full screen");
      box = document.createElement("div");
      box.className = "enl-box";
      const bar = document.createElement("div");
      bar.className = "enl-bar";
      const hint = document.createElement("span");
      hint.className = "enl-hint";
      hint.textContent = "Turn your phone sideways";
      const x = document.createElement("button");
      x.className = "btn enl-close";
      x.textContent = "Close";
      x.onclick = close;
      bar.append(hint, x);
      const body = document.createElement("div");
      body.className = "enl-body";
      box.append(bar, body);
      layer.append(box);
      document.body.append(layer);
      addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    }
    scrollY = window.scrollY;
    spot = document.createElement("div");
    spot.className = "enl-spot";
    spot.style.height = piece.offsetHeight + "px";
    piece.replaceWith(spot);
    piece.classList.add("enl-in");
    box.querySelector(".enl-body").replaceChildren(piece);
    box.querySelector(".enl-body").scrollTop = 0;
    // A video's Play sits in the top bar, so the picture can fill the height.
    const play = piece.querySelector(".vbar .btn.primary, .pv-bar .btn.primary"), bar = box.querySelector(".enl-bar");
    bar.querySelector(".enl-play")?.remove();
    if (play) {
      const p = document.createElement("button");
      p.className = "btn primary enl-play";
      const sync = () => { p.textContent = play.textContent; };
      sync();
      p.onclick = () => { play.click(); sync(); };
      p._watch = new MutationObserver(sync);
      p._watch.observe(play, { childList: true, characterData: true, subtree: true });
      bar.querySelector(".enl-close").before(p);
    }
    held = piece;
    layer.hidden = false;
    document.documentElement.classList.add("enl-lock");
  };
  const scan = () => {
    if (!phone.matches) return;
    pieces(document).forEach(p => {
      if (p.dataset.enl || p.closest(".enl")) return;
      p.dataset.enl = "1";
      const b = document.createElement("button");
      b.className = "enl-open";
      b.type = "button";
      b.textContent = "Full screen";
      b.onclick = e => { e.stopPropagation(); open(p); };
      p.classList.add("enl-has");
      p.append(b);
    });
  };
  let t = null;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 120); }).observe(document.body, { childList: true, subtree: true });
  phone.addEventListener("change", () => { if (!phone.matches) close(); scan(); });
  addEventListener("DOMContentLoaded", scan);
  scan();
})();

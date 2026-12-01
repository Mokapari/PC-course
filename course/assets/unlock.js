// PC The Drills: the paid modules (Av, 8 Nov, option B). Module 1 is free;
// Modules 2 to 6 are listed in full, and a tap on a locked drill opens the
// unlock sheet. One-off unlock, no subscription; included with the course
// (Av, 7 Nov). Price not set. No payment is built: the Buy button says so.
//
// DRAFT ONLY, remove before release: the locks start off so review never
// meets a locked drill. The More tab and the unlock box carry the switch.
const Unlock = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const DRAFT_KEY = "pc:draft/appLocksOn";
  const locksOn = () => { try { return localStorage.getItem(DRAFT_KEY) === "1"; } catch (e) { return false; } };
  const setLocks = on => { try { on ? localStorage.setItem(DRAFT_KEY, "1") : localStorage.removeItem(DRAFT_KEY); } catch (e) {} location.reload(); };
  // A real purchase, or the course, would set this. Nothing does yet.
  const owned = () => Store.get("app", "unlocked", false);
  const free = m => Number(m) === 1;
  const locked = m => locksOn() && !free(m) && !owned();

  function sheet() {
    if (document.querySelector(".unlock-sheet")) return;
    const close = () => wrap.remove();
    const wrap = h("div", { class: "unlock-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Unlock Modules 2 to 6", onclick: e => { if (e.target === wrap) close(); } },
      h("div", { class: "unlock-box" },
        h("div", { class: "label", text: "Modules 2 to 6" }),
        h("h2", { text: "Unlock the rest of the drills" }),
        h("p", { text: "Module 1 is free. Modules 2 to 6 open with one payment: every drill, the Training that goes with them, and the module stamps. No subscription." }),
        h("p", { class: "unlock-price", text: "Price to come." }),
        h("p", { text: "Already taking PROTECT CAPITAL: The Course, the companion to the Handbook? The drills are included." }),
        h("button", { class: "btn primary", disabled: true, text: "Buy: coming soon" }),
        h("button", { class: "btn", text: "Not now", onclick: close }),
        h("p", { class: "wl-fine", text: "Draft: buying is not built yet." })));
    document.body.append(wrap);
    wrap.querySelector(".btn:not([disabled])").focus({ preventScroll: true });
  }
  const draftSwitch = () => h("button", { class: "btn unlock-draft", text: locksOn() ? "Draft: locks on · turn off" : "Draft: locks off · turn on", onclick: () => setLocks(!locksOn()) });

  return { locked, locksOn, sheet, draftSwitch, free };
})();

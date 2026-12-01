// Draft notes beside the app (Av, 6 Nov): a panel on the right of a wide
// window, for editing notes while reviewing the installed desktop app. Each
// note is stamped with the screen it was written on and saves to the same
// file as the review page, course/dev/edits/drills-review.json. Local server
// only, never in the review page's phone frame, so students never see it.

(() => {
  const local = ["127.0.0.1", "localhost"].includes(location.hostname);
  if (!local || window.top !== window) return;
  const FILE = "dev/edits/drills-review.json", HIDE = "pc:draft/notesHidden";
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "text") e.textContent = v; else if (k === "class") e.className = v; else if (k.startsWith("on")) e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter(Boolean)); return e; };

  // What the app shows now: the welcome step, the drill and question, or the tab.
  const where = () => {
    const wl = document.querySelector(".wl");
    if (wl) {
      const dots = [...wl.querySelectorAll(".wl-dots i")], n = dots.findIndex(i => i.classList.contains("on")) + 1;
      const t = wl.querySelector("h1"), title = t ? t.textContent : "Title page";
      return `Welcome · step ${n} of ${dots.length} · ${title}`;
    }
    const head = document.querySelector(".tr-head .label"), q = document.querySelector(".tr-prompt"), done = document.querySelector(".tr-done .label");
    if (head) return head.textContent + (q ? " · " + q.textContent.slice(0, 90) : "");
    if (done) return done.textContent + " · result";
    const tab = document.querySelector(".app-tabs .on"), m = document.querySelector(".app-modtitle");
    return [tab && tab.textContent, m && m.textContent !== (tab && tab.textContent) ? m.textContent : null].filter(Boolean).join(" · ") || "App";
  };
  const stamp = () => { const t = new Date(); return t.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + t.toTimeString().slice(0, 5); };

  const read = () => fetch(FILE, { cache: "no-store" }).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(n => Object.assign({ general: "", sections: {}, screens: [] }, n || {}));
  // Read, change, write: the review page saves to the same file.
  const change = fn => read().then(n => { fn(n); return fetch("/dev-save/drills-review", { method: "POST", body: JSON.stringify(n) }).then(r => { if (!r.ok) throw 0; return n; }); });

  const here = h("div", { class: "an-where" }), status = h("span", { class: "an-status" }), list = h("ul", { class: "an-list" });
  const box = h("textarea", { class: "an-box", placeholder: "What is wrong, unclear or good on this screen?", "aria-label": "Note on this screen" });
  const paint = n => list.replaceChildren(...n.screens.slice().reverse().map(s => h("li", {},
    h("span", { class: "an-at", text: `${s.at} · ${s.where}` }),
    h("button", { text: "Delete", onclick: () => change(x => { x.screens = x.screens.filter(y => !(y.at === s.at && y.text === s.text)); }).then(paint) }),
    h("p", { text: s.text }))));
  const add = () => {
    const text = box.value.trim(); if (!text) return box.focus();
    const note = { at: stamp(), where: where(), text };
    status.textContent = "Saving";
    change(n => n.screens.push(note)).then(n => { box.value = ""; status.textContent = "Saved"; paint(n); })
      .catch(() => { status.textContent = "Not saved: is the course server running?"; });
  };
  box.addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(); });

  const hide = on => { document.body.classList.toggle("notes-hidden", on); try { localStorage.setItem(HIDE, on ? "1" : ""); } catch (e) {} };
  const panel = h("aside", { class: "an", "aria-label": "Draft notes" },
    h("div", { class: "an-head" }, h("b", { text: "Draft notes" }), h("button", { text: "Hide", onclick: () => hide(true) })),
    here, box,
    h("div", { class: "an-row" }, h("button", { class: "btn primary", text: "Add note", onclick: add }), status),
    list,
    h("a", { class: "an-link", href: "drills-review.html", target: "_blank", text: "Full review page" }));
  const show = h("button", { class: "an-show", text: "Notes", onclick: () => hide(false) });

  document.body.classList.add("has-notes");
  try { if (localStorage.getItem(HIDE)) document.body.classList.add("notes-hidden"); } catch (e) {}
  document.body.append(panel, show);
  setInterval(() => { const w = where(); if (here.textContent !== w) here.textContent = w; }, 400);
  read().then(paint);
})();

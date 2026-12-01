// Review copy only (Av, 30 Nov). publish.sh puts this at the site root and
// loads it first on every published page. Two jobs:
// 1. The review pages save with POST /dev-save/<name>, which only the local
//    server answers. Here those saves go to localStorage instead, and a later
//    read of dev/edits/<name>.json gets that saved copy back.
// 2. A notes panel at the bottom of every page. Notes save per page as the
//    reviewer types; Send opens an email to Av with every page's notes and
//    every review-page save, grouped by page. tools/review-site/import_notes.py
//    turns that email back into course/dev/edits/.
(() => {
  const EMAIL = ""; // empty: the email opens with no recipient
  const PAGE = "pcr:page:", SAVE = "pcr:save:", OPEN = "pcr:open";
  const mem = {};
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { mem[k] = v; return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } },
    keys() { let ks = []; try { for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); } catch (e) { } return [...new Set(ks.concat(Object.keys(mem)))]; },
  };
  const read = k => { try { return JSON.parse(store.get(k)); } catch (e) { return null; } };
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };

  // 1. Saves to this browser in place of the local server.
  const realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    let url, method;
    try {
      url = new URL(typeof input === "string" ? input : input.url, location.href);
      method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    } catch (e) { return realFetch(input, init); }
    let m = url.pathname.match(/^\/dev-save\/([a-z0-9-]+)$/);
    if (m && method === "POST") {
      const body = init && typeof init.body === "string" ? init.body : null;
      if (body !== null) { store.set(SAVE + m[1], JSON.stringify({ at: stamp(), page: location.pathname + location.search, body })); window.dispatchEvent(new Event("pcr-change")); }
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    m = url.pathname.match(/\/dev\/edits\/([a-z0-9-]+)\.json$/);
    if (m && method === "GET") {
      const s = read(SAVE + m[1]);
      if (s && s.body) return Promise.resolve(new Response(s.body, { status: 200, headers: { "Content-Type": "application/json" } }));
    }
    return realFetch(input, init);
  };

  // 2. The panel, on top level pages only (not inside a page's frames).
  if (window.top !== window) return;
  const here = location.pathname + location.search;

  const gather = () => {
    const pages = [], saves = [];
    for (const k of store.keys()) {
      const v = read(k);
      if (!v) continue;
      if (k.startsWith(PAGE) && v.text && v.text.trim()) pages.push({ path: k.slice(PAGE.length), ...v });
      if (k.startsWith(SAVE) && v.body) saves.push({ name: k.slice(SAVE.length), ...v });
    }
    pages.sort((a, b) => a.path.localeCompare(b.path));
    saves.sort((a, b) => a.name.localeCompare(b.name));
    return { pages, saves };
  };
  const email = () => {
    const { pages, saves } = gather();
    const out = [`Protect Capital course: review notes, sent ${stamp()}`, ""];
    for (const p of pages) out.push(`=== Page: ${p.path} | ${(p.title || "").replace(/\s+/g, " ")} ===`, p.text.trim(), "");
    for (const s of saves) {
      let body = s.body;
      try { body = JSON.stringify(JSON.parse(s.body), null, 1); } catch (e) { }
      out.push(`=== Save: ${s.name} | ${s.page || ""} ===`, body, "");
    }
    out.push("=== End ===");
    return { text: out.join("\n"), count: pages.length + saves.length };
  };

  const css = `
    :host { all: initial; }
    [hidden] { display: none !important; }
    * { box-sizing: border-box; font-family: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif; }
    .tab { position: fixed; right: 12px; bottom: 12px; z-index: 2147483000; background: #0e0e0e; color: #fff; border: 2px solid #C72026; padding: 8px 12px; font-size: 14px; font-weight: 600; cursor: pointer; }
    .tab b { color: #C72026; margin-left: 6px; }
    .panel { position: fixed; right: 0; bottom: 0; z-index: 2147483000; width: min(100vw, 560px); max-height: 70vh; display: flex; flex-direction: column; gap: 8px; background: #0e0e0e; color: #eee; border-top: 2px solid #C72026; border-left: 2px solid #333; padding: 12px; font-size: 14px; }
    .head { display: flex; align-items: baseline; gap: 8px; }
    .head h2 { margin: 0; font-size: 15px; font-weight: 700; color: #fff; flex: 1; }
    .head small { color: #999; font-size: 12px; }
    .x { background: none; border: 0; color: #ccc; font-size: 20px; line-height: 1; cursor: pointer; padding: 0 4px; }
    .where { color: #999; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    textarea { width: 100%; min-height: 120px; flex: 1; resize: vertical; background: #1a1a1a; color: #fff; border: 1px solid #444; padding: 8px; font-size: 15px; line-height: 1.4; }
    textarea:focus { outline: 2px solid #C72026; outline-offset: -1px; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .row .st { flex: 1; color: #999; font-size: 12px; min-width: 140px; }
    button.b { background: #C72026; color: #fff; border: 0; padding: 8px 14px; font-size: 14px; font-weight: 600; cursor: pointer; }
    button.b.ghost { background: none; border: 1px solid #666; color: #ddd; }
    .msg { color: #ddd; font-size: 12px; }
    @media (max-width: 560px) { .panel { border-left: 0; } }
  `;
  const build = () => {
    const host = document.createElement("div");
    host.id = "pc-review-notes";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${css}</style>
      <button class="tab" type="button" aria-expanded="false">Review notes<b></b></button>
      <section class="panel" hidden aria-label="Review notes">
        <div class="head"><h2>Notes on this page</h2><small class="n"></small><button class="x" type="button" aria-label="Close notes">&times;</button></div>
        <div class="where"></div>
        <textarea placeholder="What is wrong, unclear or good on this page?"></textarea>
        <div class="row"><span class="st">Saved in this browser as you type. Nothing reaches Av until you press Send.</span>
          <button class="b ghost copy" type="button">Copy all</button><button class="b send" type="button">Send notes</button></div>
        <div class="msg" hidden></div>
      </section>`;
    document.body.appendChild(host);
    const $ = s => root.querySelector(s);
    const tab = $(".tab"), panel = $(".panel"), ta = $("textarea"), st = $(".st"), msg = $(".msg");
    const where = () => { $(".where").textContent = (document.title ? document.title + " · " : "") + here; };
    where();
    new MutationObserver(where).observe(document.head, { subtree: true, childList: true, characterData: true });
    const mine = read(PAGE + here);
    ta.value = mine && mine.text || "";
    const count = () => {
      const n = email().count;
      tab.querySelector("b").textContent = n ? n : "";
      $(".n").textContent = n ? `${n} item${n > 1 ? "s" : ""} to send` : "";
    };
    // While open, pad the page so its foot can scroll clear of the panel.
    const pad0 = document.body.style.paddingBottom;
    const show = open => {
      panel.hidden = !open; tab.hidden = open; tab.setAttribute("aria-expanded", open); store.set(OPEN, open ? "1" : "");
      document.body.style.paddingBottom = open ? panel.offsetHeight + 16 + "px" : pad0;
    };
    tab.onclick = () => { show(true); ta.focus({ preventScroll: true }); };
    $(".x").onclick = () => show(false);
    let t;
    ta.addEventListener("keydown", e => e.stopPropagation());
    ta.addEventListener("keyup", e => e.stopPropagation());
    ta.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const ok = ta.value.trim() ? store.set(PAGE + here, JSON.stringify({ title: document.title, at: stamp(), text: ta.value })) : (store.del(PAGE + here), true);
        st.textContent = ok ? `Saved in this browser, ${stamp().slice(11)}.` : "This browser is not keeping notes. Press Send before you leave the page.";
        count();
      }, 300);
    };
    const flash = s => { msg.hidden = false; msg.textContent = s; };
    const copy = text => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(() => {
      const a = document.createElement("textarea"); a.value = text; root.appendChild(a); a.select();
      try { document.execCommand("copy"); } finally { a.remove(); }
    });
    $(".copy").onclick = () => { const e = email(); copy(e.text).then(() => flash(`Copied ${e.count} item${e.count === 1 ? "" : "s"}. Paste into an email to ${EMAIL || "Av"}.`), () => flash("Could not copy.")); };
    $(".send").onclick = () => {
      const e = email();
      if (!e.count) return flash("No notes yet.");
      const subject = "PC course review notes";
      let href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(e.text)}`;
      if (href.length > 7500) {
        copy(e.text);
        href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("(Notes copied: paste them here.)\n\n")}`;
        flash("Too long for an email link, so the notes are copied: paste them into the email that opens.");
      } else flash(`Email opened with ${e.count} item${e.count === 1 ? "" : "s"}. Your notes stay here too.`);
      location.href = href;
    };
    window.addEventListener("pcr-change", count);
    window.addEventListener("storage", count);
    count();
    show(store.get(OPEN) === "1");
  };
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();

// Your practice days (Av, 4 Nov): which days, which block, the minimum
// version and one if-then. One plan, stored at you/plan, set in the app
// welcome or in Orientation, shown back on the course home and the app's
// Review tab. A suggested pace only: no locks, no streaks, no misses counted.
// Research: ../research/learning.md s.1 (Cornell CHERI wp 165).
// Copy here is draft for Av.

const Plan = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const BLOCKS = [["morning", "Morning"], ["midday", "Midday"], ["evening", "Evening"]];

  const get = () => Store.get("you", "plan", null);
  const save = p => Store.set("you", "plan", p);
  const todayDate = () => { const s = typeof Review !== "undefined" ? Review.today() : new Date().toISOString().slice(0, 10); const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  // Styles live here so the course and the app share one look for it.
  const css = `
.pl-form { display: grid; gap: 16px; }
.plan-card { margin-top: 32px; padding-top: 16px; border-top: 2px solid currentColor; }
.plan-card > .label { margin-bottom: 8px; }
.pl-form .pl-q { font-weight: 600; margin: 0 0 6px; }
.pl-form .pl-note { color: var(--dim, #999); font-size: 14px; margin: 6px 0 0; }
.pl-days, .pl-blocks { display: flex; flex-wrap: wrap; gap: 6px; }
.pl-days button, .pl-blocks button { font: inherit; font-size: 14px; padding: 7px 10px; min-width: 44px; background: transparent; color: inherit; border: 1px solid currentColor; border-radius: 0; cursor: pointer; opacity: .55; }
.pl-days button[aria-pressed="true"], .pl-blocks button[aria-pressed="true"] { opacity: 1; background: #C72026; border-color: #C72026; color: #fff; }
.pl-days { flex-wrap: nowrap; gap: 4px; }
.pl-days button { flex: 1; padding: 9px 0; min-width: 0; }
.pl-form input[type=text] { font: inherit; font-size: 16px; width: 100%; box-sizing: border-box; padding: 8px 10px; background: transparent; color: inherit; border: 1px solid currentColor; border-radius: 0; }
.pl-ifthen { display: grid; gap: 6px; }
.pl-ifthen label { display: grid; grid-template-columns: 3.2em 1fr; align-items: center; gap: 6px; }
.pl-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.pl-line { margin: 10px 0 0; font-size: 17px; }
.pl-line .pl-if { display: block; color: var(--dim, #999); font-size: 14px; margin-top: 2px; }
.pl-line a { margin-left: 6px; font-size: 14px; }
`;
  let styled = false;
  const style = () => { if (styled) return; styled = true; document.head.append(h("style", { text: css })); };

  // The editor. opts: { save: label, later: label or null, onLater,
  // external: true hides Save; the caller uses node.ok() and node.commit(),
  // and opts.onChange(ok) as the fields change }.
  function form(onSave, opts = {}) {
    style();
    const p = Object.assign({ days: [], block: "evening", min: "", ifThen: { if: "", then: "" } }, get() || {});
    const days = new Set(p.days);
    let block = p.block;
    const btn = h("button", { class: "btn primary", text: opts.save || "Save my days" });
    const ok = () => !!(days.size && min.value.trim());
    const refresh = () => { btn.disabled = !ok(); opts.onChange && opts.onChange(ok()); };
    const dayRow = h("div", { class: "pl-days", role: "group", "aria-label": "Days" }, DAYS.map((d, i) => {
      const b = h("button", { type: "button", text: d.slice(0, 3), "aria-label": d, "aria-pressed": String(days.has(i)) });
      b.addEventListener("click", () => { days.has(i) ? days.delete(i) : days.add(i); b.setAttribute("aria-pressed", String(days.has(i))); refresh(); });
      return b;
    }));
    const blockRow = h("div", { class: "pl-blocks", role: "group", "aria-label": "Time of day" }, BLOCKS.map(([k, t]) => {
      const b = h("button", { type: "button", text: t, "aria-pressed": String(block === k), "data-k": k });
      b.addEventListener("click", () => { block = k; blockRow.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === k))); });
      return b;
    }));
    const min = h("input", { type: "text", value: p.min, placeholder: "One review round, about five minutes", "aria-label": "Your minimum" });
    const ifIn = h("input", { type: "text", value: p.ifThen.if, placeholder: "I miss my day", "aria-label": "If" });
    const thenIn = h("input", { type: "text", value: p.ifThen.then, placeholder: "I do the minimum the next morning", "aria-label": "Then" });
    min.addEventListener("input", refresh);
    const commit = () => {
      const out = { days: [...days].sort(), block, min: min.value.trim(), ifThen: { if: ifIn.value.trim(), then: thenIn.value.trim() }, set: new Date().toISOString() };
      save(out); onSave && onSave(out);
    };
    btn.addEventListener("click", commit);
    const node = h("div", { class: "pl-form" },
      h("div", {}, h("p", { class: "pl-q", text: "Which days?" }), dayRow),
      h("div", {}, h("p", { class: "pl-q", text: "Which part of the day?" }), blockRow),
      h("div", {}, h("p", { class: "pl-q", text: "Your minimum" }), min,
        h("p", { class: "pl-note", text: "Small enough to keep on a bad day. On a hard day, do the minimum and count it." })),
      h("div", {}, h("p", { class: "pl-q", text: "If the likely obstacle comes, then what?" }),
        h("div", { class: "pl-ifthen" }, h("label", {}, h("span", { text: "If" }), ifIn), h("label", {}, h("span", { text: "then" }), thenIn))),
      opts.external ? null : h("div", { class: "pl-actions" }, btn, opts.later ? h("button", { class: "btn", type: "button", text: opts.later, onclick: opts.onLater }) : null));
    node.ok = ok; node.commit = commit;
    refresh();
    return node;
  }

  // The show-back. Null when no plan is saved.
  const stop = t => /[.!?]$/.test(t) ? t : t + ".";
  function line() {
    const p = get(); if (!p || !p.days || !p.days.length) return null;
    style();
    const t = todayDate(), dow = t.getDay();
    const blk = (BLOCKS.find(b => b[0] === p.block) || [, ""])[1].toLowerCase();
    if (p.days.includes(dow)) {
      const it = p.ifThen && p.ifThen.if && p.ifThen.then ? `If ${p.ifThen.if}, then ${stop(p.ifThen.then)}` : null;
      return h("p", { class: "pl-line" }, h("b", { text: `Today is one of your days${blk ? ` (${blk})` : ""}.` }), ` Minimum: ${stop(p.min)}`,
        it ? h("span", { class: "pl-if", text: it }) : null);
    }
    let n = 1; while (n < 8 && !p.days.includes((dow + n) % 7)) n++;
    const next = n === 1 ? "tomorrow" : DAYS[(dow + n) % 7];
    return h("p", { class: "pl-line" }, `Your next practice day: ${next}${blk ? `, ${blk}` : ""}. Minimum: ${stop(p.min)}`);
  }

  return { get, save, form, line, DAYS };
})();

// Spaced review (Av, 3 and 4 Nov): one queue for the app's Review tab and
// the course. In the queue: the key terms (the D flash cards), once their
// chapter part is done or they are first met in a Terms drill, and every
// question missed in the course and the drills.
//
// Research (research/learning.md s.1): space by days and weeks, err long;
// about three relearning sessions give most of the benefit. So: back after
// 3 days, then 7, then 28; three correct returns and the item is secure.
// Sure or Guess on each return: a confident miss comes back sooner, a right
// guess does not move on. Nothing scored or rated; the totals only count up.
// Plain dates in Store, no library.

const Review = (() => {
  const GAPS = [3, 7, 28];
  const SURE_MISS = 1, GUESS_MISS = 2;
  const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  // A dev date, drafts only: ?today=YYYY-MM-DD with the draft flag set.
  function today() {
    try {
      const q = new URLSearchParams(location.search).get("today");
      if (q && /^\d{4}-\d\d-\d\d$/.test(q) && localStorage.getItem("pc:draft/locksOff")) return q;
    } catch (e) {}
    return iso(new Date());
  }
  const items = () => Store.get("review", "items", {});
  const save = it => Store.set("review", "items", it);
  const totals = () => Object.assign({ returns: 0, secured: 0, comebacks: 0 }, Store.get("review", "totals", {}));

  // kind: "term" (ref: the term), "drill" (ref: a drill id; a fresh question
  // from it each time), "q" (ref: the question itself, as plain data).
  // A miss puts an item back to the start; a first meeting only adds it.
  const idOf = (kind, ref) => kind + ":" + (kind === "q" ? String(ref.prompt).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 120) : ref);
  function add(kind, ref, o = {}) {
    const all = items(), id = idOf(kind, ref), t = today(), was = all[id];
    if (was && !o.miss) return id;
    all[id] = Object.assign(was || { kind, ref, added: t }, { stage: 0, due: plus(t, o.sure === true ? SURE_MISS : o.sure === false ? GUESS_MISS : GAPS[0]), missed: !!o.miss, secure: null });
    if (kind === "q") all[id].ref = ref;
    save(all);
    return id;
  }
  // sure: from a course check; a confident miss returns sooner, as in review.
  const miss = (kind, ref, sure) => add(kind, ref, { miss: true, sure });

  // Due today first: everything due on or before today, oldest first.
  function due() {
    const t = today(), all = items();
    return Object.entries(all).filter(([, v]) => !v.secure && v.due <= t).sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].added.localeCompare(b[1].added)).map(([id, v]) => Object.assign({ id }, v));
  }
  // What is coming: tomorrow, the next 7 days, later.
  function ahead() {
    const t = today(), out = { tomorrow: 0, week: 0, later: 0, next: null, waiting: 0, secured: 0, all: 0 };
    Object.values(items()).forEach(v => {
      out.all++;
      if (v.secure) return out.secured++;
      out.waiting++;
      if (v.due <= t) return;
      const n = daysBetween(t, v.due);
      if (n === 1) out.tomorrow++; else if (n <= 7) out.week++; else out.later++;
      if (!out.next || v.due < out.next) out.next = v.due;
    });
    return out;
  }
  // sure: true, false, or undefined (no Sure or Guess asked: treated as a guess).
  function answer(id, ok, sure) {
    const all = items(), v = all[id], t = today(); if (!v) return null;
    const tot = totals();
    tot.returns++;
    if (ok) {
      if (v.missed) tot.comebacks++;
      v.missed = false;
      if (sure === true) v.stage++;
      if (v.stage >= GAPS.length) { v.secure = t; tot.secured++; }
      else v.due = plus(t, GAPS[v.stage]);
    } else {
      v.stage = 0; v.missed = true;
      v.due = plus(t, sure === true ? SURE_MISS : GUESS_MISS);
    }
    v.last = t;
    save(all); Store.set("review", "totals", tot);
    return v;
  }
  const nice = s => { const [y, m, d] = s.split("-").map(Number); return `${d} ${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m - 1]}`; };

  // ---------------------------------------------------------------- runner
  // One question at a time, due today first. Each answer is saved as it is
  // given, so leaving part way loses nothing. Needs Trainer, DrillKit and
  // TermCards on the page.
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ready = () => Promise.all([Trainer.ready, DrillKit.ready]);
  const drillOf = id => [...Trainer.DRILLS, ...DrillKit.DRILLS].find(d => d.id === id);

  // A choice of plain options: pick, Sure or Guess, then the mark.
  function choose(body, options, right, fmt, done) {
    const row = h("div", { class: "opts" }); let chosen = null;
    options.forEach(o => row.append(h("button", { class: "btn pick big", text: fmt(o), onclick: ev => {
      if (chosen) return; chosen = ev.currentTarget; chosen.classList.add("sel");
      Trainer.sureRow(body, sure => {
        const ok = String(o) === String(right);
        [...row.children].forEach((b, k) => { b.classList.remove("sel"); if (String(options[k]) === String(right)) b.classList.add("right"); else if (b === chosen) b.classList.add("wrong"); });
        done(ok, sure, o);
      });
    } })));
    body.append(row);
  }

  // A key term: read the definition, name the term; the D card is the answer.
  function termQ(term) {
    const G = DrillKit.glossary(), t = G.find(e => e.term === term); if (!t) return null;
    const others = G.filter(e => e.term !== t.term);
    const pickFrom = [...shuffle(others.filter(e => e.group === t.group)), ...shuffle(others.filter(e => e.group !== t.group))].slice(0, 3);
    return { label: "Key term", render(body, done) {
      body.append(h("p", { class: "tr-prompt", text: "Which term is this?" }), h("blockquote", { class: "kit-def", text: t.def }));
      choose(body, shuffle([t, ...pickFrom]).map(e => e.term), t.term, String, (ok, sure) => done(ok, sure, {
        fig: typeof TermCards !== "undefined" && TermCards.has(t.term, "D") ? TermCards.make(t, "D").svg : null,
        src: t.source + (t.hbTitle ? " · " + t.hbTitle : "") })); } };
  }
  // A drill: a fresh question from the same drill.
  function drillQ(id) {
    const d = drillOf(id); if (!d) return null;
    const it = d.kind === "bank" ? null : Trainer.DRILLS.includes(d) ? Trainer.make(id) : d.make({ keys: new Set(), windows: [] }); if (!it) return null;
    return { label: d.title, render(body, done) {
      if (it.before) it.before(body); else if (it.pre) body.append(h("div", { class: "tr-fig" }, it.pre()));
      if (it.prompt) body.append(h("p", { class: "tr-prompt", text: it.prompt }));
      const extra = () => ({ explain: it.explain, fig: it.fig ? it.fig() : null, rule: it.rule || d.rule, src: d.source });
      // A drill with its own way of answering (charts, two buttons): no Sure or Guess.
      if (it.render) return it.render(body, ok => done(ok, undefined, extra()));
      if (Array.isArray(it.answer)) return Trainer.choice(body, it, ok => done(ok, undefined, extra()));
      choose(body, it.options, it.answer, it.fmt || String, (ok, sure) => done(ok, sure, extra()));
    } };
  }
  // A question kept as it was asked (a course check, a practice or test item).
  function plainQ(q) {
    return { label: q.from || "From the course", render(body, done) {
      body.append(h("p", { class: "tr-prompt", text: q.prompt }));
      const extra = () => ({ explain: q.explain, rule: q.why, src: q.src });
      if (Array.isArray(q.answer)) return Trainer.choice(body, Object.assign({}, q, { options: shuffle(q.options) }), ok => done(ok, undefined, extra()));
      choose(body, shuffle(q.options), q.answer, String, (ok, sure, pick) => done(ok, sure, Object.assign(extra(), { miss: ok || !q.wrong ? null : q.wrong[pick] })));
    } };
  }
  const build = v => v.kind === "term" ? termQ(v.ref) : v.kind === "drill" ? drillQ(v.ref) : plainQ(v.ref);

  function play(host, o = {}) {
    let n = 0, right = 0;
    // o.limit: a bounded sitting; the rest stay due. o.onNext: where the last
    // screen goes, when that differs from stopping part way (o.onExit).
    const list = due().slice(0, o.limit || Infinity), total = list.length;
    const next = () => {
      host.innerHTML = "";
      const v = list.shift();
      if (!v) return finish();
      const q = build(v);
      if (!q) { n++; return next(); }
      const head = h("div", { class: "tr-head" },
        o.onExit ? h("button", { class: "btn", text: "Stop here", onclick: o.onExit }) : h("span"),
        h("span", { class: "label", text: `Review · ${n + 1} of ${total}` }), h("span", { class: "label", text: q.label }));
      const body = h("div", { class: "tr-q" }), fb = h("div", { class: "tr-feedback" });
      host.append(head, body, fb);
      q.render(body, (ok, sure, x = {}) => {
        const r = answer(v.id, ok, sure);
        if (ok) right++;
        const when = !r ? "" : r.secure ? "Secure: three correct returns. It leaves the queue." : ok && sure !== true ? `Right, on a guess: back on ${nice(r.due)}.` : ok ? `Back on ${nice(r.due)}.` : sure === true ? `You were sure, and it was a miss: back tomorrow, ${nice(r.due)}.` : `Back on ${nice(r.due)}.`;
        fb.append(...[h("div", { class: "tr-verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
          x.miss ? h("p", { class: "why-not", text: x.miss }) : null,
          x.explain ? h("p", { class: "tr-explain", text: x.explain }) : null,
          x.fig ? h("div", { class: "tr-fig rv-card" }, x.fig) : null,
          x.rule ? h("blockquote", { class: "tr-rule", text: x.rule }) : null,
          x.src ? h("div", { class: "label", text: x.src }) : null,
          h("p", { class: "rv-when", text: when }),
          h("button", { class: "btn primary", text: list.length ? "Next" : "Done", onclick: () => { n++; next(); } })].filter(Boolean));
        fb.querySelector(".btn.primary").focus({ preventScroll: true });
      });
    };
    const finish = () => {
      const a = ahead();
      host.append(h("div", { class: "tr-done" },
        h("div", { class: "label", text: "Review" }),
        h("div", { class: "big-pct", text: total ? `${total} reviewed` : "Nothing due" }),
        h("p", { class: "grade-word", text: due().length ? `${due().length} more due, on the Review tab.` : a.next ? `Next due ${nice(a.next)}.` : "Nothing waiting." }),
        o.onExit ? h("div", { class: "opts" }, h("button", { class: "btn primary", text: o.exitLabel || "Back", onclick: o.onNext || o.onExit })) : null));
      o.onFinish && o.onFinish();
    };
    ready().then(next);
  }

  return { add, miss, due, ahead, answer, today, play, nice, GAPS, _plus: plus };
})();

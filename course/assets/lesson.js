// Renders one lesson from course/content/<id>.json.
// Content is verbatim from the books; this file only decides how it behaves.

const params = new URLSearchParams(location.search);
const LESSON = params.get("l") || "ch01";
const $ = (sel, root = document) => root.querySelector(sel);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null) e.append(kid.nodeType ? kid : document.createTextNode(kid));
  return e;
};
const media = src => "media/" + src;
const moduleOf = () => (L.module.match(/Module (\d+)/) || [, L.id === "orientation" ? 0 : 1])[1];
// "Chapter 2", or "Module 1" for a module's own lessons (number 0).
const unitName = () => L.number ? "Chapter " + L.number : L.id === "orientation" ? "Orientation" : "Module " + moduleOf();
// Orientation has no module page of its own (Av, 19 Oct): back goes to the course.
const backHref = () => Course.link(L.id === "orientation" ? "index.html" : "module.html?m=" + moduleOf());

let L, current = 0, currentGate = null;

// A typed or shared link to a lesson that is not open yet (audit, Av, 2 Nov).
const notOpen = (back, text) => {
  const stage = $(".stage");
  stage.innerHTML = "";
  stage.append(h("div", { class: "col" }, h("div", { class: "part-head" }, h("h2", { text: "This is not open yet." })),
    h("p", { class: "intro", text }), h("p", {}, h("a", { class: "btn primary", href: back, text: "Back to the course" }))));
};
Course.load().then(() => Course.lessonOpen(LESSON)).catch(() => true).then(open => {
  if (!open) return notOpen(Course.link("index.html"), "Finish the lessons before it, in order, and it opens.");
  return fetch(`content/${LESSON}.json`).then(r => r.json()).then(start);
});
async function start(data) {
  L = data;
  await Glossary.set(L.glossary);
  document.title = L.title + " · Protect Capital";
  buildRail();
  const saved = Store.get(LESSON, "_part", 0);
  const fromHash = L.parts.findIndex(p => "#" + p.id === location.hash);
  if (location.hash === "#grade") showResults();
  else show(fromHash >= 0 ? fromHash : Math.min(saved, L.parts.length - 1));
  // A link or pasted address to another part of this lesson opens that part.
  window.addEventListener("hashchange", () => {
    const i = L.parts.findIndex(p => "#" + p.id === location.hash);
    if (location.hash === "#grade") showResults(); else if (i >= 0 && i !== current) show(i);
  });
}

// ---------------------------------------------------------------- rail
function buildRail() {
  const rail = $(".rail");
  rail.append(
    h("a", { class: "back", href: backHref(), text: L.id === "orientation" ? "\u2190 Course" : "\u2190 Module" }),
    h("div", { class: "mod-name label", text: L.module }),
    h("h1", { text: L.number ? `${L.number}. ${L.title}` : L.title }),
    h("span", { class: "bar" }, h("i")),
    h("button", { class: "btn rail-toggle", text: "Parts", onclick: () => rail.classList.toggle("open") }),
    h("ol", {}, L.parts.flatMap((p, i) => [
      p.group && p.group !== (L.parts[i - 1] || {}).group ? h("li", { class: "group", text: p.group }) : null,
      h("li", { class: p.kind === "held" ? "held" : "", "data-i": i }, h("button", { onclick: () => { rail.classList.remove("open"); show(i); } }, h("span", { text: p.title }))),
    ].filter(Boolean)).concat(gradeLesson().gradable ? [h("li", { class: "group", text: "Result" }), h("li", { "data-grade": 1 }, h("button", { onclick: showResults }, h("span", { text: "Your grade" })))] : [])),
  );
  paintRail();
  railCoverage(rail);
}
// Draft (Av, 1 Nov): how much of the HB chapter the course teaches, what
// it covers and what is only in the HB. May become a note for students.
function railCoverage(rail) {
  fetch("content/coverage.json").then(r => r.ok ? r.json() : {}).then(all => {
    const c = all[L.id]; if (!c) return;
    const part = id => (L.parts.find(p => p.id === id.toLowerCase()) || {}).title || id;
    rail.append(h("details", { class: "coverage", open: "" },
      h("summary", {}, h("span", { class: "label", text: c.draft ? "Draft note \u00b7 coverage" : "Coverage" })),
      h("div", { class: "label", text: "In the course" }),
      h("ul", {}, c.covered.map(x => h("li", {}, h("span", { text: x.hb }), h("em", { text: " \u2192 " + part(x.part) })))),
      c.hbOnly.length ? h("details", { class: "hb-only" }, h("summary", {}, h("span", { class: "label", text: `Only in the HB \u00b7 ${c.hbOnly.length}` })),
          h("ul", {}, c.hbOnly.map(x => h("li", {}, h("span", { text: x.what }), h("em", { text: ` \u00b7 Ch ${L.number}, ${x.hb}, p. ${x.page}` })))))
        : [h("div", { class: "label", text: "Only in the HB" }), h("p", { text: "Nothing: every idea in the chapter is taught here. Read the HB for his full wording." })],
      h("p", { class: "adds", text: c.adds }),
      // Edit only, removed before publishing (Av, 1 Nov).
      // The two figures are edit only (Av, 12 Nov): "91% explained" read to
      // a student as if the HB were not needed. They stay here for Av.
      c.verbatim ? h("div", { class: "edit-only" }, h("div", { class: "label", text: "Edit only \u00b7 coverage and word for word" }),
        c.explained != null ? h("p", { text: `${c.explained}% of HB Chapter ${L.number} is explained here; ${c.practised}% the student puts to use (tries, checks, practice, test).` }) : null,
        h("p", { text: `${c.verbatim.hbCarried}% of the HB chapter is carried word for word; ${c.verbatim.courseVerbatim}% of the course text is HB verbatim.` }),
        h("p", { class: "basis", text: c.verbatim.source }), h("p", { class: "basis", text: c.basis })) : null));
  }).catch(() => {});
}
function paintRail() {
  const done = Store.get(LESSON, "_done", {});
  document.querySelectorAll(".rail li[data-i]").forEach(li => {
    const i = +li.dataset.i;
    li.classList.toggle("on", i === current);
    li.classList.toggle("done", !!done[L.parts[i].id]);
  });
  const n = L.parts.filter(p => p.kind !== "held").length;
  const d = L.parts.filter(p => p.kind !== "held" && done[p.id]).length;
  $(".rail .bar i").style.width = (100 * d / n) + "%";
  const gl = $(".rail li[data-grade]"); if (gl) gl.classList.toggle("on", current === -1);
}
function markDone(id) {
  // Spaced review: the key terms of a finished part join the queue.
  const part = L.parts.find(x => x.id === id);
  if (typeof Review !== "undefined" && part && part.terms) part.terms.forEach(k => { const t = (L.glossary || {})[k]; if (t) Review.add("term", t.term); });
  const done = Store.get(LESSON, "_done", {});
  done[id] = true;
  Store.set(LESSON, "_done", done);
  // Every part ever finished, kept through a module redo: the home total never goes down.
  const ever = Store.get("course", "ever", {});
  ever[LESSON + "/" + id] = true;
  Store.set("course", "ever", ever);
  paintRail();
}


// ---------------------------------------------------------------- grade
// One grade per chapter, on the honour system. Auto-checked items (Check
// yourself, quick reads) score themselves; everything else counts the
// student's own "Got it / Partly / Missed it". Personal reflection (Before
// You Begin, Self-Audit, Return, Commitment) is never graded.
const SELF = { "Got it": 1, "Partly": .5, "Missed it": 0 };
function gradeLesson() {
  const rows = [];
  L.parts.forEach((p, pi) => {
    const r = { title: p.title, i: pi, earned: 0, possible: 0, open: 0 };
    const self = it => { const st = Store.get(LESSON, "q/" + it.id, {}); if (st.grade in SELF) { r.earned += SELF[st.grade]; r.possible++; } else r.open++; };
    if (p.kind === "segment") (p.checks || []).forEach((c, k) => {
      const st = Store.get(LESSON, "chk/" + p.id + "/" + k, {});
      if (c.type === "mc") { if (st.pick == null) r.open++; else { r.possible++; r.earned += st.pick === c.correct ? 1 : 0; } }
      if (c.type === "order") { if (!st.checked) r.open++; else { r.possible++; r.earned += st.seq.every((x, i) => x === i) ? 1 : 0; } }
    });
    if (p.kind === "questions" && !p.noAnswers) p.items.forEach(self);
    if (p.kind === "chart-app") p.applications.forEach((a, k) => {
      if (a.quick) { const st = Store.get(LESSON, "quick/" + p.id + k, {}); a.quick.forEach(q => { if (!st[q.id]) r.open++; else { r.possible++; r.earned += st[q.id] === q.correct ? 1 : 0; } }); }
      a.items.forEach(self);
    });
    if (p.kind === "scenarios") p.scenarios.forEach(sc => sc.items.forEach(self));
    if (p.kind === "test") {
      // One row per level, from the latest attempt. Not started counts as open.
      const t = Store.get(LESSON, "test", null);
      p.levels.forEach(lv => {
        const lr = { title: `${p.title} \u00b7 ${lv.name}`, i: pi, earned: 0, possible: 0, open: 0, auto: true };
        if (!t) lr.open = lv.count;
        else t.items.forEach((it, k) => { if (it.level !== lv.level) return; const a = t.answers[k]; if (a == null) lr.open++; else { lr.possible++; lr.earned += a ? 1 : 0; } });
        rows.push(lr);
      });
      return;
    }
    if (r.possible || r.open) rows.push(r);
  });
  const earned = rows.reduce((a, r) => a + r.earned, 0), possible = rows.reduce((a, r) => a + r.possible, 0), open = rows.reduce((a, r) => a + r.open, 0);
  // Unanswered items count as not earned, so the grade reflects how much of the chapter is done.
  const total = possible + open;
  const pct = total ? pctOf(earned / total) : 0;
  const letter = pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : pct >= 60 ? "D" : "R";
  const selfMarked = L.parts.some(p => ["questions", "chart-app", "scenarios"].includes(p.kind));
  return { rows, earned, possible, open, total, pct, letter, gradable: rows.length > 0, selfMarked };
}

function showResults() {
  current = -1;
  history.replaceState(null, "", "#grade");
  paintRail();
  const g = gradeLesson();
  const stage = $(".stage");
  stage.innerHTML = "";
  stage.className = "stage";
  const col = h("div", { class: "col results" });
  col.append(h("div", { class: "part-head" }, h("div", { class: "src label", text: unitName() }), h("h2", { text: "Your grade" })));
  if (g.open) col.append(h("div", { class: "card held" }, h("p", { style: "margin:0", text: `${g.possible} of ${g.total} answers done. The ${g.open} still open count as zero until you answer${g.selfMarked ? " and grade" : ""} them.` })));
  // A module's own lessons have no chapter number (audit, Av, 2 Nov).
  const isMod = !L.number && L.id !== "orientation";
  const words = { A: "Strong", B: "Solid", C: "Getting there", D: "Revisit the weak parts", R: isMod ? "Revisit the module" : "Revisit this chapter" };
  const ranks = { A: "Head Trader", B: "Senior Trader", C: "Trader", D: "Junior Trader", R: "Paper Trader" };
  const top = h("div", { class: "grade-top" });
  const stampBox = h("div", { class: "stamp-box" });
  stampBox.append(Stamps.make({ top: "PROTECT CAPITAL", bottom: `${unitName().toUpperCase()} · GRADED`, small: "GRADE", center: g.letter === "R" ? "REDO" : g.letter, num: g.pct + "%" }));
  top.append(stampBox, h("div", {},
    h("div", { class: "big-pct", text: g.pct + "%" }),
    h("p", { class: "grade-word", text: ranks[g.letter] }),
    h("p", { class: "intro", text: words[g.letter] + "." }),
    ...(g.selfMarked ? [h("p", { class: "intro", text: "Most of this grade is your own marking, on the honour system. Nobody else sees it." }),
      h("p", { class: "intro", text: "If you lie here, you will lie in the market." }),
      h("p", { class: "src label", text: "Workbook, Standards", style: "margin-top:-6px" })]
      : [h("p", { class: "intro", text: isMod ? "From your latest module test. Retake the test and the grade follows the new attempt." : "From the Learn checks and your latest chapter test. Retake the test and the grade follows the new attempt." })])));
  col.append(top);
  const list = h("div", { class: "grade-rows" });
  g.rows.forEach(r => {
    const pct = r.possible + r.open ? pctOf(r.earned / (r.possible + r.open)) : 0;
    const row = h("button", { class: "grade-row", onclick: () => show(r.i) },
      h("span", { text: r.title }),
      h("span", { class: "bar" }, h("i", { style: `width:${pct}%` })),
      h("span", { class: "n", text: `${+r.earned.toFixed(1)} / ${r.possible + r.open}` }),
      h("span", { class: "open", text: r.open ? `${r.open} ${g.selfMarked ? "to grade" : "to answer"}` : "" }));
    list.append(row);
  });
  col.append(h("h3", { class: "label", text: "By part", style: "margin-top:28px" }), list);
  const gut = gutAgain();
  if (gut) col.append(gut);
  const ba = beforeAfterRecord();
  if (ba) col.append(ba);
  const sr = standRecord();
  if (sr) col.append(sr);
  if (!isMod) col.append(h("p", { class: "intro", text: g.selfMarked ? "Not graded: Before You Begin, Self-Audit, Return to Before You Begin and the Commitment. Those are yours alone." : "Not graded: Before You Begin, the drill, Practice and the Commitment. Those are yours to work freely." }));
  col.append(h("div", { class: "part-foot" }, h("button", { class: "btn", text: "Back", onclick: () => show(L.parts.length - 1) }), h("a", { class: "btn primary", href: backHref(), text: L.id === "orientation" ? "Back to the course" : "Back to the module" })));
  stage.append(col);
  Store.set(LESSON, "_grade", { pct: g.pct, letter: g.letter, open: g.open });
  window.scrollTo({ top: 0 });
}

// ---------------------------------------------------------------- part

// Back to the start of the part. On phone the rail sits above the lesson,
// so go to the part heading instead of the page top (audit, Av, 2 Nov).
function toStart() {
  const head = matchMedia("(max-width: 860px)").matches && $(".stage .part-head");
  window.scrollTo({ top: head ? Math.max(0, head.getBoundingClientRect().top + scrollY - 12) : 0 });
}
function show(i) {
  current = i;
  Store.set(LESSON, "_part", i);
  const p = L.parts[i];
  history.replaceState(null, "", "#" + p.id);
  const stage = $(".stage");
  stage.innerHTML = "";
  stage.className = "stage";
  const col = h("div", { class: "col" + (p.kind === "chart-app" ? " wide" : "") });
  if (i === 0 && L.epigraph) col.append(h("div", { class: "epigraph" }, L.epigraph.map(t => h("span", { text: t }))));
  col.append(h("div", { class: "part-head" },
    h("div", { class: "src label", text: p.source || "" }),
    h("h2", { text: p.title })));
  const render = RENDER[p.kind] || (() => h("p", { text: "Unknown part type: " + p.kind }));
  const gate = { ok: true, why: "" };
  currentGate = gate;
  col.append(render(p, gate));
  col.append(foot(i, p, gate));
  if (i === L.parts.length - 1 && L.lookingAhead) {
    col.append(h("div", { class: "ahead" }, h("div", { class: "label", text: "Looking Ahead" }), h("p", { text: L.lookingAhead })));
  }
  stage.append(col);
  // No glossary on pages that test recall: it would hand over the answer.
  if (!["questions", "scenarios", "return", "audit", "drill", "begin", "practice", "test"].includes(p.kind)) Glossary.link(col);
  paintRail();
  toStart();
}

function foot(i, p, gate) {
  const next = h("button", { class: "btn primary", text: i === L.parts.length - 1 ? "Finish lesson" : "Continue" });
  const note = h("span", { class: "gate" });
  const refresh = () => {
    const g = gate.check ? gate.check() : { ok: true };
    next.disabled = !g.ok;
    note.textContent = g.ok ? "" : g.why;
    // A gate whose answers sit on another page links to it (audit, Av, 2 Nov).
    if (!g.ok && g.page != null && gate.pager && gate.pager.at() !== g.page) {
      note.textContent = "";
      note.append("Answer the checks on ", h("a", { href: "#", text: gate.pager.name(g.page), onclick: e => { e.preventDefault(); gate.pager.go(g.page); } }), " to continue.");
    }
  };
  gate.refresh = refresh;
  next.addEventListener("click", () => {
    if (p.kind !== "held") markDone(p.id);
    if (i < L.parts.length - 1) return show(i + 1);
    // A part reached from the rail, or left from an older version, is not
    // marked until its Continue is pressed: finish there first, or the
    // module after it stays locked (Av, 1 Nov: stuck after Orientation).
    const done = Store.get(LESSON, "_done", {}), left = L.parts.findIndex(x => x.kind !== "held" && !done[x.id]);
    if (left > -1) { show(left); setTimeout(() => { const g = $(".part-foot .gate"); if (g && !g.textContent) g.textContent = "Still to finish: this part."; }); return; }
    if (gradeLesson().gradable) showResults(); else location.href = backHref();
  });
  setTimeout(refresh);
  const P = gate.pager;
  if (!P) return h("div", { class: "part-foot" },
    i > 0 ? h("button", { class: "btn", text: "Back", onclick: () => show(i - 1) }) : h("span"),
    h("span", {}, note, " ", next));
  // Paged part: Previous and Next move through the pages; on the last page
  // Next becomes Continue, with the part's gate (Av, 2 Nov).
  const back = h("button", { class: "btn" }), fwd = h("button", { class: "btn primary" }), where = h("span", { class: "label pager-where" });
  back.addEventListener("click", () => P.at() > 0 ? P.go(P.at() - 1) : show(i - 1));
  fwd.addEventListener("click", () => P.go(P.at() + 1));
  const right = h("span", {}, note, " ", fwd, next);
  const paint = () => {
    const k = P.at(), last = k === P.n() - 1;
    back.textContent = k > 0 ? "Previous: " + P.name(k - 1) : "Back";
    back.style.visibility = k > 0 || i > 0 ? "" : "hidden";
    fwd.textContent = "Next: " + P.name(k + 1);
    fwd.hidden = last; next.hidden = !last;
    where.textContent = `Page ${k + 1} of ${P.n()}`;
    note.hidden = !last;
  };
  P.onChange = () => { paint(); refresh(); }; paint();
  return h("div", { class: "part-foot" }, back, where, right);
}

// ---------------------------------------------------------------- blocks
function blocks(list) {
  const out = h("div", { class: "reading" });
  for (const b of list) {
    if (b.t === "p") out.append(h("p", { text: b.x }));
    else if (b.t === "h") out.append(h("h3", { text: b.x }));
    else if (b.t === "h4") out.append(h("h4", { text: b.x }));
    else if (b.t === "quote") out.append(h("blockquote", { text: b.x }));
    // A line break in an item (a two-line epigraph) stays a line break.
    else if (b.t === "ul" || b.t === "ol") out.append(h(b.t, {}, b.x.map(x => h("li", {}, x.split("\n").flatMap((t, k) => k ? [h("br"), t] : [t])))));
    else if (b.t === "chart") out.append(chartFigure(b));
    else if (b.t === "link") out.append(h("p", {}, h("a", { class: "btn", href: Course.link(b.href), text: b.x })));
    else if (b.t === "diagram") out.append(h("figure", { class: "visual" }, Diagrams.make(b.name, b), b.caption ? h("figcaption", { text: b.caption }) : null));
  }
  return out;
}

function chartFigure(b, caption) {
  const img = h("img", { src: media(b.src), width: b.w, height: b.h, alt: b.alt, loading: "lazy" });
  const box = h("div", { class: "frame-img" }, img);
  (b.walk || []).forEach(w => {
    const [x, y, ww, hh] = w.focus;
    box.append(h("div", { class: "pulse-box", style: `left:${100 * x / b.w}%;top:${100 * y / b.h}%;width:${100 * ww / b.w}%;height:${100 * hh / b.h}%` }));
  });
  return h("figure", { class: "chart" }, box, h("figcaption", { text: caption || b.alt }));
}

// ---------------------------------------------------------------- questions
// Pattern for every question: write first, commit, then the book's answer
// appears for comparison, then the student grades themselves.
function question(item, opts = {}) {
  const key = "q/" + item.id;
  const st = Store.get(LESSON, key, { text: "", committed: false, grade: null });
  const ta = h("textarea", { "aria-label": item.prompt, rows: 3, placeholder: "Write your answer" });
  ta.value = st.text;
  const saved = h("div", { class: "saved" });
  const wrap = h("div", { class: "q", "data-item": item.id },
    h("p", { class: "prompt" }, opts.num ? h("b", { text: opts.num }) : null, item.prompt), item.hb ? insiderNote(item.hb) : null, ta, saved);
  let t;
  ta.addEventListener("input", () => {
    st.text = ta.value; Store.set(LESSON, key, st);
    saved.textContent = "Saved";
    clearTimeout(t); t = setTimeout(() => saved.textContent = "", 1200);
    opts.onChange && opts.onChange();
  });
  wrap.state = st;
  wrap.showAnswer = () => {
    if (!item.answer || wrap.querySelector(".answer")) return;
    wrap.querySelector(".insider")?.remove();
    ta.readOnly = true;
    const ans = h("div", { class: "answer" }, h("span", { class: "label", text: item.refSource || opts.answerLabel || "The Workbook's answer" }), item.answer);
    if (item.check && item.check.type === "number") {
      const n = parseFloat((st.text.match(/-?\d+(\.\d+)?/) || [])[0]);
      const ok = Math.abs(n - item.check.value) < 1e-9;
      ans.querySelector(".label").append(h("span", { class: "check-note " + (ok ? "ok" : "no"), text: ok ? "✓ matches" : "✗ does not match" }));
    }
    const g = h("div", { class: "grade" }, h("span", { class: "label", text: "Your answer:" }),
      ["Got it", "Partly", "Missed it"].map(label => {
        const b = h("button", { class: "btn pick" + (st.grade === label ? " sel" : ""), text: label });
        b.addEventListener("click", () => {
          st.grade = label; Store.set(LESSON, key, st);
          const gg = gradeLesson(); Store.set(LESSON, "_grade", { pct: gg.pct, letter: gg.letter, open: gg.open });
          g.querySelectorAll(".btn").forEach(x => x.classList.toggle("sel", x === b));
        });
        return b;
      }));
    ans.append(g);
    wrap.append(ans);
  };
  return wrap;
}

// A group of questions whose answers unlock together once all are written.
function questionGroup(items, gate, opts = {}) {
  const box = h("div");
  const keyAll = "checked/" + opts.group;
  const qs = items.map((it, i) => question(it, { num: opts.nums ? opts.nums(i) : `${i + 1}`, answerLabel: opts.answerLabel, onChange: () => gate.refresh && gate.refresh() }));
  box.append(...qs);
  const allWritten = () => qs.every(q => q.state.text.trim().length > 0);
  if (opts.noAnswers) {
    gate.check = () => ({ ok: allWritten(), why: "Answer every question first." });
    return box;
  }
  const btn = h("button", { class: "btn primary", text: opts.checkLabel || "Check my answers" });
  const reveal = () => { qs.forEach(q => q.showAnswer()); btn.remove(); Store.set(LESSON, keyAll, true); gate.refresh && gate.refresh(); opts.onReveal && opts.onReveal(); };
  btn.addEventListener("click", reveal);
  const sync = () => { btn.disabled = !allWritten(); };
  box.addEventListener("input", sync);
  sync();
  box.append(h("div", { class: "grade" }, btn, h("span", { class: "gate", text: "Complete your work first, then check." })));
  if (Store.get(LESSON, keyAll, false)) setTimeout(reveal);
  box.revealed = () => Store.get(LESSON, keyAll, false);
  return box;
}

// ---------------------------------------------------------------- quick checks
// Instant feedback after the first attempt. Under the HB ceiling (owner,
// 19 Oct) the course explains in its own words and one verbatim line, with
// its page, confirms it; older items still carry the line alone.
// Right is "Bullish", wrong is "Bearish" (new copy, owner tests it).
// Worked numbers in mono, the course's prose explanations in the reading face.
const explainP = text => h("p", { class: /[=$]|\d\s*[x\/]\s*\d/.test(text) ? "tr-explain" : "tr-note", text });
// Sure or Guess, said back with the mark. A right answer on Sure needs no line.
const sureLine = (ok, sure) => {
  const text = sure === true && !ok ? "You were sure, and it was a miss: back tomorrow." : sure === false ? (ok ? "Right, on a guess." : "A guess, and a miss: back in two days.") : null;
  return text ? h("p", { class: "sure-note", text }) : null;
};
// Why the option they picked is wrong (Av, 6 Nov): one line, only on a miss.
const whyNot = (it, pick) => it.wrong && it.wrong[pick] ? h("p", { class: "why-not", text: it.wrong[pick] }) : null;
const whyBox = (c, ok, sure, pick) => h("div", { class: "why" + (ok === false ? " miss" : "") },
  ok === null ? null : h("span", { class: "verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
  sureLine(ok, sure),
  ok === false ? whyNot(c, pick) : null,
  c.explain ? explainP(c.explain) : null,
  c.why ? (c.explain ? h("blockquote", { class: "tr-rule", text: c.why }) : c.why) : null, h("span", { class: "s", text: c.whySource }));

// Insider info with fixed text (Practice questions: where in the Handbook).
function insiderNote(text) {
  const box = h("div", { class: "insider" });
  const b = h("button", { class: "btn", text: "Insider info", onclick: () => { b.remove(); box.append(h("p", { text })); } });
  box.append(b);
  return box;
}

// Insider info: before answering, a pointer back to the card that holds it.
function insider(c, cards) {
  if (c.hint == null || !cards || !cards[c.hint]) return null;
  const card = cards[c.hint];
  const box = h("div", { class: "insider" });
  const b = h("button", { class: "btn", text: "Insider info", onclick: () => { b.remove(); box.append(h("p", { text: `Look back at card ${String(c.hint + 1).padStart(2, "0")}, \u201c${card.title}.\u201d` })); } });
  box.append(b);
  return box;
}

const CHECK = {
  mc(c, key, changed, cards) {
    const st = Store.get(LESSON, "chk/" + key, { pick: null });
    const box = h("div", { class: "chk" }, h("p", { class: "prompt", text: c.prompt }), st.pick === null ? insider(c, cards) : null);
    const opts = h("div", { class: "opts" });
    const paint = () => {
      opts.querySelectorAll(".btn").forEach((b, k) => {
        b.classList.remove("right", "wrong", "sel");
        if (st.pick === null) return;
        if (k === c.correct) b.classList.add("right");
        else if (k === st.pick) b.classList.add("wrong");
      });
      box.querySelector(".why")?.remove();
      if (st.pick !== null) box.append(whyBox(c, st.pick === c.correct, st.sure, c.options[st.pick]));
    };
    let chosen = false;
    c.options.forEach((o, k) => opts.append(h("button", { class: "btn pick", text: o, onclick: e => {
      if (st.pick !== null || chosen) return; chosen = true; e.currentTarget.classList.add("sel");
      Trainer.sureRow(box, sure => {
        st.pick = k; st.sure = sure; Store.set(LESSON, "chk/" + key, st);
        if (k !== c.correct) toReview({ prompt: c.prompt, options: c.options, answer: c.options[c.correct], why: c.why, explain: c.explain, src: c.whySource, wrong: c.wrong }, sure);
        box.querySelector(".insider")?.remove(); paint(); changed();
      });
    } })));
    box.append(opts);
    paint();
    box.done = () => st.pick !== null;
    return box;
  },

  order(c, key, changed, cards) {
    const st = Store.get(LESSON, "chk/" + key, { seq: [], checked: false });
    // Seeded shuffle: the same scramble every visit, never the right order.
    const shuffled = c.items.map((t, k) => [t, k]);
    let seed = 17; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    do { for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; } }
    while (shuffled.some(([, k], i) => k === i));
    const box = h("div", { class: "chk" }, h("p", { class: "prompt", text: c.prompt }),
      h("p", { class: "intro", text: "Tap them in order, first to last.", style: "margin:-6px 0 10px;font-size:15px" }), st.checked ? null : insider(c, cards));
    const list = h("div", { class: "order-list" });
    const reset = h("button", { class: "btn", text: "Start again", style: "margin-top:10px" });
    const paint = () => {
      list.innerHTML = "";
      shuffled.forEach(([t, k]) => {
        const pos = st.seq.indexOf(k);
        const b = h("button", { class: "btn pick" + (pos >= 0 ? " sel" : "") }, pos >= 0 ? h("span", { class: "n", text: String(pos + 1) }) : null, t);
        if (st.checked) b.classList.add(st.seq[pos] === pos ? "right" : "wrong");
        b.addEventListener("click", () => {
          if (st.checked || pos >= 0) return;
          st.seq.push(k);
          if (st.seq.length === c.items.length) st.checked = true;
          Store.set(LESSON, "chk/" + key, st); paint(); changed();
        });
        list.append(b);
      });
      box.querySelector(".why")?.remove();
      if (st.checked) {
        const ok = st.seq.every((k, i) => k === i);
        const w = whyBox(c, ok);
        if (!ok) w.append(h("ol", { style: "margin:8px 0 0;padding-left:1.3em" }, c.items.map(t => h("li", { text: t }))));
        box.append(w);
      }
    };
    reset.addEventListener("click", () => { st.seq = []; st.checked = false; Store.set(LESSON, "chk/" + key, st); paint(); changed(); });
    box.append(list, reset);
    paint();
    box.done = () => st.checked;
    return box;
  },

  hours(c, key, changed) {
    const st = Store.get(LESSON, "chk/" + key, { amount: "", rate: "" });
    const amount = h("input", { type: "number", min: 0, step: "1", inputmode: "decimal" });
    const rate = h("input", { type: "number", min: 0, step: "0.01", inputmode: "decimal" });
    amount.value = st.amount; rate.value = st.rate;
    const out = h("div", { class: "rval", text: "\u2013" });
    const why = h("div");
    const calc = () => {
      st.amount = amount.value; st.rate = rate.value; Store.set(LESSON, "chk/" + key, st);
      const a = parseFloat(amount.value), r = parseFloat(rate.value);
      const hrs = a > 0 && r > 0 ? a / r : NaN;
      out.textContent = isNaN(hrs) ? "\u2013" : (hrs < 10 ? hrs.toFixed(1) : Math.round(hrs)) + " h";
      why.innerHTML = ""; if (!isNaN(hrs)) why.append(whyBox(c, null));
      changed();
    };
    amount.addEventListener("input", calc); rate.addEventListener("input", calc);
    const box = h("div", { class: "chk" }, h("p", { class: "prompt" }, "Try it: ", c.prompt),
      h("div", { class: "hours" },
        h("div", {}, h("label", { text: "Amount for the trade ($)" }), amount),
        h("div", {}, h("label", { text: "What you earn per hour ($)" }), rate),
        h("div", {}, h("label", { text: "Hours of work" }), out)), why);
    calc();
    box.done = () => true;
    return box;
  },
};

// Draw a list of annotation specs onto a chart, one after another.
function annotate(chart, list, stepMs = 900) {
  const o = chart.data.ohlc;
  const pt = ([i, w]) => [i, w === "h" ? o[i][1] : o[i][2]];
  list.forEach((a, k) => setTimeout(() => {
    let g;
    if (a.do === "trend") g = chart.trend(pt(a.a), pt(a.b), a.label, { below: a.below });
    else if (a.do === "volume") g = chart.volumeFocus(a.idx, a.label);
    else if (a.do === "span") g = chart.span(a.i0, a.i1, a.label, { volume: true });
    else if (a.do === "rangeLow") { const r = chart.rangeLow(a.n); g = chart.level(r.price, a.label, { from: chart.n - a.n, at: chart.n - a.n }); }
    else if (a.do === "last") g = chart.point(chart.n - 1, "high", a.label, { dx: -60, anchor: "end" });
    else g = chart.point(a.i, a.which, a.label, { dx: a.dx, anchor: "end" });
    chart.show(g);
  }, 300 + k * stepMs));
}

// ---------------------------------------------------------------- visuals
// A Learn visual is either a static diagram (diagrams.js) or a book chart
// redrawn from measured data with one annotation.
function visual(v) {
  const fig = h("figure", { class: "visual" });
  if (v.type === "diagram") {
    if (v.intro) fig.append(h("p", { class: "intro", text: v.intro }));
    const d = Diagrams.make(v.name, v);
    if (d) fig.append(d);
  } else if (v.type === "chart") {
    const host = h("div");
    fig.append(host);
    PCChart.load(v.data).then(d => {
      const c = PCChart.create(host, d, { label: v.alt, min: v.range && v.range[0], max: v.range && v.range[1] }).shown();
      const close = (d.bookLevels || {}).close ?? d.ohlc[c.n - 1][3];
      c.show(c.callout(c.n - 1, close, v.label));
    });
  }
  const cap = v.caption ? h("figcaption", { text: v.caption }) : null;
  if (cap) fig.append(cap);
  // The book's own chart, one click away from the redrawn one.
  if (v.book) {
    const img = h("img", { src: media(v.book), alt: "The chart as printed in the Handbook", class: "book-img", hidden: true });
    const views = h("div", { class: "views", role: "group", "aria-label": "Chart version" });
    const drawn = fig.firstChild;
    const set = book => {
      img.hidden = !book; drawn.hidden = book;
      views.querySelectorAll(".btn").forEach((b, k) => b.classList.toggle("sel", k === (book ? 1 : 0)));
      if (cap) cap.textContent = book ? "As printed in the Handbook, Chapter 1." : v.caption;
    };
    views.append(h("button", { class: "btn pick sel", text: "Redrawn", onclick: () => set(false) }), h("button", { class: "btn pick", text: "Handbook chart", onclick: () => set(true) }));
    fig.insertBefore(img, cap);
    fig.prepend(views);
  }
  return fig;
}

// Vocabulary: each term gets its key-term diagram, matched by the glossary pattern.
function termDiagrams(group, items) {
  const g = L.glossary || {};
  group.querySelectorAll(".q").forEach((q, i) => {
    const k = Object.keys(g).find(k => new RegExp(g[k].pattern).test(items[i].prompt));
    const d = k && Diagrams.term(g[k].diagram);
    if (!d) return;
    const prompt = q.querySelector(".prompt");
    const refs = h("div", { class: "term-refs" }, h("span", { class: "label", text: "In the books" }), ...(g[k].refs || []).map(r => h("div", { text: r })));
    q.classList.add("vocab-q");
    const wrap = h("div", { class: "vocab-term" }, h("div", {}, d, refs), h("div"));
    q.insertBefore(wrap, prompt);
    wrap.lastChild.append(...[...q.children].filter(x => x !== wrap));
  });
}

// ---------------------------------------------------------------- levels
// Recall, Apply, Judge: one to three marks, never colour.
const LEVELS = ["Recall", "Apply", "Judge"];
const CATS = { sizing: "Position Sizing", charting: "Charting", risk: "Risk Management", filter: "Trade Filter" };
const levelMark = n => h("span", { class: "level", title: "Level " + n + ": " + LEVELS[n - 1], "aria-label": "Level " + n + ", " + LEVELS[n - 1] },
  [1, 2, 3].map(k => h("i", { class: k <= n ? "on" : "" })), h("span", { text: LEVELS[n - 1] }));

// One pool item, answered once, then the Handbook line it rests on.
// Spaced review at the start of a chapter (Av, 4 Nov): what is due from
// earlier chapters, with Start and Later. It never blocks the chapter.
function reviewDue() {
  if (typeof Review === "undefined") return null;
  const n = Review.due().length; if (!n) return null;
  const t = new URLSearchParams(location.search).get("today");
  const box = h("div", { class: "review-due" },
    h("p", {}, h("b", { text: n + " due" }), " in your review from earlier chapters. A few minutes before you start."),
    h("div", { class: "opts" },
      h("a", { class: "btn primary", href: "review.html?from=" + encodeURIComponent(LESSON) + (t ? "&today=" + t : ""), text: "Start the review" }),
      h("button", { class: "btn", text: "Later", onclick: () => box.remove() })));
  return box;
}
// A missed question joins the spaced review queue, kept as it was asked.
const toReview = (q, sure) => { if (typeof Review !== "undefined") Review.miss("q", Object.assign({ from: L.number ? "Chapter " + L.number : L.title }, q), sure); };
function poolItem(it, source, done, review = true) {
  const box = h("div", { class: "chk" }, h("p", { class: "prompt", text: it.prompt }));
  // review false is the gut call: a read of the student, not a genuine item.
  Trainer.choice(box, Object.assign({}, it, { options: it.options.slice().sort(() => Math.random() - .5) }), (ok, sure, pick) => {
    if (!ok && review) toReview({ prompt: it.prompt, options: it.options, answer: it.answer, why: it.why, explain: it.explain, src: it.src || source, wrong: it.wrong }, sure);
    box.append(whyBox({ why: it.why, whySource: it.src || source, explain: it.explain, wrong: it.wrong }, ok, sure, pick));
    done && done(ok);
  }, { sure: review });
  return box;
}

// Practice from a pool: a round of unseen items first, then "New round".
function poolRound(x) {
  const host = h("div");
  const round = () => {
    host.innerHTML = "";
    Trainer.draw(LESSON + "-" + x.id, x.pool, x.count).forEach(it => host.append(poolItem(it, it.src || (L.number ? "Handbook, Chapter " + L.number : "Handbook"))));
    host.append(h("button", { class: "btn", text: "New round", style: "margin-top:18px", onclick: round }));
  };
  Trainer.ready.then(round);
  return host;
}

// ---------------------------------------------------------------- decision, then outcome
// Research, 19 Oct (Interactive web teaching methods, form 4): judge the
// setup by the rules first, then see what price did; each card lands in one
// of four boxes. The two off-diagonal boxes are the lesson. Never scored on profit.
// ---------------------------------------------------------------- one-off exercises
// On the segment page after the video (Av, 20 Oct), from p.extras.
const svgNS = "http://www.w3.org/2000/svg";
const sv = (tag, a, p) => { const e = document.createElementNS(svgNS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const svText = (p, x, y, str, o = {}) => { const e = sv("text", { x, y, "font-family": o.f || "Montserrat, Arial, sans-serif", "font-size": o.s || 12, "font-weight": o.w || 500, fill: o.c || "#151413", "text-anchor": o.a || "start" }, p); e.textContent = str; return e; };
const extras = list => (list || []).map(x => h("section", { class: "exercise extra" },
  h("h3", { text: x.title }), h("p", { class: "intro", text: x.intro }),
  x.kind === "recovery" ? drawRecovery(x) : x.kind === "road" ? road(x) : x.kind === "twoTraders" ? twoTraders(x) : x.kind === "planned" ? plannedNote(x) : null));

// Planned at full depth, not built yet (Av, 20 Nov, /course/dev/ch01-plan.html).
// DRAFT ONLY: every planned piece is built or removed before release.
const plannedNote = x => h("div", { class: "card held planned" }, h("div", { class: "label", text: "Planned \u00b7 not built yet" }), h("p", { text: x.plan }));

// Draw the recovery: the student draws the gain needed to get back from
// each loss, then the real curve (Workbook Appendix B formula) draws over it.
function drawRecovery(x) {
  const W = 640, H = 380, X0 = 70, X1 = 610, Y0 = 330, Y1 = 30, LMAX = 75, GMAX = 300;
  const lx = l => X0 + l / LMAX * (X1 - X0), gy = g => Y0 - Math.min(g, GMAX) / GMAX * (Y0 - Y1);
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa draw-rec", role: "img", "aria-label": "Draw the gain needed to get back from each loss" });
  sv("rect", { x: 0, y: 0, width: W, height: H, fill: "#ebe6dd" }, svg);
  [0, 100, 200, 300].forEach(g => { sv("line", { x1: X0, x2: X1, y1: gy(g), y2: gy(g), stroke: "#cfc8bb" }, svg); svText(svg, X0 - 8, gy(g) + 4, g + "%", { a: "end", s: 11, c: "#8f8a82" }); });
  [0, 25, 50, 75].forEach(l => svText(svg, lx(l), Y0 + 20, l + "%", { a: "middle", s: 11, c: "#8f8a82" }));
  svText(svg, (X0 + X1) / 2, Y0 + 42, "LOSS TAKEN", { a: "middle", s: 10, w: 600, c: "#8f8a82" });
  svText(svg, X0, 20, "GAIN NEEDED TO GET BACK", { s: 10, w: 600, c: "#8f8a82" });
  const ys = new Array(LMAX + 1).fill(null);
  const mine = sv("polyline", { fill: "none", stroke: "#151413", "stroke-width": 3, "stroke-linejoin": "round" }, svg);
  const redraw = () => mine.setAttribute("points", ys.map((g, l) => g == null ? null : `${lx(l)},${gy(g)}`).filter(Boolean).join(" "));
  const pt = e => { const m = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(m); };
  let last = null, live = true, down = false;
  const put = e => {
    const p = pt(e), l = Math.round((p.x - X0) / (X1 - X0) * LMAX), g = Math.max(0, (Y0 - p.y) / (Y0 - Y1) * GMAX);
    if (l < 0 || l > LMAX) return;
    // Fill the columns between this point and the last so a quick stroke leaves no gaps.
    if (last) for (let k = Math.min(last.l, l); k <= Math.max(last.l, l); k++) ys[k] = last.l === l ? g : last.g + (g - last.g) * (k - last.l) / (l - last.l);
    else ys[l] = g;
    last = { l, g }; redraw();
    show.disabled = ys.filter(v => v != null).length < LMAX * .6;
  };
  svg.style.touchAction = "none"; svg.style.cursor = "crosshair";
  svg.addEventListener("pointerdown", e => { if (!live) return; down = true; last = null; svg.setPointerCapture(e.pointerId); put(e); });
  svg.addEventListener("pointermove", e => { if (down && live) put(e); });
  svg.addEventListener("pointerup", () => { down = false; });
  const say = h("p", { class: "tr-note" });
  const reveal = () => {
    live = false; svg.style.cursor = "";
    const real = [];
    for (let l = 0; l <= LMAX; l++) real.push(`${lx(l)},${gy(l / (100 - l) * 100)}`);
    const curve = sv("polyline", { points: real.join(" "), fill: "none", stroke: "#c72026", "stroke-width": 3, pathLength: 1, class: "pa-draw" }, svg);
    curve.style.animationDelay = "0s";
    x.points.forEach(([l, g], k) => { const c = sv("g", { class: "pa-fade" }, svg); c.style.animationDelay = (0.4 + k * 0.15) + "s";
      sv("circle", { cx: lx(l), cy: gy(g), r: 5, fill: "#c72026" }, c);
      // Labels on a few points only, so they do not crowd at the low end.
      if ([20, 50, 75].includes(l)) svText(c, lx(l) - 10, gy(g) - 10, `${l}% \u2192 ${g}%`, { s: 12, w: 600, c: "#c72026", a: "end" }); });
    const at = l => ys[l] == null ? null : Math.round(ys[l]);
    const a50 = at(50), a75 = at(75);
    say.textContent = (a50 != null ? `At a 50% loss you drew ${a50}%; it takes 100%. ` : "") + (a75 != null ? `At 75% you drew ${a75}%; it takes 300%. ` : "") + x.after;
    show.remove(); skip.remove();
  };
  const show = h("button", { class: "btn primary", text: "Show the real curve", disabled: true, onclick: reveal });
  const skip = h("button", { class: "btn", text: "Skip the drawing", onclick: reveal });
  return h("div", { class: "draw-recovery" }, h("figure", { class: "visual sampler-fig" }, svg), h("div", { class: "opts-row" }, show, skip), say,
    h("span", { class: "s src", text: x.source }));
}

// The road (Av's "Speedbump road"): the six logic steps as a road. A
// placeholder trade drives it; a step that fails is a bridge out and the
// trade is out. No trade is a finish, not a failure. (In the Handbook a
// Speedbump is a price level, so the word is not used for a failed step.)
function road(x) {
  const host = h("div", { class: "road" });
  const run = v => {
    host.innerHTML = "";
    const t = x.trades[v % x.trades.length], first = t.steps.findIndex(s => !s.pass);
    const lane = h("ol", { class: "road-lane" }, x.steps.map((n, k) => h("li", {}, h("span", { class: "n", text: k + 1 }), h("span", { class: "t", text: n }))));
    const q = h("div", { class: "road-q" }), log = h("div");
    const end = out => {
      q.innerHTML = "";
      q.append(h("div", { class: "why" + (out ? " out" : "") }, h("b", { text: out ? "No trade. A finish, not a failure." : "Every step passes. You are forced to take the trade." }),
        h("blockquote", { class: "tr-rule", text: out ? x.out : x.through })),
        h("button", { class: "btn", text: v + 1 < x.trades.length ? "Next trade" : "Drive them again", onclick: () => run(v + 1) }));
    };
    const at = k => {
      lane.querySelectorAll("li").forEach((li, j) => li.classList.toggle("now", j === k));
      q.innerHTML = "";
      const s = t.steps[k];
      q.append(h("div", { class: "label", text: `Step ${k + 1} of ${x.steps.length} · ${x.steps[k]}` }), h("p", { class: "prompt", text: s.q }));
      if (s.drive) return q.append(h("button", { class: "btn primary", text: "Drive on", onclick: () => { lane.children[k].classList.add("ok"); at(k + 1); } }));
      const row = h("div", { class: "opts two" });
      ["It passes: drive on", "Bridge out: it is out"].forEach((o, j) => row.append(h("button", { class: "btn pick", text: o, onclick: () => {
        const ok = (j === 0) === s.pass;
        row.querySelectorAll(".btn").forEach((b, m) => { b.disabled = true; if (m === (s.pass ? 0 : 1)) b.classList.add("right"); else if (m === j) b.classList.add("wrong"); });
        log.prepend(h("p", { class: "tr-note" + (ok ? "" : " miss"), text: `Step ${k + 1}: ${s.why}` }));
        lane.children[k].classList.add(s.pass ? "ok" : "bump");
        setTimeout(() => s.pass ? (k + 1 < x.steps.length ? at(k + 1) : end(false)) : end(true), 700);
      } })));
      q.append(row);
    };
    host.append(h("div", { class: "label", text: `Trade ${v % x.trades.length + 1} of ${x.trades.length}` }), h("h4", { text: t.title }),
      h("ul", { class: "plan-facts" }, t.facts.map(f => h("li", { text: f }))), lane, q, log);
    at(0);
  };
  run(0);
  return host;
}

// Two traders, same trades (Av, 20 Oct): the same run of placeholder
// trades for both. Trader one acts on the feeling at three moments; the
// student makes trader two's call at each. Both accounts draw as paths.
// Illustrative units, never a result.
function twoTraders(x) {
  const W = 640, H = 300, X0 = 50, X1 = 600, base = x.risk, n = x.seq.length;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa", role: "img", "aria-label": "Two account paths over the same trades" });
  const calls = [];
  // One account over the trades. feel[k]: the feeling's call at decision k.
  const path = feel => {
    let e = x.start, boost = null;
    const out = [e];
    x.seq.forEach((w, i) => {
      const d = x.decisions.findIndex(q => q.at === i), kind = d >= 0 && feel[d] ? x.decisions[d].kind : null;
      // A size-up holds until a loss; a revenge size holds until a win.
      if (kind === "size" || kind === "revenge") boost = kind;
      const r = boost ? base * x.sizeUp : base;
      e += w ? r * x.r : -(kind === "stop" ? r * x.past : r);
      if ((boost === "size" && !w) || (boost === "revenge" && w)) boost = null;
      out.push(e);
    });
    return out;
  };
  const fall = q => { let pk = q[0], m = 0; q.forEach(v => { pk = Math.max(pk, v); m = Math.max(m, pk - v); }); return m; };
  const draw = upto => {
    const A = path(x.decisions.map(() => true)), B = path(x.decisions.map((_, k) => calls[k] === 1));
    const all = A.concat(B), lo = Math.min(...all) - 4, hi = Math.max(...all) + 4;
    const ly = v => H - 40 - (v - lo) / (hi - lo) * (H - 80), lx = i => X0 + i / n * (X1 - X0);
    svg.replaceChildren(); sv("rect", { x: 0, y: 0, width: W, height: H, fill: "#ebe6dd" }, svg);
    sv("line", { x1: X0, x2: X1, y1: ly(x.start), y2: ly(x.start), stroke: "#8f8a82", "stroke-dasharray": "2 4" }, svg);
    svText(svg, X1, ly(x.start) - 4, "start", { a: "end", s: 10, c: "#8f8a82" });
    x.seq.slice(0, upto).forEach((w, i) => svText(svg, lx(i + .5), H - 14, w ? "W" : "L", { a: "middle", s: 10, w: 600, c: w ? "#151413" : "#c72026" }));
    const line = (q, c, wd, dash) => sv("polyline", { points: q.slice(0, upto + 1).map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: c, "stroke-width": wd, "stroke-dasharray": dash || "none", "stroke-linejoin": "round" }, svg);
    line(A, "#c72026", 2.5, "6 4"); line(B, "#151413", 3);
    svText(svg, X0, 22, "TRADER ONE: THE FEELING", { s: 10, w: 600, c: "#c72026" });
    svText(svg, X0 + 220, 22, "TRADER TWO: YOUR CALLS", { s: 10, w: 600 });
    return { A, B };
  };
  const q = h("div", { class: "tt-q" }), say = h("div");
  let k = 0;
  const step = () => {
    const d = x.decisions[k];
    draw(d ? d.at : n);
    q.innerHTML = "";
    if (!d) {
      const { A, B } = draw(n);
      q.append(h("p", { class: "tr-note", text: `Deepest fall: trader one ${Math.round(fall(A))} units, trader two ${Math.round(fall(B))}. Same trades, same wins and losses. Only the calls were different.` }),
        h("p", { class: "label tt-ill", text: x.label }),
        h("button", { class: "btn", text: "Run it again", onclick: () => { calls.length = 0; k = 0; say.innerHTML = ""; step(); } }));
      return;
    }
    q.append(h("div", { class: "label", text: `Trade ${d.at + 1} of ${n}` }), h("p", { class: "prompt", text: d.q }));
    const row = h("div", { class: "opts two" });
    d.opts.forEach((o, j) => row.append(h("button", { class: "btn pick", text: o, onclick: () => {
      calls[k] = j; row.querySelectorAll(".btn").forEach((b, m) => { b.disabled = true; if (m === 0) b.classList.add("right"); else if (m === j) b.classList.add("wrong"); });
      say.append(h("div", { class: "why" + (j ? " miss" : "") }, h("span", { class: "verdict " + (j ? "no" : "ok"), text: j ? "The feeling's call" : "The rules' call" }), d.why, h("blockquote", { class: "tr-rule", text: d.line })));
      k++; setTimeout(step, 600);
    } })));
    q.append(row);
  };
  step();
  return h("div", { class: "two-traders" }, h("figure", { class: "visual sampler-fig" }, svg), q, say);
}

// Find the feeling (Av, 20 Oct): a trader's diary. Tap the sentence where
// the feeling took over, then name it; his line follows.
function findFeeling(x) {
  const host = h("div", { class: "feeling" });
  let k = 0, found = 0, named = 0;
  const show = () => {
    host.innerHTML = "";
    if (k >= x.entries.length) {
      host.append(h("p", { class: "tr-note", text: `${found} of ${x.entries.length} moments found, ${named} named right.` }),
        h("button", { class: "btn", text: "Read it again", onclick: () => { k = found = named = 0; show(); } }));
      return;
    }
    const e = x.entries[k], q = h("div"), log = h("div");
    const page = h("div", { class: "diary" }, h("div", { class: "label", text: `${e.day} \u00b7 entry ${k + 1} of ${x.entries.length}` }));
    const lines = e.sentences.map((t, i) => h("button", { class: "diary-line", text: t, onclick: () => tap(i) }));
    page.append(h("p", {}, lines.flatMap((b, i) => i ? [" ", b] : [b])));
    const tap = i => {
      if (page.dataset.done) return; page.dataset.done = 1;
      const ok = i === e.at; if (ok) found++;
      lines.forEach((b, j) => { b.disabled = true; if (j === e.at) b.classList.add("hit"); else if (j === i) b.classList.add("miss"); });
      q.append(h("p", { class: "prompt", text: ok ? "That is where it took over. Name it." : "It took over at the marked sentence. Name it." }));
      const row = h("div", { class: "opts two" });
      e.options.forEach(o => row.append(h("button", { class: "btn pick", text: o, onclick: ev => {
        const right = o === e.name; if (right) named++;
        row.querySelectorAll(".btn").forEach(b => { b.disabled = true; if (b.textContent === e.name) b.classList.add("right"); else if (b === ev.currentTarget) b.classList.add("wrong"); });
        log.append(h("div", { class: "why" + (right ? "" : " miss") }, h("b", { text: e.name + ". " }), h("blockquote", { class: "tr-rule", text: e.line })),
          h("button", { class: "btn primary", text: k + 1 < x.entries.length ? "Next entry" : "Finish", onclick: () => { k++; show(); } }));
      } })));
      q.append(row);
    };
    host.append(page, q, log);
  };
  show();
  return host;
}

function fourBox(x) {
  const host = h("div", { class: "fourbox" });
  const round = () => {
    host.innerHTML = "";
    const quad = k => x.pool.filter(c => `${+c.good}${+c.win}` === k);
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const cards = ["10", "01", "11", "00"].map(k => pick(quad(k))).sort(() => Math.random() - .5);
    const box = h("div", { class: "fb-grid" }, h("div", { class: "h" }), h("div", { class: "h", text: "Good outcome" }), h("div", { class: "h", text: "Bad outcome" }),
      h("div", { class: "h", text: "By the rules" }), h("div", { class: "cell", "data-k": "11" }), h("div", { class: "cell key", "data-k": "10" }),
      h("div", { class: "h", text: "Against the rules" }), h("div", { class: "cell key", "data-k": "01" }), h("div", { class: "cell", "data-k": "00" }));
    const say = h("p", { class: "tr-note", text: "Judge each setup by the rules first. What price did comes after." });
    let n = 0;
    const list = h("div", { class: "fb-cards" }, cards.map((c, i) => {
      const card = h("div", { class: "chk" }, h("div", { class: "label", text: "Stock XYZ \u00b7 setup " + (i + 1) }), h("p", { class: "prompt", text: c.text }));
      const row = h("div", { class: "opts" });
      const out = h("div");
      const go = judged => {
        if (row.dataset.done) return; row.dataset.done = 1;
        row.querySelectorAll(".btn").forEach((b, k) => b.classList.add((k === 0) === c.good ? "right" : (k === 0) === judged ? "wrong" : "x"));
        out.append(h("div", { class: "why" + (judged === c.good ? "" : " miss") }, h("span", { class: "verdict " + (judged === c.good ? "ok" : "no"), text: judged === c.good ? "Bullish" : "Bearish" }),
          h("p", { class: "tr-note", text: c.why }), h("p", { class: "fb-out", text: "Then: " + c.out })));
        box.querySelector(`[data-k="${+c.good}${+c.win}"]`).append(h("span", { text: "Setup " + (i + 1) }));
        if (++n === cards.length) say.textContent = "The shaded boxes are the lesson. A trade by the rules can lose, and one against the rules can win. The decision is the part that is yours.";
      };
      row.append(h("button", { class: "btn pick", text: "By the rules", onclick: () => go(true) }), h("button", { class: "btn pick", text: "Against the rules", onclick: () => go(false) }));
      card.append(row, out);
      return card;
    }));
    host.append(say, list, box, h("p", { class: "intro", text: "Placeholder setups on Stock XYZ. Scored on the decision, never on profit." }),
      h("button", { class: "btn", text: "New round", style: "margin-top:12px", onclick: round }));
  };
  round();
  return host;
}

// ---------------------------------------------------------------- contrasting cases
// Research, 19 Oct (form 6): two charts of the same walk to the same level,
// differing in one feature: the last candle closed beyond the level, or only
// poked through and closed back. Name the difference, then the rule.
function contrast(x) {
  const host = h("div", { class: "contrast" });
  const run = v => {
    host.innerHTML = "";
    const r = x.charts[v % x.charts.length], poke = r.asks.find(a => a.answer === 1).at, last = r.ohlc.length - 1;
    const flip = (v + Math.round(r.level)) % 2 === 1;
    const cases = [{ at: last, closes: true }, { at: poke, closes: false }];
    if (flip) cases.reverse();
    const figs = h("div", { class: "contrast-figs" }, cases.map((c, i) => h("figure", { class: "replay-fig" },
      Diagrams.drill.replay(r.ohlc, r.level, c.at), h("figcaption", { class: "label", text: "Chart " + "AB"[i] }))));
    const q1 = h("div", { class: "chk" }, h("p", { class: "prompt", text: "Same stock, same level. What is different about the last candle?" }));
    const q2 = h("div", { class: "chk", hidden: true }, h("p", { class: "prompt", text: "Which chart confirms the break?" }));
    const opts1 = ["Where it closed against the level", "How tall it is", "Its color"];
    const r1 = h("div", { class: "opts" }), r2 = h("div", { class: "opts two" });
    opts1.forEach((o, j) => r1.append(h("button", { class: "btn pick", text: o, onclick: () => {
      if (r1.dataset.done) return; r1.dataset.done = 1;
      r1.querySelectorAll(".btn").forEach((b, m) => b.classList.add(m === 0 ? "right" : m === j ? "wrong" : "x"));
      q1.append(h("p", { class: "tr-note", text: "In one chart the last candle closed beyond the level. In the other it went through during the day and closed back on the near side." }));
      q2.hidden = false;
    } })));
    const yes = cases.findIndex(c => c.closes);
    ["Chart A", "Chart B"].forEach((o, j) => r2.append(h("button", { class: "btn pick", text: o, onclick: () => {
      if (r2.dataset.done) return; r2.dataset.done = 1;
      const ok = j === yes;
      r2.querySelectorAll(".btn").forEach((b, m) => b.classList.add(m === yes ? "right" : m === j ? "wrong" : "x"));
      q2.append(h("div", { class: "why" + (ok ? "" : " miss") }, h("span", { class: "verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
        h("p", { class: "tr-note", text: `Chart ${"AB"[yes]} closed beyond the level. Chart ${"AB"[1 - yes]} only poked through.` }),
        h("blockquote", { class: "tr-rule", text: x.rule })));
      q2.append(h("button", { class: "btn", text: "Another pair", style: "margin-top:12px", onclick: () => { Store.set(LESSON, "contrast-v", v + 1); run(v + 1); } }));
    } })));
    q1.append(r1); q2.append(r2);
    host.append(figs, q1, q2, h("p", { class: "intro", text: "Illustrative charts, not market data." }));
  };
  run(Store.get(LESSON, "contrast-v", 0));
  return host;
}

// ---------------------------------------------------------------- many trades
// Research, 19 Oct (form 11): the same 100 trades, 20 runs, at two risk
// settings, the worst run in red beside the typical one. The odds are stated
// first and the student commits to a guess before the runs draw, because
// sampling alone teaches people to discount the bad run. Win rate and risk
// are placeholders the student sets; nothing here is a claim about a method.
function sampler(x) {
  const NS = "http://www.w3.org/2000/svg", R = x.r, RUNS = 20, T = 100, W = 640, H = 330;
  const s = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const INK = "#151413", RED = "#c72026", MID = "#8f8a82", BG = "#ebe6dd", FAINT = "#cfc8bb";
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Account paths over 100 trades at two risk settings", class: "pa" });
  const tx = (x0, y0, str, o = {}) => { const e = s("text", { x: x0, y: y0, "font-family": o.f || "Montserrat, Arial, sans-serif", "font-size": o.s || 12, "font-weight": o.w || 500, fill: o.c || INK, "text-anchor": o.a || "start" }, svg); e.textContent = str; return e; };
  let seed = 11;
  const rng = sd => () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
  const win = h("input", { type: "range", min: 25, max: 50, step: 1, value: x.win }), risk = h("input", { type: "range", min: 2, max: 10, step: 1, value: x.risk });
  const wl = h("span", { class: "mono" }), rl = h("span", { class: "mono" });
  // Worst run first (Av, 20 Oct): on the first draw the worst run draws
  // first, then the typical run, then the rest. Later redraws are instant.
  let anim = false;
  const run = () => {
    const p = +win.value / 100, r2 = +risk.value / 100;
    wl.textContent = "win rate " + win.value + "%"; rl.textContent = "risk " + risk.value + "% vs 1%";
    const rnd = rng(seed), seqs = Array.from({ length: RUNS }, () => Array.from({ length: T }, () => rnd() < p));
    const paths = rk => seqs.map(q => { let e = 100; const o = [e]; q.forEach(w => { e *= w ? 1 + R * rk : 1 - rk; o.push(e); }); return o; });
    const pick = ps => { const f = ps.map(q => q[T]), so = [...f].sort((a, b) => a - b); return { all: ps, worst: ps[f.indexOf(so[0])], typ: ps[f.indexOf(so[RUNS >> 1])] }; };
    const dd = q => { let pk = q[0], m = 0; q.forEach(v => { pk = Math.max(pk, v); m = Math.max(m, 1 - v / pk); }); return m; };
    svg.replaceChildren(); s("rect", { x: 0, y: 0, width: W, height: H, fill: BG }, svg);
    tx(30, 24, `20 runs of 100 trades \u00b7 R ${R.toFixed(1)} \u00b7 red: the worst run \u00b7 black: the typical run`, { s: 11, c: MID });
    const panel = (x0, set, title) => {
      const pw = 280, y0 = 64, y1 = 286, all = set.all.flat(), lo = Math.min(...all, 50), hi = Math.max(...all, 150);
      const ly = v => y1 - (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * (y1 - y0), lx = i => x0 + i / T * pw;
      const path = (q, col, w, delay) => { const e = s("path", { d: q.map((v, i) => (i ? "L" : "M") + lx(i).toFixed(1) + " " + ly(v).toFixed(1)).join(" "), fill: "none", stroke: col, "stroke-width": w }, svg);
        if (anim) { e.setAttribute("pathLength", 1); e.classList.add("pa-draw"); e.style.animationDelay = delay + "s"; } return e; };
      tx(x0, 46, title.toUpperCase(), { s: 11, w: 600 });
      s("line", { x1: x0, x2: x0 + pw, y1: ly(100), y2: ly(100), stroke: MID, "stroke-dasharray": "2 4" }, svg);
      tx(x0 + pw, ly(100) - 4, "start", { s: 10, c: MID, a: "end" });
      set.all.forEach(q => path(q, FAINT, 1, 3.2)); path(set.typ, INK, 2, 1.8); path(set.worst, RED, 2.4, 0);
      const t = tx(x0, 310, `worst run: deepest fall ${Math.round(dd(set.worst) * 100)}%`, { f: "JetBrains Mono, monospace", c: RED });
      if (anim) { t.classList.add("pa-fade"); t.style.animationDelay = "1.6s"; }
      return dd(set.worst);
    };
    panel(30, pick(paths(.01)), "same trades \u00b7 risk 1%");
    return panel(340, pick(paths(r2)), `same trades \u00b7 risk ${risk.value}%`);
  };
  s("rect", { x: 0, y: 0, width: W, height: H, fill: BG }, svg);
  tx(320, 170, "Commit first. The runs draw after.", { f: "EB Garamond, Georgia, serif", s: 24, a: "middle" });
  const say = h("p", { class: "tr-note", text: x.ask });
  const ctl = h("div", { class: "opts" });
  const more = h("div", { class: "sampler-ctl", hidden: true }, win, wl, risk, rl, h("button", { class: "btn", text: "New trades", onclick: () => { seed = (seed * 7 + 3) % 99991; run(); } }));
  [["Under 20%", .2], ["20 to 50%", .5], ["Over 50%", 1]].forEach(([lab, v]) => ctl.append(h("button", { class: "btn pick", text: lab, onclick: e => {
    if (ctl.dataset.done) return; ctl.dataset.done = 1; e.currentTarget.classList.add("sel");
    anim = true; const d = run(); anim = false; const band = d < .2 ? .2 : d < .5 ? .5 : 1;
    say.textContent = (band === v ? "As you said. " : "Not what you said. ") + `The worst run fell ${Math.round(d * 100)}% from its high. The trades are the same in both panels: only the size changed. Move the sliders and run new trades.`;
    more.hidden = false;
  } })));
  [win, risk].forEach(e => e.addEventListener("input", run));
  return h("div", { class: "sampler" }, h("p", { class: "intro", text: x.describe }), h("figure", { class: "visual sampler-fig" }, svg), say, ctl, more,
    h("p", { class: "intro", text: "Illustrative simulation, not market data. Win rate and risk are placeholders you set, not a claim about any method." }));
}

// ---------------------------------------------------------------- trade plan builder
// A bank of developed plans per chapter (content_plans.py): three show, each
// with four more versions. The stop and target are on the chart. The student
// works the chapter's steps in order, each answered once with the reason,
// then makes the call: trade, or no trade. Layers build chapter by chapter.
const money = v => "$" + v.toFixed(2);
function planner(x) {
  // A new pay redraws the plans so their losses show in hours.
  const host = h("div", { class: "planner" }, payBox(true, () => redraws.forEach(f => f())),
    h("p", { class: "intro tb-link" }, "Every step you answer right yourself lands on ", h("a", { href: Course.link("trade-builder.html"), text: "your trade builder" }), ", the whole plan in one place."));
  const redraws = [];
  const vers = Store.get(LESSON, "plan-v", x.slots.map(() => 0));
  x.slots.forEach((slot, i) => {
    const holder = h("div");
    const draw = () => {
      holder.innerHTML = "";
      holder.append(planCard(slot[vers[i] % slot.length], i, vers[i] % slot.length, slot.length, x, () => { vers[i] = (vers[i] + 1) % slot.length; Store.set(LESSON, "plan-v", vers); draw(); }));
    };
    draw(); redraws.push(draw);
    host.append(holder);
  });
  return host;
}

// Your hours at work (Av, 20 Oct): the hourly pay, asked once at Ch 1 P4
// where he says it, editable above the plans. Kept on this device only.
function payBox(small, changed = () => {}) {
  const box = h("div", { class: "card pay" + (small ? " small" : "") });
  const draw = () => {
    box.innerHTML = "";
    const pay = Hours.pay();
    box.append(h("div", { class: "label", text: "Your hours at work" }));
    if (!small) box.append(h("p", { class: "intro", text: "Take the amount you are thinking of risking, and work out how many hours at your job it took you to earn it." }));
    if (pay && small) {
      box.append(h("p", { class: "pay-line" }, `Money at risk shows as hours of your work, at $${pay} an hour. `, h("button", { class: "linkish", text: "Change", onclick: () => { Hours.set(null); draw(); } })));
      return;
    }
    const input = h("input", { type: "number", min: 1, step: "0.5", inputmode: "decimal", value: pay || "", "aria-label": "What you earn an hour, in dollars" });
    const save = h("button", { class: "btn primary", text: "Save", onclick: () => { const v = +input.value; if (v > 0) { Hours.set(v); draw(); changed(); } } });
    box.append(h("div", { class: "pay-row" }, h("label", {}, "What do you earn an hour? $", input), save),
      h("p", { class: "pay-line dim", text: pay ? `Saved: $${pay} an hour. Money at risk in plans and drills shows as hours of your work.` : "Kept on this device only. From then on, money at risk in plans and drills also shows as hours of your work." }));
  };
  draw();
  return box;
}

// One step: a question, options, then the reason. kicks says whether this
// step throws the trade out, for the verdict.
function planSteps(p, x, slot) {
  const layers = (x.stages || [])[slot] || x.layers;
  const R = p.gain / p.loss, side = p.long ? "long" : "short";
  const inWin = e => e.day <= p.window, up1 = t => t[0].toUpperCase() + t.slice(1);
  const S = {
    level: () => ({ q: `Today's candle and the level at ${money(p.price)}. Is the break confirmed?`, opts: ["Confirmed: a daily close beyond the level", "Not confirmed: an intraday poke"],
      answer: p.level === "close" ? 0 : 1, kicks: p.level !== "close", rule: "level",
      why: p.level === "close" ? "Today closed beyond the level. The break is confirmed." : "Price went through the level during the day and closed back on the near side. Not confirmed: no entry yet." }),
    r: () => ({ q: `Estimated option gain at the target: $${p.gain}. Estimated option loss at the stop: $${p.loss}${Hours.of(p.loss) ? `, about ${Hours.of(p.loss)} of your work` : ""}. What is the R-Value?`,
      opts: [...new Set([R, R - .4, R + .4, R + .8].map(v => +v.toFixed(2)))].filter(v => v > 0).sort((a, b) => a - b).map(v => v.toFixed(2)),
      answer: R.toFixed(2), kicks: R < 2, rule: x.layers.includes("tier2") ? "tier1" : "r",
      why: `$${p.gain} / $${p.loss} = ${R.toFixed(2)}. ` + (R >= 2 ? "It clears the 2.0 minimum." : "Below 2.0: the gain does not justify the risk.") }),
    time: () => ({ q: `Your thesis says the move takes ${p.days} days. What timeframe do you plan for?`, opts: [p.days, 2 * p.days, 3 * p.days].map(d => d + " days"),
      answer: 2 * p.days + " days", kicks: false, rule: "time", why: `${p.days} days, doubled: ${p.window} days.` + (layers.includes("events") ? " The calendar below covers that window." : "") }),
    events: () => {
      const out = p.calendar.filter(inWin).filter(e => e.what === "Earnings" || e.measured === "too much");
      const notes = p.calendar.map(e => !inWin(e) ? `${e.what} on day ${e.day}: after your ${p.window}-day window${e.what === "Earnings" ? ", and after a 30-day option expires" : ""}.`
        : e.what === "Earnings" ? `Earnings on day ${e.day}, inside the window: a binary event, probability unknown. Out.`
        : e.measured === "too much" ? `${e.name} on day ${e.day}: you measured it, and it adds too much risk to this thesis. Out.`
        : `${e.name} on day ${e.day}: you measured it, and the risk is acceptable for this thesis. It stays.`).map(up1);
      return { q: "The calendar over your window. Does an event kick the trade out?", fig: Diagrams.drill.planCalendar(p),
        extra: p.calendar.filter(e => inWin(e) && e.measured).map(e => up1(`${e.name} on day ${e.day}: you have measured it. `) + (e.measured === "too much" ? "It adds too much risk to this thesis." : "The risk is acceptable for this thesis.")),
        opts: ["No: nothing kicks it out", "Yes: an event kicks it out"], answer: out.length ? 1 : 0, kicks: out.length > 0,
        rule: out.some(e => e.what === "Earnings") ? "earnings" : "events", why: notes.join(" ") || "No known events in your window." };
    },
    index: () => {
      const counter = (p.spy === "up") !== p.long;
      return { q: `You are ${side}. SPY is trending ${p.spy}. What does the index say?`, opts: ["In trend: it stays", "Counter-trend, with no reason you can name: out"],
        answer: counter ? 1 : 0, kicks: counter, rule: "index",
        why: counter ? `Going ${side} while SPY trends ${p.spy} is counter-trend, and you have no reason the stock can move against the index.` : `Going ${side} with SPY trending ${p.spy}: in trend.` };
    },
    tier2: () => ({ q: `Tier 2: ${p.tier2} Does it change the call?`, opts: ["No: Tier 2 never kicks a trade out", "Yes: it changes the call"], answer: 0, kicks: false, rule: "tier2",
      why: "Tier 2 is the weather. It tells you which way the wind is blowing; the Tier 1 numbers decide." }),
    state: () => ({ q: `${p.state.scene} Name your state.`, opts: p.state.options, answer: p.state.name, kicks: p.state.name === "Anger", rule: p.state.name === "Anger" ? "anger" : "state",
      why: p.state.name === "Anger" ? "Anger: this is revenge trading. Close the platform; there is no trade today." : `${p.state.name}. Named, it loses its grip: the process decides, not the feeling.` }),
  };
  const order = ["level", "r", "time", "events", "index", "tier2", "state"];
  return order.filter(k => layers.includes(k)).map(k => Object.assign({ key: k }, S[k]()));
}

// Red pen (Av, 20 Oct): after the call, the whole plan comes back on one
// sheet, marked. A wrong answer is struck through with the right one beside
// it; a step that kicks the trade out gets a margin note; each note carries
// his rule line and its Handbook page.
const STEP_NAME = { level: "The level", r: "The R-Value", time: "The timeframe", events: "The calendar", index: "The index", tier2: "Tier 2", state: "Your state" };
function redPen(p, x, marks, take, right) {
  const rule = k => h("blockquote", { class: "tr-rule", text: x.rules[k] }, (x.pages || {})[k] ? h("span", { class: "rp-page", text: ` Handbook, page ${x.pages[k]}` }) : null);
  const answerOf = st => typeof st.answer === "number" ? st.opts[st.answer] : st.answer;
  const rows = marks.map(({ st, pick, ok, worked, skipped }) => {
    const ans = h("p", { class: "rp-ans" });
    if (skipped) ans.append(h("span", { class: "rp-tag", text: "skipped: you called it before this step" }));
    else if (worked) ans.append(answerOf(st), h("span", { class: "rp-tag", text: " worked for you" }));
    else if (ok) ans.append(h("span", { class: "rp-tick", text: "\u2713 " }), pick);
    else ans.append(h("s", { class: "rp-strike", text: pick }), h("span", { class: "rp-fix", text: " " + answerOf(st) }));
    const note = (!ok && !skipped) || st.kicks ? h("div", { class: "rp-note" }, st.kicks ? h("b", { text: "Kicks it out. " }) : null, st.why, rule(st.rule)) : null;
    return h("li", { class: "rp-row" + (!ok && !skipped ? " wrong" : st.kicks ? " out" : "") }, h("div", { class: "label", text: STEP_NAME[st.key] || st.key }), ans, note);
  });
  const should = take === right ? "Trade" : "No trade", said = take ? "Trade" : "No trade";
  const call = h("li", { class: "rp-row rp-call" + (right ? "" : " wrong") }, h("div", { class: "label", text: "Your call" }),
    right ? h("p", { class: "rp-ans" }, h("span", { class: "rp-tick", text: "\u2713 " }), said)
      : h("p", { class: "rp-ans" }, h("s", { class: "rp-strike", text: said }), h("span", { class: "rp-fix", text: " " + should })),
    right ? null : h("div", { class: "rp-note" }, said === "Trade" ? "A step kicks it out, so there is no trade." : "Every step passes. The process takes the trade.", rule(should === "No trade" ? marks.find(m => m.st.kicks).st.rule : "gamble")));
  return h("div", { class: "card redpen" }, h("div", { class: "label", text: "Your plan, marked" }),
    h("h4", { text: `${p.long ? "Long" : "Short"} Stock XYZ at the level, ${money(p.price)}` }), h("ol", {}, rows, call));
}

function planCard(p, slot, v, n, x, another) {
  const side = p.long ? "Long" : "Short";
  const card = h("article", { class: "plan" },
    h("div", { class: "plan-top" }, h("div", { class: "label", text: `Plan ${slot + 1} of ${x.slots.length} · version ${v + 1} of ${n}` }),
      h("button", { class: "btn", text: "Another version", onclick: another })),
    h("h4", { text: `${side} Stock XYZ at the level, ${money(p.price)}` }),
    h("div", { class: "plan-fig" }, Diagrams.drill.planChart(p)),
    h("ul", { class: "plan-facts" },
      h("li", { text: `Stop ${money(p.stop)}, target ${money(p.target)}: on the chart.` }),
      h("li", { text: `Thesis: the move should take ${p.days} days.` })));
  const steps = planSteps(p, x, slot), kicks = [], marks = [];
  // Worked, then faded (research, 19 Oct): until two calls have been right,
  // plan 1 is worked step by step and plan 2 half worked; plan 3 is all yours.
  const okCalls = Store.get(LESSON, "plan-ok", 0);
  // In stages (Ch 1, Av, 5 Nov): each plan adds its step, the earlier ones
  // worked for you, until three calls have been right.
  const stage = x.stages && x.stages[slot], before = stage && slot ? x.stages[slot - 1].length : 0;
  const worked = stage ? (okCalls >= 3 ? 0 : before) : okCalls >= 2 ? 0 : slot === 0 ? steps.length : slot === 1 ? Math.floor(steps.length / 2) : 0;
  if (stage && slot < x.stages.length - 1) card.append(h("p", { class: "intro", text: `This plan checks ${stage.map(k => STEP_NAME[k].replace("The", "the")).join(" and ")} only. The rest of the steps come in the next plans.` }));
  if (worked) card.append(h("p", { class: "intro", text: worked === steps.length ? "Worked for you. Read each step and why, then decide: trade or no trade." : worked === 1 ? "The first step is worked for you. The rest are yours." : `The first ${worked} steps are worked for you. The rest are yours.` }));
  // The checklist gate (Av, 20 Oct): a box per step ticks as it is
  // answered. Trade stays locked until every box is ticked; No trade is
  // open all the time. An early No trade is scored on the whole plan.
  const gate = h("ol", { class: "plan-gate", "aria-label": "Your checklist" }, steps.map(st => h("li", { text: STEP_NAME[st.key] || st.key })));
  const tickBox = k => gate.children[k].classList.add("on");
  const call = h("div", { class: "q plan-call" }, h("p", { class: "prompt", text: "Trade or no trade?" }));
  const calls = h("div", { class: "opts two" });
  const tradeBtn = h("button", { class: "btn pick", disabled: true, onclick: e => verdict(true, e.currentTarget) });
  const lockText = () => { const left = steps.length - gate.querySelectorAll(".on").length; tradeBtn.textContent = left ? `Trade \u00b7 locked, ${left} step${left > 1 ? "s" : ""} to go` : "Trade"; tradeBtn.disabled = left > 0 || ended; };
  calls.append(tradeBtn, h("button", { class: "btn pick", text: "No trade", onclick: e => verdict(false, e.currentTarget) }));
  call.append(gate, calls);
  let ended = false;
  lockText();
  const fb = h("div");
  const shown = k => {
    if (ended) return;
    if (k >= steps.length) return;
    const st = steps[k], box = h("div", { class: "q plan-step" }, h("div", { class: "label", text: `Step ${k + 1} of ${steps.length}` }));
    if (st.fig) box.append(h("div", { class: "plan-fig" }, st.fig));
    (st.extra || []).forEach(t => box.append(h("p", { class: "intro", text: t })));
    box.append(h("p", { class: "prompt", text: st.q }));
    const row = h("div", { class: "opts" + (st.opts.length === 2 ? " two" : "") });
    if (k < worked) {
      const j = typeof st.answer === "number" ? st.answer : st.opts.indexOf(st.answer);
      st.opts.forEach((o, m) => row.append(h("button", { class: "btn pick" + (m === j ? " right" : ""), text: o, disabled: true })));
      if (st.kicks) kicks.push(st);
      marks.push({ st, worked: true, ok: true }); tickBox(k); lockText();
      box.append(h("div", { class: "label", text: "Worked for you" }), row, h("div", { class: "why" }, st.why, h("blockquote", { class: "tr-rule", text: x.rules[st.rule] })));
      call.before(box);
      return shown(k + 1);
    }
    st.opts.forEach((o, j) => row.append(h("button", { class: "btn pick", text: o, onclick: e => {
      if (ended) return;
      const ok = typeof st.answer === "number" ? j === st.answer : o === st.answer;
      row.querySelectorAll(".btn").forEach(b => { b.disabled = true; });
      e.currentTarget.classList.add("sel");
      if (st.kicks) kicks.push(st);
      marks.push({ st, pick: o, ok }); tickBox(k); lockText();
      // Your trade builder (Av, 12 Nov): a step answered right by the student,
      // not worked for them, lands on trade-builder.html. The latest wins.
      if (ok) Store.set("tb", st.key, { ch: LESSON, ans: o, why: st.why, rule: x.rules[st.rule] || "", plan: `${side} Stock XYZ at the level, ${money(p.price)}` });
      box.append(h("div", { class: "why" + (ok ? "" : " miss") }, h("span", { class: "verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }), st.why,
        h("blockquote", { class: "tr-rule", text: x.rules[st.rule] })));
      shown(k + 1);
    } })));
    box.append(row);
    call.before(box);
  };
  const verdict = (take, btn) => {
    ended = true;
    calls.querySelectorAll(".btn").forEach(b => { b.disabled = true; });
    card.querySelectorAll(".plan-step .btn").forEach(b => { b.disabled = true; });
    btn.classList.add("sel");
    // Scored on the whole plan: the steps not yet reached still count.
    steps.forEach(st => { if (!marks.some(m => m.st === st)) { marks.push({ st, skipped: true, ok: false }); if (st.kicks) kicks.push(st); } });
    const right = take === (kicks.length === 0);
    if (right) Store.set(LESSON, "plan-ok", okCalls + 1);
    fb.append(h("div", { class: "why" + (right ? "" : " miss") },
      h("span", { class: "verdict " + (right ? "ok" : "no"), text: right ? "Bullish" : "Bearish" }),
      kicks.length ? `No trade. ${kicks.length === 1 ? "One step kicks it out" : kicks.length + " steps kick it out"}: ${kicks.map(s => s.key === "r" ? "the R-Value" : s.key === "level" ? "the level" : s.key === "events" ? "the calendar" : s.key === "index" ? "the index" : "your state").join(", ")}.`
        : "Every step passes. Take the trade.",
      h("blockquote", { class: "tr-rule", text: x.rules[kicks.length ? kicks[0].rule : "gamble"] })));
    fb.append(redPen(p, x, marks, take, right));
    // Decision first, then the outcome, then the other outcome (research, 19 Oct):
    // the result is illustrative and never changes whether the call was right.
    const seed = Math.round(p.price * 100 + p.stop * 7 + p.days), won = seed % 5 < 2;
    const res = take ? (won ? "price reached the target" : "price hit the stop") : (won ? "price went on to reach the target without you" : "price fell through where the stop would have been");
    fb.append(h("div", { class: "card plan-outcome" }, h("div", { class: "label", text: "Then, illustrative" }),
      h("p", { class: "tr-note", text: `After you decided, ${res}.` }),
      h("p", { class: "tr-note", text: `Had it gone the other way, your decision would still be ${right ? "right" : "wrong"}. ${right ? "Trades taken by the rules can lose. Still the right decision." : "Trades against the rules can win. Still the wrong decision."}` }),
      h("p", { class: "intro", text: "Scored on the decision, never on the result." })));
  };
  card.append(call, fb);
  shown(0);
  return card;
}

// ---------------------------------------------------------------- step through it
// The video's scenes as a stepper, closed by default (owner, 18 Oct): each
// scene in full with the lines spoken over it, at the student's own pace.
// The segment's own visual stays interactive here.
const scenesOf = spec => Video.scenes(spec);
// Decision B (owner, 19 Oct): at each pause the student commits before the
// next scene. Where the scene has an authored question (spec.asks, keyed by
// the scene it leads into) it is a choice, recorded; elsewhere a prompt to
// say what comes next before tapping.
function stepThrough(spec, segVisual) {
  const scenes = scenesOf(spec);
  if (!scenes.length) return null;
  const asks = {}; (spec.asks || []).forEach(a => { asks[a.before] = a; });
  const box = h("details", { class: "read-it step-through" }, h("summary", {}, h("span", { text: "Step through it" }), h("span", { class: "dim", text: ` \u00b7 ${scenes.length} scenes, at your own pace` })));
  const stage = h("div", { class: "st-stage" }), lines = h("div", { class: "st-lines" }), count = h("span", { class: "label" });
  let k = 0;
  const prev = h("button", { class: "btn", text: "Previous", onclick: () => go(k - 1) }), next = h("button", { class: "btn primary", text: "Next scene", onclick: () => ask(k + 1) });
  const ask = j => {
    const a = asks[j];
    if (!a || j >= scenes.length) return go(j);
    const st = Store.get(LESSON, "ask/" + spec.take + "/" + j, { pick: null });
    if (st.pick !== null) return go(j);
    lines.innerHTML = "";
    const q = h("div", { class: "chk st-ask" }, h("div", { class: "label", text: "Before the next scene" }), h("p", { class: "prompt", text: a.prompt }));
    const row = h("div", { class: "opts" });
    a.options.forEach((o, i) => row.append(h("button", { class: "btn pick", text: o, onclick: () => {
      if (st.pick !== null) return; st.pick = i; Store.set(LESSON, "ask/" + spec.take + "/" + j, st);
      row.querySelectorAll(".btn").forEach((b, m) => b.classList.add(m === a.correct ? "right" : m === i ? "wrong" : "x"));
      // No separate reveal button (Av, 19 Oct): Next scene moves on.
      q.append(h("p", { class: "tr-note", text: a.note })); next.disabled = false;
    } })));
    q.append(row); lines.append(q); next.disabled = true;
  };
  const go = j => {
    k = Math.max(0, Math.min(scenes.length - 1, j));
    const sc = scenes[k], v = sc.name === "main" ? segVisual : (spec.visuals || {})[sc.name];
    stage.innerHTML = "";
    stage.append(v ? (v.type === "diagram" && sc.name !== "main" ? Diagrams.make(v.name, v) : visual(v)) : "");
    lines.innerHTML = "";
    sc.lines.forEach(t => lines.append(h("p", { text: t })));
    Glossary.link(lines);
    count.textContent = `Scene ${k + 1} of ${scenes.length}`;
    prev.disabled = k === 0; next.disabled = k === scenes.length - 1;
  };
  box.addEventListener("toggle", () => { if (box.open && !stage.childNodes.length) go(0); });
  // Controls sit under the picture so they hold still from scene to scene (Av, 19 Oct).
  box.append(h("div", { class: "st-body" }, stage, h("div", { class: "st-ctl" }, prev, count, next), lines));
  return box;
}

// A video marked scriptOnly (none at present): the script, readable in the
// site for review, until its scenes and voice are made.
function scriptOnly(spec) {
  return h("div", { class: "script-only" },
    h("div", { class: "label", text: "Video to come \u00b7 the script, for review" }),
    h("div", { class: "card held" }, h("p", { class: "intro", text: "Written in his voice from the Handbook. The video follows once its scenes are made." })),
    h("details", { class: "read-it" }, h("summary", {}, h("span", { text: "Read the script" }), h("span", { class: "dim", text: ` \u00b7 ${spec.cues.length} lines` })),
      h("div", { class: "script-lines" }, spec.cues.map(c => h("p", { text: c.say })))));
}

// ---------------------------------------------------------------- sort it
// Statements into two bins, against the clock. One statement at a time; each
// lands in its bin marked right or wrong, and the misses come back with his
// line at the end of the round.
// The feed (Av, 5 Nov): the Confirmation Bias drill, HB Ch 1, Principle #2.
// One item at a time, Keep or Drop, no mark until the round ends, so the
// pattern shows: opinions kept, data dropped that went against the view. Then
// one if-then written calm, shown back on every later round. A missed item
// joins review with its own two buttons, so it asks no Sure or Guess.
function feed(x) {
  const host = h("div", { class: "feed" });
  const rule = Store.get(LESSON, "feed/rule", { ifx: "", then: "" });
  const ruleLine = () => rule.ifx.trim() && rule.then.trim() ? h("p", { class: "feed-rule" }, h("span", { class: "label", text: "Your rule, written calm" }), `If ${rule.ifx.trim()}, then ${rule.then.trim()}.`) : null;
  const shuffled = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(e => e[1]);
  const start = () => {
    const items = shuffled(x.groups.flatMap(g => Trainer.draw(LESSON + "-feed-" + g.kind, g.pool, g.count).map(it => Object.assign({ kind: g.kind, keep: g.keep }, it))));
    let k = 0;
    const step = () => {
      host.innerHTML = "";
      if (k === items.length) return reveal(items);
      const it = items[k], call = keep => { it.kept = keep; k++; step(); };
      host.append(...[ruleLine(), h("div", { class: "sort-head" }, h("span", { class: "label", text: x.view }), h("span", { class: "label", text: `${k + 1} of ${items.length}` })),
        h("div", { class: "sort-card", text: it.prompt }),
        h("div", { class: "opts feed-call" }, h("button", { class: "btn pick", text: "Keep", onclick: () => call(true) }), h("button", { class: "btn pick", text: "Drop", onclick: () => call(false) }))].filter(Boolean));
    };
    step();
  };
  const reveal = items => {
    const of = f => items.filter(f), opinions = of(i => !i.keep), against = of(i => i.kind === "against");
    const kept = opinions.filter(i => i.kept).length, cut = against.filter(i => !i.kept).length, misses = of(i => i.kept !== i.keep);
    misses.forEach(i => toReview({ prompt: `${x.view} ${i.prompt} Keep it or drop it?`, options: ["Keep", "Drop"], answer: i.keep ? "Keep" : "Drop", why: i.why, explain: i.explain, src: `${x.source} \u00b7 p. ${i.page}` }));
    host.append(h("div", { class: "feed-score" },
      h("p", {}, h("b", { text: `${kept} of ${opinions.length}` }), " opinions kept"),
      h("p", {}, h("b", { text: `${cut} of ${against.length}` }), " data points dropped that went against you")),
      h("blockquote", { class: "tr-rule", text: x.lesson }), h("div", { class: "src", text: `${x.source}, Principle #2 \u00b7 p. ${x.lessonPage}` }));
    items.forEach(i => host.append(h("div", { class: "feed-item" + (i.kept === i.keep ? "" : " miss") },
      h("p", { class: "prompt", text: i.prompt }),
      h("p", { class: "tr-note", text: `You: ${i.kept ? "Keep" : "Drop"}. ${i.kept === i.keep ? "" : "The book: " + (i.keep ? "Keep" : "Drop") + ". "}${i.explain}` }),
      i.kept === i.keep ? null : [h("blockquote", { class: "tr-rule", text: i.why }), h("div", { class: "src", text: `${x.source} \u00b7 p. ${i.page}` })])));
    const field = (label, key, hint) => { const el = h("input", { type: "text", "aria-label": label, placeholder: hint }); el.value = rule[key]; el.addEventListener("input", () => { rule[key] = el.value; Store.set(LESSON, "feed/rule", rule); }); return h("div", {}, h("label", { text: label }), el); };
    host.append(h("div", { class: "q feed-write" }, h("p", { class: "prompt", text: "Write your rule while you are calm" }),
      h("p", { class: "intro", text: "One if-then for the moment you catch yourself looking for agreement. It comes back at the top of your next round." }),
      h("div", { class: "ifthen" }, field("If", "ifx", "I go looking for someone who agrees with me"), field("then", "then", "I check the close and the R-Value first"))),
      h("button", { class: "btn primary", text: "New round", onclick: start }));
    Glossary.link(host);
  };
  Trainer.ready.then(start);
  return host;
}

function sortIt(x) {
  const host = h("div", { class: "sort" });
  const round = () => {
    host.innerHTML = "";
    const items = Trainer.draw(LESSON + "-" + x.id, x.pool, x.count), misses = [];
    let k = 0, right = 0;
    const t0 = performance.now();
    const clock = h("span", { class: "sort-clock", text: "0 s" });
    const tick = setInterval(() => { if (!host.isConnected) return clearInterval(tick); clock.textContent = Math.round((performance.now() - t0) / 1000) + " s"; }, 500);
    const card = h("div", { class: "sort-card" });
    const bins = x.bins.map((b, j) => h("div", { class: "sort-bin" }, h("button", { class: "btn pick sort-target", text: b, onclick: () => place(j) }), h("ul")));
    const show = () => { card.textContent = items[k].text; };
    const place = j => {
      const it = items[k], ok = it.bin === j;
      if (ok) right++; else misses.push(it);
      bins[j].querySelector("ul").append(h("li", { class: ok ? "ok" : "no", text: (ok ? "\u2713 " : "\u2717 ") + it.text }));
      if (++k < items.length) return show();
      clearInterval(tick);
      card.replaceWith(h("div", { class: "why" + (misses.length ? " miss" : "") },
        h("span", { class: "verdict " + (misses.length ? "no" : "ok"), text: `${right} of ${items.length} \u00b7 ${clock.textContent}` }),
        misses.length ? misses.map(m => h("div", { class: "sort-miss" }, h("p", { text: `${m.text} \u2192 ${x.bins[m.bin]}` }), h("blockquote", { class: "tr-rule", text: m.why }))) : "Every one in the right bin.",
        h("span", { class: "s", text: x.source || "" })));
      bins.forEach(b => { b.querySelector(".sort-target").disabled = true; });
    };
    host.append(h("div", { class: "sort-head" }, h("span", { class: "label", text: `${x.count} statements` }), clock), card, h("div", { class: "sort-bins" }, bins),
      h("button", { class: "btn", text: "New round", style: "margin-top:18px", onclick: round }));
    show();
  };
  Trainer.ready.then(round);
  return host;
}

// ---------------------------------------------------------------- chart replay
// A generated chart, one day at a time. At each marked day the student makes
// the call; the reveal is his line. Wait for the train to leave the station.
function replay(x) {
  const host = h("div", { class: "replay" });
  const vers = Store.get(LESSON, "replay-v", 0);
  const run = v => {
    host.innerHTML = "";
    const r = x.charts[v % x.charts.length];
    let at = r.start;
    const fig = h("div", { class: "replay-fig" }), q = h("div"), log = h("div");
    const draw = () => { fig.innerHTML = ""; fig.append(Diagrams.drill.replay(r.ohlc, r.level, at)); };
    // $SOH calendar (Av, 20 Oct): a box per day of the replay. Each day
    // rightly sat out stamps $SOH; the confirmed break is the one red trade
    // day. A jump on a poke is marked; a missed break stays blank.
    const days = r.ohlc.length - r.start;
    const cal = h("ol", { class: "soh-cal", "aria-label": "Your calendar" }, Array.from({ length: days }, (_, k) => h("li", {}, h("span", { class: "d", text: "Day " + (r.start + k + 1) }), h("b"))));
    const mark = (day, kind) => {
      const li = cal.children[day - r.start]; if (!li) return;
      li.className = kind;
      li.querySelector("b").textContent = kind === "soh" ? "$SOH" : kind === "trade" ? "Trade" : kind === "jump" ? "\u2717 poke" : "";
    };
    const ask = () => {
      q.innerHTML = "";
      const stop = r.asks.find(a => a.at === at);
      if (stop) {
        q.append(h("p", { class: "prompt", text: stop.q }));
        const row = h("div", { class: "opts two" });
        stop.opts.forEach((o, j) => row.append(h("button", { class: "btn pick", text: o, onclick: () => {
          const ok = j === stop.answer;
          row.querySelectorAll(".btn").forEach(b => { b.disabled = true; });
          // Option 0 is "Confirmed": an entry. Right and confirmed is the trade day.
          mark(at, ok ? (j === 0 ? "trade" : "soh") : (j === 0 ? "jump" : "miss"));
          log.append(h("div", { class: "why" + (ok ? "" : " miss") }, h("span", { class: "verdict " + (ok ? "ok" : "no"), text: `Day ${at + 1}: ` + (ok ? "Bullish" : "Bearish") }), stop.why,
            h("blockquote", { class: "tr-rule", text: x.rule })));
          next();
        } })));
        q.append(row);
      } else { mark(at, "soh"); next(); }
    };
    const next = () => {
      q.querySelectorAll(".replay-next").forEach(b => b.remove());
      if (at >= r.ohlc.length - 1) {
        q.append(h("button", { class: "btn", text: "Another chart", onclick: () => { Store.set(LESSON, "replay-v", v + 1); run(v + 1); } }));
        return;
      }
      q.append(h("button", { class: "btn primary replay-next", text: "Next day", onclick: () => { at++; draw(); ask(); } }));
    };
    host.append(h("div", { class: "label", text: `Chart ${v % x.charts.length + 1} of ${x.charts.length}` }), fig, cal, q, log);
    draw(); ask();
  };
  run(vers);
  return host;
}

// ---------------------------------------------------------------- chapter test
// A new draw on every attempt: pools unseen first, numbers generated fresh.
// Items are stored as plain text so a reload resumes the same attempt.
function drawTest(p) {
  const items = [];
  p.levels.forEach(lv => {
    if (lv.pool) Trainer.draw(LESSON + "-test-" + lv.level, lv.pool, lv.count).forEach(it => items.push({ level: lv.level, prompt: it.prompt, options: it.options.slice().sort(() => Math.random() - .5), answer: it.answer, why: it.why, explain: it.explain, src: it.src, wrong: it.wrong }));
    else {
      const round = { keys: new Set(), windows: [] };
      for (let k = 0; k < lv.count; k++) {
        const g = Trainer.make(lv.gen[k % lv.gen.length], round), f = g.fmt || String;
        items.push({ level: lv.level, prompt: g.prompt, options: g.options.map(f), answer: f(g.answer), explain: g.explain, gen: lv.gen[k % lv.gen.length] });
      }
    }
  });
  return { attempt: (Store.get(LESSON, "test", null) || { attempt: 0 }).attempt + 1, items, answers: items.map(() => null) };
}
function testHome(host, p) {
  host.innerHTML = "";
  const t = Store.get(LESSON, "test", null);
  const counts = p.levels.map(l => `${l.count} ${l.name}`).join(", ");
  const done = t && t.answers.every(a => a != null);
  if (t && !done) return testItem(host, p, t);
  const intro = h("div", {},
    h("p", { class: "intro", text: `${p.levels.reduce((a, l) => a + l.count, 0)} questions, easier first: ${counts}. Every attempt draws new questions. Your grade follows your latest attempt.` }),
    h("div", { class: "level-key" }, p.levels.map(l => levelMark(l.level))));
  if (done) {
    const right = t.answers.filter(Boolean).length;
    intro.append(h("div", { class: "card", style: "margin-top:28px" }, h("div", { class: "label", text: `Attempt ${t.attempt}` }), h("div", { class: "big-pct", text: `${right} of ${t.items.length}` }),
      h("div", { class: "grade-rows" }, p.levels.map(l => { const ks = t.items.map((it, k) => it.level === l.level ? k : -1).filter(k => k >= 0); const ok = ks.filter(k => t.answers[k]).length; return h("div", { class: "grade-row" }, h("span", {}, levelMark(l.level)), h("span", { class: "bar" }, h("i", { style: `width:${100 * ok / ks.length}%` })), h("span", { class: "n", text: `${ok} / ${ks.length}` })); }))));
  }
  // The module's closing line sits here, after the test (Av, 5 Nov), not in a video.
  if (done && p.closing) { const g = Trainer.gradeOf(t.answers.filter(Boolean).length, t.items.length); intro.append(h("p", { class: "intro", style: "margin-top:18px", text: g.pct < 80 ? p.notYet : p.closing })); }
  if (done) { const ba = beforeAfterRecord(); if (ba) intro.append(ba); const sr = standRecord(); if (sr) intro.append(sr); }
  intro.append(h("button", { class: "btn primary", text: done ? "Retake with new questions" : "Start the test", style: "margin-top:18px", onclick: () => { Trainer.ready.then(() => { const n = drawTest(p); Store.set(LESSON, "test", n); testItem(host, p, n); }); } }));
  host.append(intro);
}
// One question at a time. "Previous question" shows an answered item again,
// as answered: an answer, once checked, stands.
function testItem(host, p, t, at) {
  host.innerHTML = "";
  const next = t.answers.findIndex(a => a == null);
  if (next < 0 && at == null) return gutStep(host, p);
  const k = at == null ? next : at, it = t.items[k], seen = t.answers[k] != null;
  const back = k > 0 ? h("button", { class: "btn tr-back", text: "\u2190 Previous question", onclick: () => testItem(host, p, t, k - 1) }) : h("span");
  host.append(h("div", { class: "tr-head" }, h("span", {}, levelMark(it.level)), h("span", { class: "label", text: `${k + 1} of ${t.items.length}` }), back));
  const body = h("div", { class: "tr-q" }, h("p", { class: "tr-prompt", text: it.prompt }));
  const fb = h("div", { class: "tr-feedback" });
  host.append(body, fb);
  const forward = () => k + 1 < t.items.length && t.answers[k + 1] != null ? testItem(host, p, t, k + 1) : testItem(host, p, t);
  const feedback = (ok, sure, pick) => fb.append(...[h("div", { class: "tr-verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
    sureLine(ok, sure),
    ok ? null : whyNot(it, pick),
    it.explain ? explainP(it.explain) : null,
    it.why ? h("blockquote", { class: "tr-rule", text: it.why }) : null,
    h("div", { class: "label", text: it.src || (L.number ? (it.why ? "Handbook, Chapter " + L.number : "Handbook, Chapter " + L.number + ", and Workbook, Appendix B") : "Handbook") }),
    h("button", { class: "btn primary", text: k + 1 < t.items.length ? "Next" : "Finish", onclick: forward })].filter(Boolean));
  if (seen) {
    const row = h("div", { class: "opts" }, it.options.map((o, j) => h("button", { class: "btn pick big " + ((t.marks || [])[k] || [])[j], text: o, disabled: true })));
    body.append(row);
    return feedback(t.answers[k], (t.sure || [])[k], (t.picks || [])[k]);
  }
  Trainer.choice(body, it, (ok, sure, pick) => {
    t.answers[k] = ok; (t.sure = t.sure || [])[k] = sure; (t.picks = t.picks || [])[k] = pick;
    if (!ok && typeof Review !== "undefined") it.gen ? Review.miss("drill", it.gen, sure) : toReview({ prompt: it.prompt, options: it.options, answer: it.answer, why: it.why, explain: it.explain, src: it.src, wrong: it.wrong }, sure);
    (t.marks = t.marks || [])[k] = [...body.querySelectorAll(".opts .btn")].map(b => ["right", "wrong"].find(c => b.classList.contains(c)) || "");
    Store.set(LESSON, "test", t);
    feedback(ok, sure, pick);
  }, { sure: true });
}
// The before and after items, the second time, once the test is done.
function afterStep(host, done0) {
  const begin = L.parts.find(x => x.kind === "begin"), ba = Store.get(LESSON, "ba", null);
  const done = () => standStep(host, done0);
  if (!begin || !begin.beforeAfter || !ba || ba.before == null || ba.after != null) return done();
  host.innerHTML = "";
  host.append(h("div", { class: "label", text: "Before and after \u00b7 " + begin.beforeAfter.skill }),
    h("p", { class: "intro", text: `The same ${begin.beforeAfter.items.length} questions you met in Before You Begin. Not graded.` }),
    beforeAfter(begin, "after", () => host.append(h("button", { class: "btn primary", text: "See the test result", style: "margin-top:18px", onclick: done }))));
}
// The gut call from Before You Begin, asked again once the test is done.
function gutStep(host, p) {
  const begin = L.parts.find(x => x.kind === "begin"), st = Store.get(LESSON, "gut", { first: null, again: null });
  // Between the last answer and the result the foot says what is left
  // (audit, Av, 2 Nov), not "Finish the test".
  const g = currentGate || {};
  const done = () => { g.steps = false; testHome(host, p); g.refresh && g.refresh(); };
  const finish = () => afterStep(host, done);
  g.steps = true; setTimeout(() => g.refresh && g.refresh());
  if (!begin || st.again != null) return finish();
  host.append(h("div", { class: "label", text: "One more, not graded" }), h("p", { class: "intro", text: "Your gut call from Before You Begin, again." }));
  host.append(poolItem(begin.gut, begin.gutSource, () => {}, false));
  const opts = host.querySelectorAll(".opts .btn");
  // One result button, however many times an option is tapped (phone test, 2 Nov).
  let go = null;
  opts.forEach((b, k) => b.addEventListener("click", () => {
    st.again = b.textContent; Store.set(LESSON, "gut", st);
    if (!go) host.append(go = h("button", { class: "btn primary", text: "See the test result", style: "margin-top:18px", onclick: finish }));
  }));
}
function gutAgain() {
  const begin = L.parts.find(x => x.kind === "begin"), st = Store.get(LESSON, "gut", null);
  if (!begin || !st || st.first == null) return null;
  return h("div", { class: "card", style: "margin-top:28px" }, h("div", { class: "label", text: "Your gut call" }), h("p", { class: "prompt", text: begin.gut.prompt }),
    h("p", {}, h("b", { text: "Before the chapter: " }), st.first),
    h("p", {}, h("b", { text: "After the test: " }), st.again || "not yet"),
    h("p", { class: "intro", text: "His answer: " + begin.gut.answer + "." }));
}

// Key-term diagrams for the terms this principle teaches, from the glossary.
function keyTerms(keys) {
  const g = L.glossary || {};
  const list = (keys || []).map(k => g[k]).filter(Boolean);
  if (!list.length) return null;
  // The term name sits over the definition; the diagram's top lines up with the definition's first line.
  return h("section", { class: "key-terms" }, h("h3", { text: "Key terms" }), list.map(t => h("div", { class: "vocab-term" },
    h("h4", { text: t.term }),
    h("div", { class: "kt-dg" }, Diagrams.term(t.diagram)),
    h("div", { class: "kt-def" }, h("p", { text: t.def }), h("div", { class: "src label", text: t.source })))));
}

// The Workbook's pattern from Chapter 2 on: a check-in on the last chapter's
// Commitment. Not graded; the answer is kept for the module's rules card.
function checkIn(p) {
  if (!p.checkIn) return null;
  const prev = Store.get("rules-card", p.checkIn, null), st = Store.get(LESSON, "checkin", { held: null });
  const box = h("div", { class: "chk" });
  if (!prev) {
    box.append(h("p", { class: "intro", text: "No Commitment from the last chapter yet. Make one at its end; you will check in on it here." }));
  } else {
    box.append(h("p", { class: "prompt", text: "Your Commitment from the last chapter:" }), h("blockquote", { class: "tr-rule", text: prev.rule }),
      prev.ifx ? h("p", { class: "intro", text: `If ${prev.ifx}, then ${prev.then}.` }) : null,
      h("p", { class: "prompt", text: "Since then, did it hold?" }));
    const row = h("div", { class: "opts" }), opts = ["It held", "Some of the time", "It was not tested yet", "It did not hold"];
    const paint = () => row.querySelectorAll(".btn").forEach((b, k) => b.classList.toggle("sel", opts[k] === st.held));
    opts.forEach(o => row.append(h("button", { class: "btn pick", text: o, onclick: () => { st.held = o; Store.set(LESSON, "checkin", st); paint(); } })));
    box.append(row, h("p", { class: "intro", text: "Not graded. If it did not hold, note what got in the way." }));
    paint();
  }
  return [h("h3", { class: "label begin-h", text: "Check in" }), box];
}

// The HB is open beside the course (Av, 1 Nov): where to look, at the point
// of use. A principle gives its heading and pages; a card its subheading.
function hbPoint(pt, open) {
  if (!pt) return null;
  return h("p", { class: "hb-point" + (open ? " open" : "") }, h("span", { class: "label", text: open ? "Open your Handbook" : "In your Handbook" }),
    h("span", { text: pt.head + " \u00b7 " + (pt.pages || "p. " + pt.page) }));
}

// Prequestions (Av, 5 Nov): two or three on a rule or definition in the HB
// pages, asked before the student opens them. Not graded and not in review;
// the answers wait until after the reading. Concepts stay on "try it".
// ask: the page before the reading. back: the foot of the reading page.
function preQuestions(p) {
  const st = Store.get(LESSON, "pre/" + p.id, { picks: {}, shown: false }), n = p.pre.length;
  const save = () => Store.set(LESSON, "pre/" + p.id, st);
  const word = ["", "One", "Two", "Three"][n] || String(n);
  const ask = h("section", { class: "pre-ask" }, h("h3", { text: "Before you open the book" }),
    h("p", { class: "intro", text: `${word} question${n > 1 ? "s" : ""} on ${p.point.pages}. Take your best guess; you are not expected to know yet. Not graded. Then look for the answers as you read.` }));
  const rows = p.pre.map((q, i) => {
    const row = h("div", { class: "opts" }, q.options.map((o, k) => h("button", { class: "btn pick", text: o, onclick: () => { if (st.shown) return; st.picks[i] = k; save(); paint(); } })));
    ask.append(h("div", { class: "chk" }, h("p", { class: "prompt", text: q.prompt }), row));
    return row;
  });
  const out = h("div");
  const back = h("section", { class: "pre-back" }, h("h3", { text: `Back to your ${word.toLowerCase()} question${n > 1 ? "s" : ""}` }), out);
  const paint = () => {
    rows.forEach((row, i) => [...row.children].forEach((b, k) => { b.classList.toggle("sel", st.picks[i] === k); b.disabled = st.shown; }));
    out.innerHTML = "";
    if (!st.shown) return out.append(h("p", { class: "intro", text: "Once you have read the pages, check what you picked." }),
      h("button", { class: "btn primary", text: "See what the book says", onclick: () => { st.shown = true; save(); paint(); } }));
    p.pre.forEach((q, i) => out.append(h("div", { class: "chk" }, h("p", { class: "prompt", text: q.prompt }),
      h("p", { class: "tr-note", text: st.picks[i] == null ? "You left this one open." : st.picks[i] === q.correct ? "You picked the book\u2019s answer." : "You picked: " + q.options[st.picks[i]] + "." }),
      h("p", { class: "key", text: q.options[q.correct] }), h("blockquote", { class: "tr-rule", text: q.line }),
      h("div", { class: "src", text: "Handbook, " + p.point.head + " \u00b7 p. " + q.page }))));
  };
  paint();
  return { ask, back };
}

// Try it, then see the book: one call, then the course's note and his line.
function tryCard(c, key) {
  const st = Store.get(LESSON, "try/" + key, { pick: null });
  const art = h("article", { class: "lcard tcard" }, h("div", { class: "k" }, h("h3", { text: c.title }), hbPoint(c.point)),
    c.draft ? h("div", { class: "held draft-note", text: "Note for Av: draft. " + c.draft }) : null);
  const body = h("div", { class: "words" }, h("p", { class: "prompt", text: c.try.prompt }));
  const opts = h("div", { class: "opts" }), out = h("div");
  const paint = () => {
    opts.querySelectorAll(".btn").forEach((b, k) => { b.classList.remove("right", "wrong"); if (st.pick === null) return;
      if (k === c.try.correct) b.classList.add("right"); else if (k === st.pick) b.classList.add("wrong"); });
    out.innerHTML = "";
    if (st.pick === null) return;
    out.append(h("p", { class: "tr-note", text: c.note }), h("p", { class: "key", text: c.key }),
      h("div", { class: "src", text: "Handbook, " + c.hb + (c.page ? " \u00b7 p. " + c.page + ", the full passage" : "") }));
    Glossary.link(out);
  };
  c.try.options.forEach((o, k) => opts.append(h("button", { class: "btn pick", text: o, onclick: () => { if (st.pick !== null) return; st.pick = k; Store.set(LESSON, "try/" + key, st); paint(); } })));
  body.append(opts, out); art.append(body); paint();
  return art;
}

// Before and after (decision C, owner, 19 Oct): the same items on one skill,
// before the chapter and again after the test. The student's own record,
// not graded and never a claim about results.
function beforeAfter(p, when, onDone) {
  const ba = p.beforeAfter, st = Store.get(LESSON, "ba", { before: null, after: null });
  if (!ba) return null;
  const box = h("div", { class: "ba" });
  if (st[when] != null) {
    box.append(h("p", { class: "intro", text: when === "before" ? `Where you started: ${st.before} of ${ba.items.length}. You will meet the same ${ba.items.length} questions after the chapter test.` : `After the chapter: ${st.after} of ${ba.items.length}.` }));
    return box;
  }
  let k = 0, right = 0;
  const step = () => {
    box.innerHTML = "";
    if (k === ba.items.length) { st[when] = right; Store.set(LESSON, "ba", st); box.append(h("p", { class: "intro", text: `${right} of ${ba.items.length}. ` + (when === "before" ? "Kept as where you started. The same questions come back after the chapter test." : "") })); onDone && onDone(); return; }
    const it = ba.items[k];
    box.append(h("div", { class: "label", text: `${k + 1} of ${ba.items.length}` }));
    const q = h("div", { class: "chk" }, h("p", { class: "prompt", text: it.prompt }));
    Trainer.choice(q, Object.assign({}, it, { options: it.options.slice() }), (ok, sure, pick) => {
      right += ok ? 1 : 0;
      if (when === "after") q.append(whyBox({ why: it.why, whySource: it.src, explain: it.explain, wrong: it.wrong }, ok, undefined, pick));
      q.append(h("button", { class: "btn primary", text: k + 1 < ba.items.length ? "Next" : "Done", style: "margin-top:12px", onclick: () => { k++; step(); } }));
    });
    box.append(q);
  };
  step();
  return box;
}
function beforeAfterRecord() {
  const begin = L.parts.find(x => x.kind === "begin"), st = Store.get(LESSON, "ba", null);
  if (!begin || !begin.beforeAfter || !st || st.before == null) return null;
  const n = begin.beforeAfter.items.length;
  return h("div", { class: "card", style: "margin-top:28px" }, h("div", { class: "label", text: "Before and after \u00b7 " + begin.beforeAfter.skill }),
    h("p", {}, h("b", { text: "Before the chapter: " }), `${st.before} of ${n}`),
    h("p", {}, h("b", { text: "After the test: " }), st.after != null ? `${st.after} of ${n}` : "not yet"),
    h("p", { class: "intro", text: "The same questions both times." }));
}

// Where you stand (22 Oct): three habits rated as the student is today and
// one sentence to finish, in Before You Begin; again after the chapter test
// with the first answers beside. The Workbook's return to Before You Begin,
// with the course's own items. Not graded, no right answer shown.
function stand(p, when) {
  const sd = p.stand, st = Store.get(LESSON, "stand", { first: null, again: null });
  const cur = st[when] || { rates: sd.rates.map(() => null), finish: "" };
  const save = () => { st[when] = cur; Store.set(LESSON, "stand", st); };
  const box = h("div", { class: "stand" });
  sd.rates.forEach((r, i) => {
    const row = h("div", { class: "opts stand-scale" });
    const paint = () => row.querySelectorAll(".btn").forEach((b, k) => b.classList.toggle("sel", cur.rates[i] === k));
    sd.scale.forEach((w, k) => row.append(h("button", { class: "btn pick", text: w, onclick: () => { cur.rates[i] = k; save(); paint(); } })));
    paint();
    const before = when === "again" && st.first && st.first.rates[i] != null ? h("p", { class: "intro stand-was", text: "Before the chapter: " + sd.scale[st.first.rates[i]] }) : null;
    box.append(h("div", { class: "chk" }, h("p", { class: "prompt", text: r }), before, row));
  });
  const ta = h("textarea", { class: "stand-finish", rows: 2, placeholder: "Finish it in your own words" });
  ta.value = cur.finish || "";
  ta.addEventListener("input", () => { cur.finish = ta.value; save(); });
  const was = when === "again" && st.first && st.first.finish ? h("p", { class: "intro stand-was", text: "Before the chapter: " + sd.finish + " " + st.first.finish }) : null;
  box.append(h("div", { class: "chk" }, h("p", { class: "prompt", text: sd.finish + " …" }), was, ta));
  return box;
}
function standStep(host, done) {
  const begin = L.parts.find(x => x.kind === "begin"), st = Store.get(LESSON, "stand", null);
  if (!begin || !begin.stand || !st || !st.first || st.again) return done();
  host.innerHTML = "";
  host.append(h("div", { class: "label", text: "Where you stand, again" }),
    h("p", { class: "intro", text: "The same three habits and the same sentence from Before You Begin. Your first answers are under each one. Not graded." }),
    stand(begin, "again"),
    h("button", { class: "btn primary", text: "See the test result", style: "margin-top:18px", onclick: done }));
}
function standRecord() {
  const begin = L.parts.find(x => x.kind === "begin"), st = Store.get(LESSON, "stand", null);
  if (!begin || !begin.stand || !st || !st.first) return null;
  const sd = begin.stand, w = (s, i) => s && s.rates[i] != null ? sd.scale[s.rates[i]] : "not answered";
  return h("div", { class: "card", style: "margin-top:28px" }, h("div", { class: "label", text: "Where you stand" }),
    h("table", { class: "stand-table" }, h("tr", {}, h("th", { text: "" }), h("th", { text: "Before" }), h("th", { text: "After" })),
      sd.rates.map((r, i) => h("tr", {}, h("td", { text: r }), h("td", { text: w(st.first, i) }), h("td", { text: w(st.again, i) })))),
    h("p", {}, h("b", { text: sd.finish + " … " })),
    h("p", {}, h("b", { text: "Before: " }), st.first.finish || "not answered"),
    h("p", {}, h("b", { text: "After: " }), st.again ? st.again.finish || "not answered" : "not yet"),
    h("p", { class: "intro", text: "Your answers, kept on this device. Not graded." }));
}

// ---------------------------------------------------------------- pager
// A part shown a page at a time, Previous and Next (Av, 2 Nov). The strip
// at the top names every page and jumps to any of them; Continue to the
// next part waits on the last page. The page is remembered per part.
function pager(box, pages, id, gate) {
  const key = "page/" + id;
  const strip = h("ol", { class: "pager-strip", "aria-label": "Pages in this part" });
  const body = h("div", { class: "pager-body" });
  box.append(strip, body);
  let at = 0;
  const paint = () => {
    strip.innerHTML = ""; body.innerHTML = "";
    pages.forEach((pg, k) => {
      strip.append(h("li", { class: k === at ? "on" : k < at ? "past" : "" },
        h("button", { type: "button", "aria-current": k === at ? "step" : null, onclick: () => P.go(k) },
          h("span", { class: "n", text: String(k + 1) }), h("span", { text: pg.name }))));
      const page = h("section", { class: "pager-page", "data-page": pg.name }, pg.els.filter(Boolean));
      page.hidden = k !== at;
      body.append(page);
    });
    Video.stopHidden && Video.stopHidden();
    P.onChange && P.onChange();
  };
  const P = {
    at: () => at, n: () => pages.length, name: k => pages[k] && pages[k].name, onChange: null,
    go: k => {
      if (k < 0 || k >= pages.length) return;
      const moved = k !== at; at = k; Store.set(LESSON, key, at); paint();
      if (moved) toStart();
    },
    drop: k => { pages.splice(k, 1); at = Math.min(Math.max(0, at - (k < at ? 1 : 0)), pages.length - 1); paint(); }
  };
  gate.pager = P;
  at = Math.min(Store.get(LESSON, key, 0), pages.length - 1);
  paint();
  return P;
}

// ---------------------------------------------------------------- renderers
const RENDER = {
  course: p => h("div", {}, blocks(p.blocks), p.note ? h("div", { class: "card held", text: "Note for Av: " + p.note }) : null),

  reading: p => h("div", {},
    p.voice ? h("div", { class: "voice" }, h("span", { class: "dot", text: "▶" }), h("span", { class: "label", text: "Voice-over · recording pending" })) : null,
    blocks(p.blocks)),

  held: p => h("div", { class: "card held" }, h("div", { class: "label", text: "Held for owner decision" }), h("p", { text: p.reason })),

  planned: p => h("div", {}, h("p", { class: "intro", text: p.intro }), plannedNote(p)),

  recap: p => h("div", { class: "reading" },
    p.lines ? [h("p", { text: p.lines[0] }),
      h("ol", {}, p.lines.slice(1, -1).map(l => h("li", { text: l.replace(/^\d+\.\s*/, "") }))),
      h("p", { class: "intro", text: p.lines[p.lines.length - 1] })] : null,
    p.summary ? h("div", {}, h("h3", { text: "Summary" }), h("div", { class: "src label", text: p.summarySource, style: "color:var(--dim);margin:-8px 0 12px" }), p.summary.map(t => h("p", { text: t }))) : null,
    p.takeaways ? h("div", {}, h("h3", { text: "Key Takeaways" }), h("div", { class: "src label", text: p.takeawaysSource, style: "color:var(--dim);margin:-8px 0 12px" }),
      h("ol", {}, p.takeaways.map(t => h("li", { text: t })))) : null,
    // Going deeper: what the books hold beyond this chapter (owner, 18 Oct).
    p.deeper ? h("div", { class: "card deeper" }, h("div", { class: "label", text: "Going deeper" }), h("p", { class: "intro", text: p.deeper.intro }),
      h("ul", {}, p.deeper.items.map(t => h("li", { text: t })))) : null,
    // Read next: the HB pages before the next chapter (owner, 18 Oct).
    p.next ? h("div", { class: "card deeper" }, h("div", { class: "label", text: "Read next" }), h("ul", {}, p.next.map(t => h("li", { text: t })))) : null),

  // Learn: watch first, then the try cards and the checks. The reading cards
  // (his verbatim lines) fold into "Read it" under the video.
  // Key terms the principle teaches close the segment.
  segment: (p, gate) => {
    const box = h("div");
    const tries = p.cards.some(c => c.try);
    const cards = h("div", { class: "cards" }, p.cards.map((c, k) => c.try ? tryCard(c, p.id + "/" + k) : h("article", { class: "lcard" },
      h("div", { class: "k" }, h("h3", { text: c.title }), hbPoint(c.point)),
      h("div", { class: "words" }, c.lines.map(l => h("p", { text: l })), c.ol ? h("ol", {}, c.ol.map(x => h("li", { text: x }))) : null, (c.after || []).map(l => h("p", { text: l }))),
      c.key ? h("p", { class: "key", text: c.key }) : null,
      h("div", { class: "src", text: "Handbook, " + c.hb + (c.page ? " \u00b7 p. " + c.page : "") }))));
    // The visual sits in its card, as before; the video carries it on top.
    if (p.visual) cards.children[Math.min(p.visual.at ?? p.cards.length - 1, p.cards.length - 1)].append(visual(p.visual));
    // Decision A (owner, 19 Oct): where a Read it card is cut, the student
    // makes the call first and the book's line lands after. Open, not folded.
    const read = tries
      ? h("section", { class: "try-it" }, hbPoint(p.point, true), h("h3", { text: "Try it, then see the book" }),
          h("p", { class: "intro", text: "Answer before you read on. Then the explanation, one line in his words, and the page it is on." }), cards)
      : h("details", { class: "read-it" }, h("summary", {}, h("span", { text: "Read it" }), h("span", { class: "dim", text: ` \u00b7 ${p.cards.length} cards, his words` })), cards);
    if (tries) setTimeout(() => Glossary.link(cards));
    else read.addEventListener("toggle", () => { if (read.open) Glossary.link(cards); });
    const checks = h("section", { class: "checks" }, h("h3", { text: "Check yourself" }),
      h("p", { class: "intro", text: "Answer from memory. The explanation follows, with the Handbook page." }));
    const items = p.checks.map((c, k) => CHECK[c.type](c, p.id + "/" + k, () => gate.refresh && gate.refresh(), p.cards));
    checks.append(...items);
    const watch = h("section", { class: "watch" });
    Video.load("").then(V => {
      const spec = (V[LESSON] || {})[p.id];
      // The time-based video (Av, 2 Nov: "update the course with the updated
      // video"): it replaces the scene player and its step-through for this
      // part. Script: the companion draft, waiting on Av's review.
      // P1 joins it (Av, 3 Nov), voiced by Av's take of the same script.
      const pv = LESSON === "ch01" && ({ p1: window.buildP1, p3: window.buildP3 })[p.id];
      if (pv) {
        watch.append(h("span", { class: "label", text: "Watch \u00b7 about 2 min" }));
        const store = { get: k => Store.get(LESSON, k, { pick: null }), set: (k, v) => Store.set(LESSON, k, v) };
        pv(watch, "", { asks: spec && spec.asks, take: spec && spec.take, store }).catch(e => { watch.append(h("p", { text: "The video could not load." })); console.error(e); });
      }
      else if (spec && spec.scriptOnly) { watch.append(scriptOnly(spec)); if (!tries) read.open = true; }
      else if (spec) {
        watch.append(h("span", { class: "label", text: "Watch \u00b7 about " + Math.max(1, Math.round((spec.audio && spec.audio.length || spec.cues.reduce((n, c) => n + c.say.split(/\s+/).length, 0) / 2.6) / 60)) + " min" }));
        Video.mount(watch, spec, p.visual, "", { lesson: LESSON });
        const st = stepThrough(spec, p.visual);
        if (st) watch.after(st);
      }
      else if (!tries) read.open = true;
    });
    // One line in his words beside the video, with its page (owner, 18 Oct).
    const boss = p.boss ? h("figure", { class: "boss-words" }, h("div", { class: "label", text: "In the boss\u2019s words" }),
      h("blockquote", { text: p.boss.line }), h("figcaption", { class: "src", text: p.source + (p.boss.page ? " \u00b7 p. " + p.boss.page : "") })) : null;
    // The video opens every segment; the script is the core of the lesson
    // (Av, 19 Oct). Step through it, then the try cards and the checks.
    // Paged (Av, 2 Nov, option 1A): one thing finished, then the next.
    // Watch, then Try it (or Read it), then Check yourself, then Key terms.
    const kt = keyTerms(p.terms);
    const pre = p.pre ? preQuestions(p) : null;
    const pages = [
      { name: "Watch", els: [watch, boss] },
      pre ? { name: "Before you read", els: [pre.ask] } : null,
      { name: tries ? "Try it" : "Read it", els: [read, LESSON === "ch01" && p.id === "p4" ? payBox(false) : null, ...extras(p.extras), pre && pre.back] },
      { name: "Check yourself", els: [checks] },
      kt ? { name: "Key terms", els: [kt] } : null].filter(Boolean);
    pager(box, pages, p.id, gate);
    // No video and no line in his words: the Watch page has nothing on it.
    Video.load("").then(() => { if (!watch.children.length && !boss) gate.pager.drop(0); });
    gate.check = () => ({ ok: items.every(x => x.done()), why: "Answer every check to continue.", page: pages.findIndex(pg => pg.name === "Check yourself") });
    return box;
  },

  // The skills this chapter builds, and one gut call made before any
  // teaching. It comes back at the end of the chapter test. Not graded.
  begin: (p, gate) => {
    const st = Store.get(LESSON, "gut", { first: null, again: null });
    const label = t => h("h3", { class: "label begin-h", text: t });
    // Fuller, after the Workbook's Before You Begin without its exercises (owner, 18 Oct).
    // Paged (Av, 2 Nov): the chapter, then the warm-up, then what to have
    // ready, then where you start, then the gut call.
    const out = h("div", { class: "begin" });
    const rv = reviewDue(); if (rv) out.append(rv);
    const warm = [checkIn(p),
      // Retrieval before new material: three from the chapter before.
      p.warm ? [h("h3", { class: "label begin-h", text: "Warm-up from " + p.warm.from }),
        h("p", { class: "intro", text: "Three questions from last time, from memory. Not graded." }),
        h("div", {}, Trainer.draw(LESSON + "-warm", p.warm.pool, p.warm.count).map(it => poolItem(it, "Handbook, " + p.warm.from)))] : null].flat(2).filter(Boolean);
    const ready = [
      p.terms ? [label("Key terms you will meet"), h("p", { class: "begin-terms" }, p.terms.flatMap((k, i) => {
        const t = (L.glossary || {})[k];
        return t ? [i ? ", " : "", h("span", { class: "term", "data-term": k, tabindex: 0, text: t.term })] : [];
      })), h("p", { class: "intro", text: "Hover or tap a term for its definition." })] : null,
      p.open ? [label("Have open"), h("ul", { class: "begin-open" }, p.open.map(t => h("li", { text: t })))] : null].flat(2).filter(Boolean);
    const start = [
      p.beforeAfter ? [label("Where you start \u00b7 " + p.beforeAfter.skill),
        h("p", { class: "intro", text: `${p.beforeAfter.items.length} questions, not graded. The same ones come back after the chapter test, so you can see what changed.` }),
        beforeAfter(p, "before")] : null,
      p.stand ? [label("Where you stand"),
        h("p", { class: "intro", text: "Three habits and one sentence, as you are today. Not graded, and there is no right answer here. They come back after the chapter test, beside what you answer then." }),
        stand(p, "first")] : null].flat(2).filter(Boolean);
    const gutPage = [label("Your gut call"),
      h("p", { class: "intro", text: "Answer before you learn anything. No right or wrong yet: you will meet this again at the end of the chapter test." })];
    const pages = [
      { name: "This chapter", els: [
        p.frame ? h("p", { class: "begin-frame", text: p.frame }) : null,
        p.why ? h("figure", { class: "boss-words" }, h("div", { class: "label", text: "Why it matters" }), h("blockquote", { text: p.why.line }),
          h("figcaption", { class: "src", text: p.why.source })) : null,
        p.answers ? [label("This chapter answers"), h("ol", { class: "skills" }, p.answers.map(t => h("li", { text: t })))] : null,
        label("In this chapter you learn and practice"),
        h("ol", { class: "skills" }, p.skills.map(t => h("li", { text: t })))].flat().filter(Boolean) },
      warm.length ? { name: "Warm-up", els: warm } : null,
      ready.length ? { name: "Have ready", els: ready } : null,
      start.length ? { name: "Where you start", els: start } : null,
      { name: "Gut call", els: gutPage }].filter(Boolean);
    const q = h("div", { class: "chk" }, h("p", { class: "prompt", text: p.gut.prompt }));
    const row = h("div", { class: "opts" });
    const paint = () => row.querySelectorAll(".btn").forEach((b, k) => b.classList.toggle("sel", p.gut.options[k] === st.first));
    p.gut.options.forEach(o => row.append(h("button", { class: "btn pick", text: o, onclick: () => { st.first = o; Store.set(LESSON, "gut", st); paint(); gate.refresh && gate.refresh(); } })));
    q.append(row); gutPage.push(q); paint();
    pager(out, pages, p.id, gate);
    gate.check = () => ({ ok: st.first != null, why: "Make your gut call to continue." });
    return out;
  },

  // Practice: our own exercises, worked freely. Feedback teaches; nothing here is graded.
  // Every exercise names its category, the trainer's four (owner, 18 Oct).
  practice: p => h("div", {}, p.exercises.map(x => h("section", { class: "exercise" },
    h("div", { class: "ex-head" }, h("h3", { text: x.title }), levelMark(x.level)),
    x.cat ? h("div", { class: "label ex-cat", text: CATS[x.cat] }) : null,
    h("p", { class: "intro", text: x.intro }),
    x.kind === "sort" ? sortIt(x) : x.kind === "replay" ? replay(x) : x.kind === "contrast" ? contrast(x) : x.kind === "fourbox" ? fourBox(x) : x.kind === "sampler" ? sampler(x) : x.kind === "feed" ? feed(x) : x.kind === "feeling" ? findFeeling(x) : x.kind === "planned" ? plannedNote(x) : x.id === "planner" ? planner(x) : poolRound(x)))),

  // The chapter test: Recall, then Apply, then Judge. Every attempt draws new items.
  test: (p, gate) => {
    const host = h("div");
    testHome(host, p);
    gate.check = () => { if (gate.steps) return { ok: false, why: "Finish the steps above to continue." }; const t = Store.get(LESSON, "test", null); return { ok: !!t && t.answers.every(a => a != null), why: "Finish the test to continue." }; };
    return host;
  },

  // The Personal rules card: the module's four Commitments on one card, to
  // print or keep. Not graded (owner, 17 Oct: personal rules card at module end).
  rulescard: p => {
    const { card, any } = PreTrade.sheet(Object.assign({ module: L.module }, p));
    return h("div", {}, h("p", { class: "intro", text: "Keep this open when you trade for real. It is also on the course page, any time." }), card,
      any ? h("button", { class: "btn", text: "Print my pre-trade page", onclick: () => print() }) : null);
  },

  // Commitment: one rule and one if-then, for the module's Personal rules card.
  rule: (p, gate) => {
    const st = Store.get(LESSON, "rule", { pick: null, own: "", ifx: "", then: "" });
    const save = () => { Store.set(LESSON, "rule", st); Store.set("rules-card", LESSON, st.pick != null || st.own.trim() ? { rule: st.own.trim() || p.rules[st.pick], ifx: st.ifx, then: st.then } : null); gate.refresh && gate.refresh(); };
    const out = h("div", {}, h("div", { class: "card setup" }, h("p", { text: p.intro, style: "margin:0" })));
    const row = h("div", { class: "opts" });
    const paint = () => row.querySelectorAll(".btn").forEach((b, k) => b.classList.toggle("sel", k === st.pick && !st.own.trim()));
    p.rules.forEach((r, k) => row.append(h("button", { class: "btn pick", text: r, onclick: () => { st.pick = k; st.own = ""; own.value = ""; save(); paint(); } })));
    const own = h("textarea", { rows: 2, "aria-label": "Your rule, in your own words" }); own.value = st.own;
    own.addEventListener("input", () => { st.own = own.value; save(); paint(); });
    const field = (label, k) => { const el = h("input", { type: "text", "aria-label": label }); el.value = st[k]; el.addEventListener("input", () => { st[k] = el.value; save(); }); return h("div", {}, h("label", { text: label }), el); };
    out.append(h("div", { class: "q" }, h("p", { class: "prompt", text: "Your rule" }), h("p", { class: "src label", text: p.ruleSource }), row,
      h("p", { class: "intro", text: "Or in your own words:", style: "margin:14px 0 6px" }), own));
    out.append(h("div", { class: "q" }, h("p", { class: "prompt", text: "When it will be tested" }), h("div", { class: "ifthen" }, field("If", "ifx"), field("then", "then"))));
    paint();
    gate.check = () => ({ ok: (st.pick != null || !!st.own.trim()) && !!st.ifx.trim() && !!st.then.trim(), why: "Pick or write a rule, and fill in the if-then." });
    return out;
  },

  // A short run of trainer drills on what this chapter teaches.
  drill: (p, gate) => {
    const host = h("div", { class: "lesson-drill" });
    Trainer.ready.then(() => {
      const list = p.drills.map(Trainer.drill).filter(Boolean);
      host.append(h("div", {},
        h("p", { class: "intro", text: `${list.length} short drills: ${list.map(d => d.title).join(", ")}. A round passes at 80% or better: ${list.map(d => `${Math.ceil(d.count * Trainer.GATE)} of ${d.count}`).join(", ")}. Speed counts once it passes.` }),
        h("button", { class: "btn primary", text: "Start the drill", onclick: () => Trainer.play(host, list[0], { queue: list.slice(1) }) })));
    });
    gate.check = () => ({ ok: true });
    return host;
  },

  questions: (p, gate) => {
    const group = questionGroup(p.items, gate, { group: p.id, noAnswers: p.noAnswers, answerLabel: p.answerLabel });
    if (p.id === "vocab") termDiagrams(group, p.items);
    if (!p.noAnswers) gate.check = () => ({ ok: group.revealed(), why: "Write every answer, then check them." });
    return h("div", {}, p.intro ? h("p", { class: "intro", text: p.intro }) : null, group, p.close ? h("p", { class: "intro", text: p.close }) : null);
  },

  "chart-app": (p, gate) => {
    const out = h("div");
    out.append(h("p", { class: "intro", text: p.note }));
    out.append(h("div", { class: "card setup" }, h("div", { class: "label", text: "Setup" }), h("p", { text: p.setup, style: "margin:6px 0 0" })));

    // The chart, redrawn from measured data. Checking Application 1 draws the
    // Appendix C annotations on one by one. The book's own image stays one
    // click away.
    const cap = h("figcaption", { text: "Redrawn from the Workbook chart. Prices are measured from the book image, not market data." });
    const host = h("div");
    const bookImg = h("img", { src: media(p.answerChart.src), alt: p.answerChart.alt, style: "display:none;width:100%;height:auto;border-radius:4px;margin-top:8px" });
    const toggle = h("button", { class: "btn pick", text: "Show the book's annotated chart", style: "display:none;margin-top:8px" });
    toggle.addEventListener("click", () => { const on = bookImg.style.display === "none"; bookImg.style.display = on ? "block" : "none"; toggle.textContent = on ? "Hide the book's chart" : "Show the book's annotated chart"; });
    const fig = h("figure", { class: "chart pinned" }, host, cap, toggle, bookImg);
    let chart, shown = false, chartData = null;
    const draw = () => {
      if (!chart || shown) return;
      shown = true;
      annotate(chart, p.annotate || []);
      cap.textContent = "Annotations from Appendix C. Prices measured from the book image, not market data.";
      toggle.style.display = "";
    };
    // A small chart under each answer that refers to something on the chart.
    const answerCharts = groupBox => {
      if (!chartData || !p.answerCharts) return;
      groupBox.querySelectorAll(".q").forEach(q => {
        const id = q.dataset.item, spec = p.answerCharts[id], ans = q.querySelector(".answer");
        if (!spec || !ans || ans.querySelector(".ans-chart")) return;
        const box = h("div", { class: "ans-chart" });
        ans.insertBefore(box, ans.querySelector(".grade"));
        const c = PCChart.create(box, chartData, { theme: "book", height: 560, compact: true, label: "Chart for this answer" }).shown();
        annotate(c, spec, 700);
      });
    };
    PCChart.load(p.chartData).then(d => {
      chartData = d;
      chart = PCChart.create(host, d, { theme: "book", label: p.chart.alt }).build();
      if (Store.get(LESSON, "checked/" + p.id + "/0", false)) draw();
      document.querySelectorAll(".qcol section").forEach(answerCharts);
    });
    const revealChart = draw;
    const qcol = h("div", { class: "qcol" });
    out.append(h("div", { class: "chart-grid" }, fig, qcol));

    const groups = [];
    p.applications.forEach((app, k) => {
      const sec = h("section", { style: "margin-top:28px" }, h("h3", { class: "label", text: app.title, style: "color:var(--ink);font-size:13px" }), h("p", { class: "intro", text: app.intro }));
      if (app.quick) {
        const qk = "quick/" + p.id + k;
        const st = Store.get(LESSON, qk, {});
        const q = h("div", { class: "quick card" }, h("div", { class: "label", text: "Quick read · checked against Appendix C" }));
        app.quick.forEach(item => {
          const row = h("div", { class: "row" }, h("span", { text: item.prompt }));
          item.options.forEach(opt => {
            const b = h("button", { class: "btn pick", text: opt });
            const paint = () => {
              row.querySelectorAll(".btn").forEach(x => x.classList.remove("right", "wrong"));
              if (st[item.id]) {
                const sel = [...row.querySelectorAll(".btn")].find(x => x.textContent === st[item.id]);
                sel && sel.classList.add(st[item.id] === item.correct ? "right" : "wrong");
              }
            };
            b.addEventListener("click", () => { st[item.id] = opt; Store.set(LESSON, qk, st); paint(); });
            row.append(b);
            setTimeout(paint);
          });
          q.append(row);
        });
        sec.append(q);
      }
      const decision = app.decision;
      const items = app.items;
      const group = questionGroup(items, gate, {
        group: p.id + "/" + k, nums: i => (items[i].id.match(/q(\d+)$/) ? (k === 1 ? `${i + 1}` : "abcd"[i]) : ""),
        checkLabel: "Check " + app.title.split(":")[0],
        onReveal: () => {
          if (k === 0) revealChart();
          if (k === 2 && !qcol.querySelector(".headline")) qcol.append(h("div", { class: "headline", text: p.headline }));
          setTimeout(() => answerCharts(sec));
        },
      });
      if (decision) {
        const first = group.querySelector(".q textarea");
        const pickKey = "pick/" + p.id;
        const row = h("div", { class: "grade" }, decision.options.map(o => {
          const b = h("button", { class: "btn pick", text: o });
          b.addEventListener("click", () => {
            first.value = o; first.dispatchEvent(new Event("input", { bubbles: true }));
            row.querySelectorAll(".btn").forEach(x => x.classList.toggle("sel", x === b));
            Store.set(LESSON, pickKey, o);
          });
          if (Store.get(LESSON, pickKey) === o) b.classList.add("sel");
          return b;
        }));
        first.style.display = "none";
        first.parentNode.insertBefore(row, first);
      }
      groups.push(group);
      sec.append(group);
      qcol.append(sec);
    });
    gate.check = () => ({ ok: groups.every(g => g.revealed()), why: "Work all three Applications, then check each." });
    return out;
  },

  scenarios: (p, gate) => {
    const out = h("div"), groups = [];
    p.scenarios.forEach((s, k) => {
      const g = questionGroup(s.items, gate, { group: p.id + "/" + k, nums: i => s.items.length > 1 ? "abcd"[i] : "" });
      groups.push(g);
      out.append(h("section", { style: "margin-top:20px" },
        h("h3", { class: "label", text: s.title, style: "color:var(--ink);font-size:13px" }),
        h("div", { class: "card setup" }, s.setup.map(x => h("p", { text: x, style: "margin:0 0 .6em" }))), g));
    });
    gate.check = () => ({ ok: groups.every(g => g.revealed()), why: "Work both scenarios, then check each." });
    return out;
  },

  audit: (p, gate) => {
    const key = "audit";
    const st = Store.get(LESSON, key, { rows: Array.from({ length: 10 }, () => [false, false, false]), note: "" });
    const out = h("div", { class: "reading" });
    out.append(h("p", { class: "intro", text: p.lines[0] }), h("p", { text: p.lines[1] }));
    out.append(h("ol", {}, p.criteria.map(c => h("li", { text: c }))));
    const tally = h("span", { class: "tally" });
    const rub = h("div", { class: "rubric" }, h("div", { class: "label", text: "Self-evaluation rubric" }), p.rubric.map(r => h("p", { text: r })));
    const paint = () => {
      const n = st.rows.filter(r => r.every(Boolean)).length;
      tally.textContent = `${n} of 10`;
      const ps = rub.querySelectorAll("p");
      const hit = n >= 9 ? 0 : n >= 5 ? 1 : 2;
      ps.forEach((x, i) => x.classList.toggle("hit", i === hit && st.rows.some(r => r.some(Boolean))));
    };
    const table = h("table", { class: "audit" },
      h("thead", {}, h("tr", {}, h("th", { text: "Trade" }), p.criteria.map((c, i) => h("th", { title: c, text: `${i + 1}` })))),
      h("tbody", {}, st.rows.map((row, r) => h("tr", {}, h("td", { text: `Trade ${r + 1}` }),
        row.map((v, c) => { const cb = h("input", { type: "checkbox", "aria-label": `Trade ${r + 1}, question ${c + 1}` }); cb.checked = v; cb.addEventListener("change", () => { st.rows[r][c] = cb.checked; Store.set(LESSON, key, st); paint(); gate.refresh && gate.refresh(); }); return h("td", {}, cb); })))));
    out.append(table, h("p", {}, h("span", { class: "label", text: "Yes to all three: " }), tally), h("p", { text: p.lines[5] }));
    out.append(h("p", { class: "intro", text: p.lines[6] }), h("p", { text: p.lines[7] }));
    const ta = h("textarea", { "aria-label": "Fewer than ten trades", placeholder: "Write here" });
    ta.value = st.note;
    ta.addEventListener("input", () => { st.note = ta.value; Store.set(LESSON, key, st); gate.refresh(); });
    out.append(ta, rub, ...p.after.map(a => h("p", { class: "intro", text: a })));
    paint();
    gate.check = () => ({ ok: st.rows.some(r => r.some(Boolean)) || st.note.trim().length > 0, why: "Audit your trades, or write about the last trade you considered." });
    return out;
  },

  return: (p, gate) => {
    const src = L.parts.find(x => x.id === p.from);
    const then = i => (Store.get(LESSON, "q/" + src.items[i].id, { text: "" }).text || "(not answered)");
    const key = "q/return-rewrite";
    const st = Store.get(LESSON, key, { text: "" });
    const ta = h("textarea", { "aria-label": "Rewrite" });
    ta.value = st.text;
    ta.addEventListener("input", () => { st.text = ta.value; Store.set(LESSON, key, st); gate.refresh(); });
    gate.check = () => ({ ok: st.text.trim().length > 0, why: "Rewrite the sentence first." });
    return h("div", { class: "reading" },
      h("p", { class: "intro", text: p.lines[0] }),
      h("p", { text: p.lines[1] }), h("div", { class: "compare" }, h("div", { class: "then", text: then(0) })),
      h("p", { text: p.lines[2], style: "margin-top:1em" }),
      h("div", { class: "compare" },
        h("div", {}, h("div", { class: "label", text: "Before the chapter" }), h("div", { class: "then", text: then(2) })),
        h("div", {}, h("div", { class: "label", text: p.lines[3] + " " + p.lines[4] }), ta)),
      h("p", { class: "intro", text: p.lines[5], style: "margin-top:1em" }));
  },

  commit: (p, gate) => {
    const key = "commit";
    const st = Store.get(LESSON, key, { fields: ["", "", "", ""], gain: "", loss: "" });
    const out = h("div", {}, h("div", { class: "card setup" }, h("p", { text: p.intro, style: "margin:0" })));
    p.fields.forEach((f, i) => {
      const el = i === 0 ? h("input", { type: "text" }) : h("textarea", { rows: 2 });
      el.value = st.fields[i];
      el.setAttribute("aria-label", f);
      el.addEventListener("input", () => { st.fields[i] = el.value; Store.set(LESSON, key, st); gate.refresh(); });
      out.append(h("div", { class: "q" }, h("p", { class: "prompt", text: f }), el));
    });
    const gain = h("input", { type: "number", min: 0, step: "0.01", inputmode: "decimal" });
    const loss = h("input", { type: "number", min: 0, step: "0.01", inputmode: "decimal" });
    gain.value = st.gain; loss.value = st.loss;
    const rv = h("div", { class: "rval", text: "–" });
    const stop = h("p", { class: "rstop", text: p.rStop });
    const calc = () => {
      st.gain = gain.value; st.loss = loss.value; Store.set(LESSON, key, st);
      const g = parseFloat(gain.value), l = parseFloat(loss.value);
      const r = g > 0 && l > 0 ? g / l : NaN;
      rv.textContent = isNaN(r) ? "–" : r.toFixed(2);
      stop.style.display = !isNaN(r) && r < 2 ? "" : "none";
      gate.refresh && gate.refresh();
    };
    gain.addEventListener("input", calc); loss.addEventListener("input", calc);
    out.append(h("div", { class: "q" },
      h("p", { class: "prompt", text: p.rLine }),
      h("div", { class: "rcalc" },
        h("div", {}, h("label", { text: "Estimated gain ($)" }), gain),
        h("div", {}, h("label", { text: "Estimated loss ($)" }), loss),
        h("div", {}, h("label", { text: "R-Value" }), rv)),
      stop));
    out.append(h("p", { class: "intro", text: p.close }));
    calc();
    gate.check = () => ({ ok: st.fields.every(f => f.trim()) && parseFloat(st.gain) > 0 && parseFloat(st.loss) > 0, why: "Every line. If you cannot complete all five, do not take the trade." });
    return out;
  },

  sign: (p, gate) => {
    const key = "signature";
    const st = Store.get(LESSON, key, { name: "", date: null });
    const out = h("div", { class: "sign reading" });
    out.append(h("p", { text: p.lines[0] }), h("p", { class: "intro", text: p.lines[1] }));
    out.append(h("ul", {}, p.lines.slice(2, -1).map(l => h("li", { text: l }))));
    out.append(h("p", { text: p.lines[p.lines.length - 1], style: "font-weight:600" }));
    const box = h("div", { class: "card" });
    let paint = () => {
      box.innerHTML = "";
      if (st.date) {
        const d = new Date(st.date), back = new Date(d.getTime() + 90 * 864e5);
        const fmt = x => x.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
        const short = d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
        const stamp = h("div", { class: "stamp-box small" }); stamp.append(Stamps.make({ top: "TRADER COMMITMENT", bottom: "SIGNED \u00B7 " + short, small: "DAY", pair: ["T", "C"], num: "1" }));
        box.append(h("div", { class: "signed-row" }, h("div", {}, h("div", { class: "label", text: "Signed" }), h("div", { class: "signed", text: st.name }), h("p", { text: fmt(d) }),
          h("p", { class: "intro", text: `${p.resign} (${fmt(back)})` })), stamp));
      } else {
        const name = h("input", { type: "text", placeholder: "Type your full name", "aria-label": "Name" });
        const btn = h("button", { class: "btn primary", text: "Sign", disabled: true });
        name.addEventListener("input", () => { btn.disabled = !name.value.trim(); });
        btn.addEventListener("click", () => { st.name = name.value.trim(); st.date = new Date().toISOString(); Store.set(LESSON, key, st); paint(); gate.refresh(); });
        box.append(h("div", { class: "label", text: "Signed" }), name, h("div", { class: "grade" }, btn));
      }
    };
    // Your practice days (Av, 4 Nov): after the signature, the same plan
    // the app welcome sets. Optional; the gate stays on the signature.
    const planBox = h("div", { class: "card plan-card" });
    const planPaint = (open) => {
      planBox.innerHTML = ""; planBox.hidden = !st.date || typeof Plan === "undefined";
      if (planBox.hidden) return;
      planBox.append(h("div", { class: "label", text: "Your practice days" }));
      const line = Plan.line();
      if (line && !open) {
        const change = h("a", { href: "#", text: "Change" });
        change.addEventListener("click", e => { e.preventDefault(); planPaint(true); });
        line.append(change); planBox.append(line);
      } else if (!open && Store.get(LESSON, "planLater", false)) {
        const set = h("a", { href: "#", text: "Set your practice days" });
        set.addEventListener("click", e => { e.preventDefault(); planPaint(true); });
        planBox.append(h("p", {}, set));
      } else {
        planBox.append(h("p", { class: "intro", text: "The rules above are how you trade. This is when you train. Pick your days, the part of the day, and the least you will do on a bad one." }),
          Plan.form(() => planPaint(false), { later: "Later", onLater: () => { Store.set(LESSON, "planLater", true); planPaint(false); } }));
      }
    };
    const paint0 = paint;
    paint = () => { paint0(); planPaint(false); };
    paint();
    out.append(box, planBox);
    gate.check = () => ({ ok: !!st.date, why: "Sign to continue." });
    return out;
  },
};

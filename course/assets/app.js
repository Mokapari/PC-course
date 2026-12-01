// PC The Drills: the phone app shell. The Drills tab follows the course's
// modules (Av, 6 Nov): Module 1 is free, the rest open with the paid modules.
// A module lists its drills; a tap runs the course's own trainer
// (Trainer.play). Rounds, bests and stamps are the app's own, kept apart from
// the course (Av, 6 Nov). Today sits on top: what is due, then a mixed round,
// most of it from Training (training.js), the repeatable practice.

const App = (() => {
  Trainer.scope("drills-app/");
  const view = document.getElementById("view"), tabs = document.getElementById("tabs");
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const secs = ms => Trainer.secs(ms);
  // One list, the modules (Av, 6 Nov). Module 6 has no drills yet, so it does not show.
  const MODULES = [1, 2, 3, 4, 5, 6].map(n => ({ id: "m" + n, n, short: "MODULE " + n, small: "MODULE", code: "M" + n }));
  const LISTS = MODULES;
    let titles = {}, ALL = [];
  // Bots or algos? has no chart, so in the app it sits with the terms (Av, 1
  // and 6 Nov: Charting is charting exercises only). The course is unchanged.
  const catOf = d => d.id === "botalgo" ? "terms" : d.cat;
  const inSection = id => ALL.filter(d => "m" + d.module === id);
  const liveModules = () => MODULES.filter(m => inSection(m.id).length);
  const best = d => Trainer.state(d.module).best[d.id];
  const passed = d => { const b = best(d); return !!(b && b.time != null); };

  // Stamps (Av, 3 Nov): a grade stamp on every finished round, a section
  // stamp when every drill in a section has passed, the trainer's Module
  // Mastered stamp. Earned stamps are kept here with the date, so a module
  // reset never takes one away (totals only count up).
  const RANK = { A: 4, B: 3, C: 2, D: 1, R: 0 };
  const kept = () => Object.assign({ grades: {}, sections: {} }, Store.get("drills-app", "stamps", {}));
  const today = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
  const nice = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m - 1]} ${y}`; };
  const secStamp = (sc, o = {}) => Stamps.make(Object.assign({ top: "PC THE DRILLS", bottom: sc.short + " · MASTERED", small: "MODULE", pair: ["C", "T"], num: "0" + sc.n }, o));
  function earn(d, r) {
    const k = kept(), g = Trainer.gradeOf(r.correct, d.count), was = k.grades[d.id];
    if (!was || RANK[g.letter] > RANK[was]) k.grades[d.id] = g.letter;
    const fresh = liveModules().filter(sc => !k.sections[sc.id] && inSection(sc.id).includes(d) && inSection(sc.id).every(passed));
    fresh.forEach(sc => { k.sections[sc.id] = today(); });
    Store.set("drills-app", "stamps", k);
    return fresh;
  }

  // Today (Av, 6 Nov): one Start. What is due in review comes first, then a
  // mixed round, then the student's if-then. The research sets no length:
  // ten is Av's choice, to test on the phone. A long queue stops at ten too,
  // so a bad day can still finish; the rest stay on the Review tab.
  const ROUND = 10;
  const log = () => Object.assign({ rounds: 0, correct: 0, best: 0, last: null, backs: 0 }, Store.get("drills-app", "today", {}));
  // Back at the desk: a round after a gap of 3 days or more, the first review
  // gap. It counts as a return, and the count only goes up.
  const BACK = 3;
  const gapDays = last => { if (!last) return 0; const at = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }; return Math.round((at(Review.today()) - at(last)) / 864e5); };
  const shuffled = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  // What the student has met: Module 1, and any drill played here. Sections
  // take turns, one question per drill, so the sections mix.
  function mixList() {
    const met = ALL.filter(d => (String(d.module) === "1" || best(d)) && !Unlock.locked(d.module)), by = {}, out = [];
    shuffled(met).forEach(d => (by[catOf(d)] = by[catOf(d)] || []).push(d));
    const cats = shuffled(Object.keys(by));
    while (out.length < ROUND && cats.some(c => by[c].length)) cats.forEach(c => { if (by[c].length && out.length < ROUND) out.push(by[c].shift()); });
    return out;
  }
  function ifThen() {
    const p = Plan.get(), t = p && p.ifThen; if (!t || !t.if || !t.then) return null;
    return h("p", { class: "app-ifthen" }, h("span", { class: "label", text: "Your if-then" }), `If ${t.if}, then ${t.then.replace(/[.!?]+$/, "")}.`);
  }
  // Your if-then in the mindset drills (Av, 8 Nov: C, 1, i). It shows after a
  // miss, the tempting moment. The course's own, from the chapter's
  // Commitment, if there is one; otherwise one written here after a first
  // finish, kept in the app's own storage. The course's rules card is only read.
  const IFTHEN = { gamble: "ch01", double: "ch01", story: "ch01", emotion: "ch04" };
  const stop = t => String(t).trim().replace(/[.!?]+$/, "");
  function ifThenFor(d) {
    if (!IFTHEN[d.id]) return null;
    const c = Store.get("rules-card", IFTHEN[d.id], null);
    if (c && c.ifx && c.then && c.ifx.trim() && c.then.trim()) return { if: c.ifx, then: c.then };
    const a = Store.get("drills-app", "ifthen", {})[d.id];
    return a && a.if && a.then ? a : null;
  }
  const ifLine = t => h("p", { class: "app-ifthen" }, h("span", { class: "label", text: "Your if-then" }), `If ${stop(t.if)}, then ${stop(t.then)}.`);
  const onMiss = d => { const t = ifThenFor(d); return t ? ifLine(t) : null; };
  // After a finish with none yet: write one while calm.
  function askIfThen(box, d) {
    if (!IFTHEN[d.id] || ifThenFor(d)) return;
    const f = (lab, ph) => h("label", {}, h("span", { text: lab }), h("input", { type: "text", placeholder: ph }));
    const a = f("If", "the moment it will be tested"), b = f("then", "what you will do");
    const wrap = h("div", { class: "app-ifask" },
      h("h2", { class: "tr-cat", text: "Your if-then" }),
      h("p", { text: "Write one if-then for this moment while you are calm. It comes back when you miss one here." }),
      h("div", { class: "pl-ifthen" }, a, b));
    const save = h("button", { class: "btn", text: "Save my if-then", onclick: () => {
      const t = { if: a.querySelector("input").value.trim(), then: b.querySelector("input").value.trim() };
      if (!t.if || !t.then) { save.textContent = "Fill in both"; return; }
      const all = Store.get("drills-app", "ifthen", {}); all[d.id] = t; Store.set("drills-app", "ifthen", all);
      wrap.replaceChildren(ifLine(t));
    } });
    wrap.append(save);
    box.append(wrap);
  }
  // Mostly Training, the rest from the drills you have met (Av, 6 Nov).
  const todayList = () => { const t = Training.forToday(); return shuffled([...t, ...mixList().slice(0, ROUND - t.length)]); };
  function mixed() {
    document.body.classList.add("playing"); scrollTo(0, 0);
    Trainer.mix(view, todayList(), "Today's round", { onExit: home, grade: true, onMiss,
      record: correct => {
        const t = log(), newBest = t.rounds > 0 && correct > t.best;
        if (gapDays(t.last) >= BACK) t.backs++;
        t.rounds++; t.correct += correct; t.best = Math.max(t.best, correct); t.last = Review.today();
        Store.set("drills-app", "today", t);
        return { word: newBest ? "Round done · your best round" : "Round done" };
      },
      after: box => { const l = ifThen(); if (l) box.append(l); } });
  }
  function startToday() {
    if (!Review.due().length) return mixed();
    document.body.classList.add("playing"); scrollTo(0, 0);
    Review.play(view, { limit: ROUND, onExit: home, onNext: mixed, exitLabel: "On to the mixed round" });
  }
  function todayCard() {
    const due = Review.due().length, t = log(), done = t.last === Review.today(), back = gapDays(t.last) >= BACK;
    const more = due > ROUND ? `${ROUND} of ${due} due in review` : due ? `${due} due in review` : "";
    const line = done ? (due ? `Today's round is done. ${due} still due in review.` : "Today's round is done.")
      : more ? `${more}, then a mixed round of ${ROUND}.` : `A mixed round of ${ROUND}.`;
    return h("div", { class: "app-today" },
      h("div", { class: "app-due" }, h("b", { text: "Today" }),
        h("button", { class: "btn" + (done ? "" : " primary"), text: done ? "Another round" : "Start", onclick: startToday }),
        h("span", { text: line })),
      back ? h("p", { class: "app-back-line" }, h("b", { text: "Back at the desk." }), ` Your last round was ${nice(t.last)}.`) : null,
      Plan.line());
  }

  const modLine = sc => { const ds = inSection(sc.id), chs = ds.map(d => Number(d.chapter)).filter(Boolean); return chs.length ? `Chapters ${Math.min(...chs)} to ${Math.max(...chs)}` : ""; };
  function home() {
    document.body.classList.remove("playing");
    view.innerHTML = "";
    view.append(todayCard());
    view.append(h("h1", { class: "app-modtitle", text: "Trading drills" }),
      h("p", { class: "app-blurb", text: "The same six modules as the course. New to trading? Start with Module 1." }));
    view.append(h("div", { class: "app-list app-sections" }, liveModules().map(sc => {
      const ds = inSection(sc.id), done = ds.filter(passed).length, got = kept().sections[sc.id];
      return h("button", { class: "app-row" + (got ? " got" : ""), onclick: () => section(sc.id) },
        h("h3", {}, `Module ${sc.n}` + (sc.n === 1 ? " · Free" : Unlock.locked(sc.n) ? " · Locked" : ""), got ? h("span", { class: "app-mini" }, secStamp(sc, { animate: false })) : null),
        h("div", { class: "tr-best" }, done ? h("b", { text: `${done} of ${ds.length}` }) : `${ds.length} drills`),
        h("p", { text: titles[sc.n] || modLine(sc) }));
    })));
  }

  function row(d, sid) {
    const b = best(d), gl = kept().grades[d.id];
    // Paid modules (Av, 8 Nov, B): listed in full, a tap opens the unlock sheet.
    if (Unlock.locked(d.module)) return h("button", { class: "app-row locked", onclick: Unlock.sheet },
      h("h3", { text: d.title }), h("div", { class: "tr-best" }, h("span", { class: "app-lock", text: "Locked" })),
      h("p", { text: `Chapter ${d.chapter} · ${d.blurb}` }));
    return h("button", { class: "app-row", onclick: () => play(d, sid) },
      h("h3", { text: d.title }),
      h("div", { class: "tr-best" }, h("span", { class: "app-time" }, !b ? `${d.count} Qs` : b.time != null ? h("b", { text: secs(b.time) }) : `${b.correct} of ${d.count}`),
        h("span", { class: "app-gradecell" }, gl ? h("span", { class: "app-grade" + (gl === "R" ? " redo" : ""), text: gl === "R" ? "Redo" : gl }) : null)),
      h("p", { text: `Chapter ${d.chapter} · ${d.blurb}` }));
  }

  function section(sid) {
    document.body.classList.remove("playing");
    view.innerHTML = ""; scrollTo(0, 0);
    const sc = LISTS.find(x => x.id === sid), ds = inSection(sid);
    view.append(h("button", { class: "btn app-back", text: "‹ All modules", onclick: home }));
    const got = kept().sections[sid], done = ds.filter(passed).length;
    view.append(h("div", { class: "app-sechead" },
      h("div", {}, h("h1", { class: "app-modtitle", text: `Module ${sc.n}` }), h("p", { class: "app-blurb", text: titles[sc.n] || "" }),
        h("p", { class: "app-count", text: got ? `Stamp earned ${nice(got)}.` : `${done} of ${ds.length} drills passed. Pass every one for the stamp.` })),
      h("div", { class: "stamp-box app-secstamp" + (got ? "" : " unearned") }, secStamp(sc, { animate: false }))));
    view.append(h("div", { class: "app-list" }, ds.slice().sort((a, b) => Number(a.chapter) - Number(b.chapter) || 0).map(d => row(d, sid))));
    // Module 1 is free (Av, 6 Nov); Modules 2 to 6 unlock with one payment (Av, 8 Nov, B).
    if (sc.n > 1) view.append(h("div", { class: "app-unlock" },
      h("b", { text: "Module 1 is free" }), h("p", { text: "Modules 2 to 6 open with one payment, no subscription. Included with the course." }),
      Unlock.locked(sc.n) ? h("button", { class: "btn primary", text: "Unlock Modules 2 to 6", onclick: Unlock.sheet }) : null,
      Unlock.draftSwitch()));
  }

  // The glossary: every course term, searchable, with its Handbook source.
  // A plain line under the HB wording where it reads unclear (Av, 7 Nov, 3A).
  function glossary() {
    const G = DrillKit.glossary().slice().sort((a, b) => a.term.localeCompare(b.term));
    const q = h("input", { type: "search", class: "app-search", placeholder: "Search " + G.length + " terms", "aria-label": "Search the glossary" });
    const list = h("dl", { class: "app-gloss" });
    const paint = () => {
      const t = q.value.trim().toLowerCase();
      list.replaceChildren(...G.filter(e => !t || e.term.toLowerCase().includes(t) || e.def.toLowerCase().includes(t) || (e.plain || "").toLowerCase().includes(t)).flatMap(e => [
        h("dt", { text: e.term }),
        h("dd", {}, h("span", { text: e.def }), e.plain ? h("span", { class: "plain", text: e.plain }) : null, h("span", { class: "src", text: e.source + (e.hbTitle ? " · " + e.hbTitle : "") }))]));
      if (!list.children.length) list.append(h("dd", { class: "dim", text: "No term matches." }));
    };
    q.addEventListener("input", paint);
    view.append(h("h2", { class: "tr-cat", text: "Glossary" }), q, list);
    paint();
  }
  // More: the welcome, the draft switch and Start fresh. The glossary has
  // its own tab (Av, 12 Nov).
  function more() {
    // Start fresh (Av, 7 Nov): clears the app's own scores, bests, stamps,
    // Training pace, Today log and seen questions, and shows the welcome again.
    // The course's record and the shared review queue are left alone.
    const sure = h("div", { class: "reset-box", hidden: true },
      h("p", { text: "This clears your drill scores, bests, stamps, Training pace and the if-thens you wrote in the app on this device, and shows the welcome again. The course and your review queue are kept." }),
      h("button", { class: "btn primary", text: "Start fresh", onclick: () => {
        try { Object.keys(localStorage).filter(k => /^pc:(drills-app\/|trainer-seen\/|app\/seen)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
        location.replace(location.pathname);
      } }), " ",
      h("button", { class: "btn", text: "Keep everything", onclick: () => { sure.hidden = true; } }));
    view.append(h("h2", { class: "tr-cat", text: "Draft review" }), Unlock.draftSwitch());
    view.append(h("h2", { class: "tr-cat", text: "Start the app fresh" }),
      h("button", { class: "btn", text: "Start the app fresh", onclick: () => { sure.hidden = !sure.hidden; } }), sure);
  }

  function play(d, sid) {
    if (Unlock.locked(d.module)) return Unlock.sheet();
    document.body.classList.add("playing");
    scrollTo(0, 0);
    Trainer.play(view, d, { onExit: () => section(sid), grade: true, ownStamps: true, onMiss, after: (box, r) => {
      askIfThen(box, d);
      earn(d, r).forEach(sc => { const sb = h("div", { class: "stamp-box tr-stamp" }); sb.append(secStamp(sc)); box.append(h("p", { class: "grade-word app-earned", text: `Module ${sc.n}: mastered` }), sb); });
    } });
  }

  // Progress: totals that only count up, and every stamp, earned or still
  // to earn ("x of y" wherever a total exists, Av).
  function progress() {
    document.body.classList.remove("playing");
    view.innerHTML = ""; scrollTo(0, 0);
    const k = kept(), mods = [...new Set(ALL.map(d => d.module))].sort();
    const sts = mods.map(m => Trainer.state(m));
    const sum = f => sts.reduce((a, st) => a + f(st), 0);
    const live = liveModules(), earned = live.filter(sc => k.sections[sc.id]);
    const t = log(), graded = Object.values(k.grades), tally = ["A", "B", "C", "D", "R"].map(l => [l, graded.filter(x => x === l).length]).filter(([, n]) => n);
    view.append(h("h1", { class: "app-modtitle", text: "Progress" }));
    view.append(h("div", { class: "totals" },
      h("div", {}, h("b", { text: (sum(st => st.rounds) + t.rounds + Training.totals().rounds).toLocaleString() }), h("span", { text: "rounds played" })),
      h("div", {}, h("b", { text: (sum(st => st.correct) + t.correct + Training.totals().correct).toLocaleString() }), h("span", { text: "correct answers" })),
      h("div", {}, h("b", { text: t.rounds.toLocaleString() }), h("span", { text: "Today rounds" })),
      h("div", {}, h("b", { text: Training.totals().rounds.toLocaleString() }), h("span", { text: "training rounds" })),
      h("div", {}, h("b", { text: t.rounds ? `${t.best} of ${ROUND}` : "None yet" }), h("span", { text: "best Today round" })),
      h("div", {}, h("b", { text: t.backs.toLocaleString() }), h("span", { text: "back at the desk" })),
      h("div", {}, h("b", { text: `${ALL.filter(passed).length} of ${ALL.length}` }), h("span", { text: "drills passed" })),
      h("div", {}, h("b", { text: `${earned.length} of ${live.length}` }), h("span", { text: "stamps earned" })),
      h("div", {}, h("b", { text: `${Review.ahead().secured} of ${Review.ahead().all}` }), h("span", { text: "secure in review" }))));
    const grid = (title, line, items) => { view.append(h("h2", { class: "tr-cat", text: title }), h("p", { class: "app-blurb", text: line }), h("div", { class: "app-stamps" }, items)); };
    grid("Module stamps", "Pass every drill in a module.", live.map(sc => h("div", { class: "stamp-box" + (k.sections[sc.id] ? "" : " unearned") }, secStamp(sc, { animate: false }),
      h("span", { text: k.sections[sc.id] ? nice(k.sections[sc.id]) : `${inSection(sc.id).filter(passed).length} of ${inSection(sc.id).length}` }))));
    view.append(h("h2", { class: "tr-cat", text: "Best grades" }),
      h("p", { class: "app-blurb", text: graded.length ? `${graded.length} of ${ALL.length} drills graded. ` + tally.map(([l, n]) => `${l === "R" ? "Redo" : l} ${n}`).join(" · ") : "Finish a round for its grade stamp." }));
  }

  // Review (Av, 3 and 4 Nov): due today first, then what is coming, then
  // the totals, which only count up. No rating, no streak, no red.
  function review() {
    document.body.classList.remove("playing");
    view.innerHTML = ""; scrollTo(0, 0);
    const due = Review.due().length, a = Review.ahead(), tot = Object.assign({ returns: 0, secured: 0, comebacks: 0 }, Store.get("review", "totals", {}));
    view.append(h("h1", { class: "app-modtitle", text: "Review" }));
    view.append(h("p", { class: "app-blurb", text: "What you have met comes back after a few days, then a week, then a month. Three correct returns and it is secure." }));
    { const pl = Plan.line(); if (pl) view.append(pl); }
    if (due) view.append(h("div", { class: "app-due" }, h("b", { text: `${due} due today` }),
      h("button", { class: "btn primary", text: "Start", onclick: () => { document.body.classList.add("playing"); scrollTo(0, 0); Review.play(view, { onExit: review, exitLabel: "Back to Review" }); } })));
    else view.append(h("div", { class: "app-due" }, h("b", { text: "Nothing due today" }),
      h("span", { text: a.next ? `Next: ${Review.nice(a.next)}.` : "Finish a chapter part or play a Terms drill, and its key terms join the queue. A missed question joins it too." })));
    view.append(h("h2", { class: "tr-cat", text: "Coming up" }), h("div", { class: "totals" },
      h("div", {}, h("b", { text: String(a.tomorrow) }), h("span", { text: "tomorrow" })),
      h("div", {}, h("b", { text: String(a.week) }), h("span", { text: "this week" })),
      h("div", {}, h("b", { text: String(a.later) }), h("span", { text: "later" })),
      h("div", {}, h("b", { text: `${a.secured} of ${a.all}` }), h("span", { text: "secure" }))));
    view.append(h("h2", { class: "tr-cat", text: "So far" }), h("div", { class: "totals" },
      h("div", {}, h("b", { text: tot.returns.toLocaleString() }), h("span", { text: "reviews done" })),
      h("div", {}, h("b", { text: tot.comebacks.toLocaleString() }), h("span", { text: "comebacks after a miss" }))));
  }

  const stub = (title, line) => () => { document.body.classList.remove("playing"); view.innerHTML = ""; view.append(h("div", { class: "app-stub" }, h("h1", { text: title }), h("p", { text: line }))); };
  const TABS = {
    drills: home,
    training: () => Training.home(view),
    review,
    progress,
    glossary: () => { document.body.classList.remove("playing"); view.innerHTML = ""; scrollTo(0, 0); glossary(); },
    more: () => { document.body.classList.remove("playing"); Welcome.more(view, () => Welcome.show(start)); more(); },
  };
  // After the welcome: straight into the list.
  const start = sid => {
    tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.tab === "drills"));
    // No first charts after the welcome: Module 1 is free and starts there (Av, 7 Nov).
    return sid ? section(sid) : home();
  };
  tabs.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    TABS[b.dataset.tab]();
  });

  Promise.all([fetch("content/course.json").then(r => r.json()), Trainer.ready, DrillKit.ready]).then(([c, , kit]) => {
    c.modules.forEach((m, i) => { titles[String(m.n ?? m.id ?? i + 1)] = m.title; });
    ALL = [...Trainer.DRILLS, ...kit];
    home();
    if (Welcome.due()) Welcome.show(start);
    open();
  });
  // Review page (dev/app-review.html) opens a section or a drill in the
  // phone frame: #s=<section> or #d=<drill>.
  function open() {
    const m = location.hash.match(/^#([sdpr])=?([\w-]*)$/); if (!m) return;
    tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.tab === (m[1] === "p" ? "progress" : m[1] === "r" ? "review" : "drills")));
    if (m[1] === "p") return progress();
    if (m[1] === "r") return review();
    if (m[1] === "s" && LISTS.some(x => x.id === m[2])) return section(m[2]);
    const d = ALL.find(x => x.id === m[2]); if (d) play(d, "m" + d.module);
  }
  addEventListener("hashchange", open);
  return { get SECTIONS() { return liveModules().map(m => Object.assign({ title: `Module ${m.n}` + (titles[m.n] ? ": " + titles[m.n] : ""), blurb: "" }, m)); }, all: () => ALL, inSection };
})();

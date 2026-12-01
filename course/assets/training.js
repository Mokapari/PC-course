// PC The Drills: Training (Av, 6 Nov). The modules teach a skill once;
// Training is the repeatable part: chart reading first, then math. Practice on
// the book's own checks. Never call this brain training: see
// research/reports/Course and app learning research.md.
//
// Every question is generated, so a round never runs out. The chart exercises
// run in the trainer's own round. Pace follows each person's own recent
// accuracy, not a fixed stage. Totals only count up. Records stay in the app.

const Training = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const money = n => "$" + n.toFixed(2);
  const ROUND = 6, SPRINT = 60;
  const START = 2600, FASTEST = 700, SLOWEST = 4500;

  // ---------------------------------------------------------------- records
  const rec = id => Object.assign({ rounds: 0, correct: 0, answered: 0, best: 0, pace: START }, (Store.get("drills-app", "training", {}))[id]);
  const keep = (id, r) => { const all = Store.get("drills-app", "training", {}); all[id] = r; Store.set("drills-app", "training", all); };
  // Nine of ten right and the chart shows for less time; under six and it
  // shows for longer. Otherwise the pace holds.
  function log(id, correct, count) {
    const r = rec(id), acc = correct / count, newBest = r.rounds > 0 && correct > r.best;
    r.rounds++; r.correct += correct; r.answered += count; r.best = Math.max(r.best, correct);
    if (acc >= .85) r.pace = Math.max(FASTEST, Math.round(r.pace * .9));
    else if (acc < .6) r.pace = Math.min(SLOWEST, Math.round(r.pace * 1.15));
    keep(id, r);
    return { newBest };
  }
  const totals = () => { const all = Store.get("drills-app", "training", {}); return Object.values(all).reduce((a, r) => ({ rounds: a.rounds + r.rounds, correct: a.correct + r.correct }), { rounds: 0, correct: 0 }); };

  // ---------------------------------------------------------------- chart help
  const kit = id => () => DrillKit.DRILLS.find(d => d.id === id).make();
  const gen = id => round => Trainer.make(id, round);
  const svgY = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()).y; };

  // Flash read: the question first, the chart for a moment, then the answer
  // from memory. Sources are drills whose chart sits above fixed options.
  const FLASH = [[1, gen("confirm")], [3, gen("swings")], [4, kit("kit-trend")], [4, kit("kit-setup")], [4, kit("kit-gap")]];
  const flash = { id: "t-flash", kind: "kit", noReview: true, cat: "charting", module: 1, chapter: "Training", title: "Flash read",
    blurb: "The chart shows for a moment. Answer from what you saw.",
    hint: "Decide what you are looking for before the chart comes up.",
    source: "Handbook, Chapters 2, 11 and 12", rule: "I use the full range of the candle to find entries and exits, and only the open and the close to confirm anything.",
    make(round) {
      const it = pick(FLASH)[1](round); if (!it || !it.before) return null;
      const show = host => it.before(host);
      return Object.assign({}, it, { before: null, fig: it.fig || (() => { const b = h("div"); show(b); return b; }),
        render(body, answer) { const fig = h("div", { class: "tn-flash" }), slot = h("div"); show(fig); body.append(fig, slot);
          setTimeout(() => { if (!fig.isConnected) return; fig.classList.add("gone"); Trainer.choice(slot, it, ok => answer(ok)); }, rec("t-flash").pace); } });
    } };

  // Level recall: find the extreme, hold it in mind, then tap its price on the
  // empty chart. The axis stays; the candles go.
  const recall = { id: "t-recall", kind: "kit", noReview: true, cat: "battle", module: 1, chapter: "Training", title: "Level recall",
    blurb: "Find the level. The candles go. Tap where it was.",
    hint: "Fix the price on the axis, then look away from the candles.",
    source: "Handbook, Chapter 2", rule: "The full range, wicks included, tells me exactly where price discovery ended for that day, at the top and bottom of the candle.",
    make() {
      for (let t = 0; t < 60; t++) {
        const d = PCBook.fresh(["discovery", "uptrend", "downtrend", "battlezone"], 30), which = pick(["high", "low"]), vals = d.ohlc.map(c => which === "high" ? c[1] : c[2]);
        const best = which === "high" ? Math.max(...vals) : Math.min(...vals), at = vals.indexOf(best);
        if (vals.some((v, k) => k !== at && Math.abs(v - best) < d.priceStep * .12)) continue;
        const shown = [{ t: "level", p: best, from: at }], range = Math.max(...d.ohlc.map(c => c[1])) - Math.min(...d.ohlc.map(c => c[2]));
        if (!PCBook.clean(d, shown) || /13/.test(money(best))) continue;
        const item = { key: d.seed + which, prompt: `Find the ${which === "high" ? "highest high" : "lowest low"}. When the candles go, tap that price.`,
          render(body, answer) {
            const box = h("div", { class: "tr-chart tappable" }), c = PCBook.plate(box, d), note = h("p", { class: "tr-gate", text: "Hold it in mind." }); body.append(box, note);
            setTimeout(() => {
              if (!box.isConnected) return;
              c.svg.querySelector(".candles").style.visibility = "hidden"; note.textContent = "Tap the price.";
              let done = false;
              c.svg.addEventListener("click", e => {
                if (done) return; done = true; const got = c.p(svgY(c.svg, e)), ok = Math.abs(got - best) <= range * .05;
                box.replaceChildren(); box.classList.remove("tappable"); note.remove();
                PCBook.plate(box, d, ok ? shown : [...shown, { t: "level", p: got, color: "#111", thin: true, tag: false, label: "your tap" }]);
                item.explain = `The ${which === "high" ? "highest high" : "lowest low"} was ${money(best)}. You tapped ${money(got)}.`; answer(ok);
              });
            }, rec("t-recall").pace);
          } };
        return item;
      }
    } };

  // Candle by candle: the level is drawn, the last candles arrive one at a
  // time. Call it on the candle that closes beyond the level, or let it pass.
  const SHOW = 7;
  const candles = { id: "t-candles", kind: "kit", noReview: true, cat: "battle", module: 1, chapter: "Training", title: "Candle by candle",
    blurb: "One candle at a time. Call it the moment a close confirms the level.",
    hint: "A wick through the level is a poke. Only a close beyond it counts.",
    source: "Handbook, Chapter 2, Key Takeaways", rule: "A daily close beyond the level is the only confirmation I accept, and an intraday poke through it is not one.",
    make() {
      const closes = Math.random() < .5;   // set once: pokes fail the checks more often, and this keeps it even
      for (let t = 0; t < 120; t++) {
        const dir = pick(["up", "down"]), full = PCGen.build(closes ? "breakout" : "poke", Math.random());
        let d = PCBook.tail(full, 34), level = full.marks.level;
        if (d.ohlc.slice(0, -1).some(c => c[1] > level + .011)) continue;
        if (dir === "down") { d = PCBook.mirror(d); level = d.flip(level); }
        const line = [{ t: "level", p: level }], n = d.ohlc.length;
        if (!PCBook.clean(d, line)) continue;
        const item = { key: [d.seed, dir].join("/"), prompt: `Price is ${dir === "up" ? "rising" : "falling"} toward the level. Call it if a candle closes beyond it.`,
          render(body, answer) {
            const box = h("div", { class: "tr-chart" }), c = PCBook.plate(box, d, line), cg = c.svg.querySelector(".candles");
            const hide = [...cg.children], per = hide.length / n, slice = i => hide.slice(i * per, (i + 1) * per);
            for (let i = n - SHOW; i < n; i++) slice(i).forEach(e => { e.style.visibility = "hidden"; });
            let at = n - SHOW, done = false, timer;
            const end = called => {
              if (done) return; done = true; clearTimeout(timer); btn.remove();
              hide.forEach(e => { e.style.visibility = ""; });
              const ok = called ? closes && at >= n : !closes;   // at counts candles shown: n means the last is up
              item.explain = closes ? (ok ? "The last candle closed beyond the level. Confirmed." : called ? "Too early: no candle had closed beyond the level yet." : "The last candle closed beyond the level. That was the call.")
                : (ok ? "The wick went through, the close did not. No call was the right call." : "That was a poke. The close stayed inside the level.");
              answer(ok);
            };
            const btn = h("button", { class: "btn primary big", text: "Confirmed", onclick: () => end(true) });
            const tick = () => { if (done || !box.isConnected) return; if (at >= n) return end(false); slice(at).forEach(e => { e.style.visibility = ""; }); at++; timer = setTimeout(tick, Math.max(450, rec("t-candles").pace * .45) * (at >= n ? 2.5 : 1)); };
            body.append(box, btn);
            timer = setTimeout(tick, 500);
          } };
        return item;
      }
    } };

  // ---------------------------------------------------------------- math sprint
  const MATH = [[1, "recovery"], [1, "rvalue"], [1, "breakeven"], [1, "qualify"], [3, "maxsize"], [3, "stopfloor"], [4, "absloss"], [4, "rounding"], [4, "trailing"], [5, "trigger"], [5, "drawdown"]];
  // Paid modules' math only once unlocked (Av, 6 Nov: Module 1 skills free; 8 Nov, B).
  const math = () => { const ok = MATH.filter(([m]) => !(typeof Unlock !== "undefined" && Unlock.locked(m))); return ok.length ? ok : MATH.filter(([m]) => m === 1); };
  const sprintCard = { id: "t-sprint", title: "Math sprint", module: 1, blurb: `${SPRINT} seconds of trading math. Every right answer counts.` };
  function sprint(view, onExit) {
    let right = 0, asked = 0, ended = false;
    const round = { keys: new Set(), windows: [] }, t0 = performance.now();
    const clock = h("span", { class: "tr-score", text: SPRINT + " s" }), score = h("span", { class: "label", text: "0 right" }), body = h("div", { class: "tr-q" });
    view.innerHTML = "";
    view.append(h("div", { class: "tr-head" }, h("button", { class: "btn", text: "Quit", onclick: () => { ended = true; clearInterval(tick); onExit(); } }), score, clock), body);
    const finish = () => {
      if (ended) return; ended = true; clearInterval(tick);
      const r = log("t-sprint", right, Math.max(asked, 1));
      view.innerHTML = "";
      view.append(h("div", { class: "tr-done" }, h("div", { class: "label", text: "Math sprint" }), h("div", { class: "big-pct", text: `${right} right` }),
        h("p", { class: "grade-word", text: r.newBest ? "Your best sprint" : `${asked} answered` }),
        h("div", { class: "opts" }, h("button", { class: "btn primary", text: "Go again", onclick: () => sprint(view, onExit) }), h("button", { class: "btn", text: "Done", onclick: onExit }))));
    };
    const tick = setInterval(() => { const left = SPRINT - Math.floor((performance.now() - t0) / 1000); clock.textContent = Math.max(0, left) + " s"; if (left <= 0) finish(); }, 250);
    const ask = () => {
      if (ended) return;
      const id = pick(math())[1], d = Trainer.drill(id), it = Trainer.make(id, round); if (!it) return ask();
      const tip = h("div", { class: "insider" }, h("button", { class: "btn", text: "Formula", onclick: e => { e.currentTarget.remove(); tip.append(h("p", { text: it.hint || d.hint })); } }));
      body.replaceChildren(h("p", { class: "tr-prompt", text: it.prompt }));
      Trainer.choice(body, it, ok => { asked++; if (ok) right++; score.textContent = `${right} right`; setTimeout(ask, ok ? 250 : 900); });
      body.append(tip);
    };
    ask();
  }

  // ---------------------------------------------------------------- rounds
  const EX = [flash, recall, candles];
  function round(view, ex, onExit) {
    document.body.classList.add("playing"); scrollTo(0, 0);
    Trainer.mix(view, Array(ROUND).fill(ex), ex.title, { onExit, noReview: true, record: correct => {
      const was = rec(ex.id).pace, r = log(ex.id, correct, ROUND), now = rec(ex.id).pace;
      return { word: (r.newBest ? "Your best round. " : "") + (now < was ? "The pace picks up." : now > was ? "The pace eases off." : "The pace holds.") };
    } });
  }
  const pace = ms => (ms / 1000).toFixed(1) + " s";
  function home(view) {
    document.body.classList.remove("playing"); view.innerHTML = ""; scrollTo(0, 0);
    const again = () => home(view), t = totals();
    const row = (ex, line, onclick) => { const r = rec(ex.id); return h("button", { class: "app-row", onclick },
      h("h3", { text: ex.title }), h("div", { class: "tr-best" }, r.rounds ? h("b", { text: `Best ${r.best}` }) : "New"), h("p", { text: line })); };
    view.append(h("h1", { class: "app-modtitle", text: "Training" }),
      h("p", { class: "app-blurb", text: "The modules teach a skill once. This is where you keep it: reading charts and doing the math, as often as you like. Every question is new." }),
      h("div", { class: "totals" }, h("div", {}, h("b", { text: t.rounds.toLocaleString() }), h("span", { text: "training rounds" })), h("div", {}, h("b", { text: t.correct.toLocaleString() }), h("span", { text: "right answers" }))),
      h("h2", { class: "tr-cat", text: "Charts" }),
      h("div", { class: "app-list" }, EX.map(ex => row(ex, `${ex.blurb} ${rec(ex.id).rounds ? "Pace " + pace(rec(ex.id).pace) + "." : ""}`, () => round(view, ex, again)))),
      h("h2", { class: "tr-cat", text: "Math" }),
      h("div", { class: "app-list" }, row(sprintCard, sprintCard.blurb, () => { document.body.classList.add("playing"); sprint(view, again); })),
      h("div", { class: "app-unlock" }, h("b", { text: "Module 1 skills are free" }),
        h("p", { text: typeof Unlock !== "undefined" && Unlock.locksOn() ? "Math sprint and Today draw on Module 1 math until Modules 2 to 6 are unlocked." : "The math from Modules 2 to 6 joins once they are unlocked. Draft: locks off." }),
        typeof Unlock !== "undefined" ? Unlock.draftSwitch() : null));
  }
  // Today's round: seven of the ten come from here.
  const forToday = () => { const m = () => Trainer.drill(pick(math())[1]); return [flash, recall, candles, flash, recall, m(), m()]; };

  return { home, forToday, totals };
})();

// PC The Drills phone prototypes (dev, Av 30 Oct). One working drill per family,
// built on research section 6: chart drills as short classification trials
// on fresh charts, a chart answer is a dragged line not a tapped candle,
// typed numbers for calculations, a "Sure or Guess" tap on terms, light
// feedback motion and vibration, a soft timer that never ends a question.
//
// Rules and quotes: HB Ch 1, Ch 10, Appendix A (glossary); WB Appendix B
// (loss recovery, via drills.json). Book charts are the measured book
// charts; schematic drills carry no prices. Nothing is scheduled yet: the
// "comes back" lines show where spaced review would act.

const Proto = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const money = n => "$" + n.toFixed(2);
  const secs = ms => (ms / 1000).toFixed(1) + " s";
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const screen = document.getElementById("screen"), sheet = document.getElementById("sheet");
  const GATE = .8, KEY = "proto-drills";
  let D = {}, G = [], CH = [];

  // ---------------------------------------------------------------- charts
  // Phone chart: 390 wide, prices on the right. Colours are the cream plate's.
  const INK = "#1c1c1c", DIM = "#8a857b", UP = "#2f8a57", DN = "#c4343a", GRID = "#d9d4c9";
  function chart(ohlc, o = {}) {
    const W = 390, H = o.height || 300, L = 10, R = o.labels === false ? 10 : 50, T = 16, B = 16;
    const lo = o.min ?? Math.min(...ohlc.map(c => c[2])), hi = o.max ?? Math.max(...ohlc.map(c => c[1]));
    const pad = (hi - lo) * (o.pad ?? .12), pmin = lo - pad, pmax = hi + pad;
    const n = ohlc.length, sx = (W - L - R) / n;
    const x = i => L + sx * (i + .5), y = p => T + (pmax - p) / (pmax - pmin) * (H - T - B), p = Y => pmax - (Y - T) / (H - T - B) * (pmax - pmin);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}` });
    if (o.labels !== false) {
      const raw = (pmax - pmin) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(v => v >= raw);
      for (let v = Math.ceil(pmin / st) * st; v <= pmax; v += st) {
        s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: GRID, "stroke-width": 1 }, svg);
        s("text", { x: W - R + 6, y: y(v) + 4, fill: DIM, "font-size": 11, "font-family": "JetBrains Mono, monospace" }, svg).textContent = v.toFixed(2);
      }
    }
    const g = s("g", {}, svg);
    ohlc.forEach((c, i) => {
      const [op, hiP, loP, cl] = c, col = c.color || (cl >= op ? UP : DN), bw = Math.max(3, sx * (o.body ?? .62));
      s("line", { x1: x(i), x2: x(i), y1: y(hiP), y2: y(loP), stroke: col, "stroke-width": o.wick || 1.4 }, g);
      s("rect", { x: x(i) - bw / 2, y: y(Math.max(op, cl)), width: bw, height: Math.max(1.5, Math.abs(y(op) - y(cl))), fill: col }, g);
    });
    return { svg, x, y, p, W, H, L, R, n, sx };
  }
  const hline = (c, price, a = {}) => s("line", Object.assign({ x1: 0, x2: c.W - c.R + 2, y1: c.y(price), y2: c.y(price), stroke: INK, "stroke-width": 2 }, a), c.svg);
  const tag = (c, Y, text, col = INK, side = "right") => { const t = s("text", { x: side === "right" ? c.W - c.R - 6 : 8, y: Y - 6, fill: col, "font-size": 12, "font-weight": 700, "font-family": "Montserrat, sans-serif", "text-anchor": side === "right" ? "end" : "start" }, c.svg); t.textContent = text; return t; };
  const svgY = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()).y; };

  // Drag a horizontal line anywhere on the chart, then lock it.
  function dragLine(c, box, lock, fmt) {
    const line = hline(c, 0, { stroke: INK, "stroke-width": 2.5, "stroke-dasharray": "7 5", visibility: "hidden" });
    const lab = s("text", { x: 8, y: 0, fill: INK, "font-size": 13, "font-weight": 700, "font-family": "JetBrains Mono, monospace", visibility: "hidden" }, c.svg);
    let Y = null, down = false, done = false;
    const set = e => { if (done) return; Y = Math.max(4, Math.min(c.H - 4, svgY(c.svg, e))); [line].forEach(l => { l.setAttribute("y1", Y); l.setAttribute("y2", Y); l.setAttribute("visibility", "visible"); }); lab.setAttribute("y", Y - 8); lab.setAttribute("visibility", fmt ? "visible" : "hidden"); if (fmt) lab.textContent = fmt(c.p(Y)); lock.disabled = false; };
    c.svg.addEventListener("pointerdown", e => { down = true; c.svg.setPointerCapture(e.pointerId); set(e); });
    c.svg.addEventListener("pointermove", e => { if (down) set(e); });
    c.svg.addEventListener("pointerup", () => { down = false; });
    return { get y() { return Y; }, stop() { done = true; } };
  }

  // A run of schematic candles that drifts from one price to another.
  function run(from, to, n, vol) {
    const out = []; let last = from;
    for (let i = 0; i < n; i++) {
      const target = from + (to - from) * (i + 1) / n + rand(-vol, vol) * .6;
      const op = last, cl = i === n - 1 ? to : target;
      out.push([op, Math.max(op, cl) + rand(.1, .8) * vol, Math.min(op, cl) - rand(.1, .8) * vol, cl]);
      last = cl;
    }
    return out;
  }

  // A window of a book chart with a Battleline above or below today's candle.
  // HB Ch 11, as written: start at today's candle and walk left one candle at
  // a time to the first top higher than the candles either side of it, above
  // today's top (the mirror for lows). Av, 1 Nov: match the book.
  function bookWindow(dir) {
    for (let t = 0; t < 200; t++) {
      const d = pick(CH), L = 22, st = Math.floor(Math.random() * (d.ohlc.length - L + 1)), o = d.ohlc.slice(st, st + L);
      const close = o[L - 1][3], today = dir === "above" ? o[L - 1][1] : o[L - 1][2];
      for (let i = L - 2; i >= 1; i--) {
        const v = dir === "above" ? o[i][1] : o[i][2];
        const local = [-1, 1].every(j => dir === "above" ? o[i + j][1] < v : o[i + j][2] > v);
        if (local && (dir === "above" ? v > today : v < today)) {
          const range = Math.max(...o.map(c => c[1])) - Math.min(...o.map(c => c[2]));
          if (Math.abs(v - close) < range * .08) break;
          return { ohlc: o, i, level: v, close, ago: L - 1 - i, range };
        }
      }
    }
  }

  // ---------------------------------------------------------------- families
  const B10 = "Handbook, Chapter 10, Putting it All Together";
  const FAM = [
    { id: "terms", title: "Terms", blurb: "Read the definition, name the term.", par: 25,
      research: "<b>Retrieval</b> with a <b>Sure or Guess</b> tap: a confident miss is corrected more often, so it comes back sooner.",
      make() {
        const pool = G.filter(e => e.ok), t = pick(pool);
        const same = shuffle(pool.filter(e => e !== t && e.group === t.group)).slice(0, 3);
        const options = shuffle([t, ...same]).map(e => e.term);
        return { key: t.term, prompt: "Which term is this?", sub: "“" + t.def + "”", src: t.source + (t.hbTitle ? " · HB: " + t.hbTitle : ""),
          rule: null, render(body, answer) {
            const row = h("div", { class: "opts" }); let chosen = null;
            const sure = h("div", { class: "sure", hidden: true },
              h("button", { class: "opt", text: "Sure", onclick: () => finish(true) }), h("button", { class: "opt", text: "Guess", onclick: () => finish(false) }));
            const finish = sureOf => {
              sure.remove();
              const ok = chosen.textContent === t.term;
              [...row.children].forEach(b => { if (b.textContent === t.term) b.classList.add("right"); else if (b === chosen) b.classList.add("wrong"); });
              answer(ok, { why: ok ? `${t.term}.` : `It is ${t.term}.`, flag: !ok && sureOf ? "You were sure, and it was a miss. In the app this one comes back tomorrow." : ok && !sureOf ? "Right, on a guess. It comes back in a few days to make it stick." : null });
            };
            options.forEach(o => row.append(h("button", { class: "opt", text: o, onclick: e => { if (chosen) return; chosen = e.currentTarget; chosen.classList.add("sel"); sure.hidden = false; } })));
            body.append(row, sure, h("p", { class: "hint", text: "Pick, then say how sure you are." }));
          } };
      } },

    { id: "story", title: "Story or price?", blurb: "Swipe the statement: story or price.", par: 12,
      research: "<b>Fast classification</b> of one feature at a time, a swipe or a tap, many items per minute.",
      make() {
        const d = D.story, it = pick(d.items);
        return { key: it.prompt, prompt: "Story or price?", rule: it.rule, src: d.source, render(body, answer) {
          const card = h("div", { class: "card" }, h("span", { class: "tagL", text: "STORY" }), h("span", { class: "tagR", text: "PRICE" }), h("div", { text: it.prompt }));
          let x0 = null, done = false;
          const go = v => { if (done) return; done = true; card.style.transform = `translateX(${v === "Story" ? -110 : 110}%) rotate(${v === "Story" ? -8 : 8}deg)`; card.style.opacity = 0;
            setTimeout(() => { card.style.transition = "none"; card.style.transform = ""; card.style.opacity = 1; card.querySelector(v === "Story" ? ".tagL" : ".tagR").style.opacity = 1; }, 230);
            [...btns.children].forEach(b => { if (b.textContent.includes(it.answer)) b.classList.add("right"); else if (b.textContent.includes(v)) b.classList.add("wrong"); });
            answer(v === it.answer, { why: `${it.answer}.` }); };
          card.addEventListener("pointerdown", e => { x0 = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = "none"; });
          card.addEventListener("pointermove", e => { if (x0 == null || done) return; const dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; card.querySelector(".tagL").style.opacity = Math.max(0, -dx / 80); card.querySelector(".tagR").style.opacity = Math.max(0, dx / 80); });
          card.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; card.style.transition = ""; if (Math.abs(dx) > 80) go(dx < 0 ? "Story" : "Price"); else if (!done) { card.style.transform = ""; card.querySelectorAll(".tagL,.tagR").forEach(t => t.style.opacity = 0); } });
          const btns = h("div", { class: "opts two" }, h("button", { class: "opt", text: "← Story", onclick: () => go("Story") }), h("button", { class: "opt", text: "Price →", onclick: () => go("Price") }));
          body.append(card, h("div", { class: "swipe-hint" }, h("span", { text: "← Story" }), h("span", { text: "Price →" })), btns);
        } };
      } },

    { id: "candles", title: "Candles", blurb: "Two candles. Which range ended higher?", par: 12,
      research: "<b>Side-by-side comparison</b>: colour and body vary to mislead; only where the range ended counts.",
      make() {
        const end = pick(["higher", "lower"]), same = Math.random() < .3;
        const a = rand(40, 60), diff = same ? 0 : rand(1.2, 3.2) * pick([1, -1]);
        const mk = (top, bodyBig, green, hi) => { const len = rand(10, 18), o = hi ? top - rand(1, 3) : top + rand(1, 3); const span = bodyBig ? len * rand(.55, .8) : len * rand(.1, .25); const b0 = hi ? top - rand(1.5, 4) : top + rand(1.5, 4); const op = hi ? b0 - (green ? span : 0) : b0 + (green ? 0 : span), cl = hi ? b0 - (green ? 0 : span) : b0 + (green ? span : 0); return hi ? [op, top, top - len, cl] : [op, top + len, top, cl]; };
        const hiEnd = end === "higher";
        const eL = a, eR = a + diff, greenL = Math.random() < .5;
        // the candle whose end is worse gets the bigger, greener body, to mislead
        const better = diff === 0 ? null : (hiEnd ? (eR > eL ? "Right" : "Left") : (eR < eL ? "Right" : "Left"));
        const big = better === "Left" ? "R" : better === "Right" ? "L" : pick(["L", "R"]);
        const cL = mk(eL, big === "L", greenL, hiEnd), cR = mk(eR, big === "R", !greenL, hiEnd);
        const ans = better || "Same";
        return { key: [end, ans, Math.round(a)].join("/"), prompt: `Where did price discovery end ${end}?`, rule: "I do not care about the colour of a candle or the shape of it. I care where its range ended.", src: "Handbook, Chapter 10, Key Takeaways",
          render(body, answer) {
            const all = [cL, cR], c = chart(all.map(x => Object.assign([...x], { color: x[3] >= x[0] ? UP : DN })), { labels: false, height: 260, body: .34, wick: 2.4, pad: .18 });
            const box = h("div", { class: "fig" }, c.svg);
            const row = h("div", { class: "opts three" });
            ["Left", "Same", "Right"].forEach(v => row.append(h("button", { class: "opt", text: v, onclick: e => {
              if (row.dataset.done) return; row.dataset.done = 1;
              [...row.children].forEach(b => { if (b.textContent === ans) b.classList.add("right"); else if (b === e.currentTarget) b.classList.add("wrong"); });
              [cL, cR].forEach((x, i) => hline(c, hiEnd ? x[1] : x[2], { x1: c.x(0) - 30, x2: c.x(1) + 30, stroke: INK, "stroke-width": 1.2, "stroke-dasharray": "4 4" }));
              answer(v === ans, { why: ans === "Same" ? `Both ranges ended at the same ${hiEnd ? "high" : "low"}. Colour and body make no difference.` : `The ${ans.toLowerCase()} candle's range ended ${end}, whatever its colour or body.` });
            } })));
            body.append(box, row);
          } };
      } },

    { id: "battlelines", title: "Battlelines", blurb: "Book chart, read backwards. Drag the line to the level.", par: 30,
      research: "<b>A dragged line, not a tapped candle</b>: the whole chart is the touch target. A fresh book-chart window every time.",
      make() {
        const dir = pick(["above", "below"]), w = bookWindow(dir);
        return { key: [w.level, w.close].join("/"), prompt: `Reading backwards from today, where did price discovery last end ${dir} today's candle?`, rule: "When I look at a Daily Chart, I identify where previous price discovery has ended above and below the current price. I call these levels Battlelines.", src: B10,
          render(body, answer) {
            const c = chart(w.ohlc, { height: 320 });
            hline(c, w.close, { stroke: DIM, "stroke-width": 1, "stroke-dasharray": "2 3" }); tag(c, c.y(w.close) + 18, "today's close", DIM, "left");
            s("rect", { x: c.x(w.ohlc.length - 1) - c.sx / 2, y: 0, width: c.sx, height: c.H, fill: INK, "fill-opacity": .06 }, c.svg);
            const lock = h("button", { class: "lock", text: "Lock the line", disabled: true });
            const dl = dragLine(c, null, lock, v => money(v));
            lock.onclick = () => {
              if (lock.dataset.done) return; lock.dataset.done = 1; dl.stop(); lock.remove();
              const got = c.p(dl.y), ok = Math.abs(got - w.level) <= w.range * .035;
              hline(c, w.level, { stroke: ok ? UP : INK, "stroke-width": 3 });
              s("circle", { cx: c.x(w.i), cy: c.y(w.level), r: 7, fill: "none", stroke: ok ? UP : INK, "stroke-width": 2 }, c.svg);
              answer(ok, { why: `${dir === "above" ? "Price last stopped going up" : "Price last stopped going down"} at ${money(w.level)}, ${w.ago} candles back. Your line: ${money(got)}.` });
            };
            body.append(h("div", { class: "fig" }, c.svg), lock, h("p", { class: "hint", text: "Touch the chart and drag. Lock it when it sits on the level." }));
          } };
      } },

    { id: "zones", title: "Edge or middle?", blurb: "Where is price in the Battlezone? Trade or wait.", par: 10,
      research: "<b>Perceptual-learning style</b>: many quick two-way calls on fresh pictures, scored on accuracy, then speed.",
      make() {
        const edge = Math.random() < .5, f = edge ? pick([rand(.04, .13), rand(.87, .96)]) : rand(.38, .62);
        const lo = 40, hi = 60, at = lo + (hi - lo) * f, from = pick([lo + rand(2, 8), hi - rand(2, 8)]);
        const ohlc = run(from, at, 12, .9);
        return { key: [edge, Math.round(f * 100)].join("/"), prompt: "Price is in a Battlezone. Edge or middle?", rule: "Another important rule is that I do not take trades in the middle of a Battlezone, only at the edges.", src: B10,
          render(body, answer) {
            const c = chart(ohlc, { labels: false, min: lo - 1, max: hi + 1, pad: .05, height: 280 });
            [lo, hi].forEach(v => hline(c, v, { stroke: INK, "stroke-width": 2.5 }));
            tag(c, c.y(hi), "Battleline", INK); tag(c, c.y(lo) + 20, "Battleline", INK);
            const ans = edge ? "Edge" : "Middle";
            const row = h("div", { class: "opts two" });
            [["Edge", "Edge · trade"], ["Middle", "Middle · wait"]].forEach(([v, t]) => row.append(h("button", { class: "opt", text: t, onclick: e => {
              if (row.dataset.done) return; row.dataset.done = 1;
              [...row.children].forEach(b => { if (b.textContent.startsWith(ans)) b.classList.add("right"); else if (b === e.currentTarget) b.classList.add("wrong"); });
              answer(v === ans, { why: edge ? "At the edge, where price discovery ended. That is where trades are taken." : "In the middle of the zone. No trade there: wait for an edge." });
            } })));
            body.append(h("div", { class: "fig" }, c.svg), row);
          } };
      } },

    { id: "starting", title: "Starting Line", blurb: "Price broke into a zone. Drag to where it heads first.", par: 20,
      research: "<b>Prediction, then the answer</b>: place the line, see the midpoint. A precision game with a clear score.",
      make() {
        const up = Math.random() < .5, lo = 40, hi = 40 + rand(14, 24), mid = (lo + hi) / 2;
        const start = up ? lo - rand(3, 6) : hi + rand(3, 6), end = up ? lo + rand(.8, 2) : hi - rand(.8, 2);
        const ohlc = [...run(start + (up ? -2 : 2), start, 6, .7), ...run(start, end, 5, .7)];
        return { key: [up, Math.round(hi)].join("/"), prompt: `Price just broke ${up ? "up" : "down"} through a Battleline into a new zone. Where does it head first?`, rule: "When price breaks through a Battleline and enters a Battlezone, it will “want” to move toward the middle of that zone as quickly as possible.", src: B10,
          render(body, answer) {
            const c = chart(ohlc, { labels: false, min: lo - rand(5, 16), max: hi + rand(3, 14), pad: .02, height: 330 });
            [lo, hi].forEach(v => hline(c, v, { stroke: INK, "stroke-width": 2.5 }));
            tag(c, c.y(hi), "Battleline", INK, "left"); tag(c, c.y(lo) + 20, "Battleline", INK, "left");
            const lock = h("button", { class: "lock", text: "Lock the line", disabled: true });
            const dl = dragLine(c, null, lock, null);
            lock.onclick = () => {
              if (lock.dataset.done) return; lock.dataset.done = 1; dl.stop(); lock.remove();
              const got = c.p(dl.y), off = Math.abs(got - mid) / (hi - lo), ok = off <= .1;
              hline(c, mid, { stroke: ok ? UP : INK, "stroke-width": 3 }); tag(c, c.y(mid), "Starting Line", ok ? UP : INK);
              answer(ok, { why: `The middle of the zone, the Starting Line. Your line was ${Math.round(off * 100)}% of the zone away from it${ok ? "" : "; within 10% passes"}.` });
            };
            body.append(h("div", { class: "fig" }, c.svg), lock, h("p", { class: "hint", text: "Touch the chart and drag. Lock it where price heads first." }));
          } };
      } },

    { id: "anatomy", title: "Zone diagram", blurb: "Tap the part of the Battlezone named.", par: 12,
      research: "<b>Diagram labelling</b> from memory: the names stay off the picture until you answer.",
      make() {
        const up = Math.random() < .5, lo = 40, hi = 58, mid = 49;
        const ask = pick(["start", "broke", "far"]);
        const lines = { broke: up ? lo : hi, far: up ? hi : lo, start: mid };
        const prompt = { start: "Tap the Starting Line.", broke: "Tap the Battleline price broke through to enter this zone.", far: "Tap the Battleline at the far edge of this zone." }[ask];
        const ohlc = [...run(up ? lo - 6 : hi + 6, up ? lo + 1.5 : hi - 1.5, 7, .6)];
        return { key: [up, ask].join("/"), prompt, rule: "When an area is enclosed by two Battlelines, it forms a Battlezone. … I think of the midpoint as the “Starting Line.”", src: B10,
          render(body, answer) {
            const c = chart(ohlc, { labels: false, min: lo - rand(6, 16), max: hi + rand(4, 14), pad: .02, height: 330 });
            Object.entries(lines).forEach(([k, v]) => hline(c, v, { stroke: INK, "stroke-width": 2.5, "stroke-dasharray": k === "start" ? "8 6" : null }));
            let done = false;
            c.svg.addEventListener("pointerdown", e => {
              if (done) return; done = true;
              const Y = svgY(c.svg, e), near = Object.entries(lines).sort((a, b) => Math.abs(c.y(a[1]) - Y) - Math.abs(c.y(b[1]) - Y))[0][0];
              const names = { start: "Starting Line", broke: "Battleline (broken)", far: "Battleline (far edge)" };
              Object.entries(lines).forEach(([k, v]) => tag(c, c.y(v), names[k], k === ask ? (near === ask ? UP : INK) : DIM));
              hline(c, lines[near], { stroke: near === ask ? UP : DIM, "stroke-width": 4, "stroke-opacity": .5 });
              answer(near === ask, { why: near === ask ? `${names[ask]}.` : `You tapped the ${names[near]}. The answer is the ${names[ask]}.` });
            });
            body.append(h("div", { class: "fig" }, c.svg), h("p", { class: "hint", text: "Tap anywhere near the line." }));
          } };
      } },

    { id: "math", title: "Trading math", blurb: "Loss recovery. Pick the gain that gets you back to even.", par: 30,
      research: "Multiple choice (Av, 30 Oct: most users cannot do this in their heads). Each wrong option is a known mistake, and the explanation names it.",
      make() {
        const d = D.recovery, L = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80]), ans = Math.round(L / (100 - L) * 100);
        // The wrong options are the mistakes a beginner makes: the same
        // percentage back, or half again on top of it.
        const why = { [L]: `${L}% back is the common mistake: the gain is figured on the smaller amount left, so it takes more.`,
                      [Math.round(L * 1.5)]: `Half again on top of the loss is a guess, not the formula.`,
                      [Math.round(ans * 2)]: `That doubles the right answer.` };
        const opts = shuffle([...new Set([ans, L, Math.round(L * 1.5), Math.round(ans * 2)])]).slice(0, 4);
        if (!opts.includes(ans)) opts[0] = ans;
        return { key: L, prompt: `You lose ${L}% on a trade. What gain do you need just to get back to even?`, rule: d.rule, src: d.source,
          render(body, answer) {
            const row = h("div", { class: "opts" }); let done = false;
            shuffle(opts).forEach(v => row.append(h("button", { class: "opt", text: v + "%", onclick: e => {
              if (done) return; done = true;
              const ok = v === ans;
              [...row.children].forEach(b => { if (b.textContent === ans + "%") b.classList.add("right"); else if (b === e.currentTarget) b.classList.add("wrong"); });
              answer(ok, { why: `${L} / (100 − ${L}) x 100 = ${ans}%.` + (ok ? "" : " " + (why[v] || "")) });
            } })));
            body.append(row);
          } };
      } },
  ];

  // ---------------------------------------------------------------- state
  const st = () => Object.assign({ rounds: 0, answered: 0, correct: 0, best: {} }, Store.get(KEY, "state", {}));
  const save = v => Store.set(KEY, "state", v);

  // ---------------------------------------------------------------- home
  function home() {
    sheet.classList.remove("up");
    const v = st();
    screen.innerHTML = "";
    screen.append(h("button", { class: "today", onclick: () => round("today", shuffle(FAM).map(f => f)) }, h("b", { text: "Today's round" }), h("span", { text: `${FAM.length} questions, one from each family. About two minutes.` })));
    screen.append(h("div", { class: "totals" },
      h("div", {}, h("b", { text: v.rounds }), h("span", { text: "rounds" })),
      h("div", {}, h("b", { text: v.answered }), h("span", { text: "answered" })),
      h("div", {}, h("b", { text: v.correct }), h("span", { text: "right" }))));
    screen.append(h("div", { class: "h2", text: "Drill families" }));
    FAM.forEach(f => { const b = v.best[f.id]; screen.append(h("button", { class: "row", onclick: () => round(f.id, Array(5).fill(f)) }, h("h3", { text: f.title }), h("span", { class: "lv", text: b ? "best " + secs(b) : "Level 1" }), h("p", { text: f.blurb }))); });
  }

  // ---------------------------------------------------------------- round
  function round(id, fams) {
    const items = fams.map(f => Object.assign(f.make(), { fam: f }));
    const marks = []; let q = 0, right = 0, ms = 0;
    const next = () => {
      sheet.classList.remove("up");
      if (q >= items.length) return finish();
      const it = items[q];
      screen.innerHTML = ""; screen.scrollTop = 0;
      const dots = h("div", { class: "dots" }, items.map((_, i) => h("i", { class: marks[i] || (i === q ? "now" : "") })));
      screen.append(h("div", { class: "head" }, h("button", { class: "quit", text: "✕", "aria-label": "Quit", onclick: home }), dots, h("span", { class: "score", text: `${right}` })));
      screen.append(h("div", { class: "timer" }, h("i", { style: `animation-duration:${it.fam.par}s` })));
      screen.append(h("div", { class: "label fam-tag", text: it.fam.title }), h("p", { class: "prompt", text: it.prompt }));
      if (it.sub) screen.append(h("p", { class: "sub", text: it.sub }));
      const body = h("div"); screen.append(body);
      const t0 = performance.now();
      it.render(body, (ok, x = {}) => {
        ms += performance.now() - t0;
        screen.querySelector(".timer i").style.animationPlayState = "paused";
        if (ok) right++;
        marks[q] = ok ? "ok" : "no";
        buzz(ok ? 12 : [8, 50, 8]);
        screen.querySelector(".score").textContent = right;
        sheet.innerHTML = "";
        sheet.append(...[h("div", { class: "verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
          x.why ? h("p", { class: "why", text: x.why }) : null,
          x.flag ? h("p", { class: "flag", text: x.flag }) : null,
          it.rule ? h("blockquote", { class: "rule", text: it.rule }) : null,
          h("div", { class: "src", text: it.src }),
          h("button", { class: "next", text: q + 1 < items.length ? "Next" : "See result", onclick: () => { q++; next(); } })].filter(Boolean));
        setTimeout(() => sheet.classList.add("up"), ok ? 250 : 450);
      });
    };
    const finish = () => {
      const v = st(), pass = right / items.length >= GATE, prev = v.best[id];
      v.rounds++; v.answered += items.length; v.correct += right;
      const newBest = pass && (!prev || ms < prev);
      if (newBest) v.best[id] = Math.round(ms);
      save(v);
      screen.innerHTML = "";
      screen.append(h("div", { class: "done" },
        h("div", { class: "label", text: id === "today" ? "Today's round" : FAM.find(f => f.id === id).title }),
        h("div", { class: "big", text: `${right} of ${items.length}` }),
        h("div", { class: "word", text: pass ? (newBest ? "Passed · new personal best" : "Passed") : `Not passed yet · pass at ${Math.ceil(items.length * GATE)}` }),
        h("div", { class: "time", text: pass ? `${secs(ms)} on the answers` + (prev && !newBest ? ` · best ${secs(prev)}` : "") : "Accuracy first. Speed counts once a round passes." }),
        h("div", { class: "gain" }, "Your total: ", h("b", { text: `${v.correct} right` }), ` from ${v.answered} answered`),
        h("button", { class: "opt", text: "Play again", onclick: () => round(id, fams) }),
        h("button", { class: "opt", text: "Home", onclick: home })));
      buzz(pass ? [20, 60, 20] : 10);
    };
    next();
  }

  // ---------------------------------------------------------------- side panel
  async function side() {
    const host = document.getElementById("fams"); if (!host) return;
    let notes = {};
    try { notes = await fetch("edits/drills-proto.json", { cache: "no-store" }).then(r => r.ok ? r.json() : {}); } catch (e) {}
    let timer;
    const saveNotes = () => { clearTimeout(timer); timer = setTimeout(() => fetch("/dev-save/drills-proto", { method: "POST", body: JSON.stringify(notes) }), 500); };
    FAM.forEach(f => {
      const ta = h("textarea", { placeholder: "Note for this family" }); ta.value = notes[f.id] || "";
      ta.addEventListener("input", () => { notes[f.id] = ta.value; saveNotes(); });
      const p = h("p"); p.innerHTML = f.research;
      host.append(h("div", { class: "fam" }, h("div", { class: "fam-head" }, h("h2", { text: f.title }), h("button", { class: "play", text: "Play 5", onclick: () => round(f.id, Array(5).fill(f)) })), p, ta));
    });
    const ta = h("textarea", { placeholder: "General note (look and feel, what to add or drop)" }); ta.value = notes.general || "";
    ta.addEventListener("input", () => { notes.general = ta.value; saveNotes(); });
    host.append(h("div", { class: "fam" }, h("div", { class: "fam-head" }, h("h2", { text: "Overall" })), ta));
  }

  // ---------------------------------------------------------------- load
  Promise.all(["../content/drills.json", "../content/glossary.json", "../data/hb-img1.json", "../data/wb-img1.json"].map(u => fetch(u).then(r => r.json()))).then(([dr, gl, ...charts]) => {
    dr.drills.forEach(d => { D[d.id] = d; });
    // A term whose definition names it (a word of 5+ letters) gives itself away: left out.
    G = gl.entries.map(e => Object.assign({}, e, { ok: !e.term.split(/\W+/).filter(w => w.length >= 5).some(w => e.def.toLowerCase().includes(w.toLowerCase().replace(/s$/, ""))) }));
    CH = charts;
    home(); side();
  });
  return { FAM };
})();

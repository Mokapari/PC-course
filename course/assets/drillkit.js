// PC The Drills: the drill types from the phone prototypes (dev/drills-proto,
// Av 30 Oct to 1 Nov), moved into the app (Av, 3 Nov). They run in the
// trainer's own round (Trainer.play), so scoring, passing and personal
// bests are the same as every other drill.
//
// Terms: one drill per module, from the course glossary (each entry traced
// to the HB). Candles, Battlelines, Edge or middle: HB Ch 10 and Ch 11,
// quotes checked in hb.txt. Battlelines uses a fresh generated chart and
// the HB Ch 11 rule as written (Av, 1 Nov; 6 Nov). Edge or middle and Candles are
// schematic: no prices shown. Starting Line is rebuilt as Read what happened
// (Av, 5 Nov): price can reach the middle, stall or retreat, and the student
// reads which. The Zone diagram is dropped (Av, 5 Nov).

const DrillKit = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const money = n => "$" + n.toFixed(2);
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  // ---------------------------------------------------------------- charts
  const INK = "#1c1c1c";
  const NUM = "'D-DIN', Inter, sans-serif";
  // A built candle run as a chart: Stock XYZ, drawn like every other drill chart.
  const asChart = (ohlc, seed) => ({ ohlc, volume: null, dateLabels: [], priceStep: 5, seed });
  const hline = (c, price, a = {}) => s("line", Object.assign({ x1: 0, x2: c.W - c.R + 2, y1: c.y(price), y2: c.y(price), stroke: INK, "stroke-width": 2 }, a), c.svg);
  const svgY = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()).y; };
  // Drag a horizontal line anywhere on the chart, then lock it. Arrow keys move it too.
  function dragLine(c, lock, fmt) {
    const line = hline(c, 0, { stroke: INK, "stroke-width": 2.5, "stroke-dasharray": "7 5", visibility: "hidden" });
    const lab = s("text", { x: 8, y: 0, fill: INK, "font-size": 14, "font-weight": 700, "font-family": NUM, visibility: "hidden" }, c.svg);
    let Y = null, down = false, done = false;
    const place = v => { if (done) return; Y = Math.max(4, Math.min(c.H - 4, v)); line.setAttribute("y1", Y); line.setAttribute("y2", Y); line.setAttribute("visibility", "visible"); lab.setAttribute("y", Y - 8); lab.setAttribute("visibility", fmt ? "visible" : "hidden"); if (fmt) lab.textContent = fmt(c.p(Y)); lock.disabled = false; };
    c.svg.style.touchAction = "none"; c.svg.tabIndex = 0;
    c.svg.setAttribute("aria-label", "Chart. Drag, or use the up and down arrows, to place the line.");
    c.svg.addEventListener("pointerdown", e => { down = true; c.svg.setPointerCapture(e.pointerId); place(svgY(c.svg, e)); });
    c.svg.addEventListener("pointermove", e => { if (down) place(svgY(c.svg, e)); });
    c.svg.addEventListener("pointerup", () => { down = false; });
    c.svg.addEventListener("keydown", e => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); place((Y ?? c.H / 2) + (e.key === "ArrowUp" ? -3 : 3)); } });
    return { get y() { return Y; }, stop() { done = true; c.svg.style.cursor = ""; } };
  }
  // A run of schematic candles drifting from one price to another.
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
  // Options as the trainer draws them; marks the right one and the pick.
  function buttons(body, labels, right, onPick, cls = "") {
    const row = h("div", { class: "opts " + cls });
    labels.forEach(([v, t]) => row.append(h("button", { class: "btn pick big", text: t, onclick: e => {
      if (row.dataset.done) return; row.dataset.done = 1;
      [...row.children].forEach((b, k) => { if (labels[k][0] === right) b.classList.add("right"); else if (b === e.currentTarget) b.classList.add("wrong"); });
      onPick(v);
    } })));
    body.append(row);
    return row;
  }
  // The trainer shows item.explain after the answer; the kit fills it in first.
  const reply = (item, answer) => (ok, why) => { item.explain = why || null; buzz(ok ? 12 : [8, 50, 8]); answer(ok); };

  // A fresh chart with a Battleline above or below today's candle.
  // HB Ch 11, as written: start at today's candle and walk left one candle at
  // a time to the first top higher than the candles either side of it, above
  // today's top (the mirror for lows). Av, 1 Nov: match the book.
  function freshWindow(dir) {
    for (let t = 0; t < 60; t++) {
      const d = PCBook.fresh(["ups", "discovery", "battlezone"], 22), o = d.ohlc, L = o.length;
      const close = o[L - 1][3], today = dir === "above" ? o[L - 1][1] : o[L - 1][2];
      for (let i = L - 2; i >= 1; i--) {
        const v = dir === "above" ? o[i][1] : o[i][2];
        const local = [-1, 1].every(j => dir === "above" ? o[i + j][1] < v : o[i + j][2] > v);
        if (local && (dir === "above" ? v > today : v < today)) {
          const range = Math.max(...o.map(c => c[1])) - Math.min(...o.map(c => c[2]));
          if (Math.abs(v - close) < range * .08) break;
          const today = [PCBook.mark(d, L - 1, dir === "above" ? o[L - 1][2] : o[L - 1][1], "today", dir === "above")];
          const here = [{ t: "level", p: v, from: i }, PCBook.mark(d, i, v, "here", dir === "below", true)];
          if (/13/.test(money(v) + money(close)) || !PCBook.clean(d, today, here)) break;   // no 13 anywhere (owner, 17 Oct)
          return { d, ohlc: o, i, level: v, close, ago: L - 1 - i, range, today, here, key: [d.seed, dir].join("/") };
        }
      }
    }
  }

  // ---------------------------------------------------------------- drills
  const B10 = "Handbook, Chapter 10, Putting it All Together";
  const B11 = "Handbook, Chapter 11";
  const MODCH = { 1: [0, 1, 2, 3, 4], 2: [5, 6, 7], 3: [8, 9, 10, 11], 4: [12, 13, 14, 15], 5: [16, 17, 18, 19], 6: [20, 21, 22, 23] };
  let G = [];
  const DRILLS = [];

  // Terms: read the definition, name the term, then Sure or Guess.
  function termsDrill(m) {
    // The well (Av, 6 Nov): this module's terms and every earlier module's, so a
    // short module does not ask the same few. Unseen terms come first.
    const own = G.filter(e => e.ok && MODCH[m].includes(e.hbCh)), pool = G.filter(e => e.ok && Object.keys(MODCH).filter(k => k <= m).some(k => MODCH[k].includes(e.hbCh)));
    if (own.length < 4) return null;
    const chs = [...new Set(own.map(e => e.hbCh))].sort((a, b) => a - b).filter(c => c > 0);
    return { id: "kit-terms-m" + m, kind: "kit", cat: "terms", module: m, chapter: chs.length > 1 ? chs[0] + " to " + chs[chs.length - 1] : String(chs[0] || 1),
      title: "Terms", blurb: "Read the definition, name the term.", count: Math.min(8, pool.length),
      hint: "Look for the word in the definition that points to the term.",
      source: "Course glossary, from the Handbook", rule: null,
      make(round) {
        const t = pick(pool);
        // Distractors: same kind of entry first (a rule beside rules), any
        // module; any entry can be a wrong answer, only the asked one must not
        // give itself away. Filled from the rest so there are always three.
        // (Av, 3 Nov: a rule had shown with one option.)
        const others = G.filter(e => e !== t && e.term !== t.term);
        const same = [...shuffle(others.filter(e => e.group === t.group)), ...shuffle(others.filter(e => e.group !== t.group))].slice(0, 3);
        const item = { key: t.term, reveal: t.term, prompt: "Which term is this?", hint: `It starts with ${t.term.replace(/^Rule \d+ /, "")[0]}. Chapter ${t.hbCh || "1"}${t.hbTitle ? ", " + t.hbTitle : ""}.`, rule: t.source + (t.hbTitle ? " · " + t.hbTitle : ""),
          render(body, answer) {
            const done = reply(item, answer);
            body.append(h("blockquote", { class: "kit-def", text: t.def }));
            const row = h("div", { class: "opts" }); let chosen = null;
            const sure = h("div", { class: "opts kit-sure", hidden: true },
              h("button", { class: "btn pick", text: "Sure", onclick: () => finish(true) }), h("button", { class: "btn pick", text: "Guess", onclick: () => finish(false) }));
            const finish = sureOf => {
              sure.remove();
              const ok = chosen.textContent === t.term;
              [...row.children].forEach(b => { if (b.textContent === t.term) b.classList.add("right"); else if (b === chosen) b.classList.add("wrong"); });
              done(ok, (ok ? `${t.term}.` : `It is ${t.term}.`) + (!ok && sureOf ? " You were sure, and it was a miss: worth a second look." : ok && !sureOf ? " Right, on a guess: it will come round again." : ""));
            };
            shuffle([t, ...same]).forEach(e => row.append(h("button", { class: "btn pick big", text: e.term, onclick: ev => { if (chosen) return; chosen = ev.currentTarget; chosen.classList.add("sel"); sure.hidden = false; } })));
            body.append(row, sure);
          } };
        return item;
      } };
  }

  DRILLS.push({ id: "kit-candles", kind: "kit", cat: "charting", module: 3, chapter: 10, count: 8,
    title: "Candles", blurb: "Two candles. Where did the range end?",
    hint: "Ignore the colour and the body. Look only at the end of each range.",
    source: "Handbook, Chapter 10, Key Takeaways", rule: "I do not care about the colour of a candle or the shape of it. I care where its range ended.",
    make() {
      const end = pick(["higher", "lower"]), same = Math.random() < .3;
      const a = rand(40, 60), diff = same ? 0 : rand(2, 3.6) * pick([1, -1]);   // audit, 18 Nov: at least $2 apart, visible at phone width
      const hiEnd = end === "higher";
      const mk = (top, bodyBig, green) => { const len = rand(10, 18), span = bodyBig ? len * rand(.55, .8) : len * rand(.1, .25); const b0 = hiEnd ? top - rand(1.5, 4) : top + rand(1.5, 4); const op = hiEnd ? b0 - (green ? span : 0) : b0 + (green ? 0 : span), cl = hiEnd ? b0 - (green ? 0 : span) : b0 + (green ? span : 0); const c = hiEnd ? [op, top, top - len, cl] : [op, top + len, top, cl]; c.up = green; return c; };
      const eL = a, eR = a + diff, greenL = Math.random() < .5;
      // The candle whose range ended further gets the smaller body, to mislead.
      const better = diff === 0 ? null : (hiEnd ? (eR > eL ? "Right" : "Left") : (eR < eL ? "Right" : "Left"));
      const big = better === "Left" ? "R" : better === "Right" ? "L" : pick(["L", "R"]);
      const cL = mk(eL, big === "L", greenL), cR = mk(eR, big === "R", !greenL), ans = better || "Same";
      const item = { key: [end, ans, Math.round(a * 10)].join("/"), prompt: `Which candle's range ended ${end}?`,
        render(body, answer) {
          const done = reply(item, answer);
          const d = asChart([cL, cR], ""), o = { body: .3, height: 240, headroom: .18, gutter: 0 }, fig = h("div", { class: "kit-fig" });
          PCBook.plate(fig, d, [], o);
          body.append(fig);
          buttons(body, [["Left", "Left"], ["Same", "Same"], ["Right", "Right"]], ans, v => {
            fig.replaceChildren();
            PCBook.plate(fig, d, [cL, cR].map(x => ({ t: "level", p: hiEnd ? x[1] : x[2], tag: false })), o);
            done(v === ans, ans === "Same" ? `Both ranges ended at the same ${hiEnd ? "high" : "low"}. Colour and body make no difference.` : `The ${ans.toLowerCase()} candle's range ended ${end}, whatever its colour or body.`);
          }, "three");
        } };
      return item;
    } });

  DRILLS.push({ id: "kit-battlelines", kind: "kit", cat: "battle", module: 3, chapter: 11, count: 6,
    title: "Battlelines", blurb: "A fresh chart, read backwards. Drag the line to the level.",
    hint: "Start at today's candle and walk left, one candle at a time.",
    source: B10, rule: "When I look at a Daily Chart, I identify where previous price discovery has ended above and below the current price. I call these levels Battlelines.",
    make() {
      const dir = pick(["above", "below"]), w = freshWindow(dir);
      if (!w) return null;
      const item = { key: w.key, prompt: `Reading backwards from today, where did price discovery last end ${dir} today's candle?`,
        render(body, answer) {
          const done = reply(item, answer);
          const fig = h("div", { class: "kit-fig" }), c = PCBook.plate(fig, w.d, w.today);
          const lock = h("button", { class: "btn primary kit-lock", text: "Lock the line", disabled: true });
          const dl = dragLine(c, lock, v => money(v));
          lock.onclick = () => {
            if (lock.dataset.done) return; lock.dataset.done = 1; dl.stop(); lock.remove();
            const got = c.p(dl.y), ok = Math.abs(got - w.level) <= w.range * .035;
            fig.replaceChildren();
            PCBook.plate(fig, w.d, ok ? w.here : [...w.here, { t: "level", p: got, color: "#111", thin: true, tag: false, label: "your line" }]);
            done(ok, `${dir === "above" ? "Price last stopped going up" : "Price last stopped going down"} at ${money(w.level)}, ${w.ago} candles back. Your line: ${money(got)}.`);
          };
          body.append(fig, h("p", { class: "tr-gate", text: "Touch the chart and drag. Lock it when it sits on the level." }), lock);
        } };
      return item;
    } });

  DRILLS.push({ id: "kit-zones", kind: "kit", cat: "battle", module: 3, chapter: 10, count: 10,
    title: "Edge or middle?", blurb: "Where is price in the Battlezone? Trade or wait.",
    hint: "Edges are where price discovery ended. The middle is no man's land.",
    source: B10, rule: "Another important rule is that I do not take trades in the middle of a Battlezone, only at the edges.",
    make() {
      const edge = Math.random() < .5, f = edge ? pick([rand(.04, .13), rand(.87, .96)]) : rand(.38, .62);
      // Audit, 18 Nov: the old path drifted a few dollars and read as a flat line.
      // Now price travels: from the middle out to an edge, or from an edge in to the middle.
      const lo = 40, hi = 60, at = lo + (hi - lo) * f, from = edge ? (f < .5 ? rand(48, 53) : rand(47, 52)) : pick([lo + rand(1.5, 3.5), hi - rand(1.5, 3.5)]);
      const ohlc = run(from, at, 12, 1.3), ans = edge ? "Edge" : "Middle";
      const item = { key: [edge, Math.round(f * 100), Math.round(from)].join("/"), prompt: "Price is in a Battlezone. Edge or middle?",
        render(body, answer) {
          const done = reply(item, answer);
          const fig = h("div", { class: "kit-fig" });
          PCBook.plate(fig, asChart(ohlc, ""), [{ t: "level", p: hi, label: "battleline" }, { t: "level", p: lo, label: "battleline", below: true }], { min: lo - 5, max: hi + 5 });
          body.append(fig);
          buttons(body, [["Edge", "Edge · trade"], ["Middle", "Middle · wait"]], ans, v => done(v === ans,
            edge ? "At the edge, where price discovery ended. That is where trades are taken." : "In the middle of the zone. No trade there: wait for an edge."), "two");
        } };
      return item;
    } });

  // Starting Line (Av, 5 Nov): the book says price will "want" the middle, a
  // tendency, so every outcome shows. Each chart is checked before it is used.
  const START = {
    reach: ["Reached the Starting Line", "It reached the Starting Line. This is the tendency he trades on: far enough toward the midpoint to take profits or at least raise the stop."],
    stall: ["Stalled short of it", "Short of the Starting Line. Price will \u201cwant\u201d the middle: a high probability, not a certainty. Your stop still decides."],
    back: ["Closed back through the line", "It closed back through the Battleline. The middle was a tendency, not a promise. Check the close against your stop: the Battleline tells you where wrong begins."],
  };
  DRILLS.push({ id: "kit-start", kind: "kit", cat: "battle", module: 3, chapter: 10, count: 10,
    title: "Starting Line", blurb: "Price broke into the zone. What did it do next?",
    hint: "The middle is where price wants to go. Wants, not will.",
    source: B10, rule: "When price breaks through a Battleline and enters a Battlezone, it will \u201cwant\u201d to move toward the middle of that zone as quickly as possible.",
    make() {
      const lo = 40, hi = 60, mid = 50, up = Math.random() < .5, d = up ? 1 : -1, line = up ? lo : hi, kind = pick(Object.keys(START));
      const far = c => d > 0 ? c[1] : c[2], past = (p, q) => d * (p - q);
      let ohlc, after;
      for (let t = 0; t < 200; t++) {
        const pre = run(line - d * rand(5, 8), line - d * rand(.6, 1.2), 7, .5);
        const brk = run(pre[6][3], line + d * rand(1.2, 2), 1, .4), c = brk[0][3];
        after = kind === "reach" ? run(c, mid + d * rand(0, 1.2), 5, .5)
          : kind === "stall" ? run(c, line + d * rand(3, 5.5), 5, .4)
          : (a => a.concat(run(a[1][3], line - d * rand(1, 2.5), 3, .5)))(run(c, line + d * rand(2.5, 4), 2, .4));
        ohlc = pre.concat(brk, after);
        const last = after[after.length - 1][3];
        if (kind === "reach" && past(last, mid) >= 0) break;
        if (kind === "stall" && past(last, line) > 1 && after.every(k => past(far(k), mid) < -1.5)) break;
        if (kind === "back" && past(last, line) < -.5) break;
      }
      const item = { key: [kind, up, ...ohlc.slice(-2).map(k => Math.round(k[3] * 10))].join("/"), prompt: "Price broke through the Battleline into the zone. What did it do next?",
        render(body, answer) {
          const done = reply(item, answer);
          const fig = h("div", { class: "kit-fig" });
          PCBook.plate(fig, asChart(ohlc, ""), [{ t: "level", p: hi, label: "battleline" }, { t: "level", p: mid, thin: true, label: "starting line" }, { t: "level", p: lo, label: "battleline", below: true }], { extra: [lo, hi], headroom: .06 });
          body.append(fig);
          buttons(body, Object.entries(START).map(([k, v]) => [k, v[0]]), kind, v => done(v === kind, START[kind][1]));
        } };
      return item;
    } });

  // Charting drills (Av, 6 Nov): a fresh checked chart each question. The
  // chart asks, then the same chart comes back marked with the answer.
  const B12 = "Handbook, Chapter 12, Sizing & Trade Setups", B18 = "Handbook, Chapter 18, Searching for Trade Candidates";
  const onPlate = (d, ann) => { const box = h("div", { class: "tr-chart" }); PCBook.plate(box, d, ann); return box; };
  const asked = (d, bare, shown, item) => Object.assign(item, { before(host) { host.append(onPlate(d, bare)); }, fig: () => onPlate(d, shown) });

  // HB Ch 12: in trend is a run of three higher highs and higher lows, or the
  // inverse. In trend here is three in a row, so it holds however the three
  // are counted; not in trend has no run of three in highs or in lows, so a
  // dirty trend is never the right answer to "Not in trend".
  const rising = (o, i, k) => o[i][k] > o[i - 1][k], falling = (o, i, k) => o[i][k] < o[i - 1][k];
  const three = (test, o, e, k) => [0, 1, 2].every(j => test(o, e - j, k));
  function readTrend(o, e) {
    const hh = three(rising, o, e, 1), hl = three(rising, o, e, 2), lh = three(falling, o, e, 1), ll = three(falling, o, e, 2);
    return hh && hl ? "Uptrend" : lh && ll ? "Downtrend" : hh || hl || lh || ll ? null : "Not in trend";
  }
  DRILLS.push({ id: "kit-trend", kind: "kit", cat: "charting", module: 4, chapter: 12, count: 8,
    title: "In trend?", blurb: "The last four candles: three higher highs and higher lows, the inverse, or neither.",
    hint: "Inside the box, compare each candle's high and low with the one before it. Three higher highs and three higher lows in a row is an uptrend; three lower of each, a downtrend. Anything else is not in trend, whatever the rest of the chart did.",
    source: B12, rule: "a stock is already in an uptrend as defined by a minimum of three candles with three higher highs and higher lows (inverse if looking short)",
    make() {
      const want = pick(["Uptrend", "Downtrend", "Not in trend"]);
      for (let t = 0; t < 40; t++) {
        const full = PCGen.build(pick(["uptrend", "downtrend", "discovery", "ups", "battlezone"]), Math.random()), o = full.ohlc;
        const ends = [...o.keys()].filter(e => e >= 14 && readTrend(o, e) === want); if (!ends.length) continue;
        const e = pick(ends), d = PCBook.tail(full, 14, e + 1), n = d.ohlc.length, run = d.ohlc.slice(n - 4);
        const box = [{ t: "zone", i0: n - 4, i1: n - 1, p0: Math.min(...run.map(c => c[2])), p1: Math.max(...run.map(c => c[1])) }];
        if (!PCBook.clean(d, box)) continue;
        // Audit, 18 Nov: the window is boxed on the question too, so a chart that
        // rose overall but stalled in its last four candles is not read as an uptrend.
        const hs = run.map(c => money(c[1])).join(", "), ls = run.map(c => money(c[2])).join(", ");
        return asked(d, box, box, { key: [full.seed, e].join("/"), prompt: "Read the four boxed candles, today's on the right. Is price in trend?", options: ["Uptrend", "Downtrend", "Not in trend"], answer: want,
          explain: `Highs ${hs}. Lows ${ls}. ` + (want === "Uptrend" ? "Three higher highs and three higher lows in a row: in trend, upward." : want === "Downtrend" ? "Three lower highs and three lower lows in a row: in trend, downward." : "Neither three higher highs and higher lows in a row, nor three lower of each: not in trend, whatever came before the box.") });
      }
    } });

  // HB Ch 12: LCD and HCD. Stopping the chart before the confirmation candle
  // gives the third case: the trigger is in, the close is not.
  const CONFIRM = { lcd: "Confirmation Candle: A daily close above the Trigger Candle high. If the Confirmation Candle takes longer than 2 days from the Trigger Candle, it is no longer a valid LCD, so no trade unless another valid setup occurs.",
    hcd: "Confirmation Candle: A daily close below the Trigger Candle low. If the Confirmation Candle takes longer than 2 days from the Trigger Candle, it is no longer a valid HCD, so no trade unless another valid setup occurs." };
  DRILLS.push({ id: "kit-setup", kind: "kit", cat: "charting", module: 4, chapter: 12, count: 8,
    title: "LCD or HCD?", blurb: "Find the trigger candle, then check the close. Confirmed, or not yet?",
    hint: "Find where the trend ended. Then ask what the closes did after that candle.",
    source: B12, rule: CONFIRM.lcd,
    make() {
      for (let t = 0; t < 30; t++) {
        const kind = pick(["lcd", "hcd"]), yes = Math.random() < .6, full = PCGen.build(kind, Math.random()), { trigger, confirm } = full.marks, up = kind === "lcd";
        const d = PCBook.tail(full, 24, yes ? confirm + 1 : confirm), i = trigger - d.off, q = d.ohlc[i], edge = up ? q[1] : q[2];
        const shown = [{ t: "level", p: edge, from: i }, PCBook.mark(d, i, up ? q[2] : q[1], "trigger", up)];
        if (yes) shown.push(PCBook.mark(d, d.ohlc.length - 1, up ? d.ohlc[d.ohlc.length - 1][1] : d.ohlc[d.ohlc.length - 1][2], "confirmation", !up));
        if (!PCBook.clean(d, shown) || /13/.test(money(edge))) continue;
        return asked(d, [], shown, { key: [full.seed, yes].join("/"), prompt: "Read the end of the chart, today's candle on the right. What has printed?", options: ["LCD", "HCD", "Not confirmed"], answer: yes ? kind.toUpperCase() : "Not confirmed", rule: CONFIRM[kind],
          explain: yes ? `The trigger candle ended the ${up ? "downtrend" : "uptrend"}, and a daily close ${up ? "above its high" : "below its low"} of ${money(edge)} came within 2 days. ${kind.toUpperCase()}.`
            : `The trigger candle ended the ${up ? "downtrend" : "uptrend"}, but no daily close ${up ? "above its high" : "below its low"} of ${money(edge)} yet. Not confirmed.` });
      }
    } });

  // HB Ch 12: the Gap Trade. Built from below; the mirror is the short case.
  DRILLS.push({ id: "kit-gap", kind: "kit", cat: "charting", module: 4, chapter: 12, count: 8,
    title: "Gap trade", blurb: "Price is back at the gap. Has a candle closed into it?",
    hint: "The Break Level is the edge of the gap price reaches first. Only a close counts.",
    source: B12, rule: "Trigger and Confirmation: Any candle that closes above/below where the gap previously started/ended. I also refer to this as the Break Level.",
    make() {
      for (let t = 0; t < 40; t++) {
        const yes = Math.random() < .5, long = Math.random() < .5, full = PCGen.build("gap", Math.random()), m = full.marks;
        if (full.ohlc.slice(m.gap, m.brk).some(c => c[3] > m.gapBot)) continue;   // closed in early: the trade has already triggered
        let d = PCBook.tail(full, 34, yes ? m.brk + 1 : m.brk), near = m.gapBot, far = m.gapTop;
        if (m.gap - 1 < d.off) continue;
        if (!long) { d = PCBook.mirror(d); near = d.flip(near); far = d.flip(far); }
        const close = d.ohlc[d.ohlc.length - 1][3], lines = [{ t: "level", p: far }, { t: "level", p: near }];
        // Audit, 18 Nov: a close a few cents from the Break Level is a coin toss on a phone. Keep it clear.
        if (Math.abs(close - near) / near < .006) continue;
        const shown = [...lines, PCBook.mark(d, d.ohlc.length - 1, close, "today", !long)];
        if (!PCBook.clean(d, shown) || /13/.test(money(close))) continue;
        return asked(d, lines, shown, { key: [full.seed, yes, long].join("/"), prompt: "The dashed lines are the edges of the gap. Has the Gap Trade triggered today?", options: ["Triggered", "Not yet"], answer: yes ? "Triggered" : "Not yet",
          explain: yes ? `Today closed at ${money(close)}, inside the gap and past the Break Level at ${money(near)}. Triggered.` : `Today closed at ${money(close)}, not yet past the Break Level at ${money(near)}. It takes a close. Not yet.` });
      }
    } });

  // HB Ch 18: no level you can see straight away, no candidate.
  DRILLS.push({ id: "kit-skip", kind: "kit", cat: "charting", module: 5, chapter: 18, count: 8,
    title: "Level or move on?", blurb: "You pull up the chart. Is there a level, or do you move on?",
    hint: "Look for highs or lows that stop at the same price.",
    source: B18, rule: "If you pull up a chart and cannot immediately see a level where previous price discovery has ended, move on.",
    make() {
      const level = Math.random() < .5;   // set once: messy charts fail the check more often
      for (let t = 0; t < 40; t++) {
        if (level) {
          const full = PCGen.build("poke", Math.random()), d = PCBook.tail(full, 34, full.marks.last), p = full.marks.level, line = [{ t: "level", p }];
          if (d.ohlc.some(c => c[1] > p + .011) || !PCBook.clean(d, line) || /13/.test(money(p))) continue;   // the level must hold in view
          return asked(d, [], line, { key: full.seed, prompt: "You pull up the chart. Can you see a level straight away?", options: ["Clean level", "Move on"], answer: "Clean level",
            explain: `The tops keep stopping at ${money(p)}. Price discovery ended there: that is a level.` });
        }
        const full = PCGen.build("messy", Math.random()), d = PCBook.tail(full, 40), sw = PCGen.swings(d, 2);
        const lined = (idx, k) => idx.map(i => d.ohlc[i][k]).sort((a, b) => a - b).some((v, j, a) => j && Math.abs(v - a[j - 1]) / v < .006);
        if (lined(sw.hi, 1) || lined(sw.lo, 2) || !PCBook.clean(d)) continue;
        return asked(d, [], [], { key: full.seed, prompt: "You pull up the chart. Can you see a level straight away?", options: ["Clean level", "Move on"], answer: "Move on",
          explain: "The highs and lows do not line up into a level. Do not force it: move on." });
      }
    } });

  const ready = Promise.all(["content/glossary.json"].map(u => fetch(u).then(r => r.json()))).then(([gl]) => {
    // A term whose definition names it (a word of 5+ letters) gives itself away: left out.
    G = gl.entries.map(e => Object.assign({}, e, { ok: !e.term.split(/\W+/).filter(w => w.length >= 5).some(w => e.def.toLowerCase().includes(w.toLowerCase().replace(/s$/, ""))) }));
    for (let m = 1; m <= 6; m++) { const d = termsDrill(m); if (d) DRILLS.unshift(d); }
    return DRILLS;
  });
  return { ready, DRILLS, glossary: () => G };
})();

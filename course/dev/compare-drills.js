// Section 5: drill and practice figures (trainer drills, the trade plan
// builder, chart replay). Sample numbers are the content's own or
// placeholders; every chart stays "Illustrative chart, not market data".
(() => {
  const { K, plate, serif, mono, arrow, outline, dashed, tick, cross, candles, axis } = CMP;
  const { BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot } = K;
  const plan = D => D.ch01.parts[7].exercises[1].slots[0][0];
  const replay = D => D.ch02.parts[8].exercises[0].charts[0];
  const ILL = "Illustrative chart, not market data";
  const money = v => v.toFixed(2);
  // Seeded numbers for the confirm drill, so the page prints the same each time.
  const seeded = (sd = 7) => (a, b) => { sd = (sd * 1664525 + 1013904223) % 4294967296; return a + Math.round(sd / 4294967296 * (b - a)); };

  // ------------------------------------------------------------ plan chart
  CMP.add({
    id: "planChart", group: "Drills and practice", title: "Trade plan builder: the plan's chart",
    where: "Every chapter's Practice, Trade plan builder (a generated Stock XYZ per plan)",
    idea: "The stop and the target are drawn and priced; the student reads gain over loss against 2.0 and makes the call",
    now: "cream, green and red candles, target, level and stop priced on the right",
    asis: D => Diagrams.drill.planChart(plan(D)),
    opts: [
      ["The gain and the loss as zones: entry to target shaded light, entry to stop shaded red, so the two distances are seen before they are read", D => {
        const p = plan(D), g = plate("Plan chart with the gain and loss shown as zones", 640, 360), box = { x0: 24, x1: 470, y0: 20, y1: 320 };
        const sc = candles(g, p.ohlc, box, { extra: [p.stop, p.target] });
        rect(g, box.x0, sc.y(p.target), 470 - 24, sc.y(p.price) - sc.y(p.target), INK, { opacity: .07 });
        rect(g, box.x0, sc.y(p.price), 470 - 24, sc.y(p.stop) - sc.y(p.price), RED, { opacity: .12 });
        [[p.target, "target", INK], [p.price, "level", MID], [p.stop, "stop", RED]].forEach(([v, l, c]) => { ln(g, box.x0, sc.y(v), 478, sc.y(v), c, 1.4); mono(g, 486, sc.y(v) + 5, money(v), { c }); cap(g, 626, sc.y(v) + 5, l, c, { a: "end", s: 10 }); });
        cap(g, 40, (sc.y(p.target) + sc.y(p.price)) / 2 + 4, "gain", INK, { s: 11 }); cap(g, 40, (sc.y(p.price) + sc.y(p.stop)) / 2 + 4, "loss", RED, { s: 11 });
        tx(g, 24, 348, ILL, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
      ["A price ladder at the right: candles on the left, the three prices stacked on a ruler with the gain and loss as two bars", D => {
        const p = plan(D), g = plate("Plan chart with a price ladder", 640, 360), box = { x0: 24, x1: 400, y0: 20, y1: 320 };
        const sc = candles(g, p.ohlc, box, { extra: [p.stop, p.target] });
        [p.target, p.price, p.stop].forEach(v => dashed(g, box.x0, sc.y(v), 430, sc.y(v), MID, 1));
        rect(g, 440, sc.y(p.target), 26, sc.y(p.price) - sc.y(p.target), INK);
        rect(g, 440, sc.y(p.price), 26, sc.y(p.stop) - sc.y(p.price), RED);
        [[p.target, "target"], [p.price, "level (entry)"], [p.stop, "stop"]].forEach(([v, l]) => { mono(g, 478, sc.y(v) + 5, money(v)); cap(g, 540, sc.y(v) + 4, l, MID, { s: 10 }); });
        tx(g, 24, 348, ILL, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
      ["Ink and red: hollow up, filled down, today's candle red; each line named on the chart, its price in a tag", D => {
        const p = plan(D), n = p.ohlc.length, g = plate("Plan chart in ink with named lines", 640, 360), box = { x0: 24, x1: 520, y0: 20, y1: 320 };
        const sc = candles(g, p.ohlc, box, { extra: [p.stop, p.target], scheme: "hollow", hot: [n - 1] });
        [[p.target, "target", INK], [p.price, "level", MID], [p.stop, "stop", RED]].forEach(([v, l, c]) => {
          ln(g, box.x0, sc.y(v), 528, sc.y(v), c, 1.2, l === "level" ? { "stroke-dasharray": "5 4" } : {});
          tx(g, box.x0 + 4, sc.y(v) - 6, l, { f: "serif", i: 1, s: 14, c });
          rect(g, 532, sc.y(v) - 11, 80, 22, c === MID ? BAND : c, { rx: 3 }); mono(g, 572, sc.y(v) + 5, money(v), { c: c === MID ? INK : "#fff", a: "middle", s: 13 });
        });
        tx(g, 24, 348, ILL, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
      ["The levels only: the closes as a single line, the three prices as the subject; the shape of the trade before the candles", D => {
        const p = plan(D), g = plate("Plan chart as a line of closes with the three levels", 640, 360);
        const all = p.ohlc.map(c => c[3]).concat([p.stop, p.target]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .1;
        const y = v => 20 + (hi + pad - v) / (hi - lo + 2 * pad) * 300, x = i => 24 + i * 440 / (p.ohlc.length - 1);
        s("polyline", { points: p.ohlc.map((c, i) => `${x(i)},${y(c[3])}`).join(" "), fill: "none", stroke: INK, "stroke-width": 2.2 }, g);
        dot(g, x(p.ohlc.length - 1), y(p.ohlc[p.ohlc.length - 1][3]), 5, RED);
        [[p.target, "target", INK], [p.price, "level", MID], [p.stop, "stop", RED]].forEach(([v, l, c]) => { ln(g, 24, y(v), 478, y(v), c, 1.6); mono(g, 486, y(v) + 5, money(v), { c }); cap(g, 626, y(v) + 5, l, c, { a: "end", s: 10 }); });
        tx(g, 24, 348, ILL, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ plan calendar
  CMP.add({
    id: "planCalendar", group: "Drills and practice", title: "Trade plan builder: the calendar",
    where: "Trade plan builder, the binary events step",
    idea: "Double the thesis for your window, then look for binary events inside it; the event is measured, not automatic (HB 347)",
    now: "a strip of day boxes, the window bracketed, events as dots with names",
    asis: D => Diagrams.drill.planCalendar(plan(D)),
    opts: [
      ["A month grid: seven columns, the window shaded, the event marked on its day", D => {
        const p = plan(D), g = plate("The window on a month grid with the event", 640, 300);
        ["M", "T", "W", "T", "F", "S", "S"].forEach((d, c) => cap(g, 200 + c * 60 + 26, 40, d, MID, { a: "middle", s: 10 }));
        for (let d = 1; d <= 21; d++) {
          const c = (d - 1) % 7, r = Math.floor((d - 1) / 7), x = 200 + c * 60, y = 54 + r * 60, inW = d <= p.window, ev = p.calendar.find(e => e.day === d);
          rect(g, x, y, 54, 54, inW ? BAND : BG, inW ? {} : { stroke: BAND });
          tx(g, x + 8, y + 18, String(d), { f: "mono", s: 11, c: MID });
          if (ev) { dot(g, x + 27, y + 34, 8, ev.what === "Earnings" ? RED : INK); }
        }
        tx(g, 40, 80, `Thesis ${p.days} days.`, { f: "serif", s: 20 }); tx(g, 40, 108, `Window ${p.window} days.`, { f: "serif", s: 20, c: RED });
        p.calendar.forEach((e, k) => tx(g, 40, 160 + k * 24, `● ${e.what}, day ${e.day}`, { f: "serif", i: 1, s: 16 }));
        return g;
      }],
      ["A timeline with flags: the thesis, then the doubled window bracketed; each event a flag on its day", D => {
        const p = plan(D), g = plate("A timeline with the window and event flags", 640, 200), days = Math.max(p.window + 6, ...p.calendar.map(e => e.day + 2)), x = d => 40 + d / days * 560;
        ln(g, 40, 130, 600, 130, INK, 1.4);
        rect(g, x(0), 120, x(p.days) - x(0), 20, MID, { opacity: .35 }); rect(g, x(p.days), 120, x(p.window) - x(p.days), 20, RED, { opacity: .35 });
        cap(g, x(0), 160, `thesis ${p.days} days`, MID, { s: 10 }); cap(g, x(p.window), 160, `window ${p.window} days`, RED, { a: "end", s: 10 });
        p.calendar.forEach(e => { ln(g, x(e.day), 130, x(e.day), 64, INK, 1.4); s("polygon", { points: `${x(e.day)},64 ${x(e.day) + 40},72 ${x(e.day)},80`, fill: e.what === "Earnings" ? RED : INK }, g); tx(g, x(e.day) + 4, 56, `${e.what}, day ${e.day}`, { f: "serif", i: 1, s: 14 }); });
        return g;
      }],
      ["A verdict list: each event with its day, inside or outside the window, and measured; the call left to the student", D => {
        const p = plan(D), g = plate("Events listed against the window", 640, 200);
        tx(g, 40, 50, `Your window: ${p.window} days (thesis ${p.days}, doubled).`, { f: "serif", s: 20 });
        ln(g, 40, 66, 600, 66, INK, 1);
        p.calendar.forEach((e, k) => { const y = 100 + k * 34, inW = e.day <= p.window; tx(g, 40, y, e.what, { s: 15, w: 700 }); mono(g, 220, y, "day " + e.day, { c: MID }); tx(g, 340, y, inW ? "inside the window" : "outside the window", { f: "serif", i: 1, s: 16, c: inW ? RED : MID }); tx(g, 600, y, "measure it", { f: "serif", i: 1, s: 15, a: "end" }); });
        if (!p.calendar.length) tx(g, 40, 100, "No known events.", { f: "serif", i: 1, s: 16 });
        return g;
      }],
      ["One bar: the thesis in grey, doubled to the window in red, the event a notch cut into the bar on its day", D => {
        const p = plan(D), g = plate("The window as one bar with the event notched", 640, 160), days = Math.max(p.window + 4, ...p.calendar.map(e => e.day + 2)), x = d => 40 + d / days * 560;
        rect(g, x(0), 70, x(p.days) - x(0), 34, MID); rect(g, x(p.days), 70, x(p.window) - x(p.days), 34, RED);
        tx(g, x(p.days) - 8, 93, `${p.days} days`, { s: 13, w: 600, c: "#fff", a: "end" }); tx(g, x(p.window) - 8, 93, "DOUBLE IT", { s: 13, w: 700, c: "#fff", a: "end" });
        p.calendar.forEach(e => { rect(g, x(e.day) - 3, 62, 6, 50, INK); tx(g, x(e.day), 52, `${e.what}, day ${e.day}`, { f: "serif", i: 1, s: 14, a: "middle" }); });
        cap(g, 40, 136, `window: ${p.window} days`, INK, { s: 11 });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ replay
  CMP.add({
    id: "replay", group: "Drills and practice", title: "Chart replay: close or poke",
    where: "Ch 2 Practice, Chart replay; also Pause and place at Ch 2 P4",
    idea: "A break is confirmed by a daily close beyond the level; a poke through and back is not. Wait for the train to leave the station",
    now: "cream, green and red candles, the level dashed and priced, today boxed, a day counter",
    asis: D => { const r = replay(D); return Diagrams.drill.replay(r.ohlc, r.level, r.asks[0].at); },
    opts: [
      ["Ink and red, hollow up, filled down; today in red; the level labelled as the station", D => {
        const r = replay(D), up = r.asks[0].at, o = r.ohlc.slice(0, up + 1), g = plate("Replay in ink with the level as the station", 1000, 440), box = { x0: 30, x1: 860, y0: 20, y1: 400 };
        const sc = candles(g, o, { ...box, x1: 30 + (860 - 30) * o.length / r.ohlc.length }, { extra: [r.level, ...r.ohlc.flat()], scheme: "hollow", hot: [o.length - 1] });
        ln(g, 30, sc.y(r.level), 880, sc.y(r.level), INK, 1.4, { "stroke-dasharray": "8 6" });
        mono(g, 890, sc.y(r.level) + 5, money(r.level)); tx(g, 890, sc.y(r.level) - 12, "the station", { f: "serif", i: 1, s: 16 });
        tx(g, 30, 428, ILL, { f: "serif", i: 1, s: 14, c: MID }); cap(g, 860, 428, `day ${up + 1} of ${r.ohlc.length}`, MID, { a: "end", s: 11 });
        return g;
      }],
      ["History muted, today in full colour with its close marked by a tick and its wick labelled", D => {
        const r = replay(D), up = r.asks[0].at, o = r.ohlc.slice(0, up + 1), g = plate("Replay with today in colour, close and wick labelled", 1000, 440), box = { x0: 30, x1: 30 + 830 * o.length / r.ohlc.length, y0: 20, y1: 400 };
        const sc = candles(g, o, box, { extra: [r.level, ...r.ohlc.flat()], scheme: "mute", hot: [o.length - 1] });
        ln(g, 30, sc.y(r.level), 880, sc.y(r.level), INK, 1.2, { "stroke-dasharray": "8 6" }); mono(g, 890, sc.y(r.level) + 5, money(r.level));
        const [op, h, l, c] = o[o.length - 1], x = sc.x(o.length - 1);
        ln(g, x + 10, sc.y(c), x + 40, sc.y(c), INK, 2); tx(g, x + 46, sc.y(c) + 5, "close", { f: "serif", i: 1, s: 16 });
        tx(g, x + 46, sc.y(r.long ? h : l) + 5, "wick", { f: "serif", i: 1, s: 16, c: MID });
        tx(g, 30, 428, ILL, { f: "serif", i: 1, s: 14, c: MID });
        return g;
      }],
      ["The level as a band, the far side shaded: a close inside the shade confirms, a wick into it does not", D => {
        const r = replay(D), up = r.asks[0].at, o = r.ohlc.slice(0, up + 1), g = plate("Replay with the far side of the level shaded", 1000, 440), box = { x0: 30, x1: 30 + 830 * o.length / r.ohlc.length, y0: 20, y1: 400 };
        const sc = candles(g, o, box, { extra: [r.level, ...r.ohlc.flat()] });
        const yl = sc.y(r.level), far = r.long ? [20, yl] : [yl, 400];
        rect(g, 30, far[0], 850, far[1] - far[0], RED, { opacity: .07 });
        ln(g, 30, yl, 880, yl, INK, 1.4); mono(g, 890, yl + 5, money(r.level));
        tx(g, 860, r.long ? 44 : 390, "beyond the level: a close here confirms", { f: "serif", i: 1, s: 16, c: RED, a: "end" });
        tx(g, 30, 428, ILL, { f: "serif", i: 1, s: 14, c: MID });
        return g;
      }],
      ["The book's colours with the days ahead shown as empty slots, so the student sees how much is left to wait for", D => {
        const r = replay(D), up = r.asks[0].at, n = r.ohlc.length, o = r.ohlc.slice(0, up + 1), g = plate("Replay with empty slots for the days ahead", 1000, 440), box = { x0: 30, x1: 860, y0: 20, y1: 380 };
        const all = r.ohlc.flat().concat(r.level), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .08;
        const y = v => 20 + (hi + pad - v) / (hi - lo + 2 * pad) * 360, sx = 830 / n, x = i => 30 + sx * (i + .5);
        o.forEach(([op, h, l, c], i) => { const col = c >= op ? GREEN : RED; ln(g, x(i), y(h), x(i), y(l), col, 1.3); rect(g, x(i) - sx * .31, y(Math.max(op, c)), sx * .62, Math.max(2, Math.abs(y(op) - y(c))), col); });
        for (let i = up + 1; i < n; i++) rect(g, x(i) - sx * .31, 392, sx * .62, 10, "none", { stroke: BAND, "stroke-width": 1.4 });
        ln(g, 30, y(r.level), 880, y(r.level), INK, 1.3, { "stroke-dasharray": "8 6" }); mono(g, 890, y(r.level) + 5, money(r.level));
        cap(g, x(up + 1), 420, "days still to come", MID, { s: 10 });
        tx(g, 30, 434, ILL, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ drill R
  const R = { gain: 480, loss: 200 };
  CMP.add({
    id: "drillR", group: "Drills and practice", title: "Drill figure: R-Value",
    where: "Chart trainer drills (R-Value): shown with the answer",
    idea: "Gain divided by loss; 2.0 or more qualifies (WB Appendix B). Sample: gain $480, loss $200",
    now: "the R large on the left, loss and gain bars against a dashed 2.0 line",
    asis: () => Diagrams.drill.r(R.gain, R.loss),
    opts: [
      ["In units of the loss: one red block for the loss, the gain as ink blocks of the same size, the 2.0 mark after two", () => {
        const g = plate("The gain counted in losses", 640, 220), r = R.gain / R.loss, u = 80;
        rect(g, 40, 70, u - 6, 40, RED); cap(g, 40, 132, "the loss: one unit", RED, { s: 11 });
        for (let k = 0; k < Math.floor(r); k++) rect(g, 160 + k * u, 70, u - 6, 40, INK);
        rect(g, 160 + Math.floor(r) * u, 70, (r % 1) * u - 6, 40, INK);
        ln(g, 160 + 2 * u - 3, 54, 160 + 2 * u - 3, 126, RED, 2, { "stroke-dasharray": "4 4" }); cap(g, 160 + 2 * u, 48, "2.0", RED, { a: "middle", s: 11 });
        cap(g, 160, 152, "the gain, in losses", INK, { s: 11 });
        serif(g, 40, 194, `R ${r.toFixed(2)}: qualifies.`, 28);
        return g;
      }],
      ["The fraction itself: gain over loss written large, the answer beside it, the rule underneath", () => {
        const g = plate("Gain over loss as a fraction", 640, 220), r = R.gain / R.loss;
        mono(g, 140, 86, "$" + R.gain, { s: 32, a: "middle" }); ln(g, 60, 104, 220, 104, INK, 2.5); mono(g, 140, 146, "$" + R.loss, { s: 32, c: RED, a: "middle" });
        serif(g, 250, 120, "=", 44); serif(g, 300, 128, r.toFixed(2), 64);
        tx(g, 480, 108, "2.0 or more:", { f: "serif", i: 1, s: 18 }); tx(g, 480, 132, "it qualifies.", { f: "serif", i: 1, s: 18 });
        return g;
      }],
      ["A number line from 0 to 4: below 2.0 shaded as no trade, the trade's R marked where it lands", () => {
        const g = plate("R on a number line with the 2.0 line", 640, 200), r = R.gain / R.loss, x = v => 60 + v / 4 * 520;
        rect(g, x(0), 90, x(2) - x(0), 24, BAND); rect(g, x(2), 90, x(4) - x(2), 24, "none", { stroke: INK });
        [0, 1, 2, 3, 4].forEach(v => mono(g, x(v), 140, v.toFixed(1), { s: 12, c: v === 2 ? RED : MID, a: "middle" }));
        ln(g, x(2), 80, x(2), 124, RED, 2.5);
        s("polygon", { points: `${x(r)},86 ${x(r) - 9},68 ${x(r) + 9},68`, fill: INK }, g); mono(g, x(r), 60, r.toFixed(2), { s: 15, a: "middle" });
        cap(g, x(1), 106, "no trade", MID, { a: "middle", s: 11 }); cap(g, x(3), 106, "qualifies", INK, { a: "middle", s: 11 });
        return g;
      }],
      ["Against the bar: the gain beside a ghost bar twice the loss; the gain clears it or it does not", () => {
        const g = plate("The gain against twice the loss", 640, 200), u = 0.55;
        rect(g, 60, 50, R.loss * u, 28, RED); mono(g, 66 + R.loss * u, 70, "loss $" + R.loss, { s: 13, c: RED });
        rect(g, 60, 100, 2 * R.loss * u, 28, "none", { stroke: RED, "stroke-dasharray": "5 4", "stroke-width": 1.6 }); cap(g, 66 + 2 * R.loss * u, 118, "twice the loss", RED, { s: 10 });
        rect(g, 60, 140, R.gain * u, 28, INK); mono(g, 66 + R.gain * u, 160, "gain $" + R.gain, { s: 13 });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ drill recovery
  const REC = { loss: 40, gain: 67 };
  CMP.add({
    id: "drillRecovery", group: "Drills and practice", title: "Drill figure: loss recovery",
    where: "Chart trainer drills (loss recovery): the question view, then the answer",
    idea: "The gain to get back is measured from the smaller account (WB Appendix B). Sample: a 40% loss needs 67%",
    now: "lose and need as two bars on one scale; the question view leaves the need bar empty",
    asis: () => Diagrams.drill.recovery(REC.loss, REC.gain),
    opts: [
      ["The account itself: a bar of 100 cut by the loss, then the climb drawn on the smaller bar that is left", () => {
        const g = plate("The account cut by the loss and the climb back", 640, 180), u = 5;
        rect(g, 40, 40, 100 * u, 30, BAND); rect(g, 40 + (100 - REC.loss) * u, 40, REC.loss * u, 30, RED);
        mono(g, 40 + 100 * u + 8, 61, "100", { c: MID }); tx(g, 40 + (100 - REC.loss / 2) * u, 61, `−${REC.loss}%`, { f: "mono", s: 14, w: 700, c: "#fff", a: "middle" });
        rect(g, 40, 100, (100 - REC.loss) * u, 30, INK); rect(g, 40 + (100 - REC.loss) * u, 100, REC.loss * u, 30, "none", { stroke: INK, "stroke-dasharray": "4 4" });
        tx(g, 40 + (100 - REC.loss) * u / 2, 121, `what is left: ${100 - REC.loss}`, { f: "serif", s: 16, c: BG, a: "middle" });
        tx(g, 40 + (100 - REC.loss / 2) * u, 121, `+${REC.gain}% of it`, { f: "mono", s: 13, w: 700, a: "middle" });
        return g;
      }],
      ["The point on the curve: the whole recovery curve faint, this loss and its gain marked", () => {
        const g = plate("This loss on the recovery curve", 640, 200), lx = l => 60 + l / 80 * 540, gy = v => 170 - v / 300 * 150;
        const pts = []; for (let l = 0; l <= 75; l++) pts.push(`${lx(l)},${gy(l / (100 - l) * 100)}`);
        s("polyline", { points: pts.join(" "), fill: "none", stroke: MID, "stroke-width": 2 }, g);
        dashed(g, lx(REC.loss), 170, lx(REC.loss), gy(REC.gain), INK, 1); dashed(g, 60, gy(REC.gain), lx(REC.loss), gy(REC.gain), INK, 1);
        dot(g, lx(REC.loss), gy(REC.gain), 6, RED); mono(g, lx(REC.loss) + 10, gy(REC.gain) - 8, `${REC.loss}% → ${REC.gain}%`, { c: RED });
        ln(g, 60, 170, 600, 170, INK, 1);
        return g;
      }],
      ["The numbers large: the loss, an arrow, the gain; one line under it on why", () => {
        const g = plate("The loss and the gain in large type", 640, 160);
        serif(g, 40, 92, REC.loss + "%", 60, { c: RED }); serif(g, 190, 92, "→", 48, { c: MID }); serif(g, 260, 92, REC.gain + "%", 60);
        tx(g, 40, 136, "The gain is measured from what is left, not from where you started.", { f: "serif", i: 1, s: 17 });
        return g;
      }],
      ["A hundred squares: the loss takes 40 away; getting back means growing the 60 that remain by 40, which is 67% of them", () => {
        const g = plate("A hundred squares, the loss removed and the gain needed", 640, 220);
        for (let k = 0; k < 100; k++) { const c = k % 20, r = Math.floor(k / 20), x = 40 + c * 18, y = 40 + r * 18, lost = k >= 100 - REC.loss; rect(g, x, y, 15, 15, lost ? "none" : INK, lost ? { stroke: RED, "stroke-width": 1.4 } : {}); }
        tx(g, 420, 70, `${100 - REC.loss} left`, { f: "serif", s: 20 }); tx(g, 420, 98, `${REC.loss} to win back`, { f: "serif", s: 20, c: RED });
        tx(g, 420, 140, `${REC.loss} ÷ ${100 - REC.loss} = ${REC.gain}%`, { f: "mono", s: 16, w: 600 });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ drill double
  const DBL = 6;
  CMP.add({
    id: "drillDouble", group: "Drills and practice", title: "Drill figure: double the timeframe",
    where: "Chart trainer drills (timeframe)",
    idea: "Whatever timeframe you come up with for your thesis, DOUBLE IT (HB Ch 1, 329). Sample: 6 days",
    now: "thesis bar and plan-for bar, the second half in red",
    asis: () => Diagrams.drill.double(DBL, false),
    opts: [
      ["Day squares: six in grey for the thesis, six more in red to double it", () => {
        const g = plate("Day squares doubled", 640, 160);
        for (let d = 0; d < 2 * DBL; d++) rect(g, 40 + d * 46, 50, 40, 40, d < DBL ? MID : RED);
        cap(g, 40, 116, `thesis: ${DBL} days`, MID, { s: 11 }); cap(g, 40 + DBL * 46, 116, `double it: ${2 * DBL} days`, RED, { s: 11 });
        return g;
      }],
      ["His words as the figure: DOUBLE IT, large, the sum underneath", () => {
        const g = plate("DOUBLE IT with the sum", 640, 160);
        tx(g, 40, 84, "DOUBLE IT", { s: 54, w: 800, ls: "0.04em", c: RED });
        mono(g, 40, 128, `${DBL} days × 2 = ${2 * DBL} days`, { s: 20 });
        return g;
      }],
      ["A timeline: the thesis ends at day 6, the window you plan for ends at day 12; the gap is your margin", () => {
        const g = plate("Timeline with the thesis end and the doubled end", 640, 160), x = d => 40 + d / (2 * DBL + 2) * 560;
        ln(g, 40, 90, 600, 90, INK, 1.4);
        for (let d = 0; d <= 2 * DBL + 2; d += 2) mono(g, x(d), 116, String(d), { s: 11, c: MID, a: "middle" });
        rect(g, x(0), 80, x(DBL) - x(0), 20, MID); rect(g, x(DBL), 80, x(2 * DBL) - x(DBL), 20, RED, { opacity: .8 });
        tx(g, x(DBL), 64, "the thesis", { f: "serif", i: 1, s: 15, a: "middle" }); tx(g, x(2 * DBL), 64, "plan for", { f: "serif", i: 1, s: 15, c: RED, a: "middle" });
        return g;
      }],
      ["Two bars, the second exactly twice the first, with the first drawn again inside it", () => {
        const g = plate("Two bars, the second twice the first", 640, 160), u = 36;
        rect(g, 40, 40, DBL * u, 28, MID); mono(g, 48 + DBL * u, 60, `${DBL} days`, { c: MID });
        rect(g, 40, 90, 2 * DBL * u, 28, RED); rect(g, 40, 90, DBL * u, 28, "none", { stroke: BG, "stroke-width": 2 }); mono(g, 48 + 2 * DBL * u, 110, `${2 * DBL} days`, { c: RED });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ drill ladder
  const LAD = { entry: 3.0, target: 5.4, stop: 2.0 };
  CMP.add({
    id: "drillLadder", group: "Drills and practice", title: "Drill figure: R from option values",
    where: "Chart trainer drills (R-Value from option values): the question view",
    idea: "Gain is target minus entry, loss is entry minus stop, R is gain over loss (WB Appendix B). Placeholder values: $3.00, $5.40, $2.00",
    now: "three priced lines, gain and loss as two bars between them, R = gain ÷ loss",
    asis: () => Diagrams.drill.ladder(LAD.entry, LAD.target, LAD.stop),
    opts: [
      ["Worked as a sum: the two subtractions and the division laid out, the answer left as the blank", () => {
        const g = plate("The R worked as a sum", 640, 220);
        [["gain", `${money(LAD.target)} − ${money(LAD.entry)}`, "= " + money(LAD.target - LAD.entry), INK], ["loss", `${money(LAD.entry)} − ${money(LAD.stop)}`, "= " + money(LAD.entry - LAD.stop), RED]].forEach(([l, a, b, c], k) => {
          const y = 60 + k * 44; cap(g, 40, y, l, c, { s: 12 }); mono(g, 120, y, a, { s: 18, c }); mono(g, 330, y, b, { s: 18, c });
        });
        ln(g, 40, 140, 600, 140, INK, 1);
        cap(g, 40, 180, "R", INK, { s: 12 }); mono(g, 120, 180, "gain ÷ loss = ?", { s: 20 });
        return g;
      }],
      ["A horizontal price line: stop, entry and target as ticks along it, the loss and gain as the two lengths", () => {
        const g = plate("The three values on one price line", 640, 160), x = v => 60 + (v - 1.5) / 4.5 * 520;
        ln(g, 40, 90, 600, 90, INK, 1);
        rect(g, x(LAD.stop), 80, x(LAD.entry) - x(LAD.stop), 20, RED); rect(g, x(LAD.entry), 80, x(LAD.target) - x(LAD.entry), 20, INK);
        [[LAD.stop, "stop", RED], [LAD.entry, "entry", MID], [LAD.target, "target", INK]].forEach(([v, l, c]) => { mono(g, x(v), 126, "$" + money(v), { s: 13, c, a: "middle" }); cap(g, x(v), 64, l, c, { a: "middle", s: 10 }); });
        return g;
      }],
      ["Two stacked bars to scale: gain on top, loss below, the prices at their ends", () => {
        const g = plate("Gain and loss as two bars to scale", 640, 160), u = 140;
        rect(g, 140, 40, (LAD.target - LAD.entry) * u, 30, INK); cap(g, 40, 60, "gain", INK, { s: 12 }); mono(g, 148 + (LAD.target - LAD.entry) * u, 61, money(LAD.target - LAD.entry));
        rect(g, 140, 90, (LAD.entry - LAD.stop) * u, 30, RED); cap(g, 40, 110, "loss", RED, { s: 12 }); mono(g, 148 + (LAD.entry - LAD.stop) * u, 111, money(LAD.entry - LAD.stop), { c: RED });
        return g;
      }],
      ["The option's value as a vertical ladder with rungs at every 50 cents; entry, target and stop named on their rungs", () => {
        const g = plate("A ladder of option values", 640, 260), y = v => 230 - (v - 1.5) / 4.5 * 210;
        ln(g, 300, y(1.5), 300, y(6), INK, 1.4); ln(g, 360, y(1.5), 360, y(6), INK, 1.4);
        for (let v = 1.5; v <= 6.01; v += .5) { ln(g, 300, y(v), 360, y(v), MID, 1); mono(g, 290, y(v) + 4, money(v), { s: 10, c: MID, a: "end" }); }
        [[LAD.target, "target", INK], [LAD.entry, "entry", MID], [LAD.stop, "stop", RED]].forEach(([v, l, c]) => { ln(g, 300, y(v), 360, y(v), c, 4); tx(g, 372, y(v) + 5, l, { f: "serif", s: 17, c }); });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ drill break-even
  const BE = { r: 2.0, w: 33 };
  CMP.add({
    id: "drillBreakeven", group: "Drills and practice", title: "Drill figure: break-even win rate",
    where: "Chart trainer drills (break-even)",
    idea: "At R 2.0 you break even winning 33% of the time: 1 ÷ (1 + R) (WB Appendix B)",
    now: "one bar split into wins and losses with the formula under it",
    asis: () => Diagrams.drill.breakeven(BE.r, BE.w),
    opts: [
      ["Three trades: one win paying 2, two losses costing 1 each; it nets to zero", () => {
        const g = plate("One win of 2 and two losses of 1 net to zero", 640, 200), u = 40, base = 110;
        rect(g, 80, base - 2 * u, 70, 2 * u, INK); rect(g, 180, base, 70, u, RED); rect(g, 280, base, 70, u, RED);
        mono(g, 115, base - 2 * u - 8, "+2", { a: "middle" }); mono(g, 215, base + u + 18, "−1", { c: RED, a: "middle" }); mono(g, 315, base + u + 18, "−1", { c: RED, a: "middle" });
        ln(g, 60, base, 370, base, INK, 1);
        tx(g, 400, 96, "1 win in 3 = 33%", { f: "serif", s: 22 }); tx(g, 400, 124, "nets to zero at R 2.0", { f: "serif", i: 1, s: 17 });
        return g;
      }],
      ["A hundred squares, 33 of them ink: the share of wins it takes to break even", () => {
        const g = plate("33 of 100 squares in ink", 640, 220);
        for (let k = 0; k < 100; k++) { const c = k % 20, r = Math.floor(k / 20); rect(g, 40 + c * 18, 40 + r * 18, 15, 15, k < BE.w ? INK : BAND); }
        tx(g, 420, 80, `${BE.w} wins in 100`, { f: "serif", s: 22 }); mono(g, 420, 116, `1 ÷ (1 + ${BE.r.toFixed(1)})`, { s: 16 });
        return g;
      }],
      ["A number line from 0 to 100%: break-even marked at 33%, below it the account shrinks, above it it grows", () => {
        const g = plate("Break-even on a win-rate line", 640, 160), x = v => 40 + v / 100 * 560;
        rect(g, x(0), 70, x(BE.w) - x(0), 22, RED, { opacity: .25 }); rect(g, x(BE.w), 70, x(100) - x(BE.w), 22, INK, { opacity: .15 });
        ln(g, x(BE.w), 56, x(BE.w), 106, RED, 2.5); mono(g, x(BE.w), 48, BE.w + "%", { c: RED, a: "middle" });
        [0, 25, 50, 75, 100].forEach(v => mono(g, x(v), 126, v + "%", { s: 11, c: MID, a: "middle" }));
        cap(g, x(BE.w / 2), 86, "losing", RED, { a: "middle", s: 10 }); cap(g, x((100 + BE.w) / 2), 86, "growing", INK, { a: "middle", s: 10 });
        return g;
      }],
      ["The formula as the figure: 1 over 1 plus R, the R filled in, the answer beside it", () => {
        const g = plate("The break-even formula", 640, 160);
        mono(g, 120, 66, "1", { s: 30, a: "middle" }); ln(g, 50, 82, 190, 82, INK, 2.5); mono(g, 120, 122, `1 + ${BE.r.toFixed(1)}`, { s: 30, a: "middle" });
        serif(g, 220, 96, "=", 40); serif(g, 270, 104, BE.w + "%", 56);
        tx(g, 440, 94, "of trades must win", { f: "serif", i: 1, s: 17 });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ confirm
  CMP.add({
    id: "confirm", group: "Drills and practice", title: "Drill figure: close or poke",
    where: "Chart trainer drills (confirm the break): candles walking to a level, today at the close",
    idea: "Confirmed only by a daily close beyond the level; a wick through and back is a poke (HB Ch 2)",
    now: "cream, green and red candles, the level dashed, today boxed",
    asis: () => Diagrams.drill.confirm("up", false, 2, seeded()),
    opts: [
      ["Ink and red, hollow up, filled down; today's candle red, the rest quiet", () => {
        const g = plate("Close or poke in ink", 1000, 340), L = 110, rnd = seeded();
        dashed(g, 40, L, 960, L, INK, 1.4); cap(g, 960, L - 12, "the level", MID, { a: "end", s: 14 });
        let p = 230; for (let i = 0; i < 9; i++) { const x = 80 + i * 82, last = i === 8; let o = p, c = last ? L + 12 : Math.max(L + 18, o - rnd(4, 16) + rnd(-14, 14)), hi = last ? L - 26 : Math.max(L + 6, Math.min(o, c) - rnd(4, 12)), lo = Math.max(o, c) + rnd(4, 12); if (last) o = L + 26; const up = c < o, col = last ? RED : INK; ln(g, x, hi, x, lo, col, 1.8); rect(g, x - 14, Math.min(o, c), 28, Math.max(3, Math.abs(o - c)), up && !last ? BG : col, { stroke: col, "stroke-width": 1.4 }); p = c; }
        cap(g, 736, 320, "today, at the close", INK, { a: "middle", s: 14 });
        return g;
      }],
      ["Only today, large: the last candle drawn big against the level, its close and its wick each named", () => {
        const g = plate("Today's candle, large, against the level", 1000, 340), L = 140;
        dashed(g, 60, L, 940, L, INK, 1.6); cap(g, 940, L - 12, "the level", MID, { a: "end", s: 14 });
        ln(g, 500, 70, 500, 280, RED, 4); rect(g, 460, 170, 80, 80, RED);
        ln(g, 550, 170, 640, 170, INK, 1.4); tx(g, 650, 176, "the close: back under the level", { f: "serif", i: 1, s: 22 });
        ln(g, 510, 80, 640, 80, MID, 1.4); tx(g, 650, 86, "the wick: through, then back", { f: "serif", i: 1, s: 22, c: MID });
        serif(g, 60, 300, "A poke. Not confirmed.", 30);
        return g;
      }],
      ["The far side shaded: the zone beyond the level tinted, so a close inside it is plain to see", () => {
        const g = plate("Close or poke with the far side shaded", 1000, 340), L = 110, rnd = seeded();
        rect(g, 40, 20, 920, L - 20, RED, { opacity: .07 }); tx(g, 950, 50, "beyond the level", { f: "serif", i: 1, s: 18, c: RED, a: "end" });
        ln(g, 40, L, 960, L, INK, 1.4);
        let p = 230; for (let i = 0; i < 9; i++) { const x = 80 + i * 82, last = i === 8; let o = p, c = last ? L + 12 : Math.max(L + 18, o - rnd(4, 16) + rnd(-14, 14)), hi = last ? L - 26 : Math.max(L + 6, Math.min(o, c) - rnd(4, 12)), lo = Math.max(o, c) + rnd(4, 12); if (last) o = L + 26; const col = c < o ? GREEN : RED; ln(g, x, hi, x, lo, col, 1.8); rect(g, x - 14, Math.min(o, c), 28, Math.max(3, Math.abs(o - c)), col); p = c; }
        cap(g, 736, 320, "today, at the close", INK, { a: "middle", s: 14 });
        return g;
      }],
      ["Side by side: a close beyond and a poke, the same walk to the same level, so the difference is the only thing that changes", () => {
        const g = plate("A close beyond beside a poke", 1000, 340), L = 120;
        [[40, true, "a close beyond: confirmed"], [520, false, "a poke: not confirmed"]].forEach(([x0, closes, t]) => {
          dashed(g, x0, L, x0 + 440, L, INK, 1.4);
          [210, 196, 186, 170, 158, 146].forEach((c, i) => { const x = x0 + 30 + i * 62, o = c + 14, col = GREEN; ln(g, x, c - 8, x, o + 8, col, 1.6); rect(g, x - 12, c, 24, 14, col); });
          const x = x0 + 30 + 6 * 62; ln(g, x, L - 34, x, L + 30, closes ? GREEN : RED, 1.8); rect(g, x - 12, closes ? L - 20 : L + 2, 24, closes ? 36 : 16, closes ? GREEN : RED);
          tx(g, x0, 300, t, { f: "serif", i: 1, s: 20, c: closes ? INK : RED });
        });
        return g;
      }],
    ],
  });
})();

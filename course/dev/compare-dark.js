// Section 1: the diagrams still on the dark ground (Av, 20 Oct: nothing on
// the dark ground, everything in style A).
(() => {
  const { K, plate, serif, mono, arrow, outline, dashed, tick, cross, candles, axis, LINE } = CMP;
  const { BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot } = K;
  const img = src => { const i = document.createElement("img"); i.src = src; i.alt = ""; return i; };
  const holder = () => { const d = document.createElement("div"); return d; };

  // ------------------------------------------------------------ $EOSE chart
  // The close at $11.17 on Sept. 29, 2025 (HB Ch 1, Principle #3).
  const EOSE = { close: 11.17, date: "Sept. 29, 2025" };
  const frame = (d, label, o = {}) => {
    const g = plate(label, 1000, 560), box = { x0: 30, x1: 900, y0: 40, y1: 500 };
    return { g, box };
  };
  const dates = (g, d, sc, y, c = MID) => (d.dateLabels || []).forEach(([t, i]) => tx(g, sc.x(i), y, t, { f: "mono", s: 11, w: /[A-Z]/.test(t) ? 600 : 500, c: /[A-Z]/.test(t) ? INK : c, a: "middle" }));

  CMP.add({
    id: "eose", group: "On the dark ground now", title: "The $EOSE book chart, redrawn",
    where: "Ch 1 Principle #3: the lesson visual and the video (the chart builds, the close is marked); the Module 1 chart trainer uses the same renderer",
    idea: "Price is the one data point nobody can argue with: $EOSE closed at $11.17 on Sept. 29, 2025 (HB Ch 1, Principle #3)",
    now: "dark ground, green and red candles, red callout to a red price tag",
    asis: D => { const h = holder(); const c = PCChart.create(h, D.hb, { label: "EOSE, as is", min: 5, max: 12.6 }).shown(); c.callout(c.n - 1, EOSE.close, "$EOSE closed at $11.17, Sept. 29, 2025"); h.querySelectorAll(".a, .fade, .draw").forEach(e => e.classList.add("on")); h.querySelector("svg").classList.add("built", "instant"); h.querySelectorAll(".draw").forEach(e => e.style.strokeDashoffset = 0); h.querySelectorAll(".fade").forEach(e => e.style.opacity = 1); return h; },
    opts: [
      ["The book's colours on cream: green up, red down, a light grid, the close carried to a red tag on the axis", D => {
        const { g, box } = frame(D.hb, "EOSE on cream, the close tagged");
        const sc = candles(g, D.hb.ohlc, box, { min: 5, max: 12.6, pad: 0 });
        axis(g, sc, box, 1, { grid: true });
        dates(g, D.hb, sc, 530);
        const yc = sc.y(EOSE.close), xc = sc.x(D.hb.ohlc.length - 1);
        dashed(g, xc + 8, yc, box.x1 + 4, yc, RED, 1.4);
        rect(g, box.x1 + 4, yc - 12, 70, 24, RED, { rx: 3 }); mono(g, box.x1 + 39, yc + 5, "11.17", { c: "#fff", a: "middle" });
        tx(g, xc - 20, yc - 70, "$EOSE closed at $11.17, Sept. 29, 2025", { f: "serif", s: 22, a: "end" });
        s("path", { d: `M${xc - 12} ${yc - 76} H${xc} V${yc - 14}`, fill: "none", stroke: RED, "stroke-width": 2 }, g);
        return g;
      }],
      ["Ink and red only: hollow up, filled down, no grid; the last candle red and the close its only label", D => {
        const { g, box } = frame(D.hb, "EOSE in ink, the last candle red");
        const n = D.hb.ohlc.length, sc = candles(g, D.hb.ohlc, box, { min: 5, max: 12.6, pad: 0, scheme: "hollow", hot: [n - 1] });
        axis(g, sc, box, 2);
        dates(g, D.hb, sc, 530);
        const yc = sc.y(EOSE.close), xc = sc.x(n - 1);
        ln(g, xc + 10, yc, box.x1 + 2, yc, RED, 1.2);
        mono(g, box.x1 + 10, yc + 5, "11.17", { c: RED, s: 15 });
        cap(g, 40, 70, "the close, sept. 29, 2025", RED, { s: 13 });
        serif(g, 40, 108, "$11.17", 44);
        return g;
      }],
      ["History muted, today in full colour: the last candle boxed, the close stated in his words underneath", D => {
        const { g, box } = frame(D.hb, "EOSE with the history muted and the last day in colour");
        box.y1 = 450;
        const n = D.hb.ohlc.length, sc = candles(g, D.hb.ohlc, box, { min: 5, max: 12.6, pad: 0, scheme: "mute", hot: [n - 1] });
        axis(g, sc, box, 1, { grid: true });
        const xc = sc.x(n - 1), [o, h, l, c] = D.hb.ohlc[n - 1];
        rect(g, xc - 14, sc.y(h) - 10, 28, sc.y(l) - sc.y(h) + 20, "none", { stroke: INK, "stroke-dasharray": "3 3" });
        ln(g, 30, 480, 970, 480, LINE, 1);
        serif(g, 40, 520, "Closed at $11.17 on Sept. 29, 2025. Nobody can argue about price.", 24);
        mono(g, box.x1 + 10, sc.y(EOSE.close) + 5, "11.17", { c: RED, s: 13 });
        return g;
      }],
      ["Editorial: the close as a hairline across the whole chart, the price large in the margin", D => {
        const g = plate("EOSE with the close as a hairline and the price in the margin", 1000, 560), box = { x0: 30, x1: 700, y0: 40, y1: 500 };
        const n = D.hb.ohlc.length, sc = candles(g, D.hb.ohlc, box, { min: 5, max: 12.6, pad: 0 });
        const yc = sc.y(EOSE.close);
        ln(g, box.x0, yc, 960, yc, RED, 1);
        dot(g, sc.x(n - 1), yc, 5, RED);
        serif(g, 740, yc - 24, "$11.17", 64, { c: RED });
        cap(g, 744, yc + 30, "close · sept. 29, 2025", INK, { s: 13 });
        tx(g, 744, yc + 64, "THE universal data point.", { f: "serif", i: 1, s: 22 });
        dates(g, D.hb, sc, 530);
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ WB chart
  CMP.add({
    id: "wbchart", group: "On the dark ground now", title: "The Workbook chart, redrawn (chart applications)",
    where: "Ch 1 Practice: the Workbook chart-based applications, with the Appendix C annotations and a small chart under each answer",
    idea: "Read the chart the way the Workbook prints it: candles, volume, then the levels and points the answers refer to",
    now: "light grey ground matched to the printed Workbook, outlined candles, black annotations (not style A cream)",
    asis: D => { const h = holder(); PCChart.create(h, D.wb, { theme: "book", label: "Workbook chart, as is" }).shown(); return h; },
    opts: [
      ["Cream with the book's candle colours, volume as bars in the same colours, a light grid", D => {
        const g = plate("Workbook chart on cream with volume", 1000, 600), box = { x0: 30, x1: 900, y0: 30, y1: 430 };
        const sc = candles(g, D.wb.ohlc, box, {});
        axis(g, sc, box, .2, { grid: true });
        const vmax = Math.max(...D.wb.volume);
        D.wb.ohlc.forEach(([o, h, l, c], i) => rect(g, sc.x(i) - sc.sx * .4, 560 - D.wb.volume[i] / vmax * 100, sc.sx * .8, D.wb.volume[i] / vmax * 100, c >= o ? GREEN : RED, { opacity: .55 }));
        ln(g, 30, 560, 900, 560, MID, 1); cap(g, 30, 452, "volume", MID, { s: 11 });
        dates(g, D.wb, sc, 585);
        return g;
      }],
      ["Close to the print: outlined candles in ink on cream, volume in grey, annotations in black", D => {
        const g = plate("Workbook chart, outlined candles on cream", 1000, 600), box = { x0: 30, x1: 900, y0: 30, y1: 430 };
        const sc = candles(g, D.wb.ohlc, box, { scheme: "hollow" });
        axis(g, sc, box, .2, { grid: true });
        const vmax = Math.max(...D.wb.volume);
        D.wb.volume.forEach((v, i) => rect(g, sc.x(i) - sc.sx * .4, 560 - v / vmax * 100, sc.sx * .8, v / vmax * 100, MID, { opacity: .5 }));
        ln(g, 30, 560, 900, 560, MID, 1);
        dates(g, D.wb, sc, 585);
        return g;
      }],
      ["Muted until asked: candles quiet, the span an answer refers to shaded and in full colour", D => {
        const g = plate("Workbook chart with one span in colour", 1000, 600), box = { x0: 30, x1: 900, y0: 30, y1: 430 };
        const n = D.wb.ohlc.length, hot = Array.from({ length: 12 }, (_, k) => n - 12 + k);
        const sc = candles(g, D.wb.ohlc, box, { scheme: "mute", hot });
        rect(g, sc.x(n - 12) - sc.sx / 2, box.y0, sc.sx * 12, 530, RED, { opacity: .07 });
        cap(g, sc.x(n - 6), box.y0 + 16, "the span the answer means", RED, { a: "middle", s: 11 });
        axis(g, sc, box, .2, { grid: true });
        const vmax = Math.max(...D.wb.volume);
        D.wb.volume.forEach((v, i) => rect(g, sc.x(i) - sc.sx * .4, 560 - v / vmax * 100, sc.sx * .8, v / vmax * 100, hot.includes(i) ? INK : BAND));
        ln(g, 30, 560, 900, 560, MID, 1);
        dates(g, D.wb, sc, 585);
        return g;
      }],
      ["Ink and red: black up, red down, no grid, prices only at the levels that are drawn", D => {
        const g = plate("Workbook chart in ink and red", 1000, 600), box = { x0: 30, x1: 900, y0: 30, y1: 430 };
        const sc = candles(g, D.wb.ohlc, box, { scheme: "ink" });
        const hi = Math.max(...D.wb.ohlc.map(c => c[1])), lo = Math.min(...D.wb.ohlc.map(c => c[2]));
        [[hi, "high"], [lo, "low"]].forEach(([p, l]) => { dashed(g, box.x0, sc.y(p), box.x1, sc.y(p), INK, 1); mono(g, box.x1 + 10, sc.y(p) + 5, p.toFixed(2)); cap(g, box.x1 + 10, sc.y(p) - 10, l, MID, { s: 10 }); });
        const vmax = Math.max(...D.wb.volume);
        D.wb.ohlc.forEach(([o, h, l, c], i) => rect(g, sc.x(i) - sc.sx * .4, 560 - D.wb.volume[i] / vmax * 100, sc.sx * .8, D.wb.volume[i] / vmax * 100, c >= o ? INK : RED, { opacity: .45 }));
        ln(g, 30, 560, 900, 560, MID, 1);
        dates(g, D.wb, sc, 585);
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ the road
  // One state for every option: trade 2 (Stock ABC), steps 1 and 2 passed, step 3 out (R 1.5).
  const STEPS = ["PROTECT CAPITAL", "The stop", "The target", "The timeframe", "Binary events", "Index trends"];
  const STATE = ["ok", "ok", "out", "", "", ""];
  CMP.add({
    id: "road", group: "On the dark ground now", title: "The road: six logic steps",
    where: "Ch 1 Principle #4, under the video: three placeholder trades drive the six steps",
    idea: "Every step tries to kick the trade out; a step that fails is a bridge out (HB 144) and the trade is out; no trade is a finish, not a failure",
    now: "HTML on the dark ground: numbered circles on a dashed line; shown here at trade 1, step 1",
    asisCap: " (screenshot)",
    asis: () => img("../../screenshots/road-current.png"),
    opts: [
      ["A road with six milestones: passed ones ink with a tick, the failed one a broken bridge in red; the trade turns off to No trade", () => {
        const g = plate("The road: steps 1 and 2 passed, step 3 a bridge out", 960, 300);
        rect(g, 40, 120, 880, 36, INK);
        for (let x = 60; x < 900; x += 40) rect(g, x, 136, 20, 4, BG);
        STEPS.forEach((st, k) => {
          const x = 110 + k * 148, out = STATE[k] === "out", ok = STATE[k] === "ok", after = k > 2;
          if (out) { rect(g, x - 34, 112, 68, 52, BG); ln(g, x - 34, 112, x - 34, 164, RED, 4); ln(g, x + 34, 112, x + 34, 164, RED, 4); cap(g, x, 104, "bridge out", RED, { a: "middle", s: 12 }); }
          dot(g, x, 210, 18, ok ? INK : out ? RED : BG); if (!ok && !out) s("circle", { cx: x, cy: 210, r: 18, fill: "none", stroke: MID, "stroke-width": 2 }, g);
          if (ok) tick(g, x, 210, BG, 8); else if (out) cross(g, x, 210, 7, "#fff"); else tx(g, x, 216, String(k + 1), { a: "middle", s: 15, w: 700, c: MID });
          tx(g, x, 254, st, { a: "middle", s: 13, w: 600, c: after ? MID : INK });
        });
        tx(g, 40, 60, "Trade 2: out at the target.", { f: "serif", s: 26 });
        tx(g, 920, 60, "No trade. A finish, not a failure.", { f: "serif", i: 1, s: 20, c: RED, a: "end" });
        return g;
      }],
      ["Six gates in a row: each a numbered square, passed in ink, the one that kicked it out in red with a cross, the rest not reached", () => {
        const g = plate("Six gates: two passed, the third kicked the trade out", 960, 300);
        tx(g, 40, 56, "Every step tries to kick the trade out.", { f: "serif", s: 26 });
        STEPS.forEach((st, k) => {
          const x = 40 + k * 150, ok = STATE[k] === "ok", out = STATE[k] === "out";
          rect(g, x, 96, 130, 110, ok ? INK : out ? RED : BAND);
          tx(g, x + 16, 132, String(k + 1), { f: "serif", s: 30, c: ok || out ? "#fff" : MID });
          if (ok) tick(g, x + 104, 124, BG, 9); if (out) cross(g, x + 104, 124, 8, "#fff");
          wrapText(g, x + 16, 172, st, ok || out ? "#fff" : MID);
          if (k < 5) arrow(g, x + 132, 151, x + 148, 151, k < 2 ? INK : MID, 1.6);
        });
        cap(g, 40, 246, "passed", INK, { s: 12 }); cap(g, 140, 246, "kicked it out", RED, { s: 12 }); cap(g, 300, 246, "not reached", MID, { s: 12 });
        tx(g, 920, 280, "No trade is a finish, not a failure.", { f: "serif", i: 1, s: 18, a: "end" });
        return g;
      }],
      ["A route on a map: pins for the six steps to a flag (forced to take the trade); at the failed step an exit ramp to No trade", () => {
        const g = plate("A route through six steps; the trade exits at step 3", 960, 300);
        const pts = [[70, 220], [220, 180], [370, 210], [520, 160], [670, 190], [820, 140]];
        s("path", { d: "M40 230 C 120 200, 160 170, 220 180 S 320 220, 370 210 S 470 150, 520 160 S 620 200, 670 190 S 780 130, 900 110", fill: "none", stroke: MID, "stroke-width": 4, "stroke-dasharray": "2 9", "stroke-linecap": "round" }, g);
        s("path", { d: "M40 230 C 120 200, 160 170, 220 180 S 320 220, 370 210", fill: "none", stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, g);
        s("path", { d: "M370 210 C 390 240, 410 262, 450 276", fill: "none", stroke: RED, "stroke-width": 4, "stroke-linecap": "round" }, g);
        arrow(g, 440, 272, 456, 278, RED, 3);
        tx(g, 470, 284, "No trade: a finish", { f: "serif", i: 1, s: 20, c: RED });
        pts.forEach(([x, y], k) => {
          const ok = STATE[k] === "ok", out = STATE[k] === "out";
          dot(g, x, y, 13, ok ? INK : out ? RED : BG); if (!ok && !out) s("circle", { cx: x, cy: y, r: 13, fill: BG, stroke: MID, "stroke-width": 2 }, g);
          tx(g, x, y + 5, String(k + 1), { a: "middle", s: 13, w: 700, c: ok || out ? "#fff" : MID });
          tx(g, k ? x : x - 14, y - 24, STEPS[k], { a: k ? "middle" : "start", s: 12, w: 600, c: ok ? INK : out ? RED : MID });
        });
        ln(g, 900, 110, 900, 60, INK, 2.5); s("polygon", { points: "900,60 934,72 900,84", fill: INK }, g);
        cap(g, 880, 50, "forced to take the trade", INK, { a: "end", s: 11 });
        return g;
      }],
      ["A checklist as a lane, read top to bottom: each step a row with its answer for this trade; the failed row red and the rest greyed out", () => {
        const g = plate("The six steps as rows for trade 2: two pass, the third fails", 960, 300);
        const ans = ["first goal: not to take it", "$30.40 on the stock", "gain $300 over loss $200: R 1.5, under 2.0", "", "", ""];
        tx(g, 40, 46, "Trade 2 · Long Stock ABC at $32.00", { f: "serif", s: 22 });
        STEPS.forEach((st, k) => {
          const y = 66 + k * 36, ok = STATE[k] === "ok", out = STATE[k] === "out";
          rect(g, 40, y, 880, 30, out ? RED : ok ? BAND : BG, ok || out ? {} : { stroke: BAND });
          tx(g, 56, y + 21, (k + 1) + "  " + st, { s: 14, w: 600, c: out ? "#fff" : ok ? INK : MID });
          tx(g, 470, y + 21, ans[k], { f: "serif", i: 1, s: 16, c: out ? "#fff" : MID });
          if (ok) tick(g, 896, y + 15, INK, 8); if (out) cap(g, 904, y + 20, "bridge out", "#fff", { a: "end", s: 11 });
        });
        return g;
      }],
    ],
  });
  function wrapText(g, x, y, str, c) { K.wrap(str, 11).forEach((l, i) => tx(g, x, y + i * 17, l, { s: 13, w: 600, c })); }

  // ------------------------------------------------------------ $SOH calendar
  // One state for every option: days 11 to 14 sat out, day 15 a poke.
  CMP.add({
    id: "sohcal", group: "On the dark ground now", title: "The $SOH calendar (chart replay)",
    where: "Ch 2 Practice, Chart replay: a box per replay day under the chart (and the always-on $SOH calendar idea)",
    idea: "Days you sit out are $SOH, not a failure; the confirmed break is the one red trade day; a poke is marked and not traded",
    now: "HTML boxes on the dark ground, red $SOH text, future days outlined; shown at day 15 of 22",
    asisCap: " (screenshot)",
    asis: () => img("../../screenshots/soh-calendar-current.png"),
    opts: [
      ["Cream tiles: $SOH days in ink, today a dashed box marked poke, the days ahead outlined", () => {
        const g = plate("Replay days: four $SOH days, today a poke, days ahead empty", 960, 200);
        for (let k = 0; k < 12; k++) {
          const x = 40 + k * 74, d = 11 + k, soh = d < 15, poke = d === 15;
          rect(g, x, 60, 66, 74, soh ? INK : BG, soh ? {} : { stroke: poke ? RED : BAND, "stroke-width": poke ? 2 : 1.4, "stroke-dasharray": poke ? "4 3" : "none" });
          cap(g, x + 8, 78, "day " + d, soh ? "#b9b2a6" : MID, { s: 10 });
          if (soh) tx(g, x + 33, 116, "$SOH", { a: "middle", s: 15, w: 800, c: BG });
          if (poke) tx(g, x + 33, 116, "poke", { f: "serif", i: 1, s: 18, c: RED, a: "middle" });
        }
        tx(g, 40, 40, "Four days sat out. Not a failure.", { f: "serif", s: 22 });
        cap(g, 40, 170, "$SOH · today · the trade will be the red day", MID, { s: 11 });
        return g;
      }],
      ["A week grid like the $SOH key term: Monday to Friday rows, $SOH stamps, the trade the only red tile", () => {
        const g = plate("Replay days as a week grid", 960, 260);
        const days = ["M", "T", "W", "T", "F"];
        days.forEach((d, c) => cap(g, 330 + c * 70 + 30, 40, d, MID, { a: "middle", s: 11 }));
        for (let k = 0; k < 15; k++) {
          const r = Math.floor(k / 5), c = k % 5, x = 330 + c * 70, y = 56 + r * 64, d = 11 + k, soh = d < 15, poke = d === 15;
          rect(g, x, y, 60, 54, soh ? INK : BG, soh ? {} : { stroke: poke ? RED : BAND, "stroke-width": poke ? 2 : 1.2 });
          if (soh) tx(g, x + 30, y + 33, "$SOH", { a: "middle", s: 12, w: 800, c: BG });
          else if (poke) tx(g, x + 30, y + 33, "poke", { f: "serif", i: 1, s: 16, c: RED, a: "middle" });
          else tx(g, x + 30, y + 33, String(d), { a: "middle", s: 12, c: MID });
        }
        serif(g, 40, 90, "$SOH", 56); tx(g, 42, 118, "Sit On Hands.", { f: "serif", i: 1, s: 18 });
        tx(g, 40, 200, "Not a failure.", { f: "serif", s: 18 }); tx(g, 40, 224, "It is PROTECTING CAPITAL.", { f: "serif", s: 18 });
        return g;
      }],
      ["Under the candles: one cell per candle, aligned with it, so each $SOH day sits under the day it belongs to", () => {
        const g = plate("A cell under each candle of the replay", 960, 300);
        const closes = [90, 104, 116, 124, 130, 138, 140, 150, 148, 152, 158, 156, 160, 166, 170];
        const L = 190;
        dashed(g, 40, L, 920, L, INK, 1.2); cap(g, 920, L - 8, "the level", MID, { a: "end", s: 10 });
        closes.forEach((c, i) => { const x = 60 + i * 56, o = c - 8, col = i === 8 || i === 11 ? GREEN : RED; ln(g, x, o - 10, x, c + 8, col, 1.4); rect(g, x - 10, o, 20, 8 + (i % 3) * 3, col); });
        const xp = 60 + 14 * 56; ln(g, xp, 160, xp, 206, RED, 1.4); rect(g, xp - 14, 150, 28, 64, "none", { stroke: INK, "stroke-dasharray": "3 3" });
        for (let i = 0; i < 15; i++) {
          const x = 60 + i * 56, soh = i >= 10 && i < 14, poke = i === 14;
          rect(g, x - 24, 236, 48, 40, soh ? INK : BG, soh ? {} : { stroke: poke ? RED : BAND });
          tx(g, x, 260, soh ? "$SOH" : poke ? "poke" : String(i + 1), { a: "middle", s: soh ? 10 : 12, w: soh ? 800 : 500, c: soh ? BG : poke ? RED : MID, f: poke ? "serif" : "sans", i: poke });
        }
        return g;
      }],
      ["A tally: the days sat out counted as stamps, then the one day that counts; his line underneath", () => {
        const g = plate("A tally of days sat out", 960, 200);
        tx(g, 40, 50, "Days sat out", { f: "serif", s: 24 });
        for (let k = 0; k < 4; k++) { const x = 40 + k * 96; s("circle", { cx: x + 40, cy: 110, r: 36, fill: "none", stroke: RED, "stroke-width": 2.5 }, g); tx(g, x + 40, 116, "$SOH", { a: "middle", s: 15, w: 800, c: RED }); }
        s("circle", { cx: 460, cy: 110, r: 36, fill: "none", stroke: MID, "stroke-width": 2, "stroke-dasharray": "4 4" }, g); tx(g, 460, 116, "poke", { f: "serif", i: 1, s: 18, c: MID, a: "middle" });
        rect(g, 560, 74, 140, 72, BAND); tx(g, 630, 118, "trade", { f: "serif", i: 1, s: 22, c: MID, a: "middle" });
        cap(g, 560, 166, "the confirmed break: still to come", MID, { s: 11 });
        tx(g, 920, 50, "Not a failure. It is PROTECTING CAPITAL.", { f: "serif", i: 1, s: 18, a: "end" });
        return g;
      }],
    ],
  });
})();

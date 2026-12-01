// Section 6, continued: the rest of the glossary plates.
(() => {
  const { plate, head, foot, serif, mono, arrow, dashed, tick, cross, cd, walk, add, BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, wrap } = G;
  const pathOf = (g, pts, c = INK, w = 2.4, o = {}) => s("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: c, "stroke-width": w, "stroke-linejoin": "round", ...o }, g);

  // ------------------------------------------------------------ absolute gain and loss
  add("absolute", "Absolute Gain and Absolute Loss", "On the option contract: the theoretical gain must be at least 40% from entry; the estimated loss at the stop no more than 25%, on average below 20%", [
    ["One gauge on the option's value: entry at zero, the 40% floor above, the 25% ceiling below", () => {
      const g = plate("The option's value with the 40% floor and 25% ceiling"); head(g, "Absolute Gain and Loss", "on the option contract");
      const y = v => 240 - v * 2.6; ln(g, 200, y(60), 200, y(-30), INK, 1.4);
      rect(g, 210, y(60), 60, y(40) - y(60), INK); rect(g, 210, y(0), 60, y(-25) - y(0), RED); rect(g, 210, y(40), 60, y(0) - y(40), BAND);
      [[40, "at least +40%: Absolute Gain", INK], [0, "entry", MID], [-25, "no more than −25%: Absolute Loss", RED]].forEach(([v, l, c]) => { ln(g, 190, y(v), 280, y(v), c, 2); tx(g, 292, y(v) + 5, l, { f: "serif", s: 17, c }); });
      tx(g, 292, y(-25) + 26, "average below −20%", { f: "serif", i: 1, s: 14, c: MID });
      return g;
    }],
    ["Two dials side by side: the gain must reach 40, the loss must stay under 25", () => {
      const g = plate("Two dials for gain and loss"); head(g, "Absolute Gain and Loss", "two limits");
      [[180, "Absolute Gain", "≥ 40%", INK], [460, "Absolute Loss", "≤ 25%", RED]].forEach(([cx, t, v, c]) => {
        s("path", { d: `M${cx - 100} 280 A 100 100 0 0 1 ${cx + 100} 280`, fill: "none", stroke: BAND, "stroke-width": 22 }, g);
        s("path", { d: c === INK ? `M${cx + 30.9} 184.9 A 100 100 0 0 1 ${cx + 100} 280` : `M${cx - 100} 280 A 100 100 0 0 1 ${cx - 70.7} 209.3`, fill: "none", stroke: c, "stroke-width": 22 }, g);
        serif(g, cx, 270, v, 34, { a: "middle", c }); cap(g, cx, 318, t, INK, { a: "middle", s: 11 });
      });
      return g;
    }],
    ["A number line from −30% to +60%: the allowed loss shaded to −25, the required gain shaded from +40", () => {
      const g = plate("A number line with the loss limit and gain floor"); head(g, "Absolute Gain and Loss", "where the trade has to live");
      const x = v => 60 + (v + 30) / 90 * 520;
      ln(g, x(-30), 230, x(60), 230, INK, 1.4);
      rect(g, x(-25), 214, x(0) - x(-25), 32, RED, { opacity: .22 }); rect(g, x(40), 214, x(60) - x(40), 32, INK, { opacity: .85 });
      [-25, 0, 40].forEach(v => { ln(g, x(v), 206, x(v), 254, v ? (v > 0 ? INK : RED) : MID, 2); mono(g, x(v), 280, (v > 0 ? "+" : "") + v + "%", { a: "middle", c: v > 0 ? INK : v < 0 ? RED : MID }); });
      tx(g, x(50), 200, "gain must reach here", { f: "serif", i: 1, s: 15, a: "middle" }); tx(g, x(-12), 200, "loss stays in here", { f: "serif", i: 1, s: 15, c: RED, a: "middle" });
      return g;
    }],
    ["Two numbers, large: the minimum gain and the maximum loss, the average under it", () => {
      const g = plate("The two limits in large type"); head(g, "Absolute Gain and Loss", "minimum · maximum");
      serif(g, 60, 220, "40%", 84); cap(g, 64, 252, "minimum absolute gain", INK, { s: 12 });
      serif(g, 360, 220, "25%", 84, { c: RED }); cap(g, 364, 252, "maximum absolute loss", RED, { s: 12 });
      tx(g, 364, 284, "average below 20%", { f: "serif", i: 1, s: 16, c: MID });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ time stop
  add("timeStop", "Time Stop", "If the minimum first scale has not been reached within 3 days of entry, the position is closed on the morning of day 4, no questions asked", [
    ["Four day boxes: days 1 to 3 waiting for the first scale, day 4 morning closed", () => {
      const g = plate("Days 1 to 3 waiting, day 4 morning closed"); head(g, "Time Stop", "three days, then out");
      ["day 1", "day 2", "day 3", "day 4"].forEach((d, k) => { const x = 40 + k * 142; rect(g, x, 140, 130, 150, k < 3 ? BAND : RED); cap(g, x + 12, 164, d, k < 3 ? INK : "#fff", { s: 12 }); tx(g, x + 12, 270, k < 3 ? "first scale?" : "morning: close", { f: "serif", i: 1, s: 17, c: k < 3 ? MID : "#fff" }); });
      foot(g, "No questions asked.");
      return g;
    }],
    ["The profit line against the first-scale line: it never touches in three days, so it exits at the day 4 open", () => {
      const g = plate("Profit never reaches the first scale in three days"); head(g, "Time Stop", "the first scale, or out");
      dashed(g, 60, 150, 580, 150, INK, 1.4); tx(g, 580, 140, "minimum first scale", { f: "serif", i: 1, s: 15, a: "end" });
      ln(g, 60, 270, 580, 270, MID, 1); [1, 2, 3, 4].forEach(d => { const x = 60 + d * 120; ln(g, x, 262, x, 278, MID, 1); cap(g, x, 300, "day " + d, MID, { a: "middle", s: 10 }); });
      pathOf(g, [[60, 270], [110, 240], [160, 250], [210, 220], [260, 236], [320, 210], [380, 228], [420, 214]], INK, 2.4);
      dot(g, 420, 214, 8, RED); tx(g, 430, 206, "closed, day 4 morning", { f: "serif", i: 1, s: 15, c: RED });
      return g;
    }],
    ["The rule as one question: first scale by day 3? yes, keep managing it; no, close it on day 4", () => {
      const g = plate("The time stop as one question"); head(g, "Time Stop", "one question");
      rect(g, 40, 150, 260, 70, INK); tx(g, 170, 192, "First scale by day 3?", { f: "serif", s: 20, c: BG, a: "middle" });
      arrow(g, 300, 170, 380, 130, INK, 1.8); arrow(g, 300, 200, 380, 250, RED, 1.8);
      tx(g, 390, 128, "yes: keep managing it", { f: "serif", s: 18 }); tx(g, 390, 262, "no: close it, day 4 morning", { f: "serif", s: 18, c: RED });
      return g;
    }],
    ["A countdown: 3, 2, 1, and the bell; the day 4 open is the exit", () => {
      const g = plate("A countdown to the day 4 open"); head(g, "Time Stop", "counting down");
      ["3", "2", "1"].forEach((n, k) => serif(g, 80 + k * 120, 260, n, 96, { c: MID }));
      rect(g, 440, 160, 160, 120, RED); tx(g, 520, 212, "day 4", { s: 18, w: 700, c: "#fff", a: "middle" }); tx(g, 520, 244, "close at the open", { f: "serif", i: 1, s: 15, c: "#fff", a: "middle" });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ 50% drawdown
  add("drawdown", "The 50% Drawdown Rule (Profit Drawdown)", "After scaling, if the option's profit falls to 50% of the highest profit reached, close all remaining contracts immediately", [
    ["The profit line: up to its high, then down; a dashed line at half the high; out where it crosses", () => {
      const g = plate("Profit falling to half its high"); head(g, "50% Drawdown", "half of the highest profit");
      const y = v => 330 - v * 2.4; ln(g, 60, y(0), 580, y(0), MID, 1);
      pathOf(g, [[60, y(0)], [140, y(30)], [220, y(60)], [300, y(90)], [360, y(80)], [420, y(62)], [470, y(45)]], INK, 2.6);
      dashed(g, 60, y(90), 580, y(90), MID, 1); dashed(g, 60, y(45), 580, y(45), RED, 1.6);
      tx(g, 580, y(90) - 8, "highest profit", { f: "serif", i: 1, s: 15, a: "end" }); tx(g, 580, y(45) - 8, "half of it", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      dot(g, 470, y(45), 9, RED); tx(g, 480, y(45) + 28, "close everything left", { f: "serif", i: 1, s: 15, c: RED });
      return g;
    }],
    ["Two bars: the highest profit, and the profit now; when now is half or less, it is time", () => {
      const g = plate("Highest profit beside profit now"); head(g, "50% Drawdown", "now, against the high");
      rect(g, 120, 120, 120, 220, INK); cap(g, 180, 362, "highest profit", INK, { a: "middle", s: 11 });
      dashed(g, 100, 230, 420, 230, RED, 1.6); tx(g, 430, 236, "half", { f: "serif", i: 1, s: 17, c: RED });
      rect(g, 300, 236, 120, 104, RED); cap(g, 360, 362, "profit now", RED, { a: "middle", s: 11 });
      return g;
    }],
    ["The rule with a placeholder: a peak at some profit, the exit at half of it; the numbers are only for the arithmetic", () => {
      const g = plate("A placeholder example of the 50% rule"); head(g, "50% Drawdown", "illustrative numbers");
      tx(g, 60, 170, "Highest profit reached:", { f: "serif", s: 22 }); mono(g, 400, 170, "+80%", { s: 26 });
      tx(g, 60, 230, "Close everything left at:", { f: "serif", s: 22 }); mono(g, 400, 230, "+40%", { s: 26, c: RED });
      foot(g, "Illustrative numbers. No questions asked.");
      return g;
    }],
    ["A tank half empty: the profit drawn as a level that has fallen to the halfway line", () => {
      const g = plate("Profit as a level falling to half"); head(g, "50% Drawdown", "the halfway line");
      rect(g, 240, 100, 160, 260, "none", { stroke: INK, "stroke-width": 2.5 });
      rect(g, 242, 232, 156, 126, RED, { opacity: .8 }); dashed(g, 220, 230, 420, 230, INK, 1.6);
      dashed(g, 220, 110, 420, 110, MID, 1); tx(g, 430, 116, "the highest it got", { f: "serif", i: 1, s: 15 }); tx(g, 430, 236, "half: close it", { f: "serif", i: 1, s: 15, c: RED });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ scaling
  add("scaling", "Scale / Scaling", "Selling part of the open contracts to lock in profit and cut risk: first scale 50% of contracts at 30 to 40% profit, the second at 50 to 70%, the final at 100%", [
    ["A staircase: contracts held step down as profit climbs through the three scales", () => {
      const g = plate("Contracts held stepping down as profit climbs"); head(g, "Scaling", "contracts held as profit climbs");
      const x = v => 80 + v * 4.6; ln(g, 80, 340, 580, 340, INK, 1); ln(g, 80, 340, 80, 110, INK, 1);
      pathOf(g, [[80, 120], [x(35), 120], [x(35), 230], [x(60), 230], [x(60), 290], [x(100), 290], [x(100), 340]], INK, 3);
      [[35, "30–40%"], [60, "50–70%"], [100, "100%"]].forEach(([v, l]) => mono(g, x(v), 362, l, { s: 12, a: "middle", c: RED }));
      tx(g, 90, 114, "all contracts", { f: "serif", i: 1, s: 14 }); tx(g, x(35) + 8, 224, "half sold", { f: "serif", i: 1, s: 14 });
      cap(g, 580, 384, "profit", MID, { a: "end", s: 10 });
      return g;
    }],
    ["A row of contracts: half sold at the first scale, part of the rest at the second, the remainder at the final", () => {
      const g = plate("Contracts sold in three scales"); head(g, "Scaling", "three sales");
      for (let k = 0; k < 8; k++) rect(g, 60 + k * 66, 150, 56, 80, k < 4 ? RED : k < 6 ? INK : MID);
      cap(g, 60, 256, "first scale: 50% of contracts · 30–40% profit", RED, { s: 11 });
      cap(g, 324, 282, "second · 50–70%", INK, { s: 11 }); cap(g, 456, 308, "final · 100%", MID, { s: 11 });
      return g;
    }],
    ["On the price path: three exits marked as price climbs, each with its profit band", () => {
      const g = plate("Three exits along a rising path"); head(g, "Scaling", "along the way up");
      pathOf(g, [[60, 340], [140, 300], [200, 310], [260, 250], [320, 260], [380, 200], [440, 210], [520, 140], [580, 130]], INK, 2.6);
      [[260, 250, "first · 30–40%"], [380, 200, "second · 50–70%"], [520, 140, "final · 100%"]].forEach(([x, y, l]) => { dot(g, x, y, 9, RED); tx(g, x, y - 18, l, { f: "serif", i: 1, s: 14, a: "middle", c: RED }); });
      return g;
    }],
    ["A table: when, how much, and why, for each of the three scales", () => {
      const g = plate("The three scales as a table"); head(g, "Scaling", "lock in profit, cut risk");
      ["scale", "at profit", "contracts"].forEach((h, i) => cap(g, 60 + i * 190, 130, h, MID, { s: 11 }));
      [["first", "30–40%", "50%"], ["second", "50–70%", "part of the rest"], ["final", "100%", "the rest"]].forEach((r, k) => r.forEach((c, i) => tx(g, 60 + i * 190, 176 + k * 44, c, { f: i === 1 ? "mono" : "serif", s: i === 1 ? 17 : 19, w: i === 1 ? 600 : 500, c: i === 1 ? RED : INK })));
      return g;
    }],
  ]);

  // ------------------------------------------------------------ blackout
  add("blackout", "Blackout Conditions", "No new trades on FOMC days and the two days before (24 a year), on days with pre-market gaps of 1% or more (about 53 a year), and generally not on Fridays; only 48% of calendar days are truly tradeable", [
    ["A week strip: the FOMC day and the two before it blacked out, Friday shaded, a gap day marked", () => {
      const g = plate("A week with blackout days"); head(g, "Blackout Conditions", "no new trades");
      ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, k) => { const x = 40 + k * 114, black = k <= 2, fri = k === 4; rect(g, x, 130, 104, 150, black ? INK : fri ? BAND : BG, black || fri ? {} : { stroke: BAND }); cap(g, x + 10, 152, d, black ? "#b9b2a6" : INK, { s: 11 }); });
      tx(g, 50 + 2 * 114, 250, "FOMC", { s: 15, w: 700, c: RED }); tx(g, 50, 250, "2 days before", { f: "serif", i: 1, s: 14, c: BG });
      tx(g, 50 + 4 * 114, 250, "Friday", { f: "serif", i: 1, s: 15 }); tx(g, 50 + 3 * 114, 210, "gap ≥ 1%?", { f: "serif", i: 1, s: 14, c: RED });
      foot(g, "Only 48% of calendar days are truly tradeable.");
      return g;
    }],
    ["A hundred squares: 48 open, the rest closed to new trades", () => {
      const g = plate("48 of 100 days tradeable"); head(g, "Blackout Conditions", "of calendar days");
      for (let k = 0; k < 100; k++) { const c = k % 20, r = Math.floor(k / 20); rect(g, 40 + c * 22, 120 + r * 22, 18, 18, k < 48 ? INK : BAND); }
      serif(g, 500, 200, "48%", 56); tx(g, 500, 232, "truly tradeable", { f: "serif", i: 1, s: 16 });
      return g;
    }],
    ["The counts: FOMC and the two days before, 24 a year; gap days, about 53; Fridays generally out", () => {
      const g = plate("The blackout counts"); head(g, "Blackout Conditions", "per year");
      [["FOMC day and the 2 before", "24"], ["pre-market gap of 1% or more", "53"], ["Fridays", "generally"]].forEach(([l, n], k) => { const y = 150 + k * 60; tx(g, 60, y, l, { f: "serif", s: 21 }); mono(g, 580, y, n, { s: k < 2 ? 24 : 16, a: "end", c: RED }); ln(g, 60, y + 16, 580, y + 16, BAND, 1); });
      foot(g, "Friday: two days of Theta lost over the weekend.");
      return g;
    }],
    ["Three questions before any new trade: FOMC window? a 1% gap? Friday? any yes, no new trade", () => {
      const g = plate("Three questions before a new trade"); head(g, "Blackout Conditions", "before any new trade");
      ["FOMC day, or one of the 2 days before?", "A pre-market gap of 1% or more?", "Friday?"].forEach((q, k) => { const y = 150 + k * 56; rect(g, 40, y - 26, 30, 30, "none", { stroke: INK, "stroke-width": 1.6 }); tx(g, 86, y - 4, q, { f: "serif", s: 19 }); });
      tx(g, 40, 340, "Any yes: no new trade today.", { f: "serif", s: 21, c: RED });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ reading backwards
  add("backwards", "Rule 5: Reading Charts Backwards", "Start at the most recent candle and work backwards, no more than 60 to 90 days of lookback; older data adds bias and predicts less", [
    ["The chart read right to left: an arrow from today back, the 60 to 90 days bracketed, older candles faded", () => {
      const g = plate("Reading a chart from today backwards"); head(g, "Reading Charts Backwards", "newest candle first");
      for (let i = 0; i < 24; i++) { const x = 40 + i * 23, old = i < 8, y = 260 - Math.sin(i / 3) * 40 - i * 2; cd(g, x, y - 16, y - 8, y + 6, y + 14, i % 3 ? GREEN : RED, 12); if (old) rect(g, x - 8, y - 18, 16, 36, "#ebe6dd", { opacity: .7 }); }
      arrow(g, 590, 330, 230, 330, INK, 2); tx(g, 590, 352, "start here: today", { f: "serif", i: 1, s: 15, a: "end" });
      ln(g, 220, 120, 590, 120, INK, 1); cap(g, 400, 110, "60 to 90 days", INK, { a: "middle", s: 11 });
      return g;
    }],
    ["Numbered from the right: today is 1, yesterday 2, and so on; the count stops at the lookback", () => {
      const g = plate("Candles numbered from the right"); head(g, "Reading Charts Backwards", "count back from today");
      for (let i = 0; i < 10; i++) { const x = 580 - i * 54, y = 220 + Math.sin(i) * 30; cd(g, x, y - 26, y - 14, y + 10, y + 22, i % 3 ? GREEN : RED, 22); mono(g, x, 320, String(i + 1), { a: "middle", s: 14, c: i ? MID : RED }); }
      return g;
    }],
    ["Weight of the data: the newest candles dark, each older one paler, gone past the lookback", () => {
      const g = plate("Older candles fading"); head(g, "Reading Charts Backwards", "the older, the less it says");
      for (let i = 0; i < 26; i++) { const x = 40 + i * 21, y = 230 - i * 3 + Math.sin(i / 2) * 20, op = Math.max(.08, (i - 4) / 21); const gg = s("g", { opacity: op }, g); cd(gg, x, y - 18, y - 8, y + 8, y + 18, INK, 12); }
      cap(g, 40, 330, "older: more bias", MID, { s: 11 }); cap(g, 600, 330, "newest: what matters", INK, { a: "end", s: 11 });
      return g;
    }],
    ["A window over the chart: only the last 60 to 90 days inside the frame", () => {
      const g = plate("A frame around the last 60 to 90 days"); head(g, "Reading Charts Backwards", "the lookback window");
      pathOf(g, [[40, 300], [100, 240], [160, 280], [220, 200], [280, 250], [340, 220], [400, 260], [460, 210], [520, 230], [590, 190]], MID, 2);
      rect(g, 300, 150, 300, 180, "none", { stroke: INK, "stroke-width": 2.5 }); pathOf(g, [[340, 220], [400, 260], [460, 210], [520, 230], [590, 190]], INK, 2.6);
      cap(g, 450, 142, "60 to 90 days", INK, { a: "middle", s: 11 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ catching momentum, break level
  add("momentum", "Rule 3: Catching Momentum, and the Break Level", "Do not enter before price confirms: a daily close beyond the price discovery level (the break level) is the only valid confirmation. Wait for the train to leave the station", [
    ["The station: the level as a platform, the train still in it, then gone; the close beyond is the train leaving", () => {
      const g = plate("The level as a station platform"); head(g, "Catching Momentum", "wait for the train to leave the station");
      rect(g, 40, 230, 560, 14, INK); tx(g, 40, 264, "the break level", { s: 13, w: 700 });
      rect(g, 90, 190, 140, 40, MID); tx(g, 160, 216, "still here", { f: "serif", i: 1, s: 15, c: BG, a: "middle" });
      rect(g, 420, 130, 140, 40, INK); arrow(g, 560, 150, 600, 120, INK, 2); tx(g, 490, 156, "left", { f: "serif", i: 1, s: 15, c: BG, a: "middle" });
      tx(g, 420, 116, "a daily close beyond", { f: "serif", i: 1, s: 15 });
      return g;
    }],
    ["Candles to the level: the close beyond it marked as the go; the day after is the entry", () => {
      const g = plate("A close beyond the level, then the entry"); head(g, "Catching Momentum", "the close is the go");
      ln(g, 40, 180, 600, 180, INK, 2); tx(g, 600, 170, "break level", { s: 12, w: 700, a: "end" });
      walk(g, 70, 300, 6, 50, -18);
      cd(g, 390, 150, 158, 196, 204, GREEN, 22); tx(g, 410, 150, "closed beyond", { f: "serif", i: 1, s: 15 });
      cap(g, 470, 330, "entry: the next day", RED, { s: 11 });
      return g;
    }],
    ["Day by day: wait, wait, wait, close beyond, go", () => {
      const g = plate("Waiting days, then the confirming close"); head(g, "Catching Momentum", "patience, then the close");
      ["wait", "wait", "wait", "close beyond", "go"].forEach((t, k) => { const x = 40 + k * 114; rect(g, x, 150, 104, 110, k < 3 ? BAND : k === 3 ? INK : RED); tx(g, x + 52, 212, t, { f: "serif", s: k < 3 ? 18 : 16, c: k < 3 ? MID : "#fff", a: "middle" }); });
      return g;
    }],
    ["The rule written large over a small chart: a daily close beyond the level is the only valid confirmation", () => {
      const g = plate("The confirmation rule over a small chart"); head(g, "Catching Momentum", "the only valid confirmation");
      tx(g, 40, 150, "A daily close beyond", { f: "serif", s: 30 }); tx(g, 40, 188, "the price discovery level.", { f: "serif", s: 30 });
      ln(g, 360, 280, 600, 280, INK, 1.6); walk(g, 380, 350, 5, 40, -18, 14); cd(g, 580, 252, 260, 290, 296, GREEN, 14);
      return g;
    }],
  ]);

  // ------------------------------------------------------------ entry level
  add("entryLevel", "Entry Level", "Set at 1Up or 1Down, then adjusted on the morning of entry using the high or low of the first 5-minute candle", [
    ["Two panels: the daily chart sets 1Up; the morning's 5-minute chart adjusts it to the first candle's high", () => {
      const g = plate("Daily level, then the first 5-minute candle"); head(g, "Entry Level", "set, then adjusted");
      rect(g, 40, 110, 260, 240, BG, { stroke: BAND }); rect(g, 340, 110, 260, 240, BG, { stroke: BAND });
      cap(g, 52, 132, "daily chart", MID, { s: 10 }); cap(g, 352, 132, "morning of entry · 5-minute", MID, { s: 10 });
      walk(g, 70, 300, 6, 36, -14, 14); ln(g, 40, 210, 300, 210, INK, 2); tx(g, 290, 202, "1Up", { s: 13, w: 700, a: "end" });
      ln(g, 340, 210, 600, 210, INK, 1, { "stroke-dasharray": "5 5" }); cd(g, 380, 196, 206, 236, 244, GREEN, 20);
      ln(g, 360, 196, 600, 196, RED, 2); tx(g, 590, 188, "entry: first 5-minute high", { f: "serif", i: 1, s: 14, c: RED, a: "end" });
      return g;
    }],
    ["The three steps, numbered: set at 1Up or 1Down; watch the first 5-minute candle; adjust to its high or low", () => {
      const g = plate("Entry level in three steps"); head(g, "Entry Level", "three steps");
      ["Set it at 1Up (or 1Down).", "On the morning of entry, watch the first 5-minute candle.", "Adjust to its high (or low)."].forEach((t, k) => { const y = 150 + k * 60; dot(g, 52, y - 6, 14, k === 2 ? RED : INK); tx(g, 52, y - 1, String(k + 1), { a: "middle", s: 13, w: 700, c: "#fff" }); tx(g, 80, y, t, { f: "serif", s: 19 }); });
      return g;
    }],
    ["A close-up ladder: 1Up, and just above it the first 5-minute high, where the entry moves to", () => {
      const g = plate("1Up and the first 5-minute high"); head(g, "Entry Level", "the adjustment");
      ln(g, 160, 250, 480, 250, INK, 2.4); tx(g, 150, 256, "1Up", { s: 15, w: 700, a: "end" });
      ln(g, 160, 200, 480, 200, RED, 2.4); tx(g, 150, 206, "entry", { s: 15, w: 700, c: RED, a: "end" });
      cd(g, 520, 200, 212, 246, 258, GREEN, 26); tx(g, 540, 196, "first 5-minute candle", { f: "serif", i: 1, s: 14 });
      arrow(g, 320, 248, 320, 206, MID, 1.6);
      return g;
    }],
    ["For a short: 1Down, adjusted down to the first 5-minute candle's low", () => {
      const g = plate("1Down and the first 5-minute low"); head(g, "Entry Level", "the short side");
      ln(g, 160, 180, 480, 180, INK, 2.4); tx(g, 150, 186, "1Down", { s: 15, w: 700, a: "end" });
      ln(g, 160, 236, 480, 236, RED, 2.4); tx(g, 150, 242, "entry", { s: 15, w: 700, c: RED, a: "end" });
      cd(g, 520, 172, 182, 222, 236, RED, 26); tx(g, 540, 252, "first 5-minute low", { f: "serif", i: 1, s: 14 });
      arrow(g, 320, 184, 320, 230, MID, 1.6);
      return g;
    }],
  ]);

  // ------------------------------------------------------------ financial physics
  add("physics", "Financial Physics", "Price at rest stays at rest, price in motion stays in motion, unless acted on by an outside force; after a trend of at least three candles, price is statistically likely to continue it or return to it", [
    ["Three candles, then the dotted line ahead: the trend is likely to carry on", () => {
      const g = plate("Three candles and the likely continuation"); head(g, "Financial Physics", "in motion, stays in motion");
      walk(g, 120, 300, 3, 70, -40, 34);
      dashed(g, 300, 180, 540, 100, INK, 2); arrow(g, 520, 106, 548, 97, INK, 2);
      cap(g, 120, 360, "three candles", INK, { s: 11 }); tx(g, 380, 110, "likely to continue", { f: "serif", i: 1, s: 16 });
      return g;
    }],
    ["At rest and in motion: a flat run of candles beside a trending one", () => {
      const g = plate("Price at rest beside price in motion"); head(g, "Financial Physics", "at rest · in motion");
      for (let i = 0; i < 6; i++) cd(g, 60 + i * 34, 230 + (i % 2 ? 6 : -6), 236, 248, 256, i % 2 ? RED : GREEN, 16);
      walk(g, 360, 320, 6, 40, -26, 16);
      cap(g, 60, 320, "at rest", INK, { s: 11 }); cap(g, 360, 360, "in motion", INK, { s: 11 });
      return g;
    }],
    ["The force: a trend runs until an outside force acts; the force drawn as the event that turns it", () => {
      const g = plate("A trend turned by an outside force"); head(g, "Financial Physics", "until an outside force acts");
      pathOf(g, [[60, 320], [140, 280], [220, 240], [300, 200], [360, 180]], INK, 3); pathOf(g, [[360, 180], [440, 230], [520, 280]], MID, 3, { "stroke-dasharray": "6 5" });
      arrow(g, 360, 100, 360, 166, RED, 2.4); tx(g, 360, 90, "outside force", { f: "serif", i: 1, s: 16, c: RED, a: "middle" });
      return g;
    }],
    ["Continue or return: after three candles, price either keeps going or comes back to the trend", () => {
      const g = plate("Continue the trend or return to it"); head(g, "Financial Physics", "continue, or return");
      walk(g, 80, 320, 3, 60, -40, 28);
      dashed(g, 240, 200, 560, 100, INK, 2); tx(g, 560, 92, "continue", { f: "serif", i: 1, s: 16, a: "end" });
      pathOf(g, [[240, 200], [320, 260], [400, 230], [480, 180], [560, 150]], MID, 2); tx(g, 560, 172, "return to it", { f: "serif", i: 1, s: 16, a: "end", c: MID });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ POC
  add("poc", "Point of Control (POC)", "The price level with the most volume over a one-year lookback: a magnet for price and a major Speedbump; if the POC is within 4% of entry, the trade is not taken", [
    ["Volume by price at the side: the longest bar is the POC, its line carried across the chart", () => {
      const g = plate("Volume by price with the POC"); head(g, "Point of Control", "most volume, one year");
      const vols = [20, 34, 50, 76, 120, 90, 60, 40, 26, 14];
      vols.forEach((v, k) => rect(g, 40, 110 + k * 26, v, 20, v === 120 ? RED : BAND));
      ln(g, 40, 110 + 4 * 26 + 10, 600, 110 + 4 * 26 + 10, RED, 1.6, { "stroke-dasharray": "6 4" }); tx(g, 600, 110 + 4 * 26 + 2, "POC", { s: 13, w: 700, c: RED, a: "end" });
      pathOf(g, [[200, 330], [260, 300], [320, 250], [380, 240], [440, 220], [520, 210], [590, 200]], INK, 2.2);
      return g;
    }],
    ["A magnet: price pulled toward the POC line from above and below", () => {
      const g = plate("Price pulled toward the POC"); head(g, "Point of Control", "a magnet for price");
      ln(g, 40, 230, 600, 230, RED, 3); tx(g, 50, 222, "POC", { s: 13, w: 700, c: RED });
      pathOf(g, [[100, 120], [180, 160], [240, 200], [300, 220]], INK, 2.2); pathOf(g, [[360, 340], [420, 300], [480, 260], [540, 240]], INK, 2.2);
      arrow(g, 300, 220, 310, 226, INK, 2); arrow(g, 540, 240, 550, 234, INK, 2);
      return g;
    }],
    ["The 4% test: entry, a band 4% above it, the POC inside the band, so no trade", () => {
      const g = plate("The POC inside 4% of entry"); head(g, "Point of Control", "within 4% of entry");
      ln(g, 120, 300, 520, 300, INK, 2.4); tx(g, 110, 306, "entry", { f: "serif", i: 1, s: 16, a: "end" });
      rect(g, 120, 200, 400, 98, BAND); tx(g, 530, 254, "4%", { f: "mono", s: 15, w: 600 });
      ln(g, 120, 240, 520, 240, RED, 2.4, { "stroke-dasharray": "6 4" }); tx(g, 110, 246, "POC", { s: 14, w: 700, c: RED, a: "end" });
      cross(g, 560, 160, 14); tx(g, 540, 130, "no trade", { f: "serif", i: 1, s: 16, c: RED, a: "end" });
      return g;
    }],
    ["The biggest Speedbump: the POC drawn as the tallest bump on the road between entry and target", () => {
      const g = plate("The POC as the biggest speedbump"); head(g, "Point of Control", "a major Speedbump");
      rect(g, 40, 240, 560, 36, INK); for (let x = 50; x < 590; x += 34) rect(g, x, 256, 16, 4, BG);
      s("path", { d: "M200 240 Q 220 222 240 240", fill: MID }, g); s("path", { d: "M330 240 Q 370 180 410 240", fill: RED }, g); s("path", { d: "M490 240 Q 510 222 530 240", fill: MID }, g);
      tx(g, 370, 172, "POC", { s: 15, w: 700, c: RED, a: "middle" });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ extrapolation
  add("extrapolation", "Straight Line Extrapolation", "The human habit of projecting the current move on forever in one direction; a main cause of holding too long and not taking profits", [
    ["What you imagine and what price does: a ruler-straight line off the chart beside the path that rolls over", () => {
      const g = plate("The imagined straight line beside the actual path"); head(g, "Straight Line Extrapolation", "what you imagine · what happens");
      pathOf(g, [[60, 330], [140, 290], [220, 240], [300, 190]], INK, 3);
      dashed(g, 300, 190, 600, 40, MID, 2); tx(g, 590, 70, "what you imagine", { f: "serif", i: 1, s: 15, c: MID, a: "end" });
      pathOf(g, [[300, 190], [360, 170], [420, 180], [480, 230], [560, 290]], RED, 3); tx(g, 560, 314, "what price does", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      return g;
    }],
    ["The profit left behind: the gap between the peak and where a holder finally sells, shaded", () => {
      const g = plate("Profit given back by holding too long"); head(g, "Straight Line Extrapolation", "holding too long");
      pathOf(g, [[60, 330], [150, 270], [240, 200], [320, 160], [400, 190], [480, 250], [560, 290]], INK, 3);
      dashed(g, 320, 160, 600, 160, MID, 1); rect(g, 540, 160, 30, 125, RED, { opacity: .25 });
      tx(g, 530, 230, "profit given back", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      return g;
    }],
    ["A ruler laid on the chart: the move so far measured and extended, the edge of the chart where the line has no data", () => {
      const g = plate("A ruler extending the move past the data"); head(g, "Straight Line Extrapolation", "past the edge of the data");
      pathOf(g, [[60, 330], [140, 290], [220, 250], [300, 210]], INK, 3);
      s("rect", { x: 40, y: 150, width: 560, height: 26, fill: BAND, transform: "rotate(-26 300 210)" }, g);
      ln(g, 320, 110, 320, 360, MID, 1, { "stroke-dasharray": "3 4" }); cap(g, 330, 350, "no data past here", MID, { s: 10 });
      return g;
    }],
    ["The habit named: the trend line drawn to an infinity sign, struck through", () => {
      const g = plate("A line to infinity, struck"); head(g, "Straight Line Extrapolation", "not forever");
      pathOf(g, [[60, 320], [200, 260], [340, 200]], INK, 3); dashed(g, 340, 200, 500, 130, MID, 2);
      serif(g, 540, 140, "∞", 72, { c: MID, a: "middle" }); ln(g, 500, 160, 580, 100, RED, 3);
      foot(g, "A primary cause of holding too long and not taking profits.");
      return g;
    }],
  ]);

  // ------------------------------------------------------------ DCA
  add("dca", "DCA (Dollar Cost Averaging)", "Adding to a losing position to lower the cost basis. This is never done. If the stop is triggered, the trade is closed. Period", [
    ["Price falling with buy marks added on the way down, all struck; his rule underneath", () => {
      const g = plate("Adding on the way down, struck"); head(g, "DCA", "never done");
      pathOf(g, [[60, 140], [140, 180], [220, 220], [300, 250], [380, 290], [460, 320]], INK, 2.6);
      [[140, 180], [300, 250], [460, 320]].forEach(([x, y]) => { dot(g, x, y, 10, MID); tx(g, x, y - 18, "buy more", { f: "serif", i: 1, s: 14, c: MID, a: "middle" }); ln(g, x - 34, y - 22, x + 34, y - 22, RED, 2.4); });
      foot(g, "If the stop is triggered, the trade is closed. Period.");
      return g;
    }],
    ["The position grows as the price falls: the size bars climbing while price drops, crossed out", () => {
      const g = plate("Position size growing as price falls"); head(g, "DCA", "more size, more loss");
      [60, 100, 160, 230].forEach((h, k) => rect(g, 80 + k * 100, 330 - h, 60, h, MID));
      pathOf(g, [[80, 140], [180, 180], [280, 230], [380, 270]], RED, 2.6);
      cross(g, 520, 200, 30); cap(g, 80, 360, "position size", MID, { s: 11 }); tx(g, 390, 270, "price", { f: "serif", i: 1, s: 14, c: RED });
      return g;
    }],
    ["Two roads at the stop: add more, crossed; close it, ticked", () => {
      const g = plate("At the stop: add more or close"); head(g, "DCA", "at the stop");
      ln(g, 40, 220, 600, 220, RED, 2); tx(g, 50, 212, "stop", { s: 12, w: 700, c: RED });
      pathOf(g, [[60, 150], [160, 180], [260, 222]], INK, 2.6);
      arrow(g, 270, 222, 400, 290, MID, 1.8); tx(g, 410, 300, "add more", { f: "serif", s: 19, c: MID }); cross(g, 520, 294, 10);
      arrow(g, 270, 222, 400, 150, INK, 1.8); tx(g, 410, 156, "close it", { f: "serif", s: 19 }); tick(g, 500, 150, INK, 12);
      return g;
    }],
    ["The rule in his words, large, nothing else", () => {
      const g = plate("The DCA rule in large type"); head(g, "DCA", "dollar cost averaging");
      tx(g, 40, 180, "This is never done.", { f: "serif", s: 40 });
      tx(g, 40, 240, "If the stop is triggered,", { f: "serif", s: 26 }); tx(g, 40, 274, "the trade is closed. Period.", { f: "serif", s: 26, c: RED });
      return g;
    }],
  ]);
})();

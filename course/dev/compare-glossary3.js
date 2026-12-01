// Section 6, end: the last glossary plates.
(() => {
  const { plate, head, foot, serif, mono, arrow, dashed, tick, cross, cd, walk, add, BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, wrap } = G;
  const pathOf = (g, pts, c = INK, w = 2.4, o = {}) => s("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: c, "stroke-width": w, "stroke-linejoin": "round", ...o }, g);

  // ------------------------------------------------------------ tiers
  const T1 = ["price discovery levels", "R-Value", "Absolute Gain and Loss"], T2 = ["seasonality", "institutional buying", "broader momentum"];
  add("tiers", "Tier 1 and Tier 2 Variables (and Rule 2, Statistical Probability)", "Tier 1 is the math and decides go or no-go: price discovery levels, R-Value, Absolute Gain and Loss; Tier 2 is the weather report: seasonality, institutional buying, broader momentum, never disqualifying", [
    ["A gate then the weather: Tier 1 as the gate the trade must pass, Tier 2 as the sky it walks out under", () => {
      const g = plate("Tier 1 as a gate, Tier 2 as the weather"); head(g, "Two tiers", "the gate, then the weather");
      rect(g, 40, 130, 250, 210, INK); cap(g, 60, 158, "tier 1 · decides", "#e8a3a5", { s: 11 }); T1.forEach((t, k) => tx(g, 60, 200 + k * 36, t, { f: "serif", s: 19, c: BG }));
      rect(g, 330, 130, 270, 210, BAND); cap(g, 350, 158, "tier 2 · the weather report", INK, { s: 11 }); T2.forEach((t, k) => tx(g, 350, 200 + k * 36, t, { f: "serif", s: 19 }));
      tx(g, 350, 320, "wind in your face, or at your back", { f: "serif", i: 1, s: 15, c: MID });
      return g;
    }],
    ["A switch and a dial: Tier 1 is on or off; Tier 2 only turns the dial between headwind and tailwind", () => {
      const g = plate("Tier 1 a switch, Tier 2 a dial"); head(g, "Two tiers", "a switch · a dial");
      rect(g, 80, 160, 120, 60, BAND, { rx: 30 }); dot(g, 170, 190, 26, INK); tx(g, 140, 260, "Tier 1: go or no-go", { f: "serif", s: 17, a: "middle" });
      s("path", { d: "M380 240 A 90 90 0 0 1 560 240", fill: "none", stroke: BAND, "stroke-width": 18 }, g); arrow(g, 470, 240, 520, 180, INK, 2.4);
      cap(g, 380, 262, "headwind", MID, { a: "middle", s: 10 }); cap(g, 560, 262, "tailwind", INK, { a: "middle", s: 10 }); tx(g, 470, 300, "Tier 2: favourable or not", { f: "serif", s: 17, a: "middle" });
      return g;
    }],
    ["Sizes say it: Tier 1 the big box that decides; Tier 2 a small note beside it", () => {
      const g = plate("Tier 1 large, Tier 2 small"); head(g, "Two tiers", "the math decides");
      rect(g, 40, 120, 380, 230, INK); tx(g, 64, 190, "Tier 1", { f: "serif", s: 40, c: BG }); tx(g, 64, 230, "is the math, and it decides.", { f: "serif", i: 1, s: 20, c: BG }); T1.forEach((t, k) => cap(g, 64, 274 + k * 22, t, "#b9b2a6", { s: 11 }));
      rect(g, 440, 200, 160, 150, BAND); tx(g, 456, 236, "Tier 2", { f: "serif", s: 22 }); tx(g, 456, 262, "the weather", { f: "serif", i: 1, s: 15, c: MID }); tx(g, 456, 284, "report", { f: "serif", i: 1, s: 15, c: MID });
      return g;
    }],
    ["A two-column table: each variable listed under its tier, with what it can do to a trade", () => {
      const g = plate("Variables by tier, with what each can do"); head(g, "Two tiers", "what each can do");
      cap(g, 40, 128, "tier 1", RED, { s: 12 }); cap(g, 330, 128, "tier 2", INK, { s: 12 });
      T1.forEach((t, k) => tx(g, 40, 170 + k * 34, t, { f: "serif", s: 19 })); T2.forEach((t, k) => tx(g, 330, 170 + k * 34, t, { f: "serif", s: 19 }));
      ln(g, 40, 290, 600, 290, INK, 1); tx(g, 40, 320, "can kill the trade", { f: "serif", i: 1, s: 16, c: RED }); tx(g, 330, 320, "never disqualifies", { f: "serif", i: 1, s: 16 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ trade sizes
  const SIZES = [["Core Trade", 4, "meets every minimum: Absolute Gain, Absolute Loss, R"], ["Macro Trade", 2, "over 90 days, 50% hard stop, 1 to 2 a year"], ["Lotto Trade", 1, "news or event, all-or-none, not technical"]];
  add("sizes", "Core, Macro and Lotto Trades", "Maximum position size by trade type: Core Trade 4%, Macro Trade 2% (over 90 days, 50% hard stop, rare), Lotto Trade 1% (event driven, all-or-none)", [
    ["Three bars of maximum size, 4%, 2% and 1%, each named with its one condition", () => {
      const g = plate("Maximum position size by trade type"); head(g, "Trade types", "maximum position size");
      SIZES.forEach(([n, p, d], k) => { const y = 140 + k * 76; tx(g, 40, y, n, { s: 15, w: 700 }); rect(g, 40, y + 12, p * 100, 24, k ? MID : INK); mono(g, 50 + p * 100, y + 31, p + "%", { s: 15 }); tx(g, 40, y + 58, d, { f: "serif", i: 1, s: 14, c: MID }); });
      return g;
    }],
    ["Three cards: the type, its maximum in large type, and its rules underneath", () => {
      const g = plate("Three cards for the three trade types"); head(g, "Trade types", "three kinds");
      SIZES.forEach(([n, p, d], k) => { const x = 40 + k * 196; rect(g, x, 112, 180, 240, k ? BAND : INK); cap(g, x + 14, 138, n, k ? INK : "#e8a3a5", { s: 11 }); serif(g, x + 14, 210, p + "%", 56, { c: k ? INK : BG }); cap(g, x + 14, 234, "max size", k ? MID : "#b9b2a6", { s: 10 }); wrap(d, 20).forEach((l, i) => tx(g, x + 14, 272 + i * 20, l, { f: "serif", i: 1, s: 14, c: k ? MID : BG })); });
      return g;
    }],
    ["A hundred squares as the account: 4 squares for a Core Trade, 2 for a Macro, 1 for a Lotto", () => {
      const g = plate("The account as 100 squares with each size shaded"); head(g, "Trade types", "of the account");
      for (let k = 0; k < 100; k++) { const c = k % 10, r = Math.floor(k / 10), col = k < 4 ? INK : k < 6 ? MID : k < 7 ? RED : BAND; rect(g, 40 + c * 24, 110 + r * 24, 20, 20, col); }
      [["Core Trade · 4%", INK], ["Macro Trade · 2%", MID], ["Lotto Trade · 1%", RED]].forEach(([l, c], k) => { rect(g, 320, 140 + k * 40, 18, 18, c); tx(g, 348, 155 + k * 40, l, { f: "serif", s: 18 }); });
      return g;
    }],
    ["A ruler from 0 to 5%: the three maximums marked as ticks along it", () => {
      const g = plate("The three maximums on a ruler"); head(g, "Trade types", "maximum position size");
      const x = v => 60 + v / 5 * 520; ln(g, x(0), 230, x(5), 230, INK, 1.6);
      for (let v = 0; v <= 5; v++) { ln(g, x(v), 222, x(v), 238, INK, 1); mono(g, x(v), 262, v + "%", { s: 12, c: MID, a: "middle" }); }
      SIZES.forEach(([n, p], k) => { ln(g, x(p), 170 + k * 12, x(p), 230, k === 2 ? RED : INK, 2.4); tx(g, x(p), 160 + k * 12, n, { f: "serif", s: 16, a: "middle", c: k === 2 ? RED : INK }); });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ expiry: standard structure, LEAPs
  add("expiry", "Standard Trade Structure and LEAPs", "Standard: contracts about two months from expiration, the structure the 1SD and probability math are calibrated for; LEAPs (his definition): more than 90 days of time value; nothing under 30 days", [
    ["Days to expiration as a line: under 30 crossed out, about 60 the standard, over 90 a LEAP", () => {
      const g = plate("Days to expiration with the three zones"); head(g, "Contract time", "days to expiration");
      const x = d => 60 + d / 120 * 520; ln(g, x(0), 230, x(120), 230, INK, 1.4);
      rect(g, x(0), 214, x(30) - x(0), 32, RED, { opacity: .25 }); rect(g, x(50), 214, x(70) - x(50), 32, INK); rect(g, x(90), 214, x(120) - x(90), 32, BAND);
      [[15, "under 30: never", RED], [60, "about 2 months: standard", INK], [105, "over 90: LEAP", MID]].forEach(([d, l, c]) => tx(g, x(d), 200, l, { f: "serif", i: 1, s: 15, a: "middle", c }));
      [0, 30, 60, 90, 120].forEach(d => mono(g, x(d), 270, String(d), { s: 12, c: MID, a: "middle" }));
      return g;
    }],
    ["A calendar run: today, then two months ahead marked as the standard expiration", () => {
      const g = plate("Two months ahead on a calendar"); head(g, "Standard Trade Structure", "about two months out");
      ["now", "month 1", "month 2", "month 3"].forEach((m, k) => { const x = 40 + k * 142; rect(g, x, 150, 130, 130, k === 2 ? INK : BAND); cap(g, x + 12, 172, m, k === 2 ? "#b9b2a6" : INK, { s: 11 }); });
      tx(g, 40 + 2 * 142 + 12, 250, "expiration", { f: "serif", i: 1, s: 17, c: BG });
      foot(g, "All the 1SD and probability math is calibrated for this.");
      return g;
    }],
    ["Three labelled bands, stacked: never under 30, the standard at about 60, LEAPs past 90", () => {
      const g = plate("Three bands of contract time"); head(g, "Contract time", "three bands");
      [["over 90 days", "LEAP (MrNotAdvice definition)", BAND, INK], ["about 2 months", "the standard trade structure", INK, BG], ["under 30 days", "never traded", RED, "#fff"]].forEach(([a, b, f, c], k) => { const y = 120 + k * 80; rect(g, 40, y, 560, 66, f); tx(g, 60, y + 40, a, { s: 16, w: 700, c }); tx(g, 260, y + 40, b, { f: "serif", i: 1, s: 17, c }); });
      return g;
    }],
    ["Why the line is drawn: the math assumes two months; shorter or longer needs recalibrating", () => {
      const g = plate("The math calibrated for two months"); head(g, "Standard Trade Structure", "the math assumes it");
      rect(g, 200, 160, 240, 80, INK); tx(g, 320, 208, "2 months", { f: "serif", s: 30, c: BG, a: "middle" });
      tx(g, 320, 280, "1SD and probability math", { f: "serif", i: 1, s: 17, a: "middle" });
      tx(g, 120, 210, "shorter?", { f: "serif", i: 1, s: 16, c: MID, a: "middle" }); tx(g, 520, 210, "longer?", { f: "serif", i: 1, s: 16, c: MID, a: "middle" });
      foot(g, "Do not apply it to other contracts without recalibrating the math.");
      return g;
    }],
  ]);

  // ------------------------------------------------------------ theta
  // HB 953: at thirty days left, 3.33% every single day just to stand still; at twenty, five percent.
  add("theta", "Theta Decay", "The fixed daily decline in an option's time value, the one predictable variable; at 30 days left the option must gain 3.33% a day to stand still, at 20 days 5% (HB); nothing under 30 days", [
    ["Time value against days left: the curve falls faster near the end; under 30 days marked off", () => {
      const g = plate("Time value falling faster near expiration"); head(g, "Theta Decay", "time value as days run out");
      const x = d => 580 - d / 100 * 520, y = d => 340 - Math.sqrt(d / 100) * 220;
      const pts = []; for (let d = 100; d >= 0; d -= 2) pts.push([x(d), y(d)]); pathOf(g, pts, INK, 3);
      rect(g, x(30), 110, x(0) - x(30), 230, RED, { opacity: .12 }); tx(g, x(15), 130, "under 30: never", { f: "serif", i: 1, s: 15, c: RED, a: "middle" });
      [100, 60, 30, 0].forEach(d => mono(g, x(d), 362, d + "d", { s: 11, c: MID, a: "middle" }));
      return g;
    }],
    ["The HB's own numbers: what the option must gain each day just to stand still, at 30 and at 20 days left", () => {
      const g = plate("Daily gain needed to stand still at 30 and 20 days"); head(g, "Theta Decay", "just to stand still (HB)");
      [[30, 3.33], [20, 5]].forEach(([d, p], k) => { const x = 120 + k * 240; rect(g, x, 330 - p * 40, 100, p * 40, k ? RED : INK); mono(g, x + 50, 320 - p * 40, p + "% a day", { a: "middle", s: 16 }); cap(g, x + 50, 356, d + " days left", INK, { a: "middle", s: 11 }); });
      return g;
    }],
    ["Two numbers, large, in his words: 3.33% a day at thirty days; five percent at twenty", () => {
      const g = plate("Theta numbers in large type"); head(g, "Theta Decay", "read that again");
      serif(g, 40, 210, "3.33%", 72); tx(g, 44, 244, "every day, at 30 days left", { f: "serif", i: 1, s: 17 });
      serif(g, 340, 210, "5%", 72, { c: RED }); tx(g, 344, 244, "every day, at 20 days left", { f: "serif", i: 1, s: 17, c: RED });
      foot(g, "That is why I never touch anything under thirty days.");
      return g;
    }],
    ["A countdown of days, each day's slice of time value drawn; the slices grow as expiration nears", () => {
      const g = plate("Daily slices of time value growing toward expiration"); head(g, "Theta Decay", "on schedule, every day");
      for (let k = 0; k < 14; k++) { const d = 60 - k * 4, h = 100 / Math.max(d, 4) * 24; rect(g, 40 + k * 40, 330 - h, 30, h, d <= 30 ? RED : INK); }
      cap(g, 40, 356, "60 days left", MID, { s: 10 }); cap(g, 600, 356, "near expiration", RED, { a: "end", s: 10 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ 1SD
  add("sd", "1SD Calculation and Implied Volatility", "The expected one standard deviation move over a period, from the price and the contract's implied volatility; used for the target and to check the trade has room; calibrated for the two-month structure", [
    ["A bell curve over the price axis: price at the centre, the 1SD move each side, the target at the edge", () => {
      const g = plate("A bell curve with the 1SD move"); head(g, "1SD", "the expected move");
      const pts = []; for (let x = -3; x <= 3.01; x += .1) pts.push([320 + x * 90, 330 - Math.exp(-x * x / 2) * 200]);
      s("polygon", { points: [[230, 330], ...pts.filter(p => p[0] >= 230 && p[0] <= 410), [410, 330]].map(p => p.join(",")).join(" "), fill: BAND }, g);
      pathOf(g, pts, INK, 2.4); ln(g, 40, 330, 600, 330, INK, 1);
      ln(g, 320, 330, 320, 120, MID, 1, { "stroke-dasharray": "4 4" }); cap(g, 320, 352, "price", INK, { a: "middle", s: 11 });
      cap(g, 410, 352, "+1SD", RED, { a: "middle", s: 11 }); cap(g, 230, 352, "−1SD", INK, { a: "middle", s: 11 });
      return g;
    }],
    ["A cone ahead of price: the 1SD range widening toward expiration, the target on its upper edge", () => {
      const g = plate("The 1SD range as a cone ahead of price"); head(g, "1SD", "over the contract's time");
      pathOf(g, [[40, 260], [100, 240], [160, 250], [220, 230]], INK, 2.6);
      s("path", { d: "M220 230 Q 400 210 580 130 L 580 330 Q 400 250 220 230 Z", fill: BAND }, g);
      dot(g, 580, 130, 7, RED); tx(g, 570, 120, "target at +1SD", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      cap(g, 580, 356, "expiration", MID, { a: "end", s: 10 });
      return g;
    }],
    ["What goes in and what comes out: price and the contract's IV in, the 1SD range out", () => {
      const g = plate("Inputs and output of the 1SD calculation"); head(g, "1SD", "in · out");
      [["stock price", 150], ["IV of the contract", 220]].forEach(([l, y]) => { rect(g, 40, y - 30, 180, 44, BAND); tx(g, 130, y - 2, l, { f: "serif", s: 17, a: "middle" }); arrow(g, 222, y - 8, 300, 196, INK, 1.6); });
      rect(g, 302, 170, 120, 52, INK); tx(g, 362, 202, "1SD", { s: 18, w: 700, c: BG, a: "middle" });
      arrow(g, 424, 196, 480, 196, INK, 1.6); tx(g, 490, 190, "the expected", { f: "serif", s: 17 }); tx(g, 490, 212, "move", { f: "serif", s: 17 });
      foot(g, "Always the IV of the contract being traded, not the monthly IV.");
      return g;
    }],
    ["Room to work: the 1SD move set against the entry and the stop, to show the trade has space", () => {
      const g = plate("The 1SD move against entry and stop"); head(g, "1SD", "room to work");
      [[130, "+1SD: target", RED], [250, "entry", INK], [320, "stop", MID]].forEach(([y, l, c]) => { ln(g, 120, y, 460, y, c, 2.2); tx(g, 470, y + 5, l, { f: "serif", s: 17, c }); });
      rect(g, 270, 134, 40, 112, BAND); arrow(g, 290, 244, 290, 140, INK, 1.8);
      return g;
    }],
  ]);

  // ------------------------------------------------------------ OPEX
  add("opex", "Options Expiration (OPEX)", "Options expire on the third Friday of each month; near it institutions and market makers unwind positions, which can override Battleline signals; flagged as a binary event and avoided", [
    ["A month: the third Friday marked in red, the days around it shaded", () => {
      const g = plate("A month with the third Friday marked"); head(g, "OPEX", "the third Friday");
      ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, 200 + c * 62 + 28, 116, d, MID, { a: "middle", s: 10 }));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = 200 + c * 62, y = 128 + r * 58, opex = r === 2 && c === 4; rect(g, x, y, 56, 52, opex ? RED : BAND); if (opex) tx(g, x + 28, y + 32, "OPEX", { s: 11, w: 700, c: "#fff", a: "middle" }); }
      tx(g, 40, 170, "Third Friday,", { f: "serif", s: 20 }); tx(g, 40, 196, "every month.", { f: "serif", s: 20 });
      return g;
    }],
    ["A year strip: twelve months, the twelve third Fridays as red marks", () => {
      const g = plate("Twelve OPEX days in a year"); head(g, "OPEX", "twelve a year");
      for (let m = 0; m < 12; m++) { const x = 40 + m * 47; rect(g, x, 180, 42, 80, BAND); rect(g, x + 26, 220, 10, 22, RED); cap(g, x + 21, 280, "JFMAMJJASOND"[m], MID, { a: "middle", s: 10 }); }
      return g;
    }],
    ["Flagged in the plan: the calendar step lists OPEX as a binary event, the same as earnings", () => {
      const g = plate("OPEX flagged as a binary event"); head(g, "OPEX", "a binary event");
      ["earnings", "news and social media", "macro data", "FOMC", "OPEX", "holidays"].forEach((e, k) => { const y = 132 + k * 38, hot = e === "OPEX"; rect(g, 40, y, 300, 30, hot ? RED : BAND); tx(g, 56, y + 21, e, { f: "serif", s: 17, c: hot ? "#fff" : INK }); });
      tx(g, 360, 300, "flagged and avoided", { f: "serif", i: 1, s: 17, c: RED });
      return g;
    }],
    ["Why: Battleline signals drawn faint near the third Friday, overridden by the unwinding", () => {
      const g = plate("Signals overridden near expiration"); head(g, "OPEX", "unwinding overrides the lines");
      [180, 280].forEach(y => ln(g, 40, y, 600, y, INK, 1.6, { "stroke-dasharray": "6 4" }));
      pathOf(g, [[40, 240], [120, 220], [200, 250], [280, 230], [340, 160], [380, 310], [420, 150], [470, 300], [540, 240]], INK, 2.2);
      rect(g, 330, 120, 160, 220, RED, { opacity: .1 }); tx(g, 410, 112, "near OPEX", { f: "serif", i: 1, s: 15, c: RED, a: "middle" });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ index trends
  add("indexTrends", "Index Trends", "The broader market's direction, usually SPY; step 6. Trading with the index trend raises the probability; a counter-trend trade needs strong justification, and without it the trade is out", [
    ["SPY's arrow and two trades: the long that goes with it, ticked; the short against it, needing a reason", () => {
      const g = plate("Trades with and against the SPY trend"); head(g, "Index Trends", "with the trend");
      pathOf(g, [[40, 300], [120, 270], [200, 250], [280, 220], [360, 190]], INK, 3); arrow(g, 340, 196, 372, 186, INK, 3); cap(g, 40, 330, "SPY", INK, { s: 12 });
      tx(g, 420, 180, "long", { s: 16, w: 700 }); tick(g, 500, 174, INK, 12);
      tx(g, 420, 260, "short", { s: 16, w: 700, c: RED }); tx(g, 420, 284, "better have a good reason", { f: "serif", i: 1, s: 15, c: RED });
      return g;
    }],
    ["A 2 by 2: SPY up or down against long or short, each box with its verdict", () => {
      const g = plate("SPY direction against trade direction"); head(g, "Index Trends", "the four cases");
      cap(g, 230, 132, "spy up", INK, { a: "middle", s: 11 }); cap(g, 450, 132, "spy down", INK, { a: "middle", s: 11 });
      cap(g, 100, 194, "long", INK, { a: "end", s: 11 }); cap(g, 100, 284, "short", INK, { a: "end", s: 11 });
      [[120, 150, "in trend", INK], [340, 150, "needs a strong reason", RED], [120, 240, "needs a strong reason", RED], [340, 240, "in trend", INK]].forEach(([x, y, t, c]) => { rect(g, x, y, 210, 80, c === INK ? INK : BAND); tx(g, x + 105, y + 46, t, { f: "serif", s: 16, a: "middle", c: c === INK ? BG : RED }); });
      return g;
    }],
    ["Two small charts stacked: SPY above, the stock below; their directions read together", () => {
      const g = plate("SPY and the stock read together"); head(g, "Index Trends", "read them together");
      cap(g, 40, 130, "spy", INK, { s: 11 }); pathOf(g, [[40, 210], [140, 190], [240, 196], [340, 170], [440, 160], [600, 140]], INK, 2.4);
      cap(g, 40, 250, "the stock", INK, { s: 11 }); pathOf(g, [[40, 340], [140, 320], [240, 326], [340, 300], [440, 290], [600, 266]], RED, 2.4);
      tx(g, 600, 120, "same direction: in trend", { f: "serif", i: 1, s: 15, a: "end" });
      return g;
    }],
    ["Swimming with the current: the index as a river, the trade's arrow with it or against it", () => {
      const g = plate("The trade with or against the index current"); head(g, "Index Trends", "with the current");
      rect(g, 40, 170, 560, 120, BAND); for (let x = 60; x < 600; x += 70) arrow(g, x, 230, x + 40, 230, MID, 1.4);
      arrow(g, 160, 200, 300, 200, INK, 3); tx(g, 160, 192, "with it", { f: "serif", i: 1, s: 15 });
      arrow(g, 480, 262, 340, 262, RED, 3); tx(g, 480, 284, "against it: needs a reason", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ thesis
  const PARTS = ["the Entry Level", "the stop", "the target", "the timeframe", "the reasoning"];
  add("thesis", "Trade Thesis", "The complete directional view: entry level, stop, target, timeframe, and the reasoning that ties them; every trade needs one before entry; trading without a defined thesis is gambling", [
    ["A form with the five fields, each to be filled before the trade", () => {
      const g = plate("A thesis form with five fields"); head(g, "Trade Thesis", "before entry");
      PARTS.forEach((p, k) => { const y = 130 + k * 46; tx(g, 40, y + 20, p, { f: "serif", s: 19 }); rect(g, 240, y, 360, 32, BAND); });
      foot(g, "Trading without a defined thesis is gambling.");
      return g;
    }],
    ["On a chart: the entry, stop and target drawn, the timeframe as a box ahead, the reasoning in a note", () => {
      const g = plate("The thesis drawn on a chart"); head(g, "Trade Thesis", "drawn on the chart");
      pathOf(g, [[40, 300], [100, 280], [160, 290], [220, 260]], INK, 2.4);
      [[160, "target", INK], [260, "entry", MID], [310, "stop", RED]].forEach(([y, l, c]) => { ln(g, 220, y, 520, y, c, 1.8); tx(g, 530, y + 5, l, { f: "serif", s: 15, c }); });
      rect(g, 230, 150, 240, 170, "none", { stroke: INK, "stroke-dasharray": "4 4" }); cap(g, 350, 344, "the timeframe", INK, { a: "middle", s: 10 });
      tx(g, 40, 140, "the reasoning:", { f: "serif", i: 1, s: 15, c: MID }); rect(g, 40, 150, 160, 60, BAND);
      return g;
    }],
    ["Five pieces fitting into one block: the thesis is only complete with all five", () => {
      const g = plate("Five pieces making one thesis"); head(g, "Trade Thesis", "all five, or none");
      PARTS.forEach((p, k) => { const x = 40 + k * 112; rect(g, x, 160, 104, 120, k === 4 ? RED : INK); wrap(p, 10).forEach((l, i) => tx(g, x + 10, 200 + i * 20, l, { f: "serif", s: 16, c: "#fff" })); });
      ln(g, 40, 300, 600, 300, INK, 1); tx(g, 320, 330, "one defined thesis", { f: "serif", i: 1, s: 18, a: "middle" });
      return g;
    }],
    ["The line between trading and gambling: with all five, trading; missing one, gambling", () => {
      const g = plate("Trading with a thesis, gambling without"); head(g, "Trade Thesis", "trading · gambling");
      rect(g, 40, 130, 270, 220, INK); cap(g, 60, 158, "trading", "#b9b2a6", { s: 11 }); PARTS.forEach((p, k) => { tick(g, 72, 192 + k * 30, BG, 8); tx(g, 92, 198 + k * 30, p, { f: "serif", s: 16, c: BG }); });
      rect(g, 330, 130, 270, 220, BAND); cap(g, 350, 158, "gambling", RED, { s: 11 }); PARTS.forEach((p, k) => { if (k === 2) cross(g, 362, 192 + k * 30, 7); else tick(g, 362, 192 + k * 30, MID, 8); tx(g, 382, 198 + k * 30, p, { f: "serif", s: 16, c: k === 2 ? RED : MID }); });
      return g;
    }],
  ]);
})();

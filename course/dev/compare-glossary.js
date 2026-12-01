// Section 6: the glossary plates not on the key-term sheets (Av, 20 Oct).
// Each option is drawn from the term's definition in the glossary (WB
// Appendix A and the HB); numbers come only from those definitions.
const G = (() => {
  const { K, plate, head, foot, serif, mono, arrow, outline, dashed, tick, cross } = CMP;
  const { BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, wrap } = K;
  // A candle in pixel space: x centre, high, body top, body bottom, low.
  const cd = (g, x, hi, bt, bb, lo, col, w = 22, hollow) => { ln(g, x, hi, x, lo, col, 1.8); rect(g, x - w / 2, bt, w, Math.max(3, bb - bt), hollow ? BG : col, hollow ? { stroke: col, "stroke-width": 1.6 } : {}); };
  // A walk of small candles from (x0, y0) by step dx, each closing dy lower (dy < 0 climbs).
  const walk = (g, x0, y0, n, dx, dy, w = 16) => { let y = y0; for (let i = 0; i < n; i++) { const o = y, c = y + dy, up = c < o; cd(g, x0 + i * dx, Math.min(o, c) - 8, Math.min(o, c), Math.max(o, c), Math.max(o, c) + 8, up ? GREEN : RED, w); y = c; } return y; };
  const term = name => () => Diagrams.term(name);
  const gloss = (D, t) => (D.glossary.entries || D.glossary).find(e => e.term === t);
  const add = (id, title, idea, opts, now) => CMP.add({ id: "g-" + id, group: "Glossary plates", title, where: "Glossary page, the term popovers and Key terms under each principle", idea, now: now || "style A plate", asis: term(id), opts });
  return { K, plate, head, foot, serif, mono, arrow, outline, dashed, tick, cross, cd, walk, add, gloss, BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, wrap };
})();

(() => {
  const { plate, head, foot, serif, mono, arrow, dashed, tick, cross, cd, walk, add, BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, wrap } = G;

  // ------------------------------------------------------------ doji
  add("doji", "Doji Candle", "Open and close nearly equal: a small body with wicks above and below, read as indecision; in LCD and HCD it names the candle at the low or high of a trend", [
    ["Anatomy: one large doji, open and close named on the same line, the two wicks named", () => {
      const g = plate("A doji with its parts named"); head(g, "Doji", "open ≈ close");
      ln(g, 220, 110, 220, 350, INK, 3); rect(g, 180, 226, 80, 8, INK);
      [["upper wick", 140], ["open ≈ close", 230], ["lower wick", 320]].forEach(([l, y]) => { ln(g, 270, y, 330, y, MID, 1); tx(g, 340, y + 6, l, { f: "serif", s: 20 }); });
      foot(g, "Neither side won the day.");
      return g;
    }],
    ["In company: a strong up day, the doji, a strong down day; the doji is the one where nobody won", () => {
      const g = plate("A doji between a strong up day and a strong down day"); head(g, "Doji", "indecision at a price level");
      cd(g, 160, 120, 140, 320, 340, GREEN, 50); cd(g, 320, 150, 228, 236, 330, INK, 50); cd(g, 480, 110, 130, 300, 330, RED, 50);
      ["buyers won", "nobody won", "sellers won"].forEach((t, k) => tx(g, 160 + k * 160, 380, t, { f: "serif", i: 1, s: 17, a: "middle", c: k === 1 ? INK : MID }));
      return g;
    }],
    ["Where the setups use it: the doji at the low of a downtrend, as the LCD names it", () => {
      const g = plate("A doji at the low of a downtrend"); head(g, "Doji", "in LCD and HCD: the low or high of a trend");
      walk(g, 70, 140, 6, 50, 26);
      cd(g, 370, 278, 296, 302, 330, INK, 18);
      ln(g, 390, 330, 460, 350, MID, 1); tx(g, 466, 356, "the low of the trend", { f: "serif", i: 1, s: 17 });
      foot(g, "In the setup names, the candle may not be a true doji.");
      return g;
    }],
    ["A tug of war: the wicks are how far each side pulled, the thin body where they ended up", () => {
      const g = plate("Wicks as the pull of each side"); head(g, "Doji", "both sides pulled, it closed where it opened");
      ln(g, 320, 110, 320, 350, INK, 3); rect(g, 280, 226, 80, 8, INK);
      arrow(g, 380, 226, 380, 120, GREEN, 2.4); arrow(g, 380, 236, 380, 340, RED, 2.4);
      tx(g, 396, 160, "buyers pushed up", { f: "serif", s: 18 }); tx(g, 396, 310, "sellers pushed down", { f: "serif", s: 18 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ levels
  add("levels", "1Up / 2Up / 1Down / 2Down (price discovery levels)", "The first and second price discovery levels above and below price; 1Up and 1Down are entry candidates, 2Up and 2Down momentum targets; at least 4% open road to the target", [
    ["A ladder: the four levels stacked around price now, entry candidates and targets bracketed", () => {
      const g = plate("Four levels stacked around price"); head(g, "1Up / 2Up / 1Down / 2Down", "price discovery levels");
      [["2Up", 118, RED], ["1Up", 178, INK], ["price now", 238, MID], ["1Down", 298, INK], ["2Down", 358, RED]].forEach(([l, y, c]) => { ln(g, 140, y, 470, y, c, l === "price now" ? 1 : 2.4, l === "price now" ? { "stroke-dasharray": "5 5" } : {}); tx(g, 130, y + 6, l, { s: 15, w: 700, c, a: "end" }); });
      ln(g, 490, 178, 490, 298, INK, 1.4); tx(g, 500, 244, "entry candidates", { f: "serif", i: 1, s: 15 });
      tx(g, 480, 112, "momentum target", { f: "serif", i: 1, s: 15, c: RED }); tx(g, 480, 376, "momentum target", { f: "serif", i: 1, s: 15, c: RED });
      return g;
    }],
    ["On a chart: each level drawn where earlier price discovery ended, at prior highs and lows", () => {
      const g = plate("Levels at prior highs and lows on a chart"); head(g, "Price discovery levels", "where previous price discovery ended");
      const pts = [[60, 300], [110, 200], [160, 260], [210, 150], [260, 230], [310, 330], [360, 270], [410, 360], [460, 250], [520, 240]];
      s("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: INK, "stroke-width": 2.2 }, g);
      [[150, "2Up", RED], [200, "1Up", INK], [330, "1Down", INK], [360, "2Down", RED]].forEach(([y, l, c]) => { ln(g, 40, y, 560, y, c, 1.2, { "stroke-dasharray": "6 4" }); tx(g, 570, y + 5, l, { s: 13, w: 700, c }); });
      dot(g, 520, 240, 6, RED);
      return g;
    }],
    ["A long trade on the ladder: in at 1Up, out at 2Up, the open road between them measured against 4%", () => {
      const g = plate("Entry at 1Up, target at 2Up, the open road between"); head(g, "1Up to 2Up", "at least 4% of open road");
      ln(g, 140, 120, 500, 120, RED, 2.4); tx(g, 130, 126, "2Up", { s: 15, w: 700, c: RED, a: "end" }); tx(g, 510, 126, "target", { f: "serif", i: 1, s: 16, c: RED });
      ln(g, 140, 300, 500, 300, INK, 2.4); tx(g, 130, 306, "1Up", { s: 15, w: 700, a: "end" }); tx(g, 510, 306, "entry", { f: "serif", i: 1, s: 16 });
      rect(g, 280, 124, 60, 172, BAND); arrow(g, 310, 290, 310, 134, INK, 2);
      tx(g, 352, 216, "open road:", { f: "serif", s: 17 }); tx(g, 352, 240, "4% or more, no Speedbumps", { f: "serif", i: 1, s: 16 });
      return g;
    }],
    ["Floors of a building: price lives on a floor; the floors above and below are 1Up and 1Down, the next ones 2Up and 2Down", () => {
      const g = plate("Levels as floors above and below price"); head(g, "Levels as floors", "one floor, then the next");
      rect(g, 200, 100, 240, 280, "none", { stroke: INK, "stroke-width": 2 });
      [["2Up", 100], ["1Up", 156], ["1Down", 268], ["2Down", 324], ["", 380]].forEach(([l, y]) => { ln(g, 200, y, 440, y, INK, 2); if (l) tx(g, 190, y + 5, l, { s: 14, w: 700, a: "end", c: l[0] === "2" ? RED : INK }); });
      rect(g, 202, 158, 236, 108, BAND); dot(g, 320, 212, 10, RED); tx(g, 452, 218, "price now", { f: "serif", i: 1, s: 17 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ speedbumps
  const BUMPS = ["POC", "200DMA", "50DMA", "all-time high", "52-week high"];
  add("speedbumps", "Speedbumps", "Levels between entry and target that can slow or stop momentum: the POC, the 200DMA, the 50DMA, all-time highs, 52-week highs; at least 4% open road before entry", [
    ["The road from entry to target with the bumps on it; the first 4% must be clear", () => {
      const g = plate("A road from entry to target with speedbumps"); head(g, "Speedbumps", "between the entry and the target");
      rect(g, 40, 220, 560, 40, INK); for (let x = 50; x < 590; x += 34) rect(g, x, 238, 16, 4, BG);
      rect(g, 40, 268, 170, 10, BAND); cap(g, 40, 300, "4% open road", INK, { s: 11 });
      [[260, "50DMA"], [380, "POC"], [500, "200DMA"]].forEach(([x, l]) => { s("path", { d: `M${x - 24} 220 Q ${x} 196 ${x + 24} 220`, fill: RED }, g); tx(g, x, 186, l, { s: 13, w: 700, c: RED, a: "middle" }); });
      cap(g, 40, 206, "entry", INK, { s: 11 }); cap(g, 600, 206, "target", INK, { a: "end", s: 11 });
      return g;
    }],
    ["On a price axis: entry at the bottom, target at the top, each bump a line between; the clear 4% shaded", () => {
      const g = plate("Speedbumps as lines between entry and target"); head(g, "Speedbumps", "what price has to get through");
      ln(g, 200, 360, 520, 360, INK, 2.4); tx(g, 190, 366, "entry", { f: "serif", i: 1, s: 16, a: "end" });
      ln(g, 200, 110, 520, 110, INK, 2.4); tx(g, 190, 116, "target", { f: "serif", i: 1, s: 16, a: "end" });
      rect(g, 200, 300, 320, 58, BAND); tx(g, 530, 334, "4% clear", { f: "serif", i: 1, s: 15 });
      [[260, "50DMA"], [200, "POC"], [150, "52-week high"]].forEach(([y, l]) => { ln(g, 200, y, 520, y, RED, 1.6, { "stroke-dasharray": "6 4" }); tx(g, 530, y + 5, l, { s: 13, w: 600, c: RED }); });
      return g;
    }],
    ["The five kinds, listed: what counts as a Speedbump, and the one rule about them", () => {
      const g = plate("The five kinds of speedbump"); head(g, "Speedbumps", "five kinds");
      BUMPS.forEach((b, k) => { const y = 130 + k * 42; s("path", { d: `M40 ${y} Q 62 ${y - 22} 84 ${y}`, fill: RED }, g); tx(g, 100, y, b, { f: "serif", s: 22 }); });
      foot(g, "At least 4% of open road clear of Speedbumps before entry.");
      return g;
    }],
    ["Two trades side by side: one with a bump inside the first 4%, crossed out; one with the road clear, ticked", () => {
      const g = plate("A blocked trade beside a clear one"); head(g, "Speedbumps", "inside 4%, or clear");
      [[60, true], [340, false]].forEach(([x0, blocked]) => {
        rect(g, x0, 220, 240, 30, INK); rect(g, x0, 256, 96, 8, BAND);
        if (blocked) { s("path", { d: `M${x0 + 60} 220 Q ${x0 + 78} 200 ${x0 + 96} 220`, fill: RED }, g); cross(g, x0 + 120, 160, 14); tx(g, x0, 310, "bump inside 4%: no trade", { f: "serif", i: 1, s: 16, c: RED }); }
        else { s("path", { d: `M${x0 + 170} 220 Q ${x0 + 188} 200 ${x0 + 206} 220`, fill: MID }, g); tick(g, x0 + 120, 160, INK, 14); tx(g, x0, 310, "first 4% clear", { f: "serif", i: 1, s: 16 }); }
      });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ battlezones
  add("battlezones", "Battlelines and Battlezones", "Battlelines are levels where previous price discovery ended, the entry and stop boundaries; a Battlezone is the area between two; price moves zone to zone", [
    ["Stacked zones: bands between lines, price stepping from one zone to the next", () => {
      const g = plate("Price stepping between zones"); head(g, "Battlezones", "between two Battlelines");
      [110, 190, 270, 350].forEach((y, k) => { ln(g, 40, y, 600, y, INK, 2); if (k < 3) rect(g, 40, y + 1, 560, 78, k % 2 ? BG : BAND); });
      s("polyline", { points: "60,330 140,300 200,320 250,280 300,230 360,250 420,200 480,150 540,170 590,130", fill: "none", stroke: RED, "stroke-width": 2.6 }, g);
      cap(g, 600, 104, "battleline", INK, { a: "end", s: 10 });
      return g;
    }],
    ["One zone close up: the line above and the line below, each named for what it does in a trade", () => {
      const g = plate("One battlezone with its two lines"); head(g, "A Battlezone", "the area between two Battlelines");
      ln(g, 60, 130, 580, 130, INK, 3); ln(g, 60, 330, 580, 330, INK, 3); rect(g, 60, 132, 520, 196, BAND);
      tx(g, 70, 122, "Battleline", { s: 14, w: 700 }); tx(g, 70, 354, "Battleline", { s: 14, w: 700 });
      tx(g, 580, 122, "entry boundary", { f: "serif", i: 1, s: 16, a: "end" }); tx(g, 580, 354, "stop boundary", { f: "serif", i: 1, s: 16, a: "end", c: RED });
      tx(g, 320, 240, "price behaves its own way in here", { f: "serif", i: 1, s: 18, a: "middle", c: MID });
      return g;
    }],
    ["On a chart: lines drawn at the turning points, the zones between them lightly shaded", () => {
      const g = plate("Battlelines at turning points on a chart"); head(g, "Battlelines", "where price discovery ended");
      const pts = [[50, 320], [100, 260], [150, 290], [200, 200], [250, 240], [300, 160], [350, 210], [400, 150], [450, 240], [500, 200], [560, 180]];
      [160, 240, 320].forEach(y => ln(g, 40, y, 600, y, INK, 1.4, { "stroke-dasharray": "6 4" }));
      rect(g, 40, 161, 560, 78, BAND, { opacity: .6 });
      s("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: INK, "stroke-width": 2.2 }, g);
      return g;
    }],
    ["Rooms on floors: each zone a room, price moves room to room, the floors and ceilings are the Battlelines", () => {
      const g = plate("Zones as rooms, price moving room to room"); head(g, "Zone to zone", "price moves from one to the next");
      [0, 1, 2].forEach(k => { const y = 110 + k * 90; rect(g, 120, y, 400, 86, k === 1 ? BAND : BG, { stroke: INK, "stroke-width": 2 }); });
      dot(g, 320, 245, 12, RED); arrow(g, 320, 230, 320, 175, RED, 2);
      tx(g, 530, 114, "Battleline", { f: "serif", i: 1, s: 14 }); tx(g, 530, 204, "Battleline", { f: "serif", i: 1, s: 14 });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ battlezone rules
  add("battlezoneRules", "Battlezone Rules", "Once price breaks a Battleline into a zone it moves toward the middle first (reversion to the mean); trades only at the edges, never the middle", [
    ["The zone with its middle dashed: from the break, an arrow to the middle; the edges marked trade, the middle never", () => {
      const g = plate("From the break to the middle; trade only at the edges"); head(g, "Battlezone Rules", "edges, never the middle");
      ln(g, 60, 120, 580, 120, INK, 3); ln(g, 60, 340, 580, 340, INK, 3); dashed(g, 60, 230, 580, 230, RED, 1.6);
      rect(g, 60, 122, 520, 30, BAND); rect(g, 60, 308, 520, 30, BAND);
      tx(g, 570, 142, "edge: trade here", { f: "serif", i: 1, s: 15, a: "end" }); tx(g, 570, 328, "edge: trade here", { f: "serif", i: 1, s: 15, a: "end" }); tx(g, 570, 222, "the middle: never", { f: "serif", i: 1, s: 15, c: RED, a: "end" });
      arrow(g, 140, 110, 180, 222, INK, 2); cap(g, 100, 100, "the break", INK, { s: 10 });
      return g;
    }],
    ["A ruler across the zone: 0% and 100% are the edges, 50% the middle; only the ends are coloured for trades", () => {
      const g = plate("A ruler across the zone"); head(g, "Battlezone Rules", "across the zone");
      rect(g, 60, 190, 520, 50, BAND); rect(g, 60, 190, 80, 50, INK); rect(g, 500, 190, 80, 50, INK);
      ln(g, 320, 176, 320, 254, RED, 2.4);
      [["0%", 60], ["50%", 320], ["100%", 580]].forEach(([l, x]) => mono(g, x, 276, l, { a: "middle", c: l === "50%" ? RED : INK }));
      tx(g, 100, 170, "edge", { f: "serif", i: 1, s: 16, a: "middle" }); tx(g, 540, 170, "edge", { f: "serif", i: 1, s: 16, a: "middle" }); tx(g, 320, 170, "the middle", { f: "serif", i: 1, s: 16, c: RED, a: "middle" });
      return g;
    }],
    ["The magnet: price breaks the top line and is pulled to the middle of the zone before anything else", () => {
      const g = plate("Price pulled to the middle after a break"); head(g, "Reversion to the mean", "after the break, the middle first");
      ln(g, 60, 140, 580, 140, INK, 3); ln(g, 60, 340, 580, 340, INK, 3); dashed(g, 60, 240, 580, 240, MID, 1.4);
      s("polyline", { points: "60,100 140,120 200,110 240,150 300,190 360,230 420,240 480,236 560,242", fill: "none", stroke: RED, "stroke-width": 2.6 }, g);
      tx(g, 570, 232, "the middle", { f: "serif", i: 1, s: 15, a: "end" });
      return g;
    }],
    ["Two entries compared: one at the edge, ticked; one in the middle, crossed", () => {
      const g = plate("An edge entry beside a middle entry"); head(g, "Battlezone Rules", "where the entry sits");
      [[60, 132, true], [340, 236, false]].forEach(([x0, y, ok]) => {
        ln(g, x0, 120, x0 + 240, 120, INK, 2.4); ln(g, x0, 350, x0 + 240, 350, INK, 2.4);
        dot(g, x0 + 120, y, 10, ok ? INK : RED); if (ok) tick(g, x0 + 150, y, INK, 10); else cross(g, x0 + 150, y, 9);
        tx(g, x0, 384, ok ? "at the edge" : "in the middle", { f: "serif", i: 1, s: 17, c: ok ? INK : RED });
      });
      return g;
    }],
  ]);

  // ------------------------------------------------------------ LCD and HCD
  // One family of options for both: up is the LCD (bullish), down the HCD.
  const reversal = up => {
    const T = up ? "LCD (Low Close Doji)" : "HCD (High Close Doji)", trend = up ? "downtrend" : "uptrend", edge = up ? "high" : "low", word = up ? "above" : "below";
    // Every candle is given as the LCD would draw it; the HCD flips it top to bottom.
    const Y = v => up ? v : 460 - v;
    const cm = (g, x, hi, bt, bb, lo, col, w) => { const q = [hi, bt, bb, lo].map(Y); cd(g, x, Math.min(q[0], q[3]), Math.min(q[1], q[2]), Math.max(q[1], q[2]), Math.max(q[0], q[3]), col, w); };
    const conf = up ? GREEN : RED, mark = up ? 380 : 96;
    return [
      ["Numbered: the trend, 1 the trigger candle at its extreme, 2 the confirmation closing beyond the trigger's " + edge + ", 3 entry the next day", () => {
        const g = plate(T + " in three numbered steps"); head(g, up ? "LCD" : "HCD", (up ? "bullish" : "bearish") + " reversal");
        walk(g, 60, Y(140), 5, 46, up ? 26 : -26);
        cm(g, 310, 262, 296, 302, 330, INK, 20);
        dashed(g, 290, Y(262), 600, Y(262), INK, 1.2); cap(g, 600, Y(262) + (up ? -8 : 18), "trigger " + edge, MID, { a: "end", s: 10 });
        cm(g, 380, 220, 232, 290, 300, conf, 22);
        [[310, "1", RED], [380, "2", RED], [450, "3", INK]].forEach(([x, n, c]) => { dot(g, x, mark, 12, c); tx(g, x, mark + 5, n, { a: "middle", s: 12, w: 700, c: "#fff" }); });
        tx(g, 470, mark + 5, "entry, the next day", { f: "serif", i: 1, s: 15 });
        return g;
      }],
      ["Only the two candles that matter, large: the trigger, and the confirmation closing " + word + " its " + edge, () => {
        const g = plate("Trigger and confirmation candles, large"); head(g, up ? "LCD" : "HCD", "the trigger and the confirmation");
        cm(g, 220, 200, 250, 262, 320, INK, 60);
        cm(g, 400, 150, 170, 250, 260, conf, 60);
        dashed(g, 180, Y(200), 600, Y(200), INK, 1.4); tx(g, 600, Y(200) + (up ? -8 : 20), "trigger " + edge, { f: "serif", i: 1, s: 15, a: "end" });
        tx(g, 220, up ? 362 : 120, "trigger", { s: 13, w: 700, a: "middle" }); tx(g, 400, up ? 362 : 120, "confirmation", { s: 13, w: 700, a: "middle", c: conf });
        return g;
      }],
      ["Day by day: day 0 the trigger, day 1 the confirmation, day 2 the entry; one candle per day under its label", () => {
        const g = plate(T + " as three days"); head(g, up ? "LCD" : "HCD", "on the Daily Chart");
        ["day 0 · trigger", "day 1 · confirmation", "day 2 · entry"].forEach((l, k) => { const x = 120 + k * 200; rect(g, x - 80, 110, 160, 240, k === 2 ? BAND : BG, { stroke: BAND }); cap(g, x, 372, l, k === 2 ? RED : INK, { a: "middle", s: 11 }); });
        cm(g, 120, 210, 250, 258, 300, INK, 30);
        cm(g, 320, 170, 180, 240, 252, conf, 30);
        dashed(g, 90, Y(210), 360, Y(210), INK, 1); tx(g, 520, 236, "enter", { f: "serif", i: 1, s: 24, a: "middle", c: RED });
        return g;
      }],
      ["Three questions with a small chart: the " + (up ? "low" : "high") + " of the " + trend + "? a close " + word + " its " + edge + "? then the next day", () => {
        const g = plate(T + " as three questions"); head(g, up ? "LCD" : "HCD", "three checks");
        [`The ${up ? "low" : "high"} of the ${trend}?`, `A close ${word} the trigger's ${edge}?`, "Enter the following day."].forEach((q, k) => { const y = 140 + k * 56; dot(g, 52, y - 6, 12, k < 2 ? INK : RED); tx(g, 52, y - 1, String(k + 1), { a: "middle", s: 12, w: 700, c: "#fff" }); tx(g, 76, y, q, { f: "serif", s: 19 }); });
        walk(g, 440, Y(160), 3, 30, up ? 30 : -30, 14);
        cm(g, 530, 240, 256, 262, 290, INK, 14); cm(g, 570, 206, 214, 250, 256, conf, 14);
        return g;
      }],
    ];
  };
  add("lcd", "LCD (Low Close Doji), Trigger and Confirmation Candles", "Bullish reversal: the trigger is the candle at the low of a downtrend; the confirmation must close above the trigger's high on the Daily Chart; entry the following day", reversal(true));
  add("hcd", "HCD (High Close Doji)", "Bearish reversal: the trigger is the candle at the high of an uptrend; the confirmation must close below the trigger's low on the Daily Chart; entry the following day", reversal(false));

  // ------------------------------------------------------------ stick save
  add("stickSave", "Stick Save", "A stop is technically triggered on a daily close, but price reverses the next morning back beyond the stop, which removes the stop condition; it happens more often than expected and is worth waiting for", [
    ["Candles at the stop: the close beyond it, then the next morning back across; the save named", () => {
      const g = plate("A close beyond the stop, then back the next morning"); head(g, "Stick Save", "back across the next morning");
      ln(g, 40, 250, 600, 250, RED, 2); tx(g, 600, 242, "stop", { s: 12, w: 700, c: RED, a: "end" });
      walk(g, 70, 180, 5, 50, 12);
      cd(g, 340, 230, 240, 272, 282, RED, 24); cap(g, 340, 304, "close beyond the stop", RED, { a: "middle", s: 10 });
      cd(g, 420, 196, 206, 268, 276, GREEN, 24); cap(g, 420, 186, "next morning: back", INK, { a: "middle", s: 10 });
      foot(g, "Worth waiting for.");
      return g;
    }],
    ["Two days in two panels: day 1 at the close, a stop condition; day 2 in the morning, no longer", () => {
      const g = plate("Day 1 close and day 2 morning"); head(g, "Stick Save", "two days");
      [[60, "day 1 · at the close", "stop condition", RED, 290], [340, "day 2 · morning", "back beyond the stop", INK, 200]].forEach(([x0, t, v, c, y]) => {
        rect(g, x0, 110, 240, 220, BG, { stroke: BAND }); ln(g, x0, 250, x0 + 240, 250, RED, 1.6);
        dot(g, x0 + 120, y, 9, c); cap(g, x0 + 12, 132, t, INK, { s: 10 }); tx(g, x0 + 12, 360, v, { f: "serif", i: 1, s: 17, c });
      });
      return g;
    }],
    ["A state chart: in the trade, then a close beyond the stop; next morning either back across (save) or not (close it)", () => {
      const g = plate("The stick save as states"); head(g, "Stick Save", "what happens next");
      const box = (x, y, w, t, f = BAND, c = INK) => { rect(g, x, y, w, 46, f); tx(g, x + w / 2, y + 29, t, { f: "serif", s: 16, a: "middle", c }); };
      box(40, 180, 130, "in the trade"); arrow(g, 172, 203, 208, 203, INK, 1.6);
      box(210, 180, 170, "close beyond stop", RED, "#fff");
      arrow(g, 382, 196, 420, 140, INK, 1.6); arrow(g, 382, 212, 420, 270, INK, 1.6);
      box(422, 112, 180, "back across: saved", INK, BG); box(422, 250, 180, "still beyond: closed");
      cap(g, 424, 104, "next morning", MID, { s: 10 });
      return g;
    }],
    ["Close up on the stop line: the daily close a hair beyond, the open the next day already back", () => {
      const g = plate("The close and the next open either side of the stop"); head(g, "Stick Save", "a hair beyond, then back");
      ln(g, 40, 220, 600, 220, RED, 3); tx(g, 50, 210, "stop", { s: 13, w: 700, c: RED });
      dot(g, 260, 246, 10, RED); tx(g, 260, 280, "daily close", { f: "serif", i: 1, s: 17, a: "middle" });
      dot(g, 400, 190, 10, INK); tx(g, 400, 168, "next morning", { f: "serif", i: 1, s: 17, a: "middle" });
      arrow(g, 272, 240, 388, 196, INK, 1.6);
      return g;
    }],
  ]);
})();

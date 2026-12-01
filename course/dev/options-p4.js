// Draft board options for Ch 1 P4 (Av, 20 Oct: P3 and P4 after P2; built
// 22 Oct while Av reviews P2): three more ways to show each board's idea,
// beside the current one (option 1). Drawn with the diagrams.js kit and
// registered as p4<Board>_2 to _4. Parts keep the video's "group.sentence"
// keys so a picked option can play in the video. Numbers are the book's
// (HB Ch 1: 20% and 25%, 50% and 100%, three days, two weeks and thirty
// days); trades are placeholders. A picked option moves into diagrams.js.
(() => {
  const { BG, INK, RED, MID, BAND, s, tx, cap, ln, rect, dot, path, scene, part, strike, tick } = Diagrams.kit;
  const arrow = (p, x1, y1, x2, y2, c = INK, w = 2.4) => {
    ln(p, x1, y1, x2, y2, c, w);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w * 2;
    s("polygon", { points: `${x2},${y2} ${x2 - h * Math.cos(a - .45)},${y2 - h * Math.sin(a - .45)} ${x2 - h * Math.cos(a + .45)},${y2 - h * Math.sin(a + .45)}`, fill: c }, p);
  };
  const cross = (p, x, y, r = 12, c = RED) => { ln(p, x - r, y - r, x + r, y + r, c, 4); ln(p, x + r, y - r, x - r, y + r, c, 4); };
  const poly = (p, pts, c = INK, w = 3, o = {}) => s("polyline", { points: pts.map(q => q.join(",")).join(" "), fill: "none", stroke: c, "stroke-width": w, "stroke-linejoin": "round", ...o }, p);
  const serif = (p, x, y, str, size, o = {}) => tx(p, x, y, str, { f: "serif", s: size, ...o });
  const chip = (p, x, y, w, str, o = {}) => { rect(p, x, y, w, 44, o.fill || BAND, { rx: 22 }); serif(p, x + w / 2, y + 29, str, o.s || 20, { a: "middle", c: o.c || INK, i: o.i }); };
  const box = (p, x, y, w, h, o = {}) => rect(p, x, y, w, h, "none", { stroke: INK, "stroke-width": 2, ...o });
  const head = (g, n, w) => { rect(g, 60, 60, 44, 44, RED); tx(g, 82, 92, String(n), { f: "serif", s: 26, c: "#fff", a: "middle" }); serif(g, 120, 92, w, 30); cap(g, 900, 90, `step ${n} of 6`, MID, { a: "end", s: 11 }); };
  const O = {};

  // ------------------------------------------------------------ gamble
  O.gamble = [
    // 2. The checklist with nothing ticked.
    () => {
      const g = scene("Before entry: stop, target, timeframe, none of them known; that is gambling");
      const a = part(g, "gamble.0");
      cap(a, 60, 80, "before you enter", MID, { s: 13 });
      ["your stop price", "your target price", "your timeframe"].forEach((w, k) => { box(a, 60, 130 + k * 80, 44, 44); serif(a, 130, 162 + k * 80, w, 30); serif(a, 82, 164 + k * 80, "?", 28, { a: "middle", c: MID }); });
      const b = part(g, "gamble.1");
      rect(b, 560, 160, 120, 120, "#fff", { stroke: INK, "stroke-width": 2, rx: 14 });
      [[590, 190], [650, 250], [620, 220]].forEach(([x, y]) => dot(b, x, y, 9, INK));
      serif(b, 560, 360, "gambling", 56, { c: RED });
      serif(part(g, "gamble.2"), 560, 420, "and you deserve to lose money", 24, { i: 1 });
      return g;
    },
    // 3. Two doors: trading needs three keys.
    () => {
      const g = scene("Two doors: trading, which takes three keys, a stop, a target and a timeframe; without them, the casino");
      const a = part(g, "gamble.0");
      rect(a, 120, 120, 240, 340, INK); serif(a, 240, 300, "trading", 32, { a: "middle", c: BG });
      ["stop", "target", "timeframe"].forEach((w, k) => { dot(a, 160, 160 + k * 40, 8, RED); cap(a, 180, 165 + k * 40, w, BG, { s: 11 }); });
      cap(a, 240, 490, "three keys to get in", INK, { a: "middle", s: 12 });
      const b = part(g, "gamble.1");
      rect(b, 560, 120, 240, 340, RED); serif(b, 680, 300, "the casino", 32, { a: "middle", c: "#fff" });
      cap(b, 680, 490, "no keys needed", RED, { a: "middle", s: 12 });
      return g;
    },
    // 4. The sum: a trade without the three is a bet.
    () => {
      const g = scene("A trade, minus a stop, a target and a timeframe, equals gambling");
      const a = part(g, "gamble.0");
      serif(a, 60, 200, "a trade", 44);
      ["a stop", "a target", "a timeframe"].forEach((w, k) => { serif(a, 260, 200 + k * 60, "−", 44, { c: MID }); serif(a, 310, 200 + k * 60, w, 44, { c: MID }); });
      ln(a, 60, 380, 620, 380, INK, 2);
      serif(part(g, "gamble.1"), 60, 450, "= gambling", 56, { c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ trip
  O.trip = [
    // 2. The ticket: four fields left blank.
    () => {
      const g = scene("A trip ticket with four blanks: cost, how long, the chances, worth it; and the Speedbumps not thought about");
      cap(part(g, "trip.0"), 60, 80, "think about a trip", MID, { s: 13 });
      const a = part(g, "trip.0");
      rect(a, 60, 110, 560, 300, "#fff", { stroke: MID, "stroke-width": 1.5 });
      ln(a, 480, 110, 480, 410, MID, 1.5, { "stroke-dasharray": "6 6" });
      [["cost", 1], ["how long", 2], ["the chances", 3], ["worth it", 3]].forEach(([w, n], k) => {
        const p = part(g, "trip." + n), y = 160 + k * 64;
        cap(p, 90, y, w, MID, { s: 12 }); ln(p, 220, y + 4, 440, y + 4, INK, 1); serif(p, 330, y, "?", 26, { a: "middle", c: RED });
      });
      serif(part(g, "trip.5"), 520, 270, "lost", 34, { i: 1, c: RED });
      const b = part(g, "trip.6");
      ln(b, 660, 300, 900, 300, INK, 4);
      [720, 800, 870].forEach(x => path(b, `M${x - 22} 300 q22 -34 44 0`, { stroke: RED, "stroke-width": 4 }));
      serif(b, 900, 360, "Speedbumps", 28, { a: "end", i: 1, c: RED });
      return g;
    },
    // 3. The map: a route, signposts, and bumps along it.
    () => {
      const g = scene("A route from here to there, with signs asking cost, how long, the chances and worth it, and Speedbumps along the way");
      const a = part(g, "trip.0");
      path(a, "M80 440 C260 440 260 260 460 260 S700 120 880 120", { stroke: INK, "stroke-width": 5 });
      dot(a, 80, 440, 10, INK); cap(a, 70, 420, "here", INK, { s: 12 });
      path(a, "M880 120 l0 -60 l40 14 l-40 14", { fill: RED, stroke: RED, "stroke-width": 2 }); cap(a, 880, 156, "there", INK, { a: "middle", s: 12 });
      [["cost?", 160, 1], ["how long?", 360, 2], ["chances?", 560, 3], ["worth it?", 760, 3]].forEach(([w, x, n]) => { const p = part(g, "trip." + n); ln(p, x, 470, x, 400, MID, 2); rect(p, x - 60, 470, 120, 36, BAND); cap(p, x, 494, w, INK, { a: "middle", s: 12 }); });
      const b = part(g, "trip.6");
      [[300, 345], [520, 228], [720, 150]].forEach(([x, y]) => rect(b, x - 18, y - 12, 36, 14, RED, { rx: 6 }));
      serif(b, 60, 120, "Speedbumps", 30, { i: 1, c: RED });
      return g;
    },
    // 4. The answers you need before you leave; none means lost.
    () => {
      const g = scene("Before you leave: what it costs, how long it takes, the chances, whether it is worth it; don't know, you deserve to become lost");
      cap(part(g, "trip.0"), 60, 80, "before you leave", MID, { s: 13 });
      [["What will it cost?", 1], ["How long will it take?", 2], ["What are the chances?", 3], ["Is it worth it?", 3]].forEach(([w, n], k) => serif(part(g, "trip." + n), 60, 160 + k * 66, w, 34, { i: 1 }));
      const a = part(g, "trip.5");
      s("circle", { cx: 740, cy: 260, r: 110, fill: "none", stroke: RED, "stroke-width": 3 }, a);
      path(a, "M740 180 L760 260 L740 340 L720 260 Z", { fill: RED });
      serif(a, 740, 420, "lost", 34, { a: "middle", i: 1, c: RED });
      cap(part(g, "trip.6"), 60, 470, "and the Speedbumps along the way", RED, { s: 13 });
      return g;
    },
  ];

  // ------------------------------------------------------------ steps6
  O.steps6 = [
    // 2. The ladder: six rungs; three give the estimates.
    () => {
      const g = scene("Six logic steps on every trade, climbed in order; steps two, three and four force the stop, the target and the timeframe");
      cap(part(g, "steps6.0"), 60, 80, "a framework that measures probability", MID, { s: 13 });
      const a = part(g, "steps6.1");
      ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"].forEach((w, k) => {
        const y = 440 - k * 60, hot = k >= 1 && k <= 3;
        rect(a, 120, y, 380, 46, hot ? RED : k === 0 ? INK : BAND);
        tx(a, 140, y + 30, String(k + 1), { f: "serif", s: 22, c: hot || k === 0 ? "#fff" : INK });
        serif(a, 180, y + 30, w, 22, { c: hot || k === 0 ? "#fff" : INK });
      });
      const b = part(g, "steps6.2");
      path(b, "M520 220 C600 220 600 330 680 330", { stroke: RED, "stroke-width": 2.5 });
      serif(b, 690, 310, "forced:", 26, { i: 1 }); serif(b, 690, 350, "a stop, a target,", 26, { c: RED }); serif(b, 690, 390, "a timeframe", 26, { c: RED });
      return g;
    },
    // 3. Six gates in a row; the trade passes all or none.
    () => {
      const g = scene("Six gates in a row on every trade; the trade has to pass each one");
      cap(part(g, "steps6.0"), 60, 80, "the only way to arrive at the estimates", MID, { s: 13 });
      const a = part(g, "steps6.1");
      ln(a, 60, 300, 900, 300, MID, 1.5, { "stroke-dasharray": "4 6" });
      ["protect capital", "stop", "target", "timeframe", "binary events", "index"].forEach((w, k) => {
        const x = 130 + k * 135, hot = k >= 1 && k <= 3;
        rect(a, x - 6, 200, 12, 200, hot ? RED : INK);
        cap(a, x, 430, w, hot ? RED : INK, { a: "middle", s: 11 });
        tx(a, x, 185, String(k + 1), { f: "serif", s: 22, a: "middle" });
      });
      dot(a, 70, 300, 12, INK); cap(a, 70, 340, "trade", INK, { a: "middle", s: 11 });
      cap(part(g, "steps6.2"), 400, 490, "steps 2 to 4 force a stop, a target, a timeframe", RED, { a: "middle", s: 13 });
      return g;
    },
    // 4. The wheel: six segments, three red.
    () => {
      const g = scene("The six logic steps as one wheel; following them forces a stop, a target and a timeframe");
      const a = part(g, "steps6.1");
      const words = ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"];
      words.forEach((w, k) => {
        const a0 = (k / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((k + 1) / 6) * Math.PI * 2 - Math.PI / 2, R = 190, cx = 300, cy = 290;
        const p = (r, t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)];
        const [x0, y0] = p(R, a0), [x1, y1] = p(R, a1), [u1, v1] = p(70, a1), [u0, v0] = p(70, a0);
        path(a, `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} L${u1} ${v1} A70 70 0 0 0 ${u0} ${v0} Z`, { fill: k >= 1 && k <= 3 ? RED : k === 0 ? INK : BAND, stroke: BG, "stroke-width": 4 });
        const [lx, ly] = p(130, (a0 + a1) / 2);
        tx(a, lx, ly + 8, String(k + 1), { f: "serif", s: 26, a: "middle", c: k <= 3 ? "#fff" : INK });
        cap(a, 560, 150 + k * 44, (k + 1) + "  " + w, k >= 1 && k <= 3 ? RED : INK, { s: 13 });
      });
      cap(part(g, "steps6.0"), 60, 80, "every trade", MID, { s: 13 });
      serif(part(g, "steps6.2"), 560, 460, "forced: a stop, a target, a timeframe", 24, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ kickout
  O.kickout = [
    // 2. The funnel: many ideas in, a trade only if forced.
    () => {
      const g = scene("Step one: PROTECT CAPITAL; many trade ideas go in, every step tries to kick them out, a trade only when forced");
      head(part(g, "kickout.0"), 1, "PROTECT CAPITAL");
      const a = part(g, "kickout.2");
      for (let k = 0; k < 14; k++) dot(a, 120 + (k % 7) * 48, 160 + Math.floor(k / 7) * 40, 10, MID);
      path(a, "M90 230 L470 230 L320 400 L240 400 Z", { fill: "none", stroke: INK, "stroke-width": 2.5 });
      [[520, 260], [560, 300], [540, 340]].forEach(([x, y]) => { arrow(a, 440, 260, x, y, RED, 1.6); });
      cap(a, 580, 300, "kicked out", RED, { s: 12 });
      const b = part(g, "kickout.3");
      dot(b, 280, 450, 12, INK); cap(b, 310, 455, "forced to take it", INK, { s: 12 });
      const c = part(g, "kickout.6");
      rect(c, 600, 400, 130, 50, RED); cap(c, 665, 431, "$ at risk", "#fff", { a: "middle", s: 12 });
      serif(c, 750, 434, "=", 30, { c: MID }); rect(c, 780, 400, 120, 50, INK); cap(c, 840, 431, "hours", BG, { a: "middle", s: 12 });
      return g;
    },
    // 3. The default: no.
    () => {
      const g = scene("The default answer to every trade is no; it turns to yes only when enough data points pass");
      head(part(g, "kickout.0"), 1, "PROTECT CAPITAL");
      const a = part(g, "kickout.1");
      serif(a, 60, 260, "No.", 120, { c: RED });
      cap(a, 60, 300, "your first goal: not to take the trade", INK, { s: 13 });
      const b = part(g, "kickout.3");
      for (let k = 0; k < 6; k++) { box(b, 460 + k * 70, 180, 50, 50); tick(b, 480 + k * 70, 205, INK); }
      cap(b, 460, 270, "enough data points pass", INK, { s: 12 });
      serif(b, 460, 340, "then, yes", 36, { i: 1 });
      const c = part(g, "kickout.6");
      cap(c, 60, 450, "struggling? price the risk in hours at your job", MID, { s: 13 });
      return g;
    },
    // 4. The money as time: a stack of workdays.
    () => {
      const g = scene("Take the money you are thinking of risking and work out the hours at your job it took to earn it");
      head(part(g, "kickout.0"), 1, "PROTECT CAPITAL");
      const a = part(g, "kickout.5");
      rect(a, 60, 180, 220, 120, RED); serif(a, 170, 252, "$ at risk", 30, { a: "middle", c: "#fff" });
      arrow(a, 300, 240, 400, 240, INK);
      const b = part(g, "kickout.6");
      for (let k = 0; k < 24; k++) rect(b, 420 + (k % 8) * 58, 160 + Math.floor(k / 8) * 58, 48, 48, INK);
      cap(b, 420, 360, "hours at your job", INK, { s: 13 });
      serif(b, 420, 430, "your rate, from your own pay", 24, { i: 1, c: MID });
      cap(part(g, "kickout.1"), 60, 360, "first goal: not to take the trade", RED, { s: 12 });
      return g;
    },
  ];

  // ------------------------------------------------------------ stop
  O.stop = [
    // 2. The exit sign at a price.
    () => {
      const g = scene("Step two: the stop, the exit at the price where the thesis is wrong, for now");
      head(part(g, "stop.0"), 2, "the stop");
      const a = part(g, "stop.1");
      ln(a, 60, 200, 900, 200, INK, 1, { "stroke-dasharray": "3 5" }); dot(a, 120, 200, 10, INK); cap(a, 120, 180, "entry", INK, { a: "middle", s: 12 });
      cap(a, 60, 140, "how much could you lose?", MID, { s: 12 });
      const b = part(g, "stop.4");
      ln(b, 60, 360, 900, 360, RED, 3, { "stroke-dasharray": "10 6" });
      rect(b, 560, 300, 160, 60, RED); cap(b, 640, 338, "exit", "#fff", { a: "middle", s: 18 });
      cap(b, 60, 390, "the stop: the thesis is wrong", RED, { s: 12 });
      serif(part(g, "stop.5"), 900, 440, "for now, at least", 26, { a: "end", i: 1, c: MID });
      return g;
    },
    // 3. Everything right, still a loss.
    () => {
      const g = scene("Not a video game: every box ticked, everything done right, and still a loss");
      head(part(g, "stop.0"), 2, "the stop");
      const a = part(g, "stop.2");
      serif(a, 60, 180, "not a video game", 34); strike(g, 60, 340, 172, "stop.2", .5);
      const b = part(g, "stop.3");
      ["setup", "stop set", "size set", "rules followed"].forEach((w, k) => { box(b, 60, 230 + k * 56, 36, 36); tick(b, 78, 248 + k * 56, INK); serif(b, 116, 258 + k * 56, w, 24); });
      arrow(b, 360, 320, 480, 320, INK);
      rect(b, 500, 270, 200, 100, RED); serif(b, 600, 332, "a loss", 32, { a: "middle", c: "#fff" });
      serif(part(g, "stop.4"), 500, 430, "the stop says: wrong, for now", 24, { i: 1 });
      return g;
    },
    // 4. The thesis as a line; the stop as its boundary.
    () => {
      const g = scene("The stop is the boundary of the thesis: above it the thesis stands, below it the thesis is wrong");
      head(part(g, "stop.0"), 2, "the stop");
      const a = part(g, "stop.4");
      rect(a, 60, 140, 840, 200, BAND); serif(a, 90, 200, "the thesis stands", 26, { i: 1 });
      rect(a, 60, 340, 840, 140, "none", { stroke: RED, "stroke-width": 2, "stroke-dasharray": "8 6" });
      serif(a, 90, 410, "the thesis is wrong", 26, { i: 1, c: RED });
      ln(a, 60, 340, 900, 340, RED, 3); cap(a, 900, 330, "the stop", RED, { a: "end", s: 12 });
      const b = part(g, "stop.1");
      poly(b, [[160, 240], [260, 270], [340, 250], [440, 300], [520, 320], [600, 360]], INK, 3); dot(b, 600, 360, 9, RED);
      cap(part(g, "stop.5"), 620, 450, "for now, at least", MID, { s: 12 });
      return g;
    },
  ];

  // ------------------------------------------------------------ recover
  O.recover = [
    // 2. A hundred down to eighty, back to a hundred; then down to fifty, back.
    () => {
      const g = scene("From 100: lose 20% to 80, and 80 needs 25% to get back; lose 50% to 50, and 50 needs 100%");
      cap(part(g, "recover.0"), 60, 80, "why the stop matters", MID, { s: 13 });
      const base = 440, U = 2.6;
      const col = (p, x, v, c, label) => { rect(p, x, base - v * U, 70, v * U, c); cap(p, x + 35, base + 24, label, INK, { a: "middle", s: 11 }); };
      const a = part(g, "recover.1");
      col(a, 80, 100, MID, "start"); col(a, 170, 80, INK, "−20%");
      rect(a, 260, base - 100 * U, 70, 20 * U, RED); col(a, 260, 80, INK, "+25%"); cap(a, 295, base - 100 * U - 10, "+25%", RED, { a: "middle", s: 13 });
      const b = part(g, "recover.2");
      col(b, 500, 100, MID, "start"); col(b, 590, 50, INK, "−50%");
      rect(b, 680, base - 100 * U, 70, 50 * U, RED); col(b, 680, 50, INK, "+100%"); cap(b, 715, base - 100 * U - 10, "+100%", RED, { a: "middle", s: 13 });
      ln(g, 60, base, 900, base, INK, 1.5);
      serif(part(g, "recover.3"), 900, 120, "which is more probable?", 26, { a: "end", i: 1 });
      return g;
    },
    // 3. The hole and the climb.
    () => {
      const g = scene("The deeper the hole, the steeper the climb: 20% down needs 25% up; 50% down needs 100% up");
      const a = part(g, "recover.1");
      poly(a, [[60, 160], [160, 160], [220, 240], [300, 240], [360, 160], [440, 160]], INK, 3);
      cap(a, 190, 290, "−20%", INK, { a: "middle", s: 13 }); cap(a, 340, 290, "+25%", RED, { a: "middle", s: 13 });
      const b = part(g, "recover.2");
      poly(b, [[480, 160], [560, 160], [620, 400], [700, 400], [860, 160], [900, 160]], INK, 3);
      cap(b, 590, 450, "−50%", INK, { a: "middle", s: 13 }); cap(b, 800, 450, "+100%", RED, { a: "middle", s: 13 });
      path(b, "M700 400 L860 160", { stroke: RED, "stroke-width": 5 });
      serif(part(g, "recover.3"), 60, 500, "You do not need to be a statistician.", 26, { i: 1 });
      return g;
    },
    // 4. The table, two rows, the gap in red.
    () => {
      const g = scene("Lose 20%, need 25%; lose 50%, need 100%; the recovery is measured on what is left");
      cap(part(g, "recover.0"), 60, 80, "the recovery is measured on what is left", MID, { s: 13 });
      const h = part(g, "recover.1");
      cap(h, 160, 150, "you lose", INK, { s: 13 }); cap(h, 480, 150, "you need", INK, { s: 13 });
      serif(h, 160, 230, "20%", 64); serif(h, 480, 230, "25%", 64, { c: RED });
      const b = part(g, "recover.2");
      serif(b, 160, 340, "50%", 64); serif(b, 480, 340, "100%", 64, { c: RED });
      ln(g, 140, 260, 760, 260, BAND, 2);
      serif(part(g, "recover.3"), 160, 450, "Which recovery is more probable?", 30, { i: 1 });
      return g;
    },
  ];

  // ------------------------------------------------------------ target
  O.target = [
    // 2. The scale: gain on one pan, loss on the other.
    () => {
      const g = scene("Step three: the target; set against the stop on a scale, the gain must outweigh the loss, or skip the trade");
      head(part(g, "target.0"), 3, "the target");
      const a = part(g, "target.3");
      ln(a, 480, 170, 480, 440, INK, 3); rect(a, 400, 440, 160, 14, INK);
      ln(a, 240, 240, 720, 180, INK, 3);
      ln(a, 240, 240, 240, 300, INK, 1.5); ln(a, 720, 180, 720, 240, INK, 1.5);
      ln(a, 170, 300, 310, 300, INK, 3); ln(a, 650, 240, 790, 240, INK, 3);
      rect(a, 190, 230, 100, 70, INK); cap(a, 240, 272, "gain", BG, { a: "middle", s: 13 });
      rect(a, 690, 205, 60, 35, RED); cap(a, 720, 228, "loss", "#fff", { a: "middle", s: 11 });
      cap(part(g, "target.1"), 60, 160, "a clear, measurable target", INK, { s: 13 });
      serif(part(g, "target.4"), 900, 500, "not worth the risk? skip", 26, { a: "end", i: 1, c: RED });
      return g;
    },
    // 3. The ruler: the target measured from entry, against the stop.
    () => {
      const g = scene("The target measured from entry like the stop is: two distances, one ratio, the R-Value");
      head(part(g, "target.0"), 3, "the target");
      const a = part(g, "target.1");
      ln(a, 140, 140, 140, 470, INK, 2);
      for (let k = 0; k <= 11; k++) ln(a, 140, 150 + k * 28, k % 2 ? 156 : 166, 150 + k * 28, INK, 1.5);
      ln(a, 140, 180, 600, 180, INK, 3); cap(a, 200, 168, "target", INK, { s: 12 });
      ln(a, 140, 360, 600, 360, INK, 1, { "stroke-dasharray": "3 5" }); cap(a, 200, 350, "entry", INK, { s: 12 });
      const b = part(g, "target.3");
      ln(b, 140, 440, 600, 440, RED, 3, { "stroke-dasharray": "10 6" }); cap(b, 200, 430, "stop", RED, { s: 12 });
      arrow(b, 560, 356, 560, 186, INK, 2); arrow(b, 560, 364, 560, 436, RED, 2);
      serif(b, 660, 260, "gain", 30); ln(b, 660, 278, 780, 278, INK, 2); serif(b, 660, 312, "loss", 30, { c: RED }); serif(b, 800, 296, "= R", 30);
      return g;
    },
    // 4. No target, no measure.
    () => {
      const g = scene("Without a target, the gain is a blank and the R-Value cannot be worked out; with one, it can");
      head(part(g, "target.0"), 3, "the target");
      const a = part(g, "target.2");
      serif(a, 60, 210, "?", 64, { c: MID }); ln(a, 40, 234, 140, 234, INK, 2); serif(a, 60, 300, "loss", 40, { c: RED });
      serif(a, 170, 260, "= ?", 44, { c: MID }); cap(a, 60, 360, "no target: nothing to measure", MID, { s: 12 });
      const b = part(g, "target.3");
      serif(b, 480, 210, "gain", 48); ln(b, 470, 234, 600, 234, INK, 2); serif(b, 480, 300, "loss", 40, { c: RED });
      serif(b, 630, 260, "= R", 44); cap(b, 480, 360, "a target: the R-Value", INK, { s: 12 });
      serif(part(g, "target.4"), 60, 470, "If the gain does not justify the risk, skip it.", 28, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ window
  O.window = [
    // 2. The hourglass: capital at risk, three days of sand.
    () => {
      const g = scene("Step four: the timeframe, how long your capital is at risk; the stop runs on a clock too, three days");
      head(part(g, "window.0"), 4, "the timeframe");
      const a = part(g, "window.2");
      path(a, "M200 150 L360 150 L290 290 L360 430 L200 430 L270 290 Z", { fill: "none", stroke: INK, "stroke-width": 3 });
      path(a, "M215 160 L345 160 L290 270 L270 270 Z", { fill: RED });
      path(a, "M278 300 L282 300 L282 420 L278 420 Z", { fill: RED });
      cap(a, 280, 470, "your capital at risk", INK, { a: "middle", s: 12 });
      strike(g, 460, 820, 180, "window.1", .4); serif(part(g, "window.1"), 460, 188, "how long until profit", 26, { i: 1, c: MID });
      serif(part(g, "window.3"), 460, 290, "three days", 44, { c: RED });
      serif(part(g, "window.4"), 460, 350, "not working? close it", 28, { i: 1 });
      return g;
    },
    // 3. The calendar: days one to three, then out.
    () => {
      const g = scene("Days one to three to work in your favor; not working by then, the trade is closed");
      head(part(g, "window.0"), 4, "the timeframe");
      const a = part(g, "window.3");
      ["day 1", "day 2", "day 3"].forEach((w, k) => { rect(a, 60 + k * 170, 200, 150, 150, BAND); cap(a, 80 + k * 170, 230, w, INK, { s: 12 }); });
      const b = part(g, "window.4");
      rect(b, 570, 200, 150, 150, RED); cap(b, 590, 230, "then", "#fff", { s: 12 }); serif(b, 645, 300, "close it", 26, { a: "middle", c: "#fff" });
      cap(part(g, "window.2"), 60, 420, "the window your capital is at risk", INK, { s: 13 });
      return g;
    },
    // 4. Two questions; one is the right one.
    () => {
      const g = scene("Not how long you think the profit will take; how long you are willing to leave your capital at risk");
      head(part(g, "window.0"), 4, "the timeframe");
      const a = part(g, "window.1");
      serif(a, 60, 200, "How long until the profit?", 34, { i: 1, c: MID }); cross(a, 560, 190, 14, MID);
      const b = part(g, "window.2");
      serif(b, 60, 290, "How long will I leave my capital at risk?", 34, { i: 1 }); tick(b, 700, 280, RED);
      const c = part(g, "window.3");
      rect(c, 60, 360, 840, 80, INK); serif(c, 90, 410, "my stops have a timeframe too: three days", 28, { c: BG });
      return g;
    },
  ];

  // ------------------------------------------------------------ double
  O.double = [
    // 2. The sum: two weeks doubled; the shortest option, thirty days.
    () => {
      const g = scene("About two weeks of thesis, doubled; so the shortest option he buys is thirty days");
      const a = part(g, "double.0");
      cap(a, 60, 80, "whatever timeframe you come up with", MID, { s: 13 });
      rect(a, 60, 140, 240, 70, MID); serif(a, 180, 184, "two weeks", 26, { a: "middle", c: "#fff" });
      serif(a, 330, 186, "× 2", 40, { c: RED });
      const b = part(g, "double.1");
      rect(b, 60, 260, 560, 70, RED); serif(b, 340, 304, "the shortest option: thirty days", 26, { a: "middle", c: "#fff" });
      const c = part(g, "double.2");
      cap(c, 60, 400, "options lose value as time passes", INK, { s: 13 });
      serif(part(g, "double.3"), 60, 460, "Stocks don’t.", 30, { i: 1 });
      return g;
    },
    // 3. The melting cube and the stone.
    () => {
      const g = scene("An option melts as time passes; a stock does not");
      cap(part(g, "double.0"), 60, 80, "DOUBLE IT", RED, { s: 15 });
      const a = part(g, "double.2");
      rect(a, 140, 160, 180, 180, BAND, { rx: 12 }); path(a, "M120 340 q60 30 120 10 q60 -20 120 6 l0 20 l-240 0 Z", { fill: BAND });
      [[170, 360], [300, 370]].forEach(([x, y]) => path(a, `M${x} ${y} q8 18 0 26 q-8 -8 0 -26`, { fill: BAND }));
      cap(a, 230, 440, "an option: time eats it", INK, { a: "middle", s: 12 });
      const b = part(g, "double.3");
      rect(b, 560, 160, 180, 180, INK, { rx: 4 });
      cap(b, 650, 440, "a stock: it does not", INK, { a: "middle", s: 12 });
      return g;
    },
    // 4. A thirty-day strip with the thesis inside it.
    () => {
      const g = scene("Thirty days on the calendar; the two-week thesis sits inside with room to spare");
      cap(part(g, "double.0"), 60, 80, "your thesis, doubled", MID, { s: 13 });
      const a = part(g, "double.1");
      for (let k = 0; k < 30; k++) rect(a, 60 + (k % 10) * 84, 130 + Math.floor(k / 10) * 84, 72, 72, k < 14 ? MID : BAND);
      cap(a, 60, 400, "two weeks: the thesis", MID, { s: 12 }); cap(a, 900, 400, "thirty days: the option", INK, { a: "end", s: 12 });
      serif(part(g, "double.2"), 60, 470, "Options lose value as time passes.", 28, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ events
  O.events = [
    // 2. Clouds over the trade window.
    () => {
      const g = scene("Step five: binary events inside your timeframe, like weather over the trip; too much risk, no trade");
      head(part(g, "events.0"), 5, "binary events");
      const a = part(g, "events.0");
      rect(a, 120, 380, 720, 40, BAND); cap(a, 130, 406, "your timeframe", INK, { s: 12 });
      [["earnings", 1, 220], ["news, social", 2, 400], ["macro data", 3, 580], ["FOMC · opex · holidays", 4, 760]].forEach(([w, n, x]) => {
        const p = part(g, "events." + n);
        path(p, `M${x - 60} 300 a30 30 0 0 1 20 -48 a40 40 0 0 1 76 -6 a28 28 0 0 1 24 54 z`, { fill: INK });
        cap(p, x, 340, w, INK, { a: "middle", s: 11 });
        ln(p, x, 352, x, 378, MID, 1.5, { "stroke-dasharray": "3 4" });
      });
      serif(part(g, "events.5"), 60, 190, "the outcome cannot be known; the risk can be measured", 24, { i: 1 });
      cap(part(g, "events.6"), 60, 480, "too much risk: no trade", RED, { s: 13 });
      return g;
    },
    // 3. The coin: each event a flip inside your window.
    () => {
      const g = scene("Each binary event is a coin flip you cannot call; count how many sit inside your window");
      head(part(g, "events.0"), 5, "binary events");
      [["earnings", 1], ["news and social", 2], ["macro data", 3], ["FOMC, opex, holidays", 4]].forEach(([w, n], k) => {
        const p = part(g, "events." + n), x = 150 + k * 200;
        s("circle", { cx: x, cy: 240, r: 56, fill: "none", stroke: INK, "stroke-width": 3 }, p);
        serif(p, x, 254, "?", 40, { a: "middle", c: RED });
        cap(p, x, 330, w, INK, { a: "middle", s: 11 });
      });
      serif(part(g, "events.5"), 60, 420, "You can’t call them. You can count them.", 28, { i: 1 });
      cap(part(g, "events.6"), 60, 480, "too much risk: do not take the trade", RED, { s: 13 });
      return g;
    },
    // 4. The check, row by row.
    () => {
      const g = scene("Inside your timeframe? Earnings, news, macro data, FOMC days, options expiration, holidays; measure them");
      head(part(g, "events.0"), 5, "binary events");
      cap(part(g, "events.0"), 640, 136, "inside your timeframe?", INK, { s: 12 });
      [["earnings", 1], ["news and social media", 2], ["macro data", 3], ["FOMC, opex, holidays", 4]].forEach(([w, n], k) => {
        const p = part(g, "events." + n), y = 200 + k * 60;
        serif(p, 60, y, w, 28); ln(p, 60, y + 18, 820, y + 18, BAND, 1.5);
        box(p, 680, y - 26, 34, 34); box(p, 760, y - 26, 34, 34);
      });
      cap(g, 697, 166, "yes", MID, { a: "middle", s: 11 }); cap(g, 777, 166, "no", MID, { a: "middle", s: 11 });
      cap(part(g, "events.6"), 60, 490, "too much risk: no trade", RED, { s: 13 });
      return g;
    },
  ];

  // ------------------------------------------------------------ trend
  O.trend = [
    // 2. The current: a boat with it, a boat against it.
    () => {
      const g = scene("Step six: the indexes; trading with the market is going with the current, against it you need a good reason");
      head(part(g, "trend.0"), 6, "index trends");
      const a = part(g, "trend.1");
      for (let k = 0; k < 5; k++) arrow(a, 100 + k * 40, 200 + k * 50, 760 + k * 20, 200 + k * 50, BAND, 2);
      cap(a, 900, 470, "SPY: the current", MID, { a: "end", s: 12 });
      const b = part(g, "trend.2");
      path(b, "M300 260 l120 0 l-20 24 l-80 0 Z", { fill: INK }); arrow(b, 430, 250, 520, 250, INK, 2.5);
      serif(part(g, "trend.3"), 300, 230, "long, with it: great", 24, { i: 1 });
      const c = part(g, "trend.4");
      path(c, "M520 380 l120 0 l-20 24 l-80 0 Z", { fill: RED }); arrow(c, 510, 370, 420, 370, RED, 2.5);
      serif(part(g, "trend.5"), 520, 440, "short, against it: a good reason?", 24, { i: 1, c: RED });
      return g;
    },
    // 3. The escalator.
    () => {
      const g = scene("The market is an escalator going up: walking up with it is easy, walking down against it is hard");
      head(part(g, "trend.0"), 6, "index trends");
      const a = part(g, "trend.1");
      path(a, "M120 460 L300 460 L700 160 L860 160", { stroke: INK, "stroke-width": 4 });
      for (let k = 0; k < 8; k++) ln(a, 300 + k * 50, 460 - k * 37.5, 300 + k * 50, 422 - k * 37.5, MID, 2);
      cap(a, 700, 140, "the index, moving up", MID, { s: 12 });
      const b = part(g, "trend.2"); arrow(b, 380, 360, 520, 255, INK, 3); serif(b, 420, 230, "with it", 24, { i: 1 });
      const c = part(g, "trend.4"); arrow(c, 640, 260, 540, 335, RED, 3); serif(c, 600, 360, "against it", 24, { i: 1, c: RED });
      cap(part(g, "trend.6"), 60, 510, "better in trend with the overall indexes", INK, { s: 13 });
      return g;
    },
    // 4. Two trades on one SPY chart.
    () => {
      const g = scene("On the same rising SPY: a long in trend, great; a short against it, only with a good reason");
      head(part(g, "trend.0"), 6, "index trends");
      const a = part(g, "trend.1");
      poly(a, [[60, 440], [180, 410], [280, 420], [380, 350], [480, 330], [580, 270], [700, 240], [820, 180], [900, 160]], MID, 3);
      cap(a, 900, 140, "SPY", MID, { a: "end", s: 12 });
      const b = part(g, "trend.2");
      rect(b, 160, 200, 260, 90, INK); serif(b, 190, 240, "long", 26, { c: BG }); serif(b, 190, 274, "in trend: great", 22, { i: 1, c: BG });
      const c = part(g, "trend.4");
      rect(c, 560, 360, 300, 90, "none", { stroke: RED, "stroke-width": 2.5 }); serif(c, 590, 400, "short", 26, { c: RED }); serif(c, 590, 434, "a good reason?", 22, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ shift
  O.shift = [
    // 2. The slider: from want to data.
    () => {
      const g = scene("Your thinking moves along a line: from what you want and what you just know, to data points");
      cap(part(g, "shift.0"), 60, 80, "after the six steps", MID, { s: 13 });
      const a = part(g, "shift.1");
      ln(a, 120, 280, 840, 280, INK, 3);
      serif(a, 120, 240, "what you want", 26, { i: 1, c: MID }); serif(a, 120, 340, "what you “just know”", 26, { i: 1, c: MID });
      serif(a, 840, 240, "data points", 30, { a: "end" });
      dot(a, 160, 280, 12, MID, { opacity: .5 });
      const b = part(g, "shift.0");
      dot(b, 800, 280, 16, RED); arrow(b, 200, 280, 770, 280, RED, 2);
      return g;
    },
    // 3. Before and after, side by side.
    () => {
      const g = scene("Before: what you want to happen, what you just know will happen; after: data points that say whether to consider the trade");
      const a = part(g, "shift.1");
      cap(a, 60, 110, "before", MID, { s: 13 });
      ["what I want to happen", "what I “just know”"].forEach((w, k) => chip(a, 60, 140 + k * 70, 360, w, { i: 1, c: MID }));
      const b = part(g, "shift.0");
      cap(b, 520, 110, "after", INK, { s: 13 });
      ["the stop", "the target", "the timeframe", "binary events", "the index"].forEach((w, k) => { rect(b, 520, 140 + k * 60, 380, 46, INK); serif(b, 540, 171 + k * 60, w, 22, { c: BG }); });
      cap(part(g, "shift.1"), 520, 470, "data points: consider the trade, or not", RED, { s: 12 });
      return g;
    },
    // 4. The thought bubble, replaced.
    () => {
      const g = scene("The thought bubble that held hopes now holds data points");
      const a = part(g, "shift.0");
      path(a, "M200 140 h360 a60 60 0 0 1 60 60 v120 a60 60 0 0 1 -60 60 h-360 a60 60 0 0 1 -60 -60 v-120 a60 60 0 0 1 60 -60 z", { fill: BAND });
      dot(a, 160, 420, 14, BAND); dot(a, 120, 460, 9, BAND);
      const b = part(g, "shift.1");
      serif(b, 200, 210, "it will go up", 26, { i: 1, c: MID }); strike(g, 196, 380, 202, "shift.1", .2);
      serif(b, 200, 260, "I just know it", 26, { i: 1, c: MID }); strike(g, 196, 380, 252, "shift.1", .4);
      for (let k = 0; k < 10; k++) rect(b, 420 + (k % 5) * 34, 200 + Math.floor(k / 5) * 40, 26, 26, k === 7 ? RED : INK);
      serif(b, 200, 340, "data points", 30);
      return g;
    },
  ];

  Object.entries(O).forEach(([b, fs]) => fs.forEach((f, k) => Diagrams.add("p4" + b[0].toUpperCase() + b.slice(1) + "_" + (k + 2), f)));
})();

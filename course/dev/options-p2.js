// Draft board options for Ch 1 P2 (Av, 19 Oct): three more ways to show
// each board's idea, beside the current one (option 1). Drawn with the
// diagrams.js kit and registered as p2<Board>_2 to _4. Parts keep the
// video's "group.sentence" keys so a picked option can play in the video.
// A picked option moves into diagrams.js; the rest are deleted.
(() => {
  const { BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, path, scene, part, strike, tick } = Diagrams.kit;
  const arrow = (p, x1, y1, x2, y2, c = INK, w = 2.4) => {
    ln(p, x1, y1, x2, y2, c, w);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w * 2;
    s("polygon", { points: `${x2},${y2} ${x2 - h * Math.cos(a - .45)},${y2 - h * Math.sin(a - .45)} ${x2 - h * Math.cos(a + .45)},${y2 - h * Math.sin(a + .45)}`, fill: c }, p);
  };
  const cross = (p, x, y, r = 12, c = RED) => { ln(p, x - r, y - r, x + r, y + r, c, 4); ln(p, x + r, y - r, x - r, y + r, c, 4); };
  const box = (p, x, y, w, h, o = {}) => rect(p, x, y, w, h, "none", { stroke: INK, "stroke-width": 2, ...o });
  const O = {};

  // ------------------------------------------------------------ basis
  O.basis = [
    // 2. Foundation: the methodology stands on probability; on hope it floats.
    () => {
      const g = scene("The methodology built on probability stands; built on hope or a hunch it has nothing under it");
      const a = part(g, "basis.1");
      s("ellipse", { cx: 210, cy: 380, rx: 150, ry: 34, fill: "none", stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 6" }, a);
      tx(a, 210, 388, "hope, a hunch", { f: "serif", i: 1, s: 24, c: MID, a: "middle" });
      rect(a, 120, 210, 180, 120, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 6", transform: "rotate(-8 210 270)" });
      tx(a, 210, 278, "a trade", { f: "serif", s: 26, c: MID, a: "middle", transform: "rotate(-8 210 270)" });
      const b = part(g, "basis.3");
      rect(b, 560, 380, 340, 70, RED);
      tx(b, 730, 424, "probability", { f: "serif", s: 34, c: "#fff", a: "middle" });
      rect(b, 600, 200, 260, 180, INK);
      tx(b, 730, 284, "my", { f: "serif", s: 30, c: BG, a: "middle" });
      tx(b, 730, 320, "methodology", { f: "serif", s: 30, c: BG, a: "middle" });
      cap(b, 560, 488, "what it stands on", RED, { s: 13 });
      return g;
    },
    // 3. Three bases, one kept: a wish, a gut feel, a count.
    () => {
      const g = scene("Three bases for a trade: hope, a hunch, probability. Only probability can be counted");
      [["hope", 170, 1], ["a hunch", 480, 2], ["probability", 790, 3]].forEach(([w, x, n]) => {
        const p = part(g, "basis." + n), keep = n === 3;
        rect(p, x - 130, 140, 260, 220, keep ? INK : BAND);
        if (n === 1) { s("polygon", { points: `${x},180 ${x + 14},222 ${x + 58},222 ${x + 22},248 ${x + 36},290 ${x},264 ${x - 36},290 ${x - 22},248 ${x - 58},222 ${x - 14},222`, fill: MID }, p); }
        if (n === 2) { tx(p, x, 300, "?", { f: "serif", s: 130, c: MID, a: "middle" }); }
        if (n === 3) [3, 5, 8, 11, 9, 6, 3].forEach((h, k) => rect(p, x - 84 + k * 24, 320 - h * 13, 20, h * 13, k === 3 ? RED : BG));
        tx(p, x, 410, w, { f: "serif", s: 34, c: keep ? RED : MID, a: "middle" });
        if (!keep) strike(g, x - w.length * 8, x + w.length * 8, 400, "basis." + n, .5);
      });
      cap(part(g, "basis.3", .6), 790, 450, "something you can count", RED, { a: "middle", s: 13 });
      return g;
    },
    // 4. Pillars: the methodology rests on one pillar; the other two are not there.
    () => {
      const g = scene("The methodology rests on probability; hope and a hunch hold nothing up");
      const top = part(g, "basis.0");
      rect(top, 140, 120, 680, 70, INK);
      tx(top, 480, 166, "my methodology", { f: "serif", s: 34, c: BG, a: "middle" });
      [["hope", 240, 1], ["a hunch", 480, 2], ["probability", 720, 3]].forEach(([w, x, n]) => {
        const p = part(g, "basis." + n);
        if (n === 3) rect(p, x - 60, 190, 120, 250, RED);
        else rect(p, x - 60, 230, 120, 210, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 6" });
        tx(p, x, 480, w, { f: "serif", s: 30, c: n === 3 ? RED : MID, a: "middle" });
      });
      ln(g, 100, 440, 860, 440, INK, 2);
      return g;
    },
  ];

  // ------------------------------------------------------------ loose
  O.loose = [
    // 2. One line ticked, the rest of the list never started.
    () => {
      const g = scene("The loose approach: one line of analysis, it goes up, and the rest of the list never started");
      const a = part(g, "loose.0");
      rect(a, 80, 90, 400, 380, BAND);
      cap(a, 104, 130, "the analysis", MID, { s: 13 });
      box(a, 104, 156, 30, 30); tick(a, 119, 171);
      tx(a, 152, 180, "it goes up", { f: "serif", s: 28 });
      const b = part(g, "loose.1");
      ["how much could I lose?", "the stop", "the target", "the timeframe", "position size"].forEach((w, k) => {
        rect(b, 104, 222 + k * 46, 24, 24, "none", { stroke: MID, "stroke-width": 1.6, "stroke-dasharray": "4 4" });
        tx(b, 146, 242 + k * 46, w, { f: "serif", s: 23, c: MID });
      });
      ln(b, 92, 204, 470, 204, RED, 3);
      cap(b, 470, 198, "the analysis ends here", RED, { a: "end", s: 12 });
      const c = part(g, "loose.2");
      cap(c, 560, 180, "direction", MID, { s: 14 }); tick(c, 860, 172, INK);
      ln(c, 560, 210, 880, 210, MID, 1);
      cap(c, 560, 260, "the money", MID, { s: 14 }); tx(c, 880, 268, "lost", { f: "serif", s: 32, c: RED, a: "end" });
      tx(c, 560, 360, "“At least I picked", { f: "serif", i: 1, s: 28 });
      tx(c, 560, 396, "the right direction.”", { f: "serif", i: 1, s: 28 });
      return g;
    },
    // 3. Right direction, money lost: no stop, no plan, sold in the dip, then up it went.
    () => {
      const g = scene("Right direction, money lost: bought because it goes up, sold in the dip with no plan, then price went up");
      const a = part(g, "loose.0"), e = 300;
      ln(a, 60, e, 900, e, MID, 1, { "stroke-dasharray": "2 5" });
      cap(a, 60, e - 12, "bought: “it goes up”", INK, { s: 13 });
      const b = part(g, "loose.1");
      s("polyline", { points: `140,${e} 200,330 250,316 300,370 350,350 400,410`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, b);
      dot(b, 400, 410, 10, RED);
      cap(b, 400, 446, "no plan: sold in the dip", RED, { a: "middle", s: 13 });
      const c = part(g, "loose.2");
      s("polyline", { points: "400,410 460,380 520,330 580,300 640,260 700,240 760,200 820,170 880,140", fill: "none", stroke: MID, "stroke-width": 3, "stroke-dasharray": "8 6", "stroke-linejoin": "round" }, c);
      cap(c, 880, 120, "then it went up", MID, { a: "end", s: 13 });
      tx(c, 560, 480, "Right direction. Money lost.", { f: "serif", i: 1, s: 30, a: "middle" });
      return g;
    },
    // 4. The iceberg: one sentence above the water, the analysis below never done.
    () => {
      const g = scene("The loose approach as an iceberg: I want to buy something that goes up above the water, everything below it never done");
      const a = part(g, "loose.0"), sea = 230;
      s("polygon", { points: `380,${sea} 440,120 520,150 580,${sea}`, fill: INK }, a);
      tx(a, 480, 90, "“I want to buy something that goes up.”", { f: "serif", i: 1, s: 30, a: "middle" });
      const b = part(g, "loose.1");
      rect(b, 0, sea, 960, 310, BAND);
      ln(b, 0, sea, 960, sea, MID, 1.4);
      s("polygon", { points: `380,${sea} 580,${sea} 700,440 480,500 280,430`, fill: "none", stroke: MID, "stroke-width": 2, "stroke-dasharray": "7 6" }, b);
      [["how much could I lose?", 300], ["the stop", 340], ["the timeframe", 380], ["position size", 420]].forEach(([w, y]) => tx(b, 490, y, w, { f: "serif", s: 22, c: MID, a: "middle" }));
      cap(b, 60, sea + 34, "the analysis, never done", MID, { s: 13 });
      const c = part(g, "loose.2");
      cap(c, 900, sea + 34, "right direction, money lost", RED, { a: "end", s: 13 });
      return g;
    },
  ];

  // ------------------------------------------------------------ blame
  O.blame = [
    // 2. Two losing trades: no process points outward; a process points to a step.
    () => {
      const g = scene("Two losing trades: with no process the blame points outward; with a process you find the step that failed");
      const a = part(g, "blame.0");
      cap(a, 60, 80, "no process", MID, { s: 14 });
      dot(a, 140, 260, 40, RED);
      cap(a, 140, 330, "a loss", RED, { a: "middle", s: 13 });
      tx(a, 260, 140, "blame", { f: "serif", i: 1, s: 30, c: RED });
      ["the market", "the news", "someone else"].forEach((w, k) => { const y = 190 + k * 70; arrow(a, 186, 260, 280, y - 8); tx(a, 292, y, w, { f: "serif", s: 24 }); });
      ln(g, 480, 70, 480, 470, MID, 1);
      const b = part(g, "blame.2");
      cap(b, 520, 80, "a process", INK, { s: 14 });
      ["idea", "stop", "target", "timeframe", "events"].forEach((w, k) => {
        const y = 120 + k * 62, bad = k === 1;
        rect(b, 520, y, 260, 48, bad ? RED : BAND);
        tx(b, 540, y + 32, w, { f: "serif", s: 24, c: bad ? "#fff" : INK });
        if (bad) cap(b, 800, y + 30, "here", RED, { s: 13 }); else tick(b, 756, y + 24, INK);
      });
      tx(b, 520, 460, "a step you can check and fix", { f: "serif", i: 1, s: 22 });
      return g;
    },
    // 3. Three excuses, struck, then the real reason.
    () => {
      const g = scene("It was the market, it was the news, it was someone else: the real reason is there were no steps to check");
      const a = part(g, "blame.0");
      cap(a, 120, 90, "blame", RED, { s: 15 });
      ["“It was the market.”", "“It was the news.”", "“It was someone else.”"].forEach((w, k) => {
        const y = 160 + k * 70;
        tx(a, 120, y, w, { f: "serif", i: 1, s: 34, c: MID });
        strike(g, 112, 120 + w.length * 11.6, y - 11, "blame.2", .3 + k * .3);
      });
      const b = part(g, "blame.2", 1.4);
      rect(b, 120, 380, 720, 90, INK);
      tx(b, 480, 436, "There were no steps to check.", { f: "serif", s: 34, c: BG, a: "middle" });
      return g;
    },
    // 4. The trail back: from the loss, try to retrace; the path is blank.
    () => {
      const g = scene("Going back from a losing trade to find what went wrong: with no process there is nothing to retrace, so blame goes outward");
      const a = part(g, "blame.0");
      dot(a, 820, 300, 44, RED);
      cap(a, 820, 372, "a losing trade", RED, { a: "middle", s: 13 });
      dot(a, 120, 300, 14, INK);
      cap(a, 120, 340, "the idea", INK, { a: "middle", s: 13 });
      const b = part(g, "blame.2");
      for (let k = 0; k < 5; k++) { const x = 200 + k * 106; rect(b, x, 270, 80, 60, "none", { stroke: MID, "stroke-width": 1.6, "stroke-dasharray": "5 5" }); tx(b, x + 40, 312, "?", { f: "serif", s: 30, c: MID, a: "middle" }); }
      arrow(b, 760, 220, 180, 220, MID, 1.6);
      cap(b, 470, 206, "going back to check", MID, { a: "middle", s: 12 });
      cap(b, 470, 380, "no steps recorded", INK, { a: "middle", s: 13 });
      const c = part(g, "blame.0", .8);
      tx(c, 480, 470, "So the blame goes somewhere else.", { f: "serif", i: 1, s: 28, a: "middle", c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ filter
  const SRC = [["research reports", 2], ["Twitter", 3], ["YouTube", 4], ["“experts”", 5], ["indicators", 6], ["lines on charts", 6]];
  O.filter = [
    // 2. The funnel: everything poured in, only what agrees comes out.
    () => {
      const g = scene("Every source poured into a funnel; only the ones that agree with your trade idea come out the bottom");
      const a = part(g, "filter.1");
      rect(a, 60, 60, 240, 80, INK);
      tx(a, 180, 108, "your trade idea", { f: "serif", s: 26, c: BG, a: "middle" });
      arrow(a, 300, 100, 380, 100);
      cap(a, 300, 80, "then", MID, { s: 12 });
      s("polygon", { points: "400,160 900,160 700,330 600,330", fill: BAND }, a);
      rect(a, 600, 330, 100, 80, BAND);
      SRC.forEach(([w, n], k) => {
        const p = part(g, "filter." + n, k === 5 ? .6 : 0);
        tx(p, 420 + (k % 3) * 160, 104 + Math.floor(k / 3) * 34 - 30 + 30, w, { f: "serif", s: 21 });
      });
      const c = part(g, "filter.7");
      tx(c, 650, 456, "research reports", { f: "serif", s: 22, a: "middle" });
      tx(c, 650, 486, "YouTube · indicators", { f: "serif", s: 22, a: "middle" });
      cap(c, 760, 380, "only what agrees", RED, { s: 13 });
      cap(c, 760, 250, "the rest: ignored", MID, { s: 12 });
      return g;
    },
    // 3. A search box: you type the answer you want, and keep the results that say it.
    () => {
      const g = scene("You search for why your trade idea will go up, and keep only the results that agree");
      const a = part(g, "filter.1");
      rect(a, 120, 70, 720, 60, "none", { stroke: INK, "stroke-width": 2.4 });
      tx(a, 146, 110, "why my trade idea will go up", { f: "serif", i: 1, s: 26 });
      s("circle", { cx: 800, cy: 98, r: 12, fill: "none", stroke: INK, "stroke-width": 2.4 }, a); ln(a, 809, 107, 820, 118, INK, 2.4);
      SRC.forEach(([w, n], k) => {
        const p = part(g, "filter." + n, k === 5 ? .6 : 0), y = 170 + k * 54, agree = k % 2 === 0;
        tx(p, 146, y + 26, w, { f: "serif", s: 23 });
        ln(p, 146, y + 40, 600, y + 40, BAND, 1);
        const q = part(g, "filter.7", .3 + k * .2);
        if (agree) { cap(q, 760, y + 24, "agrees: keep", INK, { s: 12 }); tick(q, 734, y + 18, INK); }
        else { cap(q, 760, y + 24, "disagrees: skip", MID, { s: 12 }); strike(g, 140, 140 + w.length * 11.5, y + 18, "filter.7", .3 + k * .2); }
      });
      return g;
    },
    // 4. The order of it: decide, find, then look for support.
    () => {
      const g = scene("What usually happens: decide to trade, find something to trade, then go looking for support, and keep what agrees");
      [["decide to trade", 0], ["find something to trade", 0], ["look for support", 1]].forEach(([w, n], k) => {
        const p = part(g, "filter." + n, k * .5), x = 60 + k * 300;
        rect(p, x, 90, 260, 80, k === 2 ? RED : BAND);
        tx(p, x + 20, 118, String(k + 1), { f: "serif", s: 22, c: k === 2 ? "#fff" : RED });
        tx(p, x + 20, 152, w, { f: "serif", s: 24, c: k === 2 ? "#fff" : INK });
        if (k < 2) arrow(p, x + 264, 130, x + 296, 130, MID, 2);
      });
      SRC.forEach(([w, n], k) => {
        const p = part(g, "filter." + n, k === 5 ? .6 : 0), x = 560 + (k % 2) * 190, y = 230 + Math.floor(k / 2) * 70, agree = k % 2 === 0;
        rect(p, x, y, 170, 52, agree ? INK : BAND);
        tx(p, x + 85, y + 33, w, { f: "serif", s: 19, c: agree ? BG : MID, a: "middle" });
      });
      const c = part(g, "filter.7");
      tx(c, 60, 300, "And somehow,", { f: "serif", i: 1, s: 32 });
      tx(c, 60, 344, "you only keep", { f: "serif", i: 1, s: 32 });
      tx(c, 60, 388, "the ones that agree.", { f: "serif", i: 1, s: 32, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ echo
  O.echo = [
    // 2. Confidence climbs with every voice; the probability does not move.
    () => {
      const g = scene("Each person who agrees raises your confidence; the probability the trade works stays where it was");
      const h = part(g, "echo.0");
      tx(h, 60, 80, "Confirmation Bias", { f: "serif", s: 40 });
      const a = part(g, "echo.1"), base = 440;
      ["your trade idea", "+ one agrees", "+ two agree", "+ three agree"].forEach((w, k) => {
        const x = 90 + k * 210, p = part(g, "echo.1", k * .5);
        rect(p, x, base - 60 - k * 60, 60, 60 + k * 60, INK);
        rect(p, x + 70, base - 120, 60, 120, RED);
        cap(p, x + 65, base + 28, w, INK, { a: "middle", s: 11 });
      });
      rect(a, 600, 120, 16, 16, INK); cap(a, 624, 133, "your confidence", INK, { s: 12 });
      rect(a, 600, 148, 16, 16, RED); cap(a, 624, 161, "the probability", RED, { s: 12 });
      ln(g, 70, base, 900, base, INK, 1.2);
      tx(part(g, "echo.2"), 480, 510, "Trading inside an echo chamber always leads to failure.", { f: "serif", i: 1, s: 24, a: "middle" });
      return g;
    },
    // 3. The room: your idea comes back to you from every wall; the price is outside it.
    () => {
      const g = scene("An echo chamber: your trade idea comes back to you from every side, while price moves outside it");
      const h = part(g, "echo.0");
      tx(h, 60, 80, "Confirmation Bias", { f: "serif", s: 40 });
      cap(h, 62, 112, "extremely dangerous and destructive", RED, { s: 13 });
      const a = part(g, "echo.1"), cx = 330, cy = 320;
      rect(a, cx - 200, cy - 150, 400, 300, "none", { stroke: INK, "stroke-width": 4 });
      dot(a, cx, cy, 26, INK);
      cap(a, cx, cy + 50, "your trade idea", INK, { a: "middle", s: 11 });
      const b = part(g, "echo.2");
      [[cx, cy - 110], [cx - 150, cy], [cx + 150, cy], [cx, cy + 110], [cx - 130, cy - 100], [cx + 130, cy + 100]].forEach(([x, y]) => tx(b, x, y + 6, "“it goes up”", { f: "serif", i: 1, s: 18, c: MID, a: "middle" }));
      cap(b, cx, cy + 180, "echo chamber", MID, { a: "middle", s: 13 });
      const c = part(g, "echo.1", .8);
      cap(c, 600, 200, "outside: price", INK, { s: 13 });
      s("polyline", { points: "600,260 640,300 680,280 720,350 760,330 800,400 840,380 880,430", fill: "none", stroke: RED, "stroke-width": 3, "stroke-linejoin": "round" }, c);
      tx(c, 600, 480, "It does not hear you.", { f: "serif", i: 1, s: 24 });
      return g;
    },
    // 4. The sum: belief plus agreement equals the same probability.
    () => {
      const g = scene("Your trade idea plus someone agreeing equals the same probability as before");
      const h = part(g, "echo.0");
      tx(h, 480, 100, "Confirmation Bias", { f: "serif", s: 40, a: "middle" });
      const a = part(g, "echo.1"), y = 270;
      rect(a, 60, y - 50, 230, 100, INK); tx(a, 175, y + 10, "your trade idea", { f: "serif", s: 24, c: BG, a: "middle" });
      tx(a, 320, y + 14, "+", { f: "serif", s: 44, a: "middle" });
      rect(a, 350, y - 50, 230, 100, BAND); tx(a, 465, y + 10, "someone agrees", { f: "serif", s: 24, a: "middle" });
      tx(a, 610, y + 14, "=", { f: "serif", s: 44, a: "middle" });
      const b = part(g, "echo.1", .9);
      s("circle", { cx: 770, cy: y, r: 80, fill: "none", stroke: BAND, "stroke-width": 22 }, b);
      path(b, `M770 ${y - 80} A 80 80 0 0 1 846 ${y + 25}`, { stroke: RED, "stroke-width": 22 });
      cap(b, 770, y + 6, "same odds", RED, { a: "middle", s: 12 });
      tx(b, 770, y + 130, "means nothing about the probability", { f: "serif", i: 1, s: 20, a: "middle" });
      tx(part(g, "echo.2"), 480, 490, "An echo chamber always leads to failure.", { f: "serif", i: 1, s: 26, a: "middle", c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ repeat
  O.repeat = [
    // 2. A row of trades: one right, the rest unknown.
    () => {
      const g = scene("One trade right; the next nine are question marks with nothing to repeat");
      cap(part(g, "repeat.1", .6), 60, 110, "is it repeatable?", RED, { s: 16 });
      const a = part(g, "repeat.0");
      rect(a, 60, 200, 72, 72, INK); tick(a, 94, 236, BG);
      cap(a, 60, 300, "right once", INK, { s: 12 });
      for (let k = 1; k < 10; k++) {
        const p = part(g, "repeat." + (k === 1 ? 0 : 1), k === 1 ? 1.6 : (k - 2) * .15), x = 60 + k * 90;
        rect(p, x, 200, 72, 72, BAND);
        tx(p, x + 36, 252, "?", { f: "serif", s: 44, c: MID, a: "middle" });
      }
      tx(part(g, "repeat.1", 1.2), 480, 420, "Right once is not a method.", { f: "serif", i: 1, s: 30, a: "middle" });
      return g;
    },
    // 3. The dart: one in the centre; where do you aim the next?
    () => {
      const g = scene("You hit the centre once; how do you throw it there again?");
      const a = part(g, "repeat.0"), cx = 300, cy = 290;
      [170, 120, 70, 24].forEach((r, k) => dot(a, cx, cy, r, [BAND, BG, BAND, RED][k]));
      ln(a, cx + 2, cy - 2, cx + 90, cy - 90, INK, 4);
      s("polygon", { points: `${cx + 84},${cy - 104} ${cx + 104},${cy - 84} ${cx + 116},${cy - 116}`, fill: INK }, a);
      cap(a, cx, cy + 210, "you were right", INK, { a: "middle", s: 13 });
      const b = part(g, "repeat.1");
      tx(b, 560, 240, "How do you", { f: "serif", s: 40 });
      tx(b, 560, 290, "throw it there", { f: "serif", s: 40 });
      tx(b, 560, 340, "again?", { f: "serif", s: 40, c: RED });
      cap(b, 562, 390, "and again", MID, { s: 13 });
      return g;
    },
    // 4. A win with no recipe beside a process you can follow again.
    () => {
      const g = scene("A win with nothing written down cannot be repeated; a process can be followed again on the next trade");
      const a = part(g, "repeat.0");
      rect(a, 80, 120, 360, 300, BAND);
      cap(a, 104, 160, "right once", INK, { s: 13 });
      tick(a, 260, 250, INK);
      tx(a, 260, 340, "how? not written down", { f: "serif", i: 1, s: 24, c: MID, a: "middle" });
      const b = part(g, "repeat.1");
      rect(b, 520, 120, 360, 300, INK);
      cap(b, 544, 160, "the next trade, and the next", "#b9b2a6", { s: 13 });
      ["the steps", "the same steps", "the same steps"].forEach((w, k) => { tick(b, 556, 214 + k * 60, BG); tx(b, 584, 222 + k * 60, w, { f: "serif", s: 26, c: BG }); });
      tx(part(g, "repeat.1", .6), 480, 480, "Is it repeatable?", { f: "serif", s: 32, a: "middle", c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ odds
  O.odds = [
    // 2. A seesaw: odds up, anxiety down.
    () => {
      const g = scene("A seesaw: as the odds go up in your favour, anxiety comes down");
      cap(part(g, "odds.0"), 520, 90, "what feels good", MID, { s: 14 });
      ["making money", "no anxiety mid-trade", "a loss that won’t knock you out"].forEach((w, k) => { const p = part(g, "odds.1", k * .9); dot(p, 532, 135 + k * 44, 6, RED); tx(p, 552, 143 + k * 44, w, { f: "serif", s: 24 }); });
      const b = part(g, "odds.2");
      s("polygon", { points: "560,400 530,460 590,460", fill: INK }, b);
      ln(b, 260, 320, 860, 480, INK, 8);
      rect(b, 250, 240, 120, 90, INK, { transform: "rotate(15 310 330)" }); cap(b, 310, 292, "odds", BG, { a: "middle", s: 14, transform: "rotate(15 310 330)" });
      arrow(b, 200, 300, 200, 200, INK, 3);
      rect(b, 750, 404, 120, 60, RED, { transform: "rotate(15 810 464)" }); cap(b, 810, 440, "anxiety", "#fff", { a: "middle", s: 13, transform: "rotate(15 810 464)" });
      arrow(b, 910, 400, 910, 490, RED, 3);
      return g;
    },
    // 3. Heartbeat mid-trade: odds against, odds in your favour.
    () => {
      const g = scene("Mid-trade: with the odds against you the pulse races; with the odds in your favour it stays calm");
      cap(part(g, "odds.0"), 60, 80, "what feels good: no anxiety mid-trade", MID, { s: 14 });
      const a = part(g, "odds.1");
      cap(a, 60, 150, "odds against you", RED, { s: 13 });
      let pts = []; for (let k = 0; k <= 40; k++) { const x = 60 + k * 21; pts.push(`${x},${230 + (k % 4 === 1 ? -60 : k % 4 === 2 ? 40 : k % 4 === 3 ? -20 : 0)}`); }
      s("polyline", { points: pts.join(" "), fill: "none", stroke: RED, "stroke-width": 3, "stroke-linejoin": "round" }, a);
      const b = part(g, "odds.2");
      cap(b, 60, 340, "odds in your favour", INK, { s: 13 });
      pts = []; for (let k = 0; k <= 40; k++) { const x = 60 + k * 21; pts.push(`${x},${420 + (k % 10 === 5 ? -30 : k % 10 === 6 ? 14 : 0)}`); }
      s("polyline", { points: pts.join(" "), fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, b);
      tx(b, 480, 510, "Put the odds in your favor and your anxiety drops.", { f: "serif", i: 1, s: 24, a: "middle" });
      return g;
    },
    // 4. Two lines on one chart: as the odds rise, anxiety falls.
    () => {
      const g = scene("As the odds in your favour rise, anxiety falls");
      cap(part(g, "odds.0"), 60, 80, "what feels good", MID, { s: 14 });
      ["making money", "no anxiety mid-trade", "a loss that won’t knock you out"].forEach((w, k) => { const p = part(g, "odds.1", k * .9); tick(p, 70, 130 + k * 50, RED); tx(p, 96, 138 + k * 50, w, { f: "serif", s: 23 }); });
      const b = part(g, "odds.2"), x0 = 480, y0 = 440;
      ln(b, x0, y0, 900, y0, INK, 1.2); ln(b, x0, y0, x0, 120, INK, 1.2);
      cap(b, 900, y0 + 28, "odds in your favour", INK, { a: "end", s: 12 });
      path(b, `M${x0} 400 C 620 380 760 220 900 140`, { stroke: INK, "stroke-width": 4 });
      arrow(b, 880, 152, 900, 140, INK, 4);
      cap(b, 800, 140, "odds", INK, { a: "end", s: 13 });
      path(b, `M${x0} 150 C 620 170 760 330 900 410`, { stroke: RED, "stroke-width": 4 });
      cap(b, 900, 436, "anxiety", RED, { a: "end", s: 13 });
      return g;
    },
  ];

  // ------------------------------------------------------------ roadmap
  O.roadmap = [
    // 2. A map with pins: start, three checks, destination; no plan, fog.
    () => {
      const g = scene("A map: keys, weather and gas checked, then a route to the destination; without a road map, fog and no destination");
      const a = part(g, "roadmap.0");
      rect(a, 40, 60, 880, 420, BAND);
      cap(a, 64, 96, "before you drive", MID, { s: 13 });
      const route = "M120 400 C 240 400 260 300 380 300 S 520 200 640 200 S 800 140 840 120";
      ["keys", "weather", "gas"].forEach((w, k) => {
        const p = part(g, "roadmap." + (k + 1)), x = 120 + k * 200, y = [400, 300, 230][k];
        dot(p, x, y, 14, INK); tick(p, x, y, BG);
        cap(p, x, y + 36, w, INK, { a: "middle", s: 13 });
      });
      const r = part(g, "roadmap.4");
      path(r, route, { stroke: INK, "stroke-width": 5 });
      ln(r, 840, 120, 840, 70, INK, 2.5); s("polygon", { points: "840,70 872,82 840,94", fill: RED }, r);
      cap(r, 820, 150, "destination", INK, { a: "end", s: 13 });
      const x = part(g, "roadmap.5");
      s("ellipse", { cx: 330, cy: 160, rx: 150, ry: 60, fill: BG, opacity: .9 }, x);
      tx(x, 330, 168, "no road map: fog", { f: "serif", i: 1, s: 22, c: MID, a: "middle" });
      return g;
    },
    // 3. A fork: signposted road to the flag, or the unmarked road into a maze.
    () => {
      const g = scene("A fork in the road: the signposted road reaches the destination; the unmarked road ends in a maze");
      ["keys", "weather", "gas"].forEach((w, k) => { const p = part(g, "roadmap." + (k + 1)); tick(p, 80, 102 + k * 40); tx(p, 100, 110 + k * 40, w, { f: "serif", s: 24 }); });
      cap(part(g, "roadmap.0"), 60, 70, "before you drive", MID, { s: 13 });
      const r = part(g, "roadmap.4");
      path(r, "M120 470 L 360 380 L 860 190", { stroke: INK, "stroke-width": 14, "stroke-linecap": "round" });
      [480, 620, 760].forEach((x, k) => { const y = 380 - (x - 360) * .38; ln(r, x, y - 14, x, y - 60, INK, 2); rect(r, x - 4, y - 84, 90, 26, INK); cap(r, x + 41, y - 66, ["stop", "target", "time"][k], BG, { a: "middle", s: 11 }); });
      ln(r, 880, 182, 880, 120, INK, 2.5); s("polygon", { points: "880,120 914,132 880,144", fill: RED }, r);
      cap(r, 700, 300, "road map", INK, { s: 13 });
      const x = part(g, "roadmap.5");
      path(x, "M360 380 L 600 470", { stroke: MID, "stroke-width": 8, "stroke-linecap": "round" });
      [0, 1, 2, 3].forEach(k => rect(x, 620 + k * 14, 430 + k * 14 - 30, 200 - k * 28, 80 - k * 28 + 30, "none", { stroke: MID, "stroke-width": 2 }));
      cap(x, 720, 530, "no plan: lost", MID, { a: "middle", s: 13 });
      return g;
    },
    // 4. Two panels: with a road map, checkpoints to the flag; without, a tangle.
    () => {
      const g = scene("With a road map, each checkpoint passed on the way to the destination; without one, a tangle that leads to failure more often than not");
      cap(part(g, "roadmap.0"), 60, 80, "keys · weather · gas", MID, { s: 13 });
      const r = part(g, "roadmap.4");
      rect(r, 60, 110, 400, 360, INK);
      cap(r, 84, 148, "with a road map", "#b9b2a6", { s: 13 });
      ln(r, 100, 400, 400, 220, BG, 4);
      [[160, 364], [240, 316], [320, 268]].forEach(([x, y]) => { dot(r, x, y, 12, BG); tick(r, x, y, INK); });
      ln(r, 410, 214, 410, 170, BG, 2); s("polygon", { points: "410,170 438,180 410,190", fill: RED }, r);
      tx(r, 84, 450, "you arrive", { f: "serif", i: 1, s: 24, c: BG });
      const x = part(g, "roadmap.5");
      rect(x, 500, 110, 400, 360, BAND);
      cap(x, 524, 148, "without one", MID, { s: 13 });
      path(x, "M540 400 C 600 300 700 420 680 330 C 660 240 560 300 620 240 C 700 160 820 300 760 360 C 720 400 840 420 860 300", { stroke: MID, "stroke-width": 3 });
      tx(x, 860, 280, "?", { f: "serif", s: 40, c: RED, a: "middle" });
      tx(x, 524, 450, "failure, more often than not", { f: "serif", i: 1, s: 22, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ litmus
  O.litmus = [
    // 2. The test strip: dip your trade decision, read the colour.
    () => {
      const g = scene("A litmus test for a trade decision: does it read opinions, feelings, a story, or a probability model?");
      tx(part(g, "litmus.0"), 60, 90, "Litmus test", { f: "serif", s: 42 });
      const a = part(g, "litmus.1");
      rect(a, 200, 140, 90, 320, BAND); rect(a, 200, 330, 90, 130, MID);
      ["opinions", "feelings", "a story"].forEach((w, k) => tx(a, 320, 360 + k * 36, w, { f: "serif", s: 26, c: MID }));
      const b = part(g, "litmus.2");
      rect(b, 560, 140, 90, 320, BAND); rect(b, 560, 330, 90, 130, INK);
      tx(b, 680, 380, "micro-decisions,", { f: "serif", s: 26 });
      tx(b, 680, 416, "summed: a probability", { f: "serif", s: 26 });
      tx(b, 680, 452, "model", { f: "serif", s: 26 });
      cap(part(g, "litmus.3"), 480, 510, "which does yours read?", RED, { a: "middle", s: 14 });
      return g;
    },
    // 3. The sum: many small decisions add up to one model.
    () => {
      const g = scene("Opinions, feelings, a story; or many micro-decisions added together into a statistical probability model");
      tx(part(g, "litmus.0"), 60, 90, "Litmus test", { f: "serif", s: 42 });
      const a = part(g, "litmus.1");
      ["opinions", "feelings", "a story"].forEach((w, k) => tx(a, 80, 190 + k * 50, w, { f: "serif", i: 1, s: 30, c: MID }));
      tx(a, 80, 400, "or", { f: "serif", i: 1, s: 28, c: MID });
      const b = part(g, "litmus.2");
      ["probability I lose money", "price moves my way, in time", "how much I could make", "how much I could lose", "R-Value 2.0 or more"].forEach((w, k) => {
        const p = part(g, "litmus.2", k * .3), y = 140 + k * 56;
        rect(p, 400, y, 300, 44, BAND); tx(p, 416, y + 29, w, { f: "serif", s: 20 });
      });
      ln(b, 716, 140, 716, 408, INK, 2); ln(b, 706, 140, 716, 140, INK, 2); ln(b, 706, 408, 716, 408, INK, 2);
      tx(b, 736, 266, "a probability", { f: "serif", s: 26 });
      tx(b, 736, 298, "model", { f: "serif", s: 26 });
      tx(part(g, "litmus.3"), 480, 490, "Which are your trade decisions based on?", { f: "serif", i: 1, s: 26, a: "middle" });
      return g;
    },
    // 4. The card: tick what your last trade was based on.
    () => {
      const g = scene("A card to tick: was your trade decision based on opinions, feelings, a story, or many micro-decisions in a probability model?");
      tx(part(g, "litmus.0"), 60, 90, "Litmus test", { f: "serif", s: 42 });
      cap(part(g, "litmus.0"), 62, 124, "my last trade decision was based on", MID, { s: 13 });
      const a = part(g, "litmus.1");
      ["opinions", "feelings", "a story"].forEach((w, k) => { const y = 170 + k * 70; box(a, 80, y, 36, 36); tx(a, 136, y + 28, w, { f: "serif", s: 30 }); });
      const b = part(g, "litmus.2");
      box(b, 520, 240, 36, 36);
      tx(b, 576, 268, "many micro-decisions:", { f: "serif", s: 30 });
      tx(b, 576, 306, "a probability model", { f: "serif", s: 30 });
      ln(g, 460, 160, 460, 400, MID, 1);
      cap(part(g, "litmus.3"), 480, 470, "you tick it", RED, { a: "middle", s: 14 });
      return g;
    },
  ];

  // ------------------------------------------------------------ questions
  const QS = ["Will I lose money?", "Will price move my way, in my timeframe?", "How much could I make?", "How much could I lose?"];
  O.questions = [
    // 2. Four cards.
    () => {
      const g = scene("Every trade, four questions on four cards");
      cap(part(g, "questions.0"), 60, 80, "every trade", MID, { s: 14 });
      QS.forEach((q, k) => {
        const p = part(g, "questions." + (k + 1)), x = 60 + (k % 2) * 430, y = 110 + Math.floor(k / 2) * 200;
        rect(p, x, y, 410, 180, k === 3 ? RED : INK);
        tx(p, x + 24, y + 56, String(k + 1), { f: "serif", s: 40, c: k === 3 ? "#fff" : RED });
        const words = q.split(" "), mid = k === 1 ? 4 : words.length;
        tx(p, x + 24, y + 112, words.slice(0, mid).join(" "), { f: "serif", s: 28, c: k === 3 ? "#fff" : BG });
        if (k === 1) tx(p, x + 24, y + 148, words.slice(mid).join(" "), { f: "serif", s: 28, c: BG });
      });
      return g;
    },
    // 3. The questions on a chart: the stop, the target, the timeframe.
    () => {
      const g = scene("The four questions drawn on a chart: the target above, the stop below, the timeframe along the bottom");
      cap(part(g, "questions.0"), 60, 70, "every trade", MID, { s: 14 });
      const y0 = 300, xE = 200, xT = 760;
      ln(g, 60, y0, 900, y0, MID, 1, { "stroke-dasharray": "2 5" });
      dot(g, xE, y0, 9, INK); cap(g, xE - 14, y0 + 6, "entry", INK, { a: "end", s: 12 });
      const q1 = part(g, "questions.1");
      s("path", { d: `M${xE} ${y0} L${xT} ${y0} L${xT} 400 L${xE} 400 Z`, fill: RED, opacity: .12 }, q1);
      tx(q1, 480, 360, "1  Will I lose money?", { f: "serif", s: 24, a: "middle", c: RED });
      const q2 = part(g, "questions.2");
      ln(q2, xE, 470, xT, 470, INK, 2); ln(q2, xE, 460, xE, 480, INK, 2); ln(q2, xT, 460, xT, 480, INK, 2);
      tx(q2, 480, 506, "2  Will price move my way, in my timeframe?", { f: "serif", s: 22, a: "middle" });
      const q3 = part(g, "questions.3");
      ln(q3, xE, 140, xT + 100, 140, INK, 2, { "stroke-dasharray": "8 6" });
      arrow(q3, 840, y0 - 6, 840, 150, INK, 2.4);
      tx(q3, 230, 128, "3  How much could I make?", { f: "serif", s: 24 });
      const q4 = part(g, "questions.4");
      ln(q4, xE, 400, xT + 100, 400, RED, 2, { "stroke-dasharray": "8 6" });
      arrow(q4, 880, y0 + 6, 880, 392, RED, 2.4);
      tx(q4, 900, 430, "4  How much could I lose?", { f: "serif", s: 22, a: "end", c: RED });
      return g;
    },
    // 4. The gate: four answers before the trade.
    () => {
      const g = scene("Four questions answered before the trade: the gate opens only when all four are answered");
      cap(part(g, "questions.0"), 60, 80, "every trade, before you enter", MID, { s: 14 });
      QS.forEach((q, k) => {
        const p = part(g, "questions." + (k + 1)), y = 120 + k * 84;
        box(p, 60, y, 34, 34);
        tick(p, 77, y + 17, RED);
        tx(p, 116, y + 27, q, { f: "serif", s: 28 });
      });
      const gate = part(g, "questions.4", 1);
      rect(gate, 760, 130, 14, 330, INK); rect(gate, 880, 130, 14, 330, INK);
      cap(gate, 827, 300, "enter", INK, { a: "middle", s: 14 });
      return g;
    },
  ];

  // ------------------------------------------------------------ ratio
  O.ratio = [
    // 2. On a chart: the gain to the target over the loss to the stop.
    () => {
      const g = scene("On a chart: the estimated gain is entry to target, the estimated loss is entry to stop; gain over loss is the R-Value");
      const a = part(g, "ratio.0"), y0 = 320;
      ln(a, 80, y0, 560, y0, MID, 1, { "stroke-dasharray": "2 5" }); cap(a, 80, y0 - 10, "entry", MID, { s: 12 });
      ln(a, 80, 140, 560, 140, INK, 2, { "stroke-dasharray": "8 6" }); cap(a, 80, 130, "target", INK, { s: 12 });
      ln(a, 80, 400, 560, 400, RED, 2, { "stroke-dasharray": "8 6" }); cap(a, 80, 424, "stop", RED, { s: 12 });
      rect(a, 420, 140, 60, y0 - 140, INK); rect(a, 420, y0, 60, 80, RED);
      cap(a, 410, 236, "gain", INK, { a: "end", s: 13 }); cap(a, 410, 366, "loss", RED, { a: "end", s: 13 });
      cap(part(g, "ratio.0", 1.6), 80, 480, "how long: the timeframe", MID, { s: 12 });
      const b = part(g, "ratio.1");
      rect(b, 660, 210, 60, 70, INK); ln(b, 640, 300, 740, 300, INK, 3); rect(b, 660, 316, 60, 30, RED);
      tx(b, 760, 314, "= R-Value", { f: "serif", s: 34 });
      cap(b, 764, 346, "reward-to-risk", MID, { s: 12 });
      return g;
    },
    // 3. The loss as the ruler: the gain measured in losses.
    () => {
      const g = scene("The estimated loss is the ruler; the R-Value is how many losses fit into the estimated gain. Illustrative");
      const a = part(g, "ratio.0");
      rect(a, 80, 140, 120, 60, RED); cap(a, 80, 228, "estimated loss: one unit", RED, { s: 12 });
      rect(a, 80, 290, 300, 60, INK); cap(a, 80, 378, "estimated gain", INK, { s: 12 });
      const b = part(g, "ratio.1");
      [0, 1].forEach(k => rect(b, 80 + k * 120, 290, 118, 60, "none", { stroke: RED, "stroke-width": 2.4 }));
      rect(b, 320, 290, 60, 60, "none", { stroke: RED, "stroke-width": 2.4, "stroke-dasharray": "5 4" });
      tx(b, 480, 334, "= R-Value 2.5", { f: "serif", s: 40 });
      tx(b, 480, 210, "gain ÷ loss", { f: "serif", s: 34 });
      cap(b, 80, 470, "illustrative units", MID, { s: 12 });
      cap(b, 480, 380, "the R-Value: reward-to-risk", MID, { s: 12 });
      return g;
    },
    // 4. Three answers, one division.
    () => {
      const g = scene("The answers give three things: estimated gain, estimated loss, how long. Two of them make the R-Value");
      const a = part(g, "ratio.0");
      cap(a, 60, 80, "the answers give", MID, { s: 13 });
      [["estimated gain", INK, BG, 60], ["estimated loss", RED, "#fff", 340], ["how long", BAND, INK, 620]].forEach(([w, f, c, x], k) => {
        const p = part(g, "ratio.0", k * .6);
        rect(p, x, 100, 260, 70, f); tx(p, x + 130, 144, w, { f: "serif", s: 26, c, a: "middle" });
      });
      const b = part(g, "ratio.1");
      path(b, "M190 176 C 190 260 320 260 380 300", { stroke: INK, "stroke-width": 2 });
      path(b, "M470 176 C 470 250 440 260 420 300", { stroke: RED, "stroke-width": 2 });
      cap(b, 750, 210, "the timeframe", MID, { a: "middle", s: 12 });
      rect(b, 260, 300, 440, 150, INK);
      tx(b, 480, 380, "gain ÷ loss = R-Value", { f: "serif", s: 36, c: BG, a: "middle" });
      cap(b, 480, 420, "reward-to-risk", "#b9b2a6", { a: "middle", s: 12 });
      return g;
    },
  ];

  // ------------------------------------------------------------ minimum
  O.minimum = [
    // 2. The high bar: 2.0 is the bar; one gain clears it, one does not.
    () => {
      const g = scene("The 2.0 bar: a gain that clears twice the loss gets the trade; one that falls short, move on");
      const base = 450, U = 90, a = part(g, "minimum.0");
      ln(a, 60, base, 900, base, INK, 1.2);
      rect(a, 60, base - 2 * U - 4, 840, 8, RED);
      cap(a, 900, base - 2 * U - 16, "2.0 × the loss", RED, { a: "end", s: 13 });
      cap(part(g, "minimum.1"), 60, 100, "the gain at least twice the loss", RED, { s: 14 });
      [[200, 2.6, "enter", INK, 2], [620, 1.4, "move on", MID, 3]].forEach(([x, r, v, c, n]) => {
        const p = part(g, "minimum." + n);
        rect(p, x - 60, base - U, 50, U, RED); cap(p, x - 35, base + 24, "loss", INK, { a: "middle", s: 12 });
        rect(p, x + 10, base - r * U, 50, r * U, c); cap(p, x + 35, base + 24, "gain", INK, { a: "middle", s: 12 });
        tx(p, x + 90, base - 30, v, { f: "serif", s: 36, c });
      });
      return g;
    },
    // 3. Candidates sorted: at 2.0 or more, enter; under, move on. Illustrative.
    () => {
      const g = scene("Trade candidates sorted by R-Value: 2.0 or more, enter; under 2.0, move on. Illustrative values");
      cap(part(g, "minimum.0"), 60, 80, "trade ideas, illustrative", MID, { s: 13 });
      const list = [["Stock XYZ", "2.5"], ["Stock ABC", "1.2"], ["Stock DEF", "3.0"], ["Stock GHI", "1.8"], ["Stock JKL", "2.0"]];
      list.forEach(([n, r], k) => { const p = part(g, "minimum.0", k * .3), y = 110 + k * 70; rect(p, 60, y, 300, 54, BAND); tx(p, 80, y + 36, n, { f: "serif", s: 24 }); tx(p, 340, y + 36, r, { f: "mono", s: 22, a: "end" }); });
      const e = part(g, "minimum.2"), m = part(g, "minimum.3");
      rect(e, 480, 110, 180, 54, INK); cap(e, 570, 143, "enter", BG, { a: "middle", s: 13 });
      rect(m, 700, 110, 180, 54, BAND); cap(m, 790, 143, "move on", MID, { a: "middle", s: 13 });
      list.forEach(([n, r], k) => { const go = parseFloat(r) >= 2, p = go ? e : m, idx = list.filter(([, x], j) => j < k && (parseFloat(x) >= 2) === go).length; tx(p, go ? 570 : 790, 210 + idx * 44, n + "  " + r, { f: "mono", s: 18, a: "middle", c: go ? INK : MID }); });
      cap(part(g, "minimum.1"), 480, 470, "minimum R-Value: 2.0", RED, { s: 14 });
      return g;
    },
    // 4. Yes or no: one question at the door.
    () => {
      const g = scene("One question at the door: is the possible gain at least twice the possible loss? Yes, enter. No, move on");
      const a = part(g, "minimum.1");
      rect(a, 220, 80, 520, 140, INK);
      tx(a, 480, 140, "Is the possible gain at least", { f: "serif", s: 28, c: BG, a: "middle" });
      tx(a, 480, 182, "twice the possible loss?", { f: "serif", s: 28, c: BG, a: "middle" });
      const y = part(g, "minimum.2");
      arrow(y, 380, 224, 260, 330, INK, 3);
      tx(y, 230, 380, "Yes.", { f: "serif", s: 40, a: "middle" });
      tx(y, 230, 420, "I enter the trade.", { f: "serif", i: 1, s: 24, a: "middle" });
      const n = part(g, "minimum.3");
      arrow(n, 580, 224, 700, 330, MID, 3);
      tx(n, 730, 380, "No.", { f: "serif", s: 40, a: "middle", c: MID });
      tx(n, 730, 420, "I move on.", { f: "serif", i: 1, s: 24, a: "middle", c: MID });
      cap(part(g, "minimum.0"), 480, 500, "minimum R-Value 2.0", RED, { a: "middle", s: 14 });
      return g;
    },
  ];

  // ------------------------------------------------------------ notin
  O.notin = [
    // 2. The machine: numbers go in; feelings bounce off.
    () => {
      const g = scene("The decision process takes the probabilities, gain over loss and the R-Value; what I think, how high, how confident bounce off");
      const a = part(g, "notin.0");
      rect(a, 380, 160, 220, 220, INK);
      tx(a, 490, 262, "the decision", { f: "serif", s: 26, c: BG, a: "middle" });
      tx(a, 490, 296, "process", { f: "serif", s: 26, c: BG, a: "middle" });
      ["the probabilities", "gain ÷ loss", "R-Value 2.0+"].forEach((w, k) => { const y = 190 + k * 80; tx(a, 60, y + 8, w, { f: "serif", s: 24 }); arrow(a, 250, y, 372, y, INK, 2); });
      ["what I think or feel", "how high it could go", "how confident I am"].forEach((w, k) => {
        const p = part(g, "notin." + (k + 1)), y = 190 + k * 80;
        path(p, `M760 ${y} L612 ${y} L660 ${y - 30}`, { stroke: RED, "stroke-width": 2, "stroke-dasharray": "5 5" });
        tx(p, 900, y + 8, w, { f: "serif", i: 1, s: 22, c: MID, a: "end" });
      });
      cap(part(g, "notin.1"), 900, 440, "not in it", RED, { a: "end", s: 14 });
      return g;
    },
    // 3. The form: the fields that are there, and the ones that are not.
    () => {
      const g = scene("The trade decision as a form: probability, estimated gain, estimated loss, R-Value; no box for feelings, hopes or confidence");
      const a = part(g, "notin.0");
      rect(a, 200, 70, 560, 420, BAND);
      cap(a, 230, 110, "trade decision", INK, { s: 14 });
      ["probability", "estimated gain", "estimated loss", "R-Value"].forEach((w, k) => { const y = 140 + k * 50; tx(a, 230, y + 26, w, { f: "serif", s: 24 }); rect(a, 480, y, 250, 36, BG); });
      ["what I think or feel", "how high it could go", "how confident I am"].forEach((w, k) => {
        const p = part(g, "notin." + (k + 1)), y = 350 + k * 44;
        tx(p, 230, y + 24, w, { f: "serif", i: 1, s: 22, c: MID });
        strike(g, 224, 236 + w.length * 9.6, y + 16, "notin." + (k + 1), .8);
        cap(p, 730, y + 22, "no box", RED, { a: "end", s: 12 });
      });
      return g;
    },
    // 4. What you say to yourself, struck; the numbers stay.
    () => {
      const g = scene("What a trader tells themselves, struck out: I feel good about it, it could go a lot higher, I am sure about this one");
      cap(part(g, "notin.0"), 60, 80, "notice what is not in that decision process", MID, { s: 13 });
      [["“I feel good about this one.”", 150], ["“It could go a lot higher.”", 270], ["“I’m sure I’ll make money.”", 390]].forEach(([w, y], k) => {
        const p = part(g, "notin." + (k + 1)), x = 60 + k * 60;
        rect(p, x, y - 50, 520, 76, BAND);
        tx(p, x + 24, y, w, { f: "serif", i: 1, s: 28, c: MID });
        strike(g, x + 16, x + 504, y - 10, "notin." + (k + 1), .8);
      });
      const b = part(g, "notin.0");
      rect(b, 720, 150, 200, 260, INK);
      ["probability", "gain ÷ loss", "R 2.0+"].forEach((w, k) => tx(b, 740, 210 + k * 70, w, { f: "serif", s: 24, c: BG }));
      return g;
    },
  ];

  Object.entries(O).forEach(([b, fs]) => fs.forEach((f, k) => Diagrams.add("p2" + b[0].toUpperCase() + b.slice(1) + "_" + (k + 2), f)));
})();

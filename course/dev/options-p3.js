// Draft board options for Ch 1 P3 (Av, 20 Oct: "yes that's the sequence";
// built 22 Oct while Av reviews P2): three more ways to show each board's
// idea, beside the current one (option 1). Drawn with the diagrams.js kit
// and registered as p3<Board>_2 to _4. Parts keep the video's
// "group.sentence" keys so a picked option can play in the video.
// A picked option moves into diagrams.js; the rest are deleted.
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
  const O = {};

  // ------------------------------------------------------------ secret
  O.secret = [
    // 2. The bait: the story on the hook, money running from retail to insiders.
    () => {
      const g = scene("The insiders' secret: the story is the bait; money runs from retail traders to the industry");
      cap(part(g, "secret.0"), 60, 80, "what insiders know", MID, { s: 13 });
      const a = part(g, "secret.1");
      ln(a, 300, 110, 300, 300, INK, 2);
      path(a, "M300 300 q0 40 -30 40 q-24 0 -24 -24", { stroke: INK, "stroke-width": 3 });
      chip(a, 190, 318, 220, "the story", { fill: RED, c: "#fff", i: 1 });
      serif(a, 120, 470, "retail", 30, { c: MID });
      arrow(a, 210, 462, 620, 462, MID, 2);
      serif(a, 640, 470, "the industry", 30);
      serif(part(g, "secret.2"), 560, 250, "The story does not matter.", 34, { i: 1, c: RED });
      return g;
    },
    // 3. The memo: marked confidential, one line inside.
    () => {
      const g = scene("A confidential memo from inside the industry, one line: the story does not matter");
      const a = part(g, "secret.0");
      rect(a, 230, 90, 500, 380, "#fff", { stroke: MID, "stroke-width": 1.5 });
      cap(a, 270, 140, "internal · insiders only", MID, { s: 13 });
      ln(a, 270, 160, 690, 160, MID, 1);
      const b = part(g, "secret.1");
      cap(b, 270, 200, "re: retail traders", INK, { s: 13 });
      [240, 270].forEach(y => rect(b, 270, y, 380, 12, BAND));
      const c = part(g, "secret.2");
      serif(c, 480, 360, "The story does not matter.", 36, { a: "middle", c: RED, i: 1 });
      rect(c, 560, 400, 150, 44, "none", { stroke: RED, "stroke-width": 3 });
      cap(c, 635, 428, "confidential", RED, { a: "middle", s: 13 });
      return g;
    },
    // 4. The scale: a big story weighs nothing; price sits on the pan that drops.
    () => {
      const g = scene("On the scale, a big story weighs nothing; price is what weighs");
      cap(part(g, "secret.0"), 60, 80, "what insiders know", MID, { s: 13 });
      const a = part(g, "secret.1");
      ln(a, 480, 140, 480, 440, INK, 3); rect(a, 400, 440, 160, 14, INK);
      ln(a, 260, 170, 700, 250, INK, 3);
      ln(a, 260, 170, 260, 230, INK, 1.5); ln(a, 700, 250, 700, 330, INK, 1.5);
      ln(a, 190, 230, 330, 230, INK, 3); ln(a, 630, 330, 770, 330, INK, 3);
      s("ellipse", { cx: 260, cy: 194, rx: 110, ry: 34, fill: BAND }, a); serif(a, 260, 203, "the story", 26, { a: "middle", i: 1, c: MID });
      rect(a, 655, 280, 90, 50, INK); serif(a, 700, 313, "price", 22, { a: "middle", c: BG });
      serif(part(g, "secret.2"), 60, 500, "The story does not matter.", 32, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ time
  O.time = [
    // 2. Two clocks: your trade, days; the story, years.
    () => {
      const g = scene("Your trade runs days; the story takes years to play out, so you are never in long enough to find out");
      const a = part(g, "time.1");
      cap(a, 60, 80, "most money · shortest time · smallest risk", INK, { s: 13 });
      const clock = (p, cx, label, sweep, c) => { dot(p, cx, 270, 90, "none"); s("circle", { cx, cy: 270, r: 90, fill: "none", stroke: INK, "stroke-width": 2 }, p);
        const e = sweep * Math.PI * 2, x = cx + 90 * Math.sin(e), y = 270 - 90 * Math.cos(e);
        path(p, `M${cx} 270 L${cx} 180 A90 90 0 ${sweep > .5 ? 1 : 0} 1 ${x} ${y} Z`, { fill: c, stroke: "none" }); cap(p, cx, 400, label, INK, { a: "middle", s: 13 }); };
      clock(a, 230, "your trade: days", .06, RED);
      const b = part(g, "time.2");
      clock(b, 560, "the story: years", .999, MID);
      serif(b, 690, 280, "× 3", 40, { c: MID });
      const c = part(g, "time.3");
      serif(c, 60, 480, "the industry sells it anyway", 28, { i: 1 });
      return g;
    },
    // 3. The route: the industry goes round the head, straight to the feelings.
    () => {
      const g = scene("Stories skip the analysis and go straight to what comes naturally: feelings and emotions");
      cap(part(g, "time.1"), 60, 80, "you want: the most money, the shortest time, the smallest risk", MID, { s: 13 });
      const a = part(g, "time.3");
      rect(a, 60, 250, 200, 60, BAND); serif(a, 160, 288, "the industry", 24, { a: "middle" });
      chip(a, 330, 258, 160, "a story", { i: 1 });
      const b = part(g, "time.5");
      rect(b, 640, 140, 260, 70, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 6" }); serif(b, 770, 184, "your analysis", 24, { a: "middle", c: MID });
      rect(b, 640, 350, 260, 70, RED); serif(b, 770, 394, "your feelings", 24, { a: "middle", c: "#fff" });
      path(b, "M500 280 C580 280 580 385 632 385", { stroke: RED, "stroke-width": 3 });
      cap(b, 640, 240, "skipped", MID, { s: 12 });
      return g;
    },
    // 4. Two bars to scale: the trade you hold against the story's run.
    () => {
      const g = scene("To scale: the days you hold a trade against the years a story takes; you never stay to see it come true");
      cap(part(g, "time.1"), 60, 80, "to scale", MID, { s: 13 });
      const a = part(g, "time.2");
      rect(a, 60, 160, 26, 50, RED); cap(a, 100, 192, "your trade", RED, { s: 13 });
      rect(a, 60, 260, 840, 50, MID); cap(a, 70, 340, "the story playing out", INK, { s: 13 });
      serif(a, 880, 296, "?", 34, { a: "end", c: BG });
      const b = part(g, "time.3");
      serif(b, 60, 440, "You leave long before it comes true.", 30, { i: 1 });
      serif(b, 60, 490, "Stories are sold anyway.", 30, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ path
  O.path = [
    // 2. A story against a measurement, line by line.
    () => {
      const g = scene("A story against a measurement: data behind it, yes; based on math, no; on probability, no; holds when news comes, no");
      const rows = [["data behind it", "yes", "yes", 0], ["based on math", "no", "yes", 1], ["based on probability", "no", "yes", 2], ["holds when news comes in", "no", "yes", 3]];
      const h = part(g, "path.0");
      cap(h, 420, 110, "a story", INK, { a: "middle", s: 14 }); cap(h, 640, 110, "a measurement", INK, { a: "middle", s: 14 });
      rows.forEach(([w, a, b, n], k) => {
        const p = part(g, "path." + n), y = 170 + k * 80;
        serif(p, 60, y + 8, w, 26);
        serif(p, 420, y + 8, a, 26, { a: "middle", c: a === "no" ? RED : INK, i: 1 });
        serif(p, 640, y + 8, b, 26, { a: "middle" });
        ln(p, 60, y + 36, 760, y + 36, BAND, 1.5);
      });
      return g;
    },
    // 3. The route redrawn: every piece of news, a new line to the same star.
    () => {
      const g = scene("A hypothesized path to a wanted result, redrawn each time new information comes in");
      const a = part(g, "path.0");
      dot(a, 100, 420, 9, INK); cap(a, 100, 450, "now", INK, { a: "middle", s: 12 });
      s("polygon", { points: "860,120 870,148 900,148 876,165 885,193 860,176 835,193 844,165 820,148 850,148", fill: INK }, a);
      cap(a, 900, 228, "the result someone wants", INK, { a: "end", s: 12 });
      path(a, "M100 420 C300 380 500 220 840 160", { stroke: INK, "stroke-width": 2.5, "stroke-dasharray": "6 6" });
      cap(part(g, "path.1"), 60, 80, "not based on math", RED, { s: 13 });
      cap(part(g, "path.2"), 60, 104, "not based on probability", RED, { s: 13 });
      const c = part(g, "path.3");
      path(c, "M100 420 C260 470 560 380 840 165", { stroke: RED, "stroke-width": 2.5, "stroke-dasharray": "6 6" });
      path(c, "M100 420 C200 300 420 480 840 170", { stroke: RED, "stroke-width": 2.5, "stroke-dasharray": "6 6", opacity: .6 });
      serif(c, 470, 500, "new information: a new path", 26, { a: "middle", i: 1, c: RED });
      return g;
    },
    // 4. Written in pencil: a story, with the eraser to hand.
    () => {
      const g = scene("A story is written in pencil: a path someone wants, not math, not probability, rubbed out when news comes in");
      const a = part(g, "path.0");
      rect(a, 120, 120, 460, 300, "#fff", { stroke: MID, "stroke-width": 1.5 });
      serif(a, 150, 180, "XYZ will double", 30, { i: 1, c: MID });
      serif(a, 150, 230, "when the new plant opens", 30, { i: 1, c: MID });
      cap(a, 150, 280, "a hypothesized path", MID, { s: 12 });
      strike(g, 150, 380, 340, "path.1"); cap(part(g, "path.1"), 400, 345, "math", RED, { s: 13 });
      strike(g, 150, 380, 380, "path.2"); cap(part(g, "path.2"), 400, 385, "probability", RED, { s: 13 });
      const c = part(g, "path.3");
      rect(c, 650, 200, 160, 70, BAND, { rx: 10 });
      cap(c, 730, 240, "new information", INK, { a: "middle", s: 12 });
      serif(c, 650, 360, "and it changes", 28, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ battery
  O.battery = [
    // 2. The ladder down: buy, buy more, "on sale"; the stamp.
    () => {
      const g = scene("The story says buy; price drops, you buy more because it is on sale; I don't");
      const a = part(g, "battery.0");
      chip(a, 60, 70, 260, "great new technology", { s: 18 }); chip(a, 340, 70, 260, "this is the year", { s: 18 }); chip(a, 620, 70, 260, "the group agrees", { s: 18 });
      const pts = [[100, 190], [220, 230], [320, 280], [430, 300], [540, 360], [650, 380], [760, 430], [880, 470]];
      poly(part(g, "battery.4"), pts.slice(0, 3), INK, 3);
      const b = part(g, "battery.4"); dot(b, 100, 190, 10, RED); cap(b, 100, 172, "buy", RED, { a: "middle", s: 12 });
      const c = part(g, "battery.5");
      poly(c, pts.slice(2), INK, 3);
      [[430, 300], [650, 380]].forEach(([x, y]) => { dot(c, x, y, 10, RED); cap(c, x, y - 18, "buy more", RED, { a: "middle", s: 12 }); });
      rect(c, 520, 210, 110, 40, BAND, { rx: 6 }); cap(c, 575, 236, "on sale", MID, { a: "middle", s: 12 });
      const d = part(g, "battery.6");
      rect(d, 700, 210, 170, 70, "none", { stroke: RED, "stroke-width": 3 });
      serif(d, 785, 258, "I don’t.", 34, { a: "middle", c: RED, i: 1 });
      return g;
    },
    // 3. The story grows as the price falls.
    () => {
      const g = scene("While the price falls, the story grows: technology, revolution, this is the year, the group agrees");
      const words = ["great new technology", "revolutionize the world", "this is the year", "the group agrees"];
      words.forEach((w, k) => chip(part(g, "battery." + k), 520, 380 - k * 70, 360, w, { s: 20 }));
      cap(part(g, "battery.3"), 520, 90, "the story", MID, { s: 13 });
      const a = part(g, "battery.4");
      poly(a, [[60, 120], [140, 170], [220, 190], [300, 260], [380, 300], [460, 420]], INK, 3);
      dot(a, 60, 120, 9, RED); cap(a, 60, 102, "buy", RED, { s: 12 });
      const b = part(g, "battery.5"); dot(b, 300, 260, 9, RED); cap(b, 230, 290, "buy more", RED, { s: 12 });
      cap(b, 60, 480, "the price", MID, { s: 13 });
      serif(part(g, "battery.6"), 880, 500, "I don’t.", 32, { a: "end", i: 1, c: RED });
      return g;
    },
    // 4. Two carts: a stock on sale goes in one; mine stays empty.
    () => {
      const g = scene("Who doesn't love a stock on sale? Them: buy, buy more. Me: I don't");
      cap(part(g, "battery.0"), 60, 80, "a battery company with a great story", MID, { s: 13 });
      const cart = (p, x, items) => { path(p, `M${x} 220 l30 0 l40 160 l180 0 l30 -120 l-230 0`, { stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }); dot(p, x + 100, 410, 12, INK); dot(p, x + 220, 410, 12, INK);
        items.forEach((w, k) => { rect(p, x + 80 + k * 70, 300 - k * 14, 60, 70, k ? RED : BAND); cap(p, x + 110 + k * 70, 345 - k * 14, w, k ? "#fff" : INK, { a: "middle", s: 11 }); }); };
      const a = part(g, "battery.4"); cart(a, 60, ["buy"]); cap(a, 160, 470, "the story buyer", INK, { a: "middle", s: 13 });
      const b = part(g, "battery.5"); cart(b, 60, ["", "more"]);
      rect(b, 330, 150, 110, 40, BAND, { rx: 6 }); cap(b, 385, 176, "on sale", MID, { a: "middle", s: 12 });
      const c = part(g, "battery.6"); cart(c, 560, []); serif(c, 690, 470, "I don’t.", 34, { a: "middle", i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ years
  O.years = [
    // 2. Thirty-six months, nothing shipped.
    () => {
      const g = scene("Three years, thirty-six months on the calendar; products shipped: none");
      cap(part(g, "years.0"), 60, 80, "fast forward three years", INK, { s: 13 });
      const a = part(g, "years.0");
      for (let k = 0; k < 36; k++) rect(a, 60 + (k % 12) * 46, 110 + Math.floor(k / 12) * 56, 38, 46, k % 12 === 0 ? INK : BAND);
      ["year 1", "year 2", "year 3"].forEach((w, k) => cap(a, 620, 140 + k * 56, w, MID, { s: 12 }));
      const b = part(g, "years.2");
      rect(b, 720, 120, 180, 150, "none", { stroke: INK, "stroke-width": 2, "stroke-dasharray": "6 6" });
      cap(b, 810, 150, "shipped", MID, { a: "middle", s: 12 }); serif(b, 810, 250, "0", 80, { a: "middle", c: RED });
      serif(part(g, "years.4"), 60, 470, "They take twice as long, if you are lucky.", 30, { i: 1 });
      return g;
    },
    // 3. Promise against reality, then a question mark for price.
    () => {
      const g = scene("The story's timeline against reality: twice as long, if you are lucky; and the price by then, who knows");
      cap(part(g, "years.0"), 60, 80, "how did that story work out?", MID, { s: 13 });
      const a = part(g, "years.3");
      cap(a, 60, 170, "the story promised", INK, { s: 13 }); rect(a, 60, 185, 360, 40, MID);
      const b = part(g, "years.4");
      cap(b, 60, 290, "what happened", RED, { s: 13 }); rect(b, 60, 305, 720, 40, RED);
      cap(b, 800, 332, "if you are lucky", RED, { s: 12 });
      serif(b, 60, 450, "and the stock price by then?", 30, { i: 1 });
      serif(b, 520, 452, "?", 60, { c: RED });
      return g;
    },
    // 4. The flat line: the lucky outcome is where you bought.
    () => {
      const g = scene("Three years on, the lucky outcome: the stock is right where you bought it");
      const a = part(g, "years.0");
      ln(a, 60, 430, 900, 430, INK, 1.5);
      ["year 1", "year 2", "year 3"].forEach((w, k) => cap(a, 200 + k * 280, 460, w, MID, { a: "middle", s: 12 }));
      ln(a, 60, 250, 900, 250, INK, 1.5, { "stroke-dasharray": "4 6" }); cap(a, 70, 236, "your buy price", INK, { s: 12 });
      poly(part(g, "years.1"), [[60, 250], [180, 320], [300, 290], [420, 380], [540, 330], [660, 360], [780, 290], [900, 252]], INK, 3);
      const b = part(g, "years.1"); dot(b, 900, 252, 9, RED); cap(b, 890, 220, "if you are lucky", RED, { a: "end", s: 12 });
      serif(part(g, "years.2"), 60, 130, "products shipped: 0", 34, { c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ sieve
  O.sieve = [
    // 2. The mesh: everything poured in, only what the numbers carry comes out.
    () => {
      const g = scene("Fundamentals, the macro and the story poured through a methodology of math and probability; what passes is filtered");
      const a = part(g, "sieve.0");
      ["fundamentals", "the macro", "the story"].forEach((w, k) => chip(a, 120 + k * 250, 90, 220, w));
      const b = part(g, "sieve.1");
      path(b, "M140 200 L820 200 L600 380 L360 380 Z", { fill: BAND, stroke: INK, "stroke-width": 2 });
      for (let k = 0; k < 13; k++) ln(b, 200 + k * 46, 205, 380 + k * 18, 375, MID, 1);
      cap(b, 480, 300, "math and probability", INK, { a: "middle", s: 14 });
      arrow(b, 480, 384, 480, 450, INK);
      serif(b, 480, 490, "filtered", 28, { a: "middle", i: 1 });
      const c = part(g, "sieve.2");
      poly(c, [[760, 380], [800, 400], [830, 430], [870, 490]], RED, 3);
      cap(c, 900, 520, "going down: probably a good reason", RED, { a: "end", s: 12 });
      return g;
    },
    // 3. Background and foreground: fundamentals have a place; the method decides.
    () => {
      const g = scene("Fundamentals have a place, in the background; the methodology of math and probability is in front and decides");
      const a = part(g, "sieve.0");
      rect(a, 60, 110, 520, 330, BAND);
      serif(a, 90, 160, "the fundamentals", 28, { c: MID }); cap(a, 90, 190, "a place", MID, { s: 12 });
      const b = part(g, "sieve.1");
      rect(b, 260, 220, 600, 260, INK);
      serif(b, 290, 280, "the methodology", 32, { c: BG }); cap(b, 290, 314, "math and probability", BG, { s: 12 });
      cap(b, 290, 440, "decides", RED, { s: 14 });
      const c = part(g, "sieve.2");
      poly(c, [[600, 330], [650, 350], [700, 345], [760, 400], [820, 430]], RED, 3);
      serif(c, 840, 470, "a good reason", 22, { a: "end", i: 1, c: BG });
      return g;
    },
    // 4. The gate: the story knocks; the falling chart answers.
    () => {
      const g = scene("The story knocks at a gate of math and probability; a stock going down has probably a good reason");
      const a = part(g, "sieve.0");
      chip(a, 60, 240, 220, "the story", { i: 1 });
      const b = part(g, "sieve.1");
      rect(b, 360, 120, 40, 330, INK); rect(b, 520, 120, 40, 330, INK);
      for (let k = 0; k < 5; k++) ln(b, 400, 150 + k * 60, 520, 150 + k * 60, INK, 3);
      cap(b, 460, 480, "math · probability", INK, { a: "middle", s: 12 });
      arrow(b, 290, 262, 350, 262, MID);
      const c = part(g, "sieve.2");
      poly(c, [[620, 160], [680, 200], [730, 190], [790, 280], [850, 320], [900, 420]], RED, 3);
      serif(c, 900, 470, "probably a good reason", 24, { a: "end", i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ pitches
  O.pitches = [
    // 2. Two bars: great stories, hundreds; bad stories, none.
    () => {
      const g = scene("Hundreds of company pitches: great stories, every one; bad stories, none; they are biased");
      cap(part(g, "pitches.0"), 60, 80, "hundreds of due diligence meetings", MID, { s: 13 });
      const a = part(g, "pitches.2");
      rect(a, 200, 120, 160, 330, INK); cap(a, 280, 480, "great story", INK, { a: "middle", s: 13 });
      const b = part(g, "pitches.1");
      ln(b, 460, 450, 620, 450, RED, 4); cap(b, 540, 480, "bad story", RED, { a: "middle", s: 13 }); serif(b, 540, 430, "0", 40, { a: "middle", c: RED });
      ln(g, 160, 450, 680, 450, INK, 1.5);
      serif(part(g, "pitches.3"), 860, 300, "biased", 48, { a: "end", i: 1, c: RED });
      return g;
    },
    // 3. The stack of decks, every one stamped the same.
    () => {
      const g = scene("A stack of company pitch decks, every one stamped great story; the source is biased");
      const a = part(g, "pitches.0");
      for (let k = 0; k < 7; k++) rect(a, 120 + k * 18, 360 - k * 30, 340, 120, k === 6 ? "#fff" : BAND, { stroke: MID, "stroke-width": 1 });
      const b = part(g, "pitches.2");
      rect(b, 280, 230, 190, 52, "none", { stroke: RED, "stroke-width": 3 });
      cap(b, 375, 262, "great story", RED, { a: "middle", s: 14 });
      cap(part(g, "pitches.1"), 600, 200, "bad stories pitched: none", INK, { s: 14 });
      serif(part(g, "pitches.3"), 600, 300, "The source is biased.", 34, { i: 1, c: RED });
      return g;
    },
    // 4. The podium: management speaks, the room hears one thing.
    () => {
      const g = scene("At the podium, management; every pitch a great story; never a bad one; biased");
      const a = part(g, "pitches.0");
      rect(a, 140, 300, 160, 170, INK); dot(a, 220, 250, 34, INK);
      cap(a, 220, 500, "management", INK, { a: "middle", s: 13 });
      const b = part(g, "pitches.2");
      path(b, "M340 130 h440 a20 20 0 0 1 20 20 v100 a20 20 0 0 1 -20 20 h-380 l-40 40 v-40 h-20 a20 20 0 0 1 -20 -20 v-100 a20 20 0 0 1 20 -20 z", { fill: BAND });
      serif(b, 560, 215, "a great story", 40, { a: "middle", i: 1 });
      cap(part(g, "pitches.1"), 380, 380, "never once: a bad one", MID, { s: 14 });
      serif(part(g, "pitches.3"), 380, 450, "biased", 40, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ gigo
  O.gigo = [
    // 2. Same machine, two inputs: what comes out depends on what goes in.
    () => {
      const g = scene("The same analysis fed two kinds of data: garbage in, garbage out; the data matters more than the analysis");
      const a = part(g, "gigo.0");
      rect(a, 380, 150, 200, 240, INK); serif(a, 480, 278, "analysis", 28, { a: "middle", c: BG });
      chip(a, 60, 180, 220, "price data"); arrow(a, 290, 202, 370, 202, INK);
      arrow(a, 590, 202, 700, 202, INK); chip(a, 710, 180, 190, "usable");
      cap(a, 60, 110, "the data matters more", RED, { s: 14 });
      const b = part(g, "gigo.1");
      chip(b, 60, 320, 220, "stories, rumors", { fill: "none", c: RED, i: 1 }); rect(b, 60, 320, 220, 44, "none", { stroke: RED, "stroke-width": 2, rx: 22 });
      arrow(b, 290, 342, 370, 342, RED); arrow(b, 590, 342, 700, 342, RED);
      serif(b, 710, 352, "garbage out", 28, { i: 1, c: RED });
      return g;
    },
    // 3. The iceberg: the analysis shows; the data carries it.
    () => {
      const g = scene("The analysis is what shows; the data under it is what carries it; garbage in, garbage out");
      const a = part(g, "gigo.0");
      ln(a, 60, 220, 900, 220, MID, 1.5, { "stroke-dasharray": "6 6" });
      path(a, "M400 220 L470 130 L540 220 Z", { fill: BAND, stroke: INK, "stroke-width": 2 });
      cap(a, 560, 180, "the analysis", INK, { s: 13 });
      path(a, "M300 220 L660 220 L760 480 L200 480 Z", { fill: INK });
      serif(a, 480, 370, "the data", 40, { a: "middle", c: BG });
      serif(part(g, "gigo.1"), 900, 120, "garbage in, garbage out", 28, { a: "end", i: 1, c: RED });
      return g;
    },
    // 4. The equation.
    () => {
      const g = scene("Data plus analysis equals a decision; garbage data, garbage decision");
      const a = part(g, "gigo.0");
      serif(a, 60, 220, "the data", 44); serif(a, 260, 220, "+", 44, { c: MID }); serif(a, 320, 220, "the analysis", 44, { c: MID });
      serif(a, 620, 220, "=", 44, { c: MID }); serif(a, 680, 220, "the call", 44);
      cap(a, 60, 260, "matters more", RED, { s: 13 });
      const b = part(g, "gigo.1");
      serif(b, 60, 400, "garbage", 44, { i: 1, c: RED }); serif(b, 260, 400, "+", 44, { c: MID }); serif(b, 320, 400, "the analysis", 44, { c: MID });
      serif(b, 620, 400, "=", 44, { c: MID }); serif(b, 680, 400, "garbage", 44, { i: 1, c: RED });
      return g;
    },
  ];

  // ------------------------------------------------------------ machines
  O.machines = [
    // 2. The day's volume: the bulk is machines.
    () => {
      const g = scene("Every day's price action: the bulk of it bots and algos, and they read price, not stories");
      cap(part(g, "machines.0"), 60, 80, "the data used by the most participants", MID, { s: 13 });
      const a = part(g, "machines.1");
      cap(a, 60, 150, "every day’s price action", INK, { s: 13 });
      rect(a, 60, 170, 840, 80, BAND);
      const b = part(g, "machines.2");
      rect(b, 60, 170, 660, 80, INK); serif(b, 90, 222, "bots and algos: the bulk", 26, { c: BG });
      cap(b, 740, 222, "the rest", MID, { s: 12 });
      const c = part(g, "machines.3");
      serif(c, 60, 360, "they trigger off", 30, { i: 1 });
      serif(c, 300, 360, "price", 40, { c: RED }); serif(c, 420, 360, "stories", 40, { c: MID });
      strike(g, 418, 560, 348, "machines.3", .4);
      return g;
    },
    // 3. The wires: every machine plugged into one source.
    () => {
      const g = scene("Every bot and algo wired to one source: price; none to the story");
      const a = part(g, "machines.1");
      for (let k = 0; k < 6; k++) { rect(a, 680, 90 + k * 66, 80, 50, INK, { rx: 6 }); dot(a, 705, 115 + k * 66, 5, RED); dot(a, 735, 115 + k * 66, 5, RED); }
      cap(part(g, "machines.2"), 790, 300, "bots and algos", INK, { s: 13 });
      const b = part(g, "machines.0");
      rect(b, 120, 220, 180, 100, RED); serif(b, 210, 280, "price", 34, { a: "middle", c: "#fff" });
      for (let k = 0; k < 6; k++) path(b, `M300 270 C480 270 500 ${115 + k * 66} 676 ${115 + k * 66}`, { stroke: INK, "stroke-width": 1.8 });
      const c = part(g, "machines.3");
      chip(c, 120, 420, 180, "the story", { i: 1, fill: "none", c: MID }); rect(c, 120, 420, 180, 44, "none", { stroke: MID, "stroke-width": 1.5, rx: 22 });
      cap(c, 330, 448, "not connected", MID, { s: 12 });
      return g;
    },
    // 4. The question as a fork.
    () => {
      const g = scene("Do bots and algos trigger off stories or price? Price");
      const a = part(g, "machines.1");
      rect(a, 60, 220, 220, 100, INK, { rx: 8 }); serif(a, 170, 280, "bots and algos", 26, { a: "middle", c: BG });
      const b = part(g, "machines.3");
      path(b, "M280 270 C400 270 420 160 560 160", { stroke: INK, "stroke-width": 3 }); serif(b, 580, 172, "stories?", 36, { i: 1, c: MID });
      path(b, "M280 270 C400 270 420 380 560 380", { stroke: RED, "stroke-width": 4 }); serif(b, 580, 392, "price", 40, { c: RED });
      cross(b, 760, 160, 14, MID); tick(b, 740, 380, RED);
      return g;
    },
  ];

  // ------------------------------------------------------------ crowd
  O.crowd = [
    // 2. Alone, nothing moves; when others see it, price moves.
    () => {
      const g = scene("If only you see it, nothing moves; when others see it too, price moves, and price is how you know");
      cap(part(g, "crowd.0"), 60, 80, "think about it", MID, { s: 13 });
      const a = part(g, "crowd.1");
      dot(a, 140, 260, 16, RED); cap(a, 140, 300, "you", RED, { a: "middle", s: 12 });
      ln(a, 220, 260, 420, 260, INK, 3); cap(a, 220, 300, "nobody else: no move", MID, { s: 12 });
      const b = part(g, "crowd.2");
      for (let k = 0; k < 24; k++) dot(b, 520 + (k % 6) * 28, 180 + Math.floor(k / 6) * 28, 7, INK);
      poly(b, [[720, 330], [770, 310], [810, 280], [850, 230], [900, 170]], RED, 3);
      cap(b, 520, 330, "others see it", INK, { s: 12 });
      serif(part(g, "crowd.3"), 60, 460, "You just said PRICE.", 40, { i: 1, c: RED });
      return g;
    },
    // 3. The two questions, one answer.
    () => {
      const g = scene("What moves price? How would you know when others see it? One answer: price");
      const a = part(g, "crowd.1");
      serif(a, 60, 160, "What moves price?", 36, { i: 1 });
      const b = part(g, "crowd.2");
      serif(b, 60, 250, "How would you know when others see it?", 36, { i: 1 });
      const c = part(g, "crowd.3");
      rect(c, 60, 320, 840, 150, INK);
      serif(c, 480, 420, "PRICE", 80, { a: "middle", c: RED });
      return g;
    },
    // 4. The room: one voice, then the crowd; the chart answers.
    () => {
      const g = scene("A room of traders: one sees it, nothing; the room sees it, price moves and shows it");
      const a = part(g, "crowd.1");
      for (let k = 0; k < 30; k++) dot(a, 80 + (k % 10) * 40, 160 + Math.floor(k / 10) * 50, 10, k === 0 ? RED : BAND);
      cap(a, 80, 330, "you see it: one", RED, { s: 12 });
      const b = part(g, "crowd.2");
      for (let k = 1; k < 30; k++) dot(b, 80 + (k % 10) * 40, 160 + Math.floor(k / 10) * 50, 10, INK);
      cap(b, 80, 356, "they see it: the room", INK, { s: 12 });
      ln(b, 560, 400, 900, 400, MID, 1.5);
      poly(b, [[560, 380], [640, 378], [700, 370], [760, 330], [820, 260], [900, 180]], RED, 3);
      serif(part(g, "crowd.3"), 900, 470, "how you know: price", 28, { a: "end", i: 1, c: RED });
      return g;
    },
  ];

  Object.entries(O).forEach(([b, fs]) => fs.forEach((f, k) => Diagrams.add("p3" + b[0].toUpperCase() + b.slice(1) + "_" + (k + 2), f)));
})();

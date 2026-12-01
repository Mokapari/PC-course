// Key-term cards, versions B to D (Av, 3 Nov): drafts for the Diagram cards
// master (/course/dev/cards.html). One square card per term, sized to work
// in the course (glossary, Vocabulary) and in the app (phone width).
// Every word and number comes from the Handbook glossary (Appendix A,
// course/content/glossary.json). Charts are Stock XYZ, illustrative: shapes
// only, no prices. Look: the course plate (style 3 grammar), Inter for
// words, D-DIN for numbers, red as the one accent.
//
// Each term gets three takes, each picked for what the idea is shaped like:
//   B  on the chart where the term lives on a chart, else a worked sequence
//   C  the shape of the idea (gate, fork, scale, ladder, timeline)
//   D  another picture of the idea, not text (Av, 12 Nov; was a flash card)
// Terms with no current diagram also get an A.

const TermCards = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const C = { bg: "#f1eee8", ink: "#111", red: "#c72026", dim: "#6e6a62", line: "#cbc4b8", band: "#e3ddd2", lvl: "#ee8f3e", tag: "#f39a4c",
    up: "#bccd84", upE: "#7f914a", dn: "#d4504f", dnE: "#a33535", grn: "#2b7d50", grey: "#b9b3a8" };
  const F = { ui: "Inter, sans-serif", num: "'D-DIN', Inter, sans-serif", big: "'D-DIN Condensed', 'D-DIN', Inter, sans-serif" };
  const W = 600, H = 600, L = 36, R = 564;

  const el = (tag, a = {}, p, txt) => {
    const e = document.createElementNS(NS, tag);
    for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  };
  // Text: \n splits lines. o: s size, w weight, f family key, c colour, a anchor, lh line height, ls letter spacing, up uppercase.
  const t = (p, x, y, str, o = {}) => {
    const s = o.s || 18, e = el("text", { x, y, fill: o.c || C.ink, "font-family": F[o.f || "ui"], "font-size": s, "font-weight": o.w || 500,
      "text-anchor": o.a || "start", "letter-spacing": o.ls || (o.up ? ".08em" : null) }, p);
    String(o.up ? str.toUpperCase() : str).split("\n").forEach((ln, k) => el("tspan", { x, dy: k ? (o.lh || s * 1.25) : 0 }, e, ln));
    return e;
  };
  // Wrap to a width, by an Inter average of .54 em per character.
  const wrap = (str, px, s) => {
    const n = Math.max(8, Math.floor(px / (s * .54))), out = [];
    let cur = "";
    str.split(" ").forEach(w => { if ((cur + " " + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) out.push(cur);
    return out.join("\n");
  };
  const ln = (p, x1, y1, x2, y2, c = C.ink, w = 2, dash) => el("line", { x1, y1, x2, y2, stroke: c, "stroke-width": w, "stroke-dasharray": dash, "stroke-linecap": dash ? null : "square" }, p);
  const rect = (p, x, y, w, h, fill, stroke, sw = 2, dash) => el("rect", { x, y, width: w, height: h, fill: fill || "none", stroke, "stroke-width": stroke ? sw : null, "stroke-dasharray": dash }, p);
  const dot = (p, x, y, r, c = C.ink) => el("circle", { cx: x, cy: y, r, fill: c }, p);
  const path = (p, d, c = C.ink, w = 2, fill = "none", dash) => el("path", { d, stroke: c, "stroke-width": w, fill, "stroke-dasharray": dash, "stroke-linejoin": "round", "stroke-linecap": "round" }, p);
  const head = (p, x, y, ang, c = C.ink, s = 10) => {
    const a = ang * Math.PI / 180, q = (d, r) => `${x + Math.cos(a + d) * r},${y + Math.sin(a + d) * r}`;
    el("polygon", { points: `${x},${y} ${q(Math.PI - .45, s)} ${q(Math.PI + .45, s)}`, fill: c }, p);
  };
  const arrow = (p, x1, y1, x2, y2, c = C.ink, w = 2, dash) => { ln(p, x1, y1, x2, y2, c, w, dash); head(p, x2, y2, Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, c, 8 + w * 2); };
  const cross = (p, x, y, r = 12, c = C.red, w = 4) => { ln(p, x - r, y - r, x + r, y + r, c, w); ln(p, x - r, y + r, x + r, y - r, c, w); };
  const tick = (p, x, y, r = 12, c = C.ink, w = 4) => path(p, `M${x - r} ${y} L${x - r * .3} ${y + r * .7} L${x + r} ${y - r * .8}`, c, w);
  const big = (p, x, y, str, s = 150, c = C.red, a = "start") => t(p, x, y, str, { s, w: 700, f: "big", c, a });
  const num = (p, x, y, str, o = {}) => t(p, x, y, str, Object.assign({ f: "num", w: 700 }, o));

  // The card: kicker, term, a 2px ink rule, the drawing, the HB pointer at the foot.
  function card(e, kicker, title) {
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "tcard", role: "img", "aria-label": `${title || e.term}: ${kicker}` });
    rect(svg, 0, 0, W, H, C.bg);
    t(svg, L, 44, kicker, { s: 14, w: 700, c: C.dim, up: true, ls: ".12em" });
    const ti = title || shortTerm(e.term);
    t(svg, L, 84, ti, { s: ti.length > 26 ? 26 : 32, w: 800 });
    ln(svg, L, 104, R, 104, C.ink, 2);
    ln(svg, L, 548, R, 548, C.ink, 1);
    t(svg, L, 576, hbPointer(e), { s: 14, w: 600, c: C.dim });
    return svg;
  }
  const shortTerm = s => s.replace(/ \(MrNotAdvice definition\)/, "").replace(/ \(1 Standard Deviation\)/, "").replace("Profit Drawdown Rule / The 50% Drawdown Rule", "The 50% Drawdown Rule");
  const hbPointer = e => e.hbCh == null ? "HB Chapter 1, Principle #2" : e.hbCh === 0 ? `HB Preface · ${e.hbTitle}` : `HB Chapter ${e.hbCh} · ${e.hbTitle}`;

  // --------------------------------------------------------------- candles
  // A chart area: candles [o, h, l, c] on a 0 to 100 price scale.
  function chart(p, data, o = {}) {
    const live = data.filter(Boolean), pad = (Math.max(...live.map(d => d[1])) - Math.min(...live.map(d => d[2]))) * .1 || 5;
    const x0 = o.x0 ?? L + 6, x1 = o.x1 ?? 470, y0 = o.y0 ?? 130, y1 = o.y1 ?? 520;
    const lo = o.lo ?? Math.min(...live.map(d => d[2])) - pad, hi = o.hi ?? Math.max(...live.map(d => d[1])) + pad;
    const n = o.slots || data.length, step = (x1 - x0) / n, bw = Math.min(30, step * .62);
    const X = i => x0 + step * (i + .5), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
    if (o.pre) o.pre(X, Y);
    data.forEach((d, i) => {
      if (!d) return;
      const [op, h, l, c] = d, up = c >= op, mk = (o.mark || {})[i];
      const fill = mk === "grey" ? C.band : up ? C.up : C.dn, edge = mk === "grey" ? C.grey : up ? C.upE : C.dnE;
      ln(p, X(i), Y(h), X(i), Y(l), mk === "grey" ? C.grey : up ? C.upE : C.dnE, 1.5);
      rect(p, X(i) - bw / 2, Y(Math.max(op, c)), bw, Math.max(2, Math.abs(Y(op) - Y(c))), fill, mk === "hl" ? C.ink : edge, mk === "hl" ? 3 : 1.5);
    });
    return { X, Y, step, bw };
  }
  // An HB level: orange dashed line to the axis, a tag on the right.
  const level = (p, y, x0, label, o = {}) => {
    const x1 = o.x1 ?? 470;
    ln(p, x0, y, x1, y, o.c || C.lvl, 2.5, "8 6");
    const w = Math.max(64, label.length * 9 + 18);
    rect(p, x1 + 4, y - 14, w, 28, o.tag || C.tag);
    t(p, x1 + 4 + w / 2, y + 6, label, { s: 14, w: 800, a: "middle", c: o.tagInk || C.ink, up: true, ls: ".04em" });
  };
  // A callout: label, a black leader that runs flat then angles to the point.
  const call = (p, tx, ty, px, py, label, o = {}) => {
    const s = o.s || 17, lines = label.split("\n");
    const tw = lines.reduce((m, x) => Math.max(m, x.length), 0) * s * .56;
    t(p, tx, ty, label, { s, w: 600, c: o.c || C.ink });
    const toLeft = px < tx, ly = ty - s * .35 + (py > ty && lines.length > 1 ? s * 1.25 * (lines.length - 1) : 0);
    const lx = toLeft ? tx - 6 : tx + tw + 6, kx = toLeft ? lx - 16 : lx + 16;
    path(p, `M${lx} ${ly} L${kx} ${ly} L${px} ${py}`, o.c || C.ink, 1.6);
    head(p, px, py, Math.atan2(py - ly, px - kx) * 180 / Math.PI, o.c || C.ink, 9);
  };

  // Series, Stock XYZ, illustrative. LCD: a downtrend, the Trigger Candle at the low, the Confirmation closes above its high.
  const LCD = [[86, 88, 78, 80], [80, 83, 71, 73], [73, 75, 64, 66], [66, 69, 57, 60], [60, 62, 50, 53], [53, 57, 41, 46], [47, 61, 45, 59], [59, 66, 57, 64]];
  const mirror = s => s.map(d => d && [100 - d[0], 100 - d[2], 100 - d[1], 100 - d[3]]);
  const HCD = mirror(LCD);
  // A range with clear swing highs and lows, then today's candle (last).
  const RANGE = [[40, 46, 36, 44], [44, 58, 43, 56], [56, 72, 54, 70], [70, 76, 61, 63], [63, 65, 50, 52], [52, 54, 34, 37], [37, 45, 30, 43], [43, 52, 41, 50], [50, 56, 47, 54]];

  // ------------------------------------------------------------- builders
  // Rows of label and verdict, for checklists. rows: [label, ok|no|null, note]
  function checklist(g, rows, y = 150, o = {}) {
    const rh = o.rh || 58;
    rows.forEach(([lab, st, note], k) => {
      const yy = y + k * rh;
      ln(g, L, yy + rh - 14, R, yy + rh - 14, C.line, 1);
      t(g, L + 52, yy + 20, lab, { s: o.s || 21, w: 700 });
      if (note) t(g, L + 52, yy + 40, note, { s: 15, w: 500, c: C.dim });
      if (st === "ok") tick(g, L + 16, yy + 14, 12, C.ink);
      else if (st === "no") cross(g, L + 16, yy + 14, 10);
      else rect(g, L + 4, yy + 2, 24, 24, null, C.ink, 2);
    });
  }
  // Three position sizes, bars to scale (Lotto 1%, Macro 2%, Core 4%), one in red.
  function sizes(e, hl, kicker = "Three trade types, three maximums") {
    const g = card(e, kicker, shortTerm(e.term));
    const T = [["Lotto", 1, "news or event\nAll-or-None\nnot technicals"], ["Macro", 2, "over 90 days\n50% hard stop\n1–2 a year at most"], ["Core", 4, "the standard\nmeets Absolute Gain,\nAbsolute Loss and R"]];
    const base = 380, U = 42;
    T.forEach(([n, v, note], k) => {
      const x = L + 20 + k * 178, on = n === hl;
      rect(g, x, base - v * U, 120, v * U, on ? C.red : C.band, on ? null : C.grey, 1.5);
      num(g, x, base - v * U - 14, `${v}%`, { s: 44, c: on ? C.red : C.ink, f: "big" });
      t(g, x, base + 34, n, { s: 22, w: 800, c: on ? C.red : C.ink });
      t(g, x, base + 60, note, { s: 15, w: 500, c: on ? C.ink : C.dim, lh: 19 });
    });
    t(g, L, 140, "maximum position size", { s: 15, w: 700, c: C.dim, up: true });
    return g;
  }
  // Tier 1, the gate; Tier 2, the weather report.
  function tiers(e, hl, kicker = "Two tiers, two jobs") {
    const g = card(e, kicker, shortTerm(e.term));
    const on1 = hl !== 2, on2 = hl !== 1;
    t(g, L, 148, "Tier 1 · the gate", { s: 22, w: 800, c: on1 ? C.red : C.dim });
    t(g, L, 174, "go or no go", { s: 16, w: 600, c: C.dim });
    ["price discovery levels", "R-value", "Absolute Gain and Loss"].forEach((x, k) => { rect(g, L, 196 + k * 40, 250, 30, on1 ? "#fff" : C.band, on1 ? C.ink : C.grey, 2); t(g, L + 12, 217 + k * 40, x, { s: 16, w: 600, c: on1 ? C.ink : C.dim }); });
    t(g, L, 344, "Does not work: no trade.", { s: 17, w: 700, c: on1 ? C.ink : C.dim });
    const x2 = 320;
    t(g, x2, 148, "Tier 2 · the weather", { s: 22, w: 800, c: on2 ? C.red : C.dim });
    t(g, x2, 174, "never disqualifies", { s: 16, w: 600, c: C.dim });
    ["seasonality", "institutional buying", "broader momentum"].forEach((x, k) => { t(g, x2, 216 + k * 40, x, { s: 16, w: 600, c: on2 ? C.ink : C.dim }); ln(g, x2, 226 + k * 40, R, 226 + k * 40, C.line, 1, "4 4"); });
    t(g, x2, 344, "Wind in your face,\nor at your back.", { s: 17, w: 700, c: on2 ? C.ink : C.dim });
    ln(g, 300, 136, 300, 360, C.ink, 2);
    t(g, L, 420, wrap(hl === 2 ? "Tier 2 tells you whether conditions are favorable. It never turns a no into a yes." : "Tier 1 numbers first, no exceptions, no feelings.", R - L, 20), { s: 20, w: 600, lh: 26 });
    return g;
  }
  // A month, Monday to Friday, five weeks; days marked by a function.
  function month(g, y0, mark) {
    const cw = 100, rh = 52;
    ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, c) => t(g, L + c * (cw + 6) + 8, y0, d, { s: 13, w: 700, c: C.dim, up: true }));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const x = L + c * (cw + 6), y = y0 + 12 + r * (rh + 6), m = mark(r, c) || {};
      rect(g, x, y, cw, rh, m.fill || "#fff", m.stroke || C.line, m.stroke ? 2.5 : 1, m.dash);
      if (m.label) t(g, x + 8, y + 22, m.label, { s: 13, w: 800, c: m.ink || C.ink, up: true });
      if (m.cross) cross(g, x + cw - 18, y + rh - 18, 7, C.red, 3);
    }
  }
  // A labelled sequence of steps across the card.
  function steps(g, items, y, o = {}) {
    const n = items.length, gap = 14, w = (R - L - gap * (n - 1)) / n;
    items.forEach(([head1, body, on], k) => {
      const x = L + k * (w + gap);
      rect(g, x, y, w, o.h || 130, on ? C.ink : "#fff", C.ink, 2);
      num(g, x + 12, y + 34, String(k + 1), { s: 28, c: on ? C.red : C.red });
      t(g, x + 12, y + 64, wrap(head1, w - 20, 17), { s: 17, w: 800, c: on ? "#fff" : C.ink, lh: 21 });
      if (body) t(g, x + 12, y + (o.bodyY || 106), wrap(body, w - 20, 14), { s: 14, w: 500, c: on ? "#ddd" : C.dim, lh: 18 });
      if (k < n - 1) head(g, x + w + gap - 1, y + (o.h || 130) / 2, 0, C.red, 10);
    });
  }

  // ------------------------------------------------------------------ cards
  const K = {};
  const add = (term, versions) => { K[term] = versions; };

  // ---- Rule 1 PROTECT CAPITAL
  add("Rule 1 PROTECT CAPITAL", {
    B: ["One filter", e => {
      const g = card(e, "Everything passes one filter", "PROTECT CAPITAL");
      ["every micro-decision", "every trade", "every step of the process"].forEach((x, k) => { t(g, L, 160 + k * 46, x, { s: 20, w: 600 }); arrow(g, 290, 154 + k * 46, 340, 230, C.dim, 1.6); });
      path(g, "M340 150 L560 150 L470 300 L430 300 Z", C.ink, 2.5, "#fff");
      t(g, 450, 196, "does this\naction PROTECT\nCAPITAL?", { s: 16, w: 800, a: "middle", lh: 20 });
      arrow(g, 450, 300, 450, 370, C.ink, 3);
      t(g, 450, 404, "yes: proceed", { s: 22, w: 800, a: "middle" });
      arrow(g, 395, 270, 250, 400, C.red, 3);
      t(g, L, 440, "no: you do not proceed", { s: 22, w: 800, c: C.red });
      t(g, L, 500, "Rule 1, the #1 Rule of Trading", { s: 17, w: 600, c: C.dim });
      return g; }],
    C: ["The question first", e => {
      const g = card(e, "Ask it before anything else", "PROTECT CAPITAL");
      t(g, 300, 196, "Does this action", { s: 30, w: 700, a: "middle" });
      t(g, 300, 252, "PROTECT CAPITAL?", { s: 46, w: 900, a: "middle", c: C.red });
      ln(g, 300, 282, 300, 320, C.ink, 2); ln(g, 150, 320, 450, 320, C.ink, 2); arrow(g, 150, 320, 150, 360); arrow(g, 450, 320, 450, 360);
      big(g, 150, 440, "YES", 80, C.ink, "middle"); t(g, 150, 478, "proceed", { s: 20, w: 600, a: "middle" });
      big(g, 450, 440, "NO", 80, C.red, "middle"); t(g, 450, 478, "do not proceed", { s: 20, w: 600, a: "middle" });
      return g; }],
  });

  // ---- Rule 2 Statistical Probability
  add("Rule 2 Statistical Probability", {
    B: ["The order", e => {
      const g = card(e, "Numbers before feelings", "Rule 2 · Statistical Probability");
      steps(g, [["Tier 1 numbers", "the mathematical probability assessment", true], ["Pass?", "no exceptions"], ["Then the trade", "odds in your favor"]], 150, { h: 170, bodyY: 120 });
      cross(g, 90, 420, 14); t(g, 122, 428, "feelings", { s: 24, w: 700, c: C.dim });
      cross(g, 300, 420, 14); t(g, 332, 428, "exceptions", { s: 24, w: 700, c: C.dim });
      t(g, L, 494, "Fail Tier 1 and there is no trade.", { s: 20, w: 700 });
      return g; }],
    C: ["Odds in your favor", e => {
      const g = card(e, "Put the odds in your favor", "Rule 2 · Statistical Probability");
      // a balance: the beam tips toward the side the numbers support
      ln(g, 300, 380, 300, 230, C.ink, 4); el("polygon", { points: "270,410 330,410 300,380", fill: C.ink }, g);
      ln(g, 140, 190, 460, 270, C.ink, 4);
      [[140, 190, "odds against"], [460, 270, "odds for"]].forEach(([x, y, lab], k) => { ln(g, x, y, x, y + 50, C.ink, 1.5); rect(g, x - 70, y + 50, 140, 14, k ? C.red : C.band); t(g, x, y + 96, lab, { s: 18, w: 700, a: "middle", c: k ? C.red : C.dim }); });
      t(g, L, 470, "Every trade passes a mathematical\nprobability assessment before entry.", { s: 19, w: 600, lh: 25 });
      return g; }],
  });

  // ---- Rule 3 Catching Momentum
  add("Rule 3 Catching Momentum", {
    B: ["On the chart", e => {
      const g = card(e, "Wait for the train to leave the station", "Rule 3 · Catching Momentum");
      const d = [[38, 44, 34, 42], [42, 50, 40, 47], [47, 55, 45, 53], [53, 59, 50, 52], [52, 60, 49, 57], [57, 72, 56, 70], [70, 78, 68, 76]];
      const c = chart(g, d, { y0: 140, y1: 500, mark: { 5: "hl" } });
      level(g, c.Y(61), c.X(0), "Level");
      call(g, 120, 200, c.X(4), c.Y(60.5), "wick only:\nnot yet", { s: 16 });
      call(g, 330, 168, c.X(5) + 4, c.Y(70), "daily close\nbeyond: confirmed", { s: 16 });
      return g; }],
    C: ["Before and after the close", e => {
      const g = card(e, "Confirmation is a daily close", "Rule 3 · Catching Momentum");
      rect(g, L, 140, 250, 300, "#fff", C.line, 1.5); rect(g, 314, 140, 250, 300, "#fff", C.ink, 2.5);
      t(g, L + 16, 176, "Before the close", { s: 20, w: 800 }); t(g, 330, 176, "Daily close beyond", { s: 20, w: 800, c: C.red });
      t(g, L + 16, 214, wrap("price pokes through the level during the day", 220, 17), { s: 17, w: 500, c: C.dim, lh: 22 });
      t(g, 330, 214, wrap("price closes beyond the price discovery level", 220, 17), { s: 17, w: 500, lh: 22 });
      big(g, L + 16, 400, "WAIT", 76, C.ink); big(g, 330, 400, "CONFIRMED", 54, C.red);
      t(g, L, 494, "The only valid confirmation before you risk capital.", { s: 18, w: 600 });
      return g; }],
  });

  // ---- Rule 4 Price Discovery
  add("Rule 4 Price Discovery", {
    B: ["On the chart", e => {
      const g = card(e, "Where the game is played", "Rule 4 · Price Discovery");
      const c = chart(g, RANGE, { y0: 140, y1: 500, x1: 440 });
      level(g, c.Y(76), c.X(3), "ends here", { x1: 440 }); level(g, c.Y(30), c.X(6), "ends here", { x1: 440 });
      call(g, 70, 200, c.X(3), c.Y(76) + 2, "bots and algos\npay attention", { s: 16 });
      call(g, 60, 535, c.X(6) - 4, c.Y(30) + 4, "entry and stop anchored here", { s: 16 });
      return g; }],
    C: ["Three things meet at the level", e => {
      const g = card(e, "Where price discovery ends", "Rule 4 · Price Discovery");
      ln(g, L, 330, R, 330, C.lvl, 4, "10 7");
      t(g, R, 360, "where price discovery ended", { s: 16, w: 700, a: "end", c: C.dim, up: true });
      [["bots and algos", "pay attention"], ["volume", "most likely to come in"], ["entry and stop", "anchored"]].forEach(([a, b], k) => {
        const x = 120 + k * 180; t(g, x, 172, a, { s: 20, w: 800, a: "middle" }); t(g, x, 198, b, { s: 15, w: 500, a: "middle", c: C.dim }); arrow(g, x, 214, x, 318, C.ink, 2.5); });
      t(g, L, 440, "Where price discovery ends\nis where the game is played.", { s: 24, w: 800, lh: 30 });
      return g; }],
  });

  // ---- Rule 5 Reading Charts Backwards
  add("Rule 5 Reading Charts Backwards", {
    B: ["On the chart", e => {
      const g = card(e, "Start at the most recent candle", "Rule 5 · Reading Charts Backwards");
      const d = [[50, 56, 46, 54], [54, 60, 48, 50], [50, 52, 40, 44], [44, 50, 42, 48], [48, 58, 46, 56], [56, 62, 52, 54], [54, 58, 44, 47], [47, 55, 45, 53], [53, 64, 51, 62], [62, 66, 56, 58], [58, 63, 54, 61]];
      const mk = { 0: "grey", 1: "grey", 2: "grey", 3: "grey", 10: "hl" };
      const c = chart(g, d, { y0: 170, y1: 470, x1: 560, mark: mk });
      rect(g, c.X(4) - c.step / 2, 150, c.X(10) - c.X(4) + c.step, 340, null, C.ink, 1.5, "6 5");
      t(g, c.X(4) - c.step / 2 + 6, 142, "60 to 90 days of lookback", { s: 15, w: 800, up: true });
      arrow(g, c.X(10), 512, c.X(4) - 10, 512, C.red, 3);
      t(g, c.X(10), 536, "start here", { s: 14, w: 700, a: "end", c: C.red });
      t(g, L, 140, "older:\nmore bias", { s: 14, w: 700, c: C.dim, lh: 17 });
      return g; }],
    C: ["Weight by distance", e => {
      const g = card(e, "The older the data, the less it predicts", "Rule 5 · Reading Charts Backwards");
      for (let k = 0; k < 12; k++) { const x = R - 20 - k * 42, h = Math.max(14, 250 - k * 22), on = k < 8; rect(g, x, 420 - h, 30, h, on ? (k === 0 ? C.red : C.ink) : C.band, on ? null : C.grey, 1); }
      t(g, R - 5, 450, "now", { s: 16, w: 800, a: "end", c: C.red });
      t(g, L, 450, "older", { s: 16, w: 800, c: C.dim });
      arrow(g, R - 40, 470, 280, 470, C.ink, 2);
      t(g, L, 504, wrap("Read right to left. The history closest to where price is now is the only history that matters.", R - L, 17), { s: 17, w: 600, lh: 22 });
      return g; }],
  });

  // ---- 1SD
  add("1SD Calculation (1 Standard Deviation)", {
    B: ["On the chart", e => {
      const g = card(e, "The expected move, two months out", "1SD Calculation");
      const d = [[38, 50, 34, 46], [46, 52, 40, 44], [44, 52, 42, 50], [50, 58, 46, 55], [55, 58, 48, 51]];
      const c = chart(g, d, { x1: 250, slots: 5, y0: 150, y1: 470, lo: 10, hi: 90 });
      const x0 = c.X(4), y = c.Y(51);
      path(g, `M${x0} ${y} L470 ${c.Y(82)} L470 ${c.Y(20)} Z`, "none", 0, C.band);
      ln(g, x0, y, 470, c.Y(82), C.ink, 2, "6 5"); ln(g, x0, y, 470, c.Y(20), C.ink, 2, "6 5");
      level(g, c.Y(82), 470, "+1SD", { x1: 470 }); level(g, c.Y(20), 470, "−1SD", { x1: 470 });
      t(g, 360, c.Y(51) + 6, "about two months", { s: 15, w: 700, a: "middle", c: C.dim });
      t(g, L, 510, "From the stock price and implied volatility.", { s: 17, w: 600 });
      return g; }],
    C: ["Inputs to uses", e => {
      const g = card(e, "What goes in, what it is for", "1SD Calculation");
      [["stock price", 170], ["implied volatility", 250]].forEach(([x, y]) => { rect(g, L, y - 30, 180, 50, "#fff", C.ink, 2); t(g, L + 90, y + 2, x, { s: 17, w: 700, a: "middle" }); arrow(g, L + 182, y - 5, 270, 215, C.ink, 2); });
      rect(g, 272, 180, 90, 70, C.ink); num(g, 317, 228, "1SD", { s: 30, a: "middle", c: "#fff" });
      [["the profit target", 170], ["room for the trade\nto work", 260]].forEach(([x, y]) => { arrow(g, 364, 215, 400, y - 6, C.red, 2); t(g, 408, y, x, { s: 17, w: 700, lh: 21 }); });
      rect(g, L, 360, R - L, 120, C.band);
      t(g, L + 16, 394, "Calibrated for the standard two-month structure.", { s: 17, w: 800 });
      t(g, L + 16, 424, wrap("Not for shorter or longer-dated contracts without recalibration.", R - L - 32, 17), { s: 17, w: 500, lh: 22 });
      return g; }],
  });

  // ---- 1Up / 2Up
  add("1Up / 2Up / 1Down / 2Down", {
    B: ["On the chart", e => {
      const g = card(e, "Walk out from today's candle", "1Up / 2Up / 1Down / 2Down");
      const d = [[50, 82, 48, 78], [78, 80, 60, 62], [62, 66, 54, 64], [64, 70, 60, 68], [68, 69, 52, 54], [54, 58, 30, 34], [42, 50, 41, 47], [47, 48, 40, 43], [43, 50, 42, 48], [48, 52, 45, 50]];
      const c = chart(g, d, { y0: 130, y1: 520, x1: 440, mark: { 9: "hl" } });
      level(g, c.Y(82), c.X(0), "2Up", { x1: 440 }); level(g, c.Y(70), c.X(3), "1Up", { x1: 440 });
      level(g, c.Y(40), c.X(7), "1Down", { x1: 440 }); level(g, c.Y(30), c.X(5), "2Down", { x1: 440 });
      t(g, c.X(9), c.Y(52) - 14, "today", { s: 14, w: 800, a: "middle", c: C.red, up: true });
      return g; }],
    C: ["The ladder", e => {
      const g = card(e, "Entry candidates and targets", "1Up / 2Up / 1Down / 2Down");
      const rows = [["2Up", "momentum target", C.ink], ["1Up", "entry candidate", C.red], ["price now", "", C.dim], ["1Down", "entry candidate", C.red], ["2Down", "momentum target", C.ink]];
      rows.forEach(([a, b, col], k) => { const y = 150 + k * 66; ln(g, L, y + 20, 300, y + 20, k === 2 ? C.ink : C.lvl, k === 2 ? 2 : 3, k === 2 ? null : "8 6"); num(g, 320, y + 28, a, { s: 30, c: col === C.dim ? C.ink : col }); t(g, 430, y + 26, b, { s: 16, w: 600, c: C.dim }); });
      t(g, L, 500, wrap("At least 4% of open road, free of Speedbumps, between the Entry Level and the target.", R - L, 17), { s: 17, w: 700, lh: 22 });
      return g; }],
  });

  // ---- Absolute Gain
  add("Absolute Gain", {
    B: ["Worked check", e => {
      const g = card(e, "The minimum the contract must produce", "Absolute Gain");
      const x0 = L + 30, U = 7.4;
      ln(g, x0, 470, x0, 150, C.ink, 2);
      [[0, "entry price"], [40, "+40%"]].forEach(([v, lab]) => { const y = 470 - v * U * .8; ln(g, x0 - 8, y, R, y, v ? C.red : C.ink, v ? 3 : 1.5, v ? "10 6" : null); t(g, R, y - 10, lab, { s: v ? 22 : 16, w: 800, a: "end", c: v ? C.red : C.dim, f: v ? "num" : "ui" }); });
      [[26, "below 40%", false], [48, "40% or more", true]].forEach(([v, lab, ok], k) => { const x = 140 + k * 190, y = 470 - v * U * .8; rect(g, x, y, 110, 470 - y, ok ? C.ink : C.band, ok ? null : C.grey, 1.5); t(g, x + 55, 500, lab, { s: 16, w: 700, a: "middle" }); if (ok) tick(g, x + 55, y - 26, 14, C.ink); else cross(g, x + 55, y - 26, 12); });
      t(g, L, 140, "theoretical profit at the target", { s: 14, w: 700, c: C.dim, up: true });
      return g; }],
    C: ["Gain against loss", e => {
      const g = card(e, "Both limits on one contract", "Absolute Gain");
      const y0 = 320; ln(g, L, y0, R, y0, C.ink, 2); t(g, L, y0 - 12, "entry", { s: 15, w: 700, c: C.dim, up: true });
      rect(g, 180, y0 - 160, 120, 160, C.red); num(g, 240, y0 - 176, "40%", { s: 44, a: "middle", c: C.red, f: "big" }); t(g, 240, y0 + 30, "Absolute Gain", { s: 17, w: 800, a: "middle" }); t(g, 240, y0 + 52, "minimum", { s: 15, w: 600, a: "middle", c: C.dim });
      rect(g, 340, y0, 120, 100, C.band, C.grey, 1.5); num(g, 400, y0 + 140, "25%", { s: 44, a: "middle", f: "big" }); t(g, 400, y0 + 166, "Absolute Loss, maximum", { s: 15, w: 600, a: "middle", c: C.dim });
      t(g, L, 160, "valid only if", { s: 15, w: 700, c: C.dim, up: true });
      return g; }],
  });

  // ---- Absolute Loss
  add("Absolute Loss", {
    B: ["Worked check", e => {
      const g = card(e, "If the stop is triggered", "Absolute Loss");
      const x0 = L + 30, U = 10, top = 170;
      ln(g, x0, top - 10, x0, 500, C.ink, 2);
      ln(g, x0, top, R, top, C.ink, 1.5); t(g, R, top - 10, "entry price", { s: 16, w: 800, a: "end", c: C.dim });
      [[20, "average below 20%", C.ink, "4 4"], [25, "−25% maximum", C.red, "10 6"]].forEach(([v, lab, col, dash]) => { const y = top + v * U; ln(g, x0 - 8, y, R, y, col, 3, dash); t(g, R, y - 10, lab, { s: 17, w: 800, a: "end", c: col }); });
      rect(g, 110, top, 90, 17 * U, C.band, C.grey, 1.5); tick(g, 155, top + 17 * U - 26, 12); t(g, 155, top + 40, "inside", { s: 16, w: 700, a: "middle" });
      rect(g, 230, top, 90, 29 * U, C.band, C.grey, 1.5); cross(g, 275, top + 29 * U - 24, 11); t(g, 275, top + 40, "past 25%", { s: 16, w: 700, a: "middle" });
      return g; }],
    C: ["A meter", e => {
      const g = card(e, "Estimated loss on the contract", "Absolute Loss");
      const x0 = L, x1 = R, y = 280, k = (x1 - x0) / 40;
      rect(g, x0, y, 20 * k, 40, C.band); rect(g, x0 + 20 * k, y, 5 * k, 40, "#e8c9c6"); rect(g, x0 + 25 * k, y, 15 * k, 40, C.red);
      [0, 20, 25, 40].forEach(v => { ln(g, x0 + v * k, y + 40, x0 + v * k, y + 54, C.ink, 2); if (v < 40) num(g, x0 + v * k, y + 80, `${v}%`, { s: 26, a: v ? "middle" : "start" }); });
      t(g, x0 + 10 * k, y - 16, "average", { s: 16, w: 700, a: "middle" });
      t(g, x0 + 22.5 * k, y - 16, "max", { s: 16, w: 800, a: "middle", c: C.red });
      t(g, x0 + 32 * k, y - 16, "no trade", { s: 16, w: 800, a: "middle", c: C.red });
      t(g, L, 460, wrap("The maximum estimated loss on the option contract if the stop is triggered.", R - L, 18), { s: 18, w: 600, lh: 24 });
      return g; }],
  });

  // ---- Battlelines
  add("Battlelines", {
    B: ["On the chart", e => {
      const g = card(e, "Above and below the current price", "Battlelines");
      const c = chart(g, RANGE, { y0: 140, y1: 500, x1: 440, mark: { 8: "hl" } });
      level(g, c.Y(76), c.X(3), "Battleline", { x1: 440 }); level(g, c.Y(30), c.X(6), "Battleline", { x1: 440 });
      call(g, 80, 190, c.X(3), c.Y(76) + 2, "previous price\ndiscovery ended", { s: 16 });
      t(g, L, 530, "The entry and stop boundaries for every trade.", { s: 16, w: 700 });
      return g; }],
    C: ["Two boundaries", e => {
      const g = card(e, "Every trade sits between two lines", "Battlelines");
      [[190, "entry or stop boundary"], [430, "entry or stop boundary"]].forEach(([y, lab]) => { ln(g, L, y, R, y, C.lvl, 5, "12 8"); t(g, L, y - 14, lab, { s: 15, w: 800, up: true }); });
      dot(g, 300, 310, 14, C.red); t(g, 300, 352, "current price", { s: 17, w: 700, a: "middle" });
      arrow(g, 300, 290, 300, 206, C.dim, 2, "5 5"); arrow(g, 300, 330, 300, 414, C.dim, 2, "5 5");
      t(g, L, 494, "Where previous price discovery has ended.", { s: 19, w: 700 });
      return g; }],
  });

  // ---- Battlezone Rules
  add("Battlezone Rules", {
    B: ["On the chart", e => {
      const g = card(e, "Through the line, then to the middle", "Battlezone Rules");
      const d = [[30, 36, 28, 34], [34, 40, 32, 38], [38, 44, 36, 42], [42, 52, 41, 50], [50, 60, 48, 58], [58, 66, 56, 64]];
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, slots: 7, lo: 20, hi: 90, pre: (X, Y) => rect(g, L + 6, Y(84), 440 - L - 6, Y(46) - Y(84), C.band) });
      level(g, c.Y(84), L + 6, "Battleline", { x1: 440 }); level(g, c.Y(46), L + 6, "Battleline", { x1: 440 });
      ln(g, L + 6, c.Y(65), 440, c.Y(65), C.ink, 1.5, "3 5"); t(g, 440, c.Y(65) - 8, "middle", { s: 14, w: 800, a: "end", up: true });
      call(g, 120, 200, c.X(3) + 6, c.Y(47), "breaks through", { s: 16 });
      arrow(g, c.X(5) + 20, c.Y(60), c.X(6), c.Y(65) - 4, C.red, 3);
      return g; }],
    C: ["Edges, never the middle", e => {
      const g = card(e, "Where trades are taken", "Battlezone Rules");
      rect(g, L, 160, R - L, 300, C.band);
      ln(g, L, 160, R, 160, C.lvl, 5, "12 8"); ln(g, L, 460, R, 460, C.lvl, 5, "12 8");
      ln(g, 300, 310, R, 310, C.ink, 1.5, "3 5");
      tick(g, 80, 190, 14); t(g, 108, 198, "edge: trade", { s: 20, w: 800 });
      tick(g, 80, 430, 14); t(g, 108, 438, "edge: trade", { s: 20, w: 800 });
      cross(g, 80, 310, 12); t(g, 108, 318, "middle: never", { s: 20, w: 800, c: C.red });
      t(g, R - 6, 296, "reversion to the mean", { s: 15, w: 600, a: "end", c: C.dim });
      return g; }],
  });

  // ---- Battlezones
  add("Battlezones", {
    B: ["On the chart", e => {
      const g = card(e, "Price moves from zone to zone", "Battlezones");
      const d = [[20, 26, 18, 24], [24, 30, 22, 28], [28, 34, 25, 27], [27, 42, 26, 40], [40, 48, 38, 46], [46, 50, 40, 43], [43, 47, 39, 45], [45, 62, 44, 60], [60, 68, 58, 66]];
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, lo: 14, hi: 76, pre: (X, Y) => [[34, 50], [50, 70]].forEach(([a, b], k) => rect(g, L + 6, Y(b), 440 - L - 6, Y(a) - Y(b), k ? "#f0dcd8" : C.band)) });
      [34, 50, 70].forEach(v => level(g, c.Y(v), L + 6, "Battleline", { x1: 440 }));
      t(g, L + 14, c.Y(43), "zone", { s: 15, w: 800, up: true, c: C.dim }); t(g, L + 14, c.Y(62), "zone", { s: 15, w: 800, up: true, c: C.red });
      return g; }],
    C: ["Floors of a building", e => {
      const g = card(e, "Two Battlelines enclose a zone", "Battlezones");
      [0, 1, 2].forEach(k => { const y = 150 + k * 110; rect(g, 150, y, 300, 110, k === 1 ? "#fff" : C.band, null); });
      [150, 260, 370, 480].forEach(y => ln(g, 120, y, 480, y, C.lvl, 4, "10 7"));
      t(g, 300, 322, "a Battlezone", { s: 22, w: 800, a: "middle", c: C.red });
      path(g, "M520 450 C 560 400, 560 350, 520 320 C 490 300, 500 250, 530 210", C.ink, 2.5); head(g, 530, 210, -60, C.ink, 12);
      t(g, L, 210, "each\nzone\nbehaves\nits own\nway", { s: 15, w: 700, c: C.dim, lh: 19 });
      t(g, 300, 528, "bot and algo programming", { s: 15, w: 600, a: "middle", c: C.dim });
      return g; }],
  });

  // ---- Binary Events
  add("Binary Events", {
    B: ["On the calendar", e => {
      const g = card(e, "Inside the trade thesis timeframe", "Binary Events");
      rect(g, L, 160, R - L, 44, C.band); t(g, L + 12, 189, "trade thesis timeframe", { s: 16, w: 800, up: true });
      [["earnings", 110], ["news, social media", 230], ["macro data", 350], ["FOMC", 450], ["holiday", 520]].forEach(([lab, x], k) => { ln(g, x, 204, x, 250 + (k % 2) * 60, C.ink, 1.5); dot(g, x, 204, 7, C.red); t(g, x, 274 + (k % 2) * 60, lab, { s: 15, w: 700, a: k > 2 ? "end" : "middle" }); });
      t(g, L, 430, "Outcomes cannot be predicted.", { s: 21, w: 800 });
      t(g, L, 464, wrap("Too much risk for the thesis: the trade is not taken.", R - L, 19), { s: 19, w: 600, lh: 24 });
      return g; }],
    C: ["Either way", e => {
      const g = card(e, "A known date, an unknown outcome", "Binary Events");
      dot(g, 140, 300, 12, C.ink); t(g, 140, 340, "the event", { s: 17, w: 700, a: "middle" });
      path(g, "M152 300 C 260 300, 280 180, 420 180", C.ink, 3); path(g, "M152 300 C 260 300, 280 420, 420 420", C.ink, 3);
      t(g, 440, 186, "?", { s: 60, w: 800, c: C.red }); t(g, 440, 440, "?", { s: 60, w: 800, c: C.red });
      t(g, L, 504, "Step 5 of the trade evaluation process.", { s: 18, w: 700 });
      return g; }],
  });

  // ---- Blackout Conditions
  add("Blackout Conditions", {
    B: ["On the calendar", e => {
      const g = card(e, "Days with no new trades", "Blackout Conditions");
      month(g, 140, (r, c) => {
        if (r === 2 && c >= 1 && c <= 3) return { fill: C.ink, label: c === 3 ? "FOMC" : "before", ink: "#fff" };
        if (r === 0 && c === 2) return { fill: C.band, stroke: C.red, label: "gap 1%+", dash: "5 4" };
        if (c === 4) return { fill: C.band, label: "Friday", ink: C.dim };
        return {};
      });
      t(g, L, 488, "FOMC and the 2 days before · pre-market gaps of 1% or more · generally not Fridays", { s: 13, w: 700, c: C.dim });
      return g; }],
    C: ["How the days add up", e => {
      const g = card(e, "Only 48% of calendar days are tradeable", "Blackout Conditions");
      const x0 = L, w = R - L, seg = [[48, C.red, "tradeable"], [52, C.band, "weekends, FOMC, gaps, Fridays"]];
      let x = x0; seg.forEach(([v, col, lab]) => { rect(g, x, 180, w * v / 100, 70, col); t(g, x + 10, 280, lab, { s: 15, w: 700 }); x += w * v / 100; });
      num(g, x0 + 10, 232, "48%", { s: 40, c: "#fff", f: "big" });
      [["24", "FOMC days and the 2 before, a year"], ["53", "average days with a 1%+ pre-market gap"]].forEach(([n, lab], k) => { num(g, L, 380 + k * 70, n, { s: 52, f: "big" }); t(g, L + 80, 368 + k * 70, wrap(lab, 400, 17), { s: 17, w: 600, lh: 21 }); });
      return g; }],
  });

  // ---- Break Level
  add("Break Level", {
    B: ["On the chart", e => {
      const g = card(e, "The level price must close beyond", "Break Level");
      const c = chart(g, LCD, { y0: 140, y1: 500, x1: 440, mark: { 6: "hl" } });
      level(g, c.Y(57), c.X(5), "Break", { x1: 440 });
      call(g, 60, 470, c.X(6) - 12, c.Y(52), "closes beyond:\nconfirmed", { s: 16 });
      return g; }],
    C: ["Two jobs", e => {
      const g = card(e, "One level, two jobs", "Break Level");
      ln(g, L, 250, R, 250, C.lvl, 5, "12 8"); t(g, R, 236, "Break Level", { s: 16, w: 800, a: "end", up: true });
      t(g, L, 320, "1  Confirmation", { s: 22, w: 800 }); t(g, L + 30, 348, "a close beyond it validates the setup", { s: 17, w: 500, c: C.dim });
      t(g, L, 410, "2  The 3rd Choice Stop", { s: 22, w: 800 }); t(g, L + 30, 438, "in the Stop Choice Checkoff", { s: 17, w: 500, c: C.dim });
      return g; }],
  });

  // ---- Confirmation Bias
  add("Confirmation Bias", {
    B: ["The echo chamber", e => {
      const g = card(e, "Agreement is not probability", "Confirmation Bias");
      el("circle", { cx: 300, cy: 320, r: 160, fill: C.band, stroke: C.ink, "stroke-width": 2 }, g);
      dot(g, 300, 320, 22, C.red); t(g, 300, 510, "your thesis, in the middle", { s: 16, w: 800, a: "middle" });
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 - Math.PI / 2, x = 300 + Math.cos(a) * 120, y = 320 + Math.sin(a) * 120; dot(g, x, y, 10, C.ink); arrow(g, x - Math.cos(a) * 14, y - Math.sin(a) * 14, 300 + Math.cos(a) * 32, 320 + Math.sin(a) * 32, C.ink, 1.5); }
      t(g, 300, 145, "only people who agree", { s: 15, w: 700, a: "middle", c: C.dim, up: true });
      return g; }],
    C: ["The filter", e => {
      const g = card(e, "What you want it to mean", "Confirmation Bias");
      ["chart", "news", "a post", "a friend"].forEach((x, k) => { t(g, L, 170 + k * 46, x, { s: 18, w: 700 }); arrow(g, 130, 164 + k * 46, 240, 240, C.dim, 1.5); });
      path(g, "M240 150 L380 150 L330 330 L290 330 Z", C.ink, 2.5, "#fff");
      t(g, 310, 200, "what I\nwant", { s: 15, w: 800, a: "middle", lh: 18 });
      arrow(g, 310, 330, 310, 390, C.red, 3);
      t(g, 310, 420, "\"it will go up\"", { s: 20, w: 800, a: "middle", c: C.red });
      t(g, L, 490, "Intellectually dishonest. The methodology\nis rooted in statistical significance.", { s: 17, w: 600, lh: 22 });
      return g; }],
  });

  // ---- LCD and HCD family
  const reversal = (e, bull, hl, kicker) => {
    const g = card(e, kicker, shortTerm(e.term));
    const S = bull ? LCD : HCD, mk = { 5: hl === "trigger" ? "hl" : null, 6: hl === "confirm" ? "hl" : null };
    const c = chart(g, S, { y0: 140, y1: 500, x1: 440, mark: mk });
    const tr = S[5], hi = bull ? tr[1] : tr[2];
    level(g, c.Y(hi), c.X(5), bull ? "Trigger high" : "Trigger low", { x1: 440 });
    if (bull) { call(g, 140, 470, c.X(5), c.Y(41) + 2, "Trigger Candle:\nthe low", { s: 16, c: hl === "trigger" ? C.red : C.ink }); call(g, 300, 170, c.X(6), c.Y(59) - 2, "Confirmation:\ncloses above", { s: 16, c: hl === "confirm" ? C.red : C.ink }); }
    else { call(g, 140, 170, c.X(5), c.Y(59) - 2, "Trigger Candle:\nthe high", { s: 16, c: hl === "trigger" ? C.red : C.ink }); call(g, 300, 470, c.X(6), c.Y(41) + 2, "Confirmation:\ncloses below", { s: 16, c: hl === "confirm" ? C.red : C.ink }); }
    arrow(g, c.X(7), 530, c.X(7), 508, C.red, 2); t(g, c.X(7) + 12, 532, "entry, next day", { s: 13, w: 800, up: true, c: C.red });
    return g;
  };
  const pairCandles = (g, hl) => {
    // Two panels: LCD (left) and HCD (right), Trigger and Confirmation only.
    const draw = (x, bull) => {
      const S = bull ? LCD : HCD, c = chart(g, [S[4], S[5], S[6]], { x0: x, x1: x + 230, y0: 170, y1: 430, mark: { 1: hl === "trigger" ? "hl" : null, 2: hl === "confirm" ? "hl" : null } });
      const v = bull ? S[5][1] : S[5][2]; ln(g, x + 10, c.Y(v), x + 230, c.Y(v), C.lvl, 2.5, "7 5");
      t(g, x + 115, 150, bull ? "LCD · bullish" : "HCD · bearish", { s: 18, w: 800, a: "middle" });
      t(g, x + 115, 470, bull ? "close above the\nTrigger's high" : "close below the\nTrigger's low", { s: 16, w: 600, a: "middle", lh: 20, c: hl === "confirm" ? C.red : C.ink });
    };
    draw(L, true); draw(320, false);
  };
  add("LCD (Low Close Doji)", {
    B: ["On the chart", e => reversal(e, true, null, "Bullish reversal, Daily Chart")],
    C: ["Three steps", e => { const g = card(e, "Bullish reversal", "LCD · Low Close Doji"); steps(g, [["Trigger Candle", "the low of the downtrend"], ["Confirmation Candle", "closes above the Trigger's high"], ["Entry", "the following trading day", true]], 160, { h: 220, bodyY: 130 }); t(g, L, 470, "On the Daily Chart.", { s: 19, w: 700 }); return g; }],
  });
  add("HCD (High Close Doji)", {
    B: ["On the chart", e => reversal(e, false, null, "Bearish reversal, Daily Chart")],
    C: ["Three steps", e => { const g = card(e, "Bearish reversal", "HCD · High Close Doji"); steps(g, [["Trigger Candle", "the high of the uptrend"], ["Confirmation Candle", "closes below the Trigger's low"], ["Entry", "the following trading day", true]], 160, { h: 220, bodyY: 130 }); t(g, L, 470, "On the Daily Chart.", { s: 19, w: 700 }); return g; }],
  });
  add("Trigger Candle", {
    B: ["On the chart", e => reversal(e, true, "trigger", "The candle that sets the level")],
    C: ["Both setups", e => { const g = card(e, "Where the trend's extreme prints", "Trigger Candle"); pairCandles(g, "trigger"); return g; }],
  });
  add("Confirmation Candle", {
    B: ["On the chart", e => reversal(e, true, "confirm", "The close that authorizes entry")],
    C: ["Both setups", e => { const g = card(e, "Beyond the Trigger Candle's range", "Confirmation Candle"); pairCandles(g, "confirm"); return g; }],
  });

  // ---- Sizes
  add("Core Trade", {
    B: ["Three sizes", e => sizes(e, "Core")],
    C: ["Meets all three", e => { const g = card(e, "The standard trade type", "Core Trade"); checklist(g, [["Absolute Gain", "ok", "minimum met"], ["Absolute Loss", "ok", "within the maximum"], ["R", "ok", "minimum met"]], 150, { rh: 70 }); big(g, L, 480, "4%", 90); t(g, L + 120, 466, "maximum\nposition size", { s: 18, w: 700, lh: 22 }); return g; }],
  });
  add("Lotto Trade", {
    B: ["Three sizes", e => sizes(e, "Lotto")],
    C: ["All-or-None", e => { const g = card(e, "News or event driven", "Lotto Trade");
      rect(g, L, 160, 240, 120, C.ink); t(g, L + 120, 230, "All-or-None", { s: 24, w: 800, a: "middle", c: "#fff" });
      t(g, 310, 190, "not based on", { s: 15, w: 700, c: C.dim, up: true }); ["technicals", "probability"].forEach((x, k) => { cross(g, 322, 222 + k * 40, 8, C.red, 3); t(g, 342, 230 + k * 40, x, { s: 19, w: 700 }); });
      big(g, L, 440, "1%", 110); t(g, L + 120, 420, "maximum\nposition size", { s: 18, w: 700, lh: 22 }); return g; }],
  });
  add("Macro Trade", {
    B: ["Three sizes", e => sizes(e, "Macro")],
    C: ["The numbers", e => { const g = card(e, "Longer-term, macro or fundamental", "Macro Trade");
      [["> 90", "days"], ["2%", "maximum position size"], ["50%", "hard stop"], ["1–2", "a year, at most"]].forEach(([n, lab], k) => { const x = L + (k % 2) * 270, y = 220 + Math.floor(k / 2) * 150; num(g, x, y, n, { s: 76, f: "big", c: k === 1 ? C.red : C.ink }); t(g, x, y + 32, lab, { s: 17, w: 700 }); });
      t(g, L, 500, "Taken rarely.", { s: 19, w: 700 }); return g; }],
  });

  // ---- DCA
  add("DCA (Dollar Cost Averaging)", {
    B: ["On the chart", e => {
      const g = card(e, "The stop triggers: the trade is closed", "DCA · Dollar Cost Averaging");
      const d = [[70, 74, 64, 66], [66, 68, 58, 60], [60, 62, 52, 54], [54, 56, 44, 46], [46, 48, 38, 40]];
      const c = chart(g, d, { y0: 150, y1: 480, x1: 400, slots: 6 });
      level(g, c.Y(50), c.X(0), "Stop", { x1: 400 });
      call(g, 440, 300, c.X(3) + 16, c.Y(45), "add more?", { s: 18 });
      cross(g, 545, 292, 12);
      t(g, L, 524, "Close. Period.", { s: 22, w: 800 });
      return g; }],
    C: ["Two paths", e => { const g = card(e, "A trade moves against you", "DCA · Dollar Cost Averaging");
      dot(g, 120, 300, 12); path(g, "M132 300 C 220 300, 240 200, 360 200", C.ink, 3); path(g, "M132 300 C 220 300, 240 400, 360 400", C.red, 3, "none", "8 6");
      t(g, 376, 206, "stop triggered:\nclose", { s: 20, w: 800, lh: 24 }); t(g, 376, 406, "add to lower\nthe cost basis", { s: 20, w: 800, c: C.dim, lh: 24 }); cross(g, 350, 452, 12);
      t(g, L, 504, "Never done.", { s: 22, w: 800, c: C.red }); return g; }],
  });

  // ---- Dirty trends (no current diagram: A to D)
  add("Dirty Downtrend / Dirty Uptrend", {
    A: ["On the chart", e => {
      const g = card(e, "Most, not all, of the requirements", "Dirty Downtrend / Uptrend");
      const d = [[86, 88, 78, 80], [80, 83, 71, 73], [73, 80, 70, 78], [78, 79, 62, 64], [64, 66, 50, 53], [53, 57, 41, 46], [47, 61, 45, 59], [59, 66, 57, 64]];
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, mark: { 2: "hl" } });
      level(g, c.Y(57), c.X(5), "Trigger high", { x1: 440 });
      call(g, 300, 190, c.X(2) + 8, c.Y(79), "breaks the clean\nstep down", { s: 16 });
      t(g, L, 530, "Still tradeable: size down at least 1%.", { s: 16, w: 700 });
      return g; }],
    B: ["The checklist", e => { const g = card(e, "A valid LCD or HCD, nearly", "Dirty Downtrend / Uptrend");
      checklist(g, [["requirement", "ok"], ["requirement", "ok"], ["requirement", "ok"], ["one not met", "no"]], 150, { rh: 60 });
      t(g, L, 440, "Still tradeable.", { s: 22, w: 800 }); t(g, L, 476, "Position size down at least 1%.", { s: 20, w: 700, c: C.red }); return g; }],
    C: ["Clean against dirty", e => { const g = card(e, "The size follows the setup", "Dirty Downtrend / Uptrend");
      [["clean", 4, C.ink], ["dirty", 3, C.red]].forEach(([lab, v, col], k) => { const x = 120 + k * 220; rect(g, x, 420 - v * 50, 130, v * 50, k ? C.red : C.band, k ? null : C.grey, 1.5); t(g, x + 65, 452, lab, { s: 20, w: 800, a: "middle", c: col }); });
      arrow(g, 260, 210, 330, 240, C.red, 3); t(g, 300, 196, "at least −1%", { s: 20, w: 800, a: "middle", c: C.red });
      t(g, L, 504, "Bar heights show the direction, not a size.", { s: 14, w: 600, c: C.dim }); return g; }],
  });

  // ---- Doji
  add("Doji Candle", {
    B: ["Anatomy", e => { const g = card(e, "Open and close nearly equal", "Doji Candle");
      const x = 200; ln(g, x, 160, x, 470, C.ink, 3); rect(g, x - 40, 306, 80, 10, C.dn, C.dnE, 2);
      call(g, 300, 180, x + 2, 170, "upper wick", { s: 17 }); call(g, 300, 300, x + 42, 308, "open", { s: 17 }); call(g, 300, 340, x + 42, 316, "close", { s: 17 }); call(g, 300, 460, x + 2, 460, "lower wick", { s: 17 });
      t(g, L, 524, "Traditionally: indecision at a price level.", { s: 17, w: 600 }); return g; }],
    C: ["The name, not the shape", e => { const g = card(e, "In LCD and HCD, \"Doji\" is a name", "Doji Candle");
      [[150, "a doji", [50, 70, 30, 51]], [420, "also fine", [60, 66, 28, 36]]].forEach(([x, lab, d]) => { const c = chart(g, [d], { x0: x - 60, x1: x + 60, y0: 170, y1: 400 }); t(g, x, 440, lab, { s: 18, w: 800, a: "middle" }); tick(g, x, 470, 12); });
      t(g, L, 524, wrap("The candle marks the trend's low or high; it does not have to be a doji.", R - L, 16), { s: 16, w: 600, lh: 20 }); return g; }],
  });

  // ---- Emotional Tolerance (no current diagram)
  add("Emotional Tolerance", {
    A: ["Built over time", e => { const g = card(e, "Built through small sizes and repetition", "Emotional Tolerance");
      for (let k = 0; k < 10; k++) { const x = L + 10 + k * 52, h = 30 + k * 26; rect(g, x, 470 - h, 36, h, k === 9 ? C.red : C.ink); }
      t(g, L, 504, "trades, repeated", { s: 15, w: 700, c: C.dim, up: true });
      t(g, L, 150, "capacity to absorb wins and losses", { s: 15, w: 700, c: C.dim, up: true }); return g; }],
    B: ["The loop", e => { const g = card(e, "How it is built", "Emotional Tolerance");
      el("circle", { cx: 300, cy: 310, r: 140, fill: "none", stroke: C.ink, "stroke-width": 3 }, g);
      [["small size", -90], ["a trade", 30], ["win or loss,\nsame method", 150]].forEach(([lab, a]) => { const r = a * Math.PI / 180, x = 300 + Math.cos(r) * 140, y = 310 + Math.sin(r) * 140; dot(g, x, y, 10, C.red); t(g, x + (a === 150 ? -20 : 20), y + (a === -90 ? -18 : 6), lab, { s: 17, w: 800, a: a === 150 ? "end" : "start", lh: 20 }); });
      head(g, 300 + Math.cos(-.3) * 140, 310 + Math.sin(-.3) * 140, 72, C.ink, 14);
      t(g, 300, 318, "repeat", { s: 24, w: 800, a: "middle" }); return g; }],
    C: ["Without deviating", e => { const g = card(e, "Emotion arrives, the method holds", "Emotional Tolerance");
      ln(g, L, 320, R, 320, C.ink, 4); t(g, L, 150, "the methodology: the black line", { s: 15, w: 800, up: true });
      path(g, "M36 260 C 100 200, 140 420, 220 380 S 320 200, 380 260 S 480 420, 564 300", C.red, 2.5, "none", "6 5");
      t(g, R, 470, "wins and losses", { s: 16, w: 700, a: "end", c: C.red }); return g; }],
  });

  // ---- Entry Level
  add("Entry Level", {
    B: ["On the chart", e => { const g = card(e, "Set at 1Up, adjusted on the morning", "Entry Level");
      const c = chart(g, [[40, 46, 36, 44], [44, 60, 42, 58], [58, 62, 48, 50], [50, 54, 44, 52], [52, 57, 49, 55]], { y0: 170, y1: 480, x1: 290, slots: 5 });
      level(g, c.Y(60), c.X(1), "1Up", { x1: 290 });
      t(g, L, 512, "Daily Chart: the plan", { s: 14, w: 800, up: true, c: C.dim });
      rect(g, 410, 160, 154, 330, "#fff", C.ink, 1.5, "5 4"); t(g, 487, 512, "the morning, 5 min", { s: 14, w: 800, a: "middle", up: true, c: C.dim });
      const m = chart(g, [[50, 62, 48, 60], [60, 61, 54, 56], [56, 59, 52, 57]], { x0: 418, x1: 556, y0: 220, y1: 470, lo: 40, hi: 70, mark: { 0: "hl" } });
      ln(g, 414, m.Y(62), 560, m.Y(62), C.red, 3); t(g, 487, m.Y(62) - 12, "first candle's high", { s: 14, w: 800, a: "middle", c: C.red });
      arrow(g, 362, c.Y(60), 404, m.Y(62), C.ink, 1.6, "4 4"); return g; }],
    C: ["Two steps", e => { const g = card(e, "From plan to fill", "Entry Level"); steps(g, [["Set at 1Up or 1Down", "from the Daily Chart, in the plan"], ["Adjust on the morning", "the first 5-minute candle's high or low", true]], 170, { h: 220, bodyY: 130 }); return g; }],
  });

  // ---- Financial Physics
  add("Financial Physics", {
    B: ["On the chart", e => { const g = card(e, "Price in motion stays in motion", "Financial Physics");
      const c = chart(g, [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47]], { y0: 170, y1: 480, x1: 280, slots: 3, lo: 20, hi: 80 });
      rect(g, L, 150, 244, 350, null, C.ink, 1.5, "6 5"); t(g, L + 8, 140, "at least three candles", { s: 14, w: 800, up: true });
      arrow(g, 300, c.Y(50), 530, c.Y(76), C.red, 3, "8 6"); t(g, 330, c.Y(36), "statistically\nlikely to continue", { s: 17, w: 700, lh: 21 }); return g; }],
    C: ["Rest and motion", e => { const g = card(e, "Unless acted upon by an outside force", "Financial Physics");
      ln(g, L, 300, 280, 300, C.ink, 2); dot(g, 158, 280, 20, C.ink); t(g, 158, 350, "at rest", { s: 20, w: 800, a: "middle" }); t(g, 158, 374, "stays at rest", { s: 16, a: "middle", c: C.dim });
      ln(g, 320, 300, R, 300, C.ink, 2); dot(g, 420, 280, 20, C.red); arrow(g, 450, 280, 540, 280, C.red, 3); t(g, 442, 350, "in motion", { s: 20, w: 800, a: "middle" }); t(g, 442, 374, "stays in motion", { s: 16, a: "middle", c: C.dim });
      t(g, L, 480, wrap("A three-candle trend is likely to continue or return to that trend.", R - L, 18), { s: 18, w: 600, lh: 24 }); return g; }],
  });

  // ---- IV
  add("Implied Volatility (IV)", {
    B: ["Wide or narrow", e => { const g = card(e, "The variance the market expects", "Implied Volatility");
      [[L + 20, "higher IV", 120], [320, "lower IV", 60]].forEach(([x, lab, h]) => { dot(g, x, 320, 8); path(g, `M${x} 320 L${x + 220} ${320 - h} L${x + 220} ${320 + h} Z`, C.ink, 2, C.band, "6 5"); t(g, x + 110, 480, lab, { s: 19, w: 800, a: "middle" }); });
      t(g, L, 150, "the 1SD move, over the contract's life", { s: 15, w: 700, c: C.dim, up: true }); return g; }],
    C: ["What it feeds", e => { const g = card(e, "Used to calculate", "Implied Volatility");
      rect(g, L, 240, 130, 70, C.ink); num(g, L + 65, 288, "IV", { s: 36, a: "middle", c: "#fff" });
      ["the 1SD move", "option price at the target", "option price at the stop"].forEach((x, k) => { arrow(g, L + 132, 275, 230, 190 + k * 85, C.ink, 2); t(g, 240, 196 + k * 85, x, { s: 19, w: 700 }); });
      t(g, L, 490, "Use the IV of the contract being traded,\nnot the monthly IV.", { s: 18, w: 800, c: C.red, lh: 23 }); return g; }],
  });

  // ---- Index Trends
  add("Index Trends", {
    B: ["With the current", e => { const g = card(e, "Trade with the broader market", "Index Trends");
      path(g, "M40 470 C 200 450, 330 400, 560 330", C.grey, 18); t(g, L, 510, "SPY trend", { s: 16, w: 800, c: C.dim });
      arrow(g, 70, 270, 250, 200, C.ink, 5); t(g, 70, 170, "with the index:\nprobability up", { s: 18, w: 800, lh: 22 });
      arrow(g, 520, 190, 340, 260, C.red, 5); t(g, 330, 300, "against a strong index:\nneeds strong justification", { s: 17, w: 800, c: C.red, lh: 21, a: "start" });
      return g; }],
    C: ["The step", e => { const g = card(e, "Step 6 of the trade evaluation", "Index Trends");
      ["PROTECT CAPITAL", "The stop", "The target", "The timeframe", "Binary events", "Index trends"].forEach((x, k) => { const y = 150 + k * 54, on = k === 5; rect(g, L, y, R - L, 44, on ? C.ink : "#fff", on ? null : C.line, 1); num(g, L + 14, y + 31, String(k + 1), { s: 24, c: C.red }); t(g, L + 52, y + 29, x, { s: 18, w: 700, c: on ? "#fff" : C.ink }); });
      t(g, L, 500, "Typically measured by SPY.", { s: 17, w: 600 }); return g; }],
  });

  // ---- LEAPs
  add("LEAPs (MrNotAdvice definition)", {
    B: ["On the timeline", e => { const g = card(e, "Days of time value remaining", "LEAPs");
      ln(g, L, 300, R, 300, C.ink, 3);
      [[0, "expiration"], [30, "30"], [60, "about 2 months"], [90, "90"]].forEach(([d, lab]) => { const x = R - 40 - d * 3.7; ln(g, x, 290, x, 312, C.ink, 2); t(g, x, 340, lab, { s: 15, w: 700, a: "middle", f: d && d !== 60 ? "num" : "ui" }); });
      rect(g, L, 270, R - 40 - 90 * 3.7 - L, 60, C.red); t(g, L + 8, 256, "LEAPs: more than 90", { s: 17, w: 800, c: C.red });
      t(g, R - 40 - 60 * 3.7, 230, "standard structure", { s: 15, w: 700, a: "middle", c: C.dim }); ln(g, R - 40 - 60 * 3.7, 240, R - 40 - 60 * 3.7, 288, C.dim, 1.5, "4 4");
      t(g, L, 480, "Not the traditional definition.", { s: 19, w: 700 }); return g; }],
    C: ["Two definitions", e => { const g = card(e, "Which LEAPs?", "LEAPs");
      rect(g, L, 160, 250, 280, C.band); t(g, L + 16, 200, "traditional", { s: 20, w: 800, c: C.dim }); cross(g, L + 210, 192, 10);
      t(g, L + 16, 240, wrap("a different definition; not the one this course uses", 220, 16), { s: 16, w: 600, c: C.dim, lh: 21 });
      rect(g, 314, 160, 250, 280, "#fff", C.ink, 2.5); t(g, 330, 200, "MrNotAdvice", { s: 20, w: 800, c: C.red });
      num(g, 330, 330, "> 90", { s: 80, f: "big" }); t(g, 330, 370, "days of time value", { s: 17, w: 700 }); return g; }],
  });

  // ---- Leg In (no current diagram)
  add("Leg In / Scale In", {
    A: ["Two tranches", e => { const g = card(e, "Declared before the trade", "Leg In / Scale In");
      rect(g, L, 200, 240, 90, C.ink); t(g, L + 120, 254, "tranche 1", { s: 22, w: 800, a: "middle", c: "#fff" });
      rect(g, 324, 200, 240, 90, "#fff", C.ink, 2.5, "8 6"); t(g, 444, 254, "tranche 2", { s: 22, w: 800, a: "middle" });
      t(g, L, 180, "the plan, written first", { s: 15, w: 700, up: true, c: C.dim });
      t(g, L, 360, "LEAPs only.", { s: 22, w: 800 }); t(g, L, 394, "When anticipating short-term volatility.", { s: 18, w: 600 }); t(g, L, 470, "Rare.", { s: 22, w: 800, c: C.red }); return g; }],
    B: ["Plan or reaction", e => { const g = card(e, "Same action, different reason", "Leg In / Scale In");
      rect(g, L, 160, 250, 300, "#fff", C.ink, 2.5); t(g, L + 16, 200, "pre-declared", { s: 21, w: 800 }); t(g, L + 16, 236, wrap("written before entry, LEAPs, expecting short-term volatility", 220, 16), { s: 16, w: 500, lh: 21 }); tick(g, L + 125, 410, 22);
      rect(g, 314, 160, 250, 300, C.band); t(g, 330, 200, "a reaction", { s: 21, w: 800, c: C.dim }); t(g, 330, 236, wrap("the trade moved against you", 220, 16), { s: 16, w: 500, lh: 21, c: C.dim }); cross(g, 439, 410, 20); return g; }],
    C: ["The conditions", e => { const g = card(e, "All must be true", "Leg In / Scale In"); checklist(g, [["LEAPs", null, "more than 90 days"], ["declared before entry", null], ["short-term volatility expected", null], ["not a reaction to a loss", null]], 160, { rh: 70 }); return g; }],
  });

  // ---- Macro Data Drops
  add("Macro Data Drops", {
    B: ["On the calendar", e => { const g = card(e, "Scheduled releases", "Macro Data Drops");
      rect(g, L, 160, R - L, 44, C.band); t(g, L + 12, 189, "trade thesis timeframe", { s: 16, w: 800, up: true });
      [["CPI", 100], ["PPI", 200], ["jobs", 300], ["GDP", 400], ["retail sales", 510]].forEach(([lab, x]) => { ln(g, x, 204, x, 260, C.ink, 1.5); dot(g, x, 204, 7, C.red); t(g, x, 286, lab, { s: 16, w: 800, a: "middle" }); });
      t(g, L, 400, wrap("Inside the timeframe, each is treated as a Binary Event.", R - L, 20), { s: 20, w: 700, lh: 26 }); return g; }],
    C: ["The list", e => { const g = card(e, "Immediate, significant reactions", "Macro Data Drops");
      ["CPI", "PPI", "employment reports", "GDP", "retail sales"].forEach((x, k) => { num(g, L, 170 + k * 52, x, { s: 30, c: k < 2 ? C.red : C.ink }); ln(g, L, 182 + k * 52, R, 182 + k * 52, C.line, 1); });
      t(g, L, 470, "or other major economic indicators", { s: 17, w: 600, c: C.dim }); return g; }],
  });

  // ---- Micro-decisions (no current diagram)
  add("Micro-decisions", {
    A: ["Steps that stack", e => { const g = card(e, "Small steps raise the probability", "Micro-decisions");
      for (let k = 0; k < 7; k++) { const x = L + k * 74, h = 40 + k * 46; rect(g, x, 480 - h, 64, h, k === 6 ? C.red : C.ink); }
      t(g, L, 150, "probability", { s: 15, w: 700, c: C.dim, up: true }); t(g, L, 508, "each step of the process", { s: 15, w: 700, c: C.dim, up: true }); return g; }],
    B: ["Many against one", e => { const g = card(e, "Beyond any single indicator", "Micro-decisions");
      rect(g, L, 360, 120, 100, C.band, C.grey, 1.5); t(g, L + 60, 490, "one indicator", { s: 16, w: 700, a: "middle", c: C.dim });
      for (let k = 0; k < 8; k++) rect(g, 260, 440 - k * 34, 300, 28, k === 7 ? C.red : C.ink);
      t(g, 410, 490, "many small steps", { s: 16, w: 800, a: "middle" }); return g; }],
    C: ["Every step is one", e => { const g = card(e, "Every step of the trade process", "Micro-decisions");
      t(g, L, 140, "the six logic steps", { s: 15, w: 700, c: C.dim, up: true });
      ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"].forEach((x, k) => { num(g, L, 186 + k * 52, String(k + 1), { s: 24, c: C.red }); t(g, L + 36, 184 + k * 52, x, { s: 19, w: 700 }); });
      t(g, L, 508, "each step a micro-decision", { s: 15, w: 700, c: C.red, up: true }); return g; }],
  });

  // ---- Nesting (no current diagram)
  add("Nesting", {
    A: ["The clock", e => { const g = card(e, "An order placed before the open", "Nesting");
      ln(g, L, 300, R, 300, C.ink, 3); const xo = 300; ln(g, xo, 270, xo, 330, C.ink, 3); t(g, xo, 360, "market opens", { s: 16, w: 800, a: "middle" });
      rect(g, 70, 200, 180, 60, C.band, C.red, 2.5, "6 4"); t(g, 160, 236, "order waiting", { s: 17, w: 800, a: "middle" }); cross(g, 250, 200, 12);
      t(g, L, 450, "Never done.", { s: 24, w: 800, c: C.red }); t(g, L, 484, "It exposes your intent to market makers.", { s: 18, w: 600 }); return g; }],
    B: ["Who sees it", e => { const g = card(e, "Your intent, on display", "Nesting");
      rect(g, L, 230, 200, 90, "#fff", C.ink, 2.5); t(g, L + 100, 266, "your order", { s: 18, w: 800, a: "middle" }); t(g, L + 100, 292, "at a target fill price", { s: 14, w: 600, a: "middle", c: C.dim });
      arrow(g, 240, 275, 380, 275, C.red, 3); rect(g, 384, 230, 180, 90, C.ink); t(g, 474, 280, "market makers", { s: 18, w: 800, a: "middle", c: "#fff" });
      t(g, L, 440, "before the market opens", { s: 18, w: 700 }); return g; }],
    C: ["Instead", e => { const g = card(e, "What is done instead", "Nesting");
      checklist(g, [["pre-enter an order before the open", "no"], ["wait for the open", "ok"], ["enter on the morning, by the method", "ok"]], 170, { rh: 80 }); return g; }],
  });

  // ---- OPEX
  add("Options Expiration (OPEX)", {
    B: ["On the calendar", e => { const g = card(e, "The third Friday of each month", "Options Expiration");
      month(g, 140, (r, c) => r === 2 && c === 4 ? { fill: C.red, label: "OPEX", ink: "#fff" } : (r === 2 ? { fill: C.band } : {}));
      t(g, L, 490, "Flagged as a binary event and avoided in planning.", { s: 16, w: 700 }); return g; }],
    C: ["What happens", e => { const g = card(e, "Near expiration", "Options Expiration");
      t(g, L, 170, "institutions and market makers", { s: 18, w: 800 }); t(g, L, 196, "unwind positions aggressively", { s: 18, w: 600 });
      ln(g, L, 320, R, 320, C.lvl, 4, "10 7"); t(g, R, 306, "Battleline", { s: 14, w: 800, a: "end", up: true });
      path(g, "M60 400 C 160 380, 200 260, 300 240 S 420 420, 540 380", C.red, 3); t(g, 300, 470, "can override the signal", { s: 17, w: 700, c: C.red }); return g; }],
  });

  // ---- POC
  add("Point of Control (POC)", {
    B: ["On the chart", e => { const g = card(e, "The most volume in a year", "Point of Control");
      const rows = [8, 14, 22, 30, 44, 62, 96, 70, 48, 34, 20, 12];
      rows.forEach((v, k) => rect(g, 350, 150 + k * 28, v * 2, 22, k === 6 ? C.red : C.band));
      level(g, 150 + 6 * 28 + 11, L, "POC", { x1: 260 });
      t(g, R, 512, "volume by price, one-year lookback", { s: 14, w: 700, a: "end", c: C.dim }); return g; }],
    C: ["The 4% rule", e => { const g = card(e, "A magnet and a major Speedbump", "Point of Control");
      ln(g, L, 400, R, 400, C.ink, 2); t(g, L, 430, "entry", { s: 16, w: 800, up: true });
      rect(g, L, 300, R - L, 100, C.band); t(g, L + 10, 292, "within 4%", { s: 16, w: 800, up: true });
      ln(g, L, 340, R, 340, C.red, 4); t(g, R, 330, "POC here: no trade", { s: 18, w: 800, a: "end", c: C.red }); return g; }],
  });

  // ---- Price Discovery
  add("Price Discovery", {
    B: ["On the chart", e => { const g = card(e, "Where price stopped, wicks included", "Price Discovery");
      const c = chart(g, RANGE.slice(0, 7), { y0: 140, y1: 500, x1: 440 });
      level(g, c.Y(76), c.X(3), "High", { x1: 440 }); level(g, c.Y(30), c.X(6), "Low", { x1: 440 });
      call(g, 60, 160, c.X(3) - 4, c.Y(76), "the wick counts", { s: 16 }); return g; }],
    C: ["Data on one side", e => { const g = card(e, "Data on one side, none on the other", "Price Discovery");
      rect(g, L, 300, R - L, 200, C.ink); rect(g, L, 140, R - L, 160, "#fff", C.line, 1);
      ln(g, L, 300, R, 300, C.lvl, 5, "12 8");
      t(g, 300, 230, "no data", { s: 24, w: 800, a: "middle", c: C.dim }); t(g, 300, 410, "data", { s: 24, w: 800, a: "middle", c: "#fff" });
      t(g, R, 290, "where price stopped", { s: 15, w: 800, a: "end", c: C.red, up: true }); return g; }],
  });
  add("Price Discovery Levels", {
    B: ["On the chart", e => { const g = card(e, "Every entry and stop is set here", "Price Discovery Levels");
      const c = chart(g, RANGE, { y0: 140, y1: 500, x1: 440 });
      [[76, 3], [72, 2], [56, 1], [30, 6], [41, 7]].forEach(([v, i]) => level(g, c.Y(v), c.X(i), "level", { x1: 440 })); return g; }],
    C: ["Who acts there", e => { const g = card(e, "Where bots and algos are most likely to act", "Price Discovery Levels");
      [190, 290, 390].forEach(y => ln(g, L, y, R, y, C.lvl, 4, "10 7"));
      ["entries", "stops"].forEach((x, k) => { t(g, 150 + k * 300, 470, x, { s: 20, w: 800, a: "middle" }); arrow(g, 150 + k * 300, 446, 150 + k * 300, 400, C.red, 2.5); });
      return g; }],
  });

  // ---- Drawdown
  add("Profit Drawdown Rule / The 50% Drawdown Rule", {
    B: ["The profit line", e => { const g = card(e, "After scaling", "The 50% Drawdown Rule");
      const y0 = 470; ln(g, L, y0, R, y0, C.ink, 1.5); t(g, L, y0 + 24, "entry", { s: 14, w: 700, up: true, c: C.dim });
      path(g, `M${L} ${y0} C 120 420, 180 260, 260 190 S 360 260, 420 330`, C.ink, 3);
      ln(g, L, 190, R, 190, C.ink, 1.5, "4 4"); t(g, R, 180, "highest profit", { s: 15, w: 800, a: "end" });
      ln(g, L, 330, R, 330, C.red, 3, "10 6"); t(g, R, 320, "50% of it", { s: 15, w: 800, a: "end", c: C.red });
      dot(g, 420, 330, 9, C.red); t(g, 420, 370, "close all remaining", { s: 18, w: 800, a: "middle", c: C.red }); return g; }],
    C: ["Half the peak", e => { const g = card(e, "Profit measured against its own peak", "The 50% Drawdown Rule");
      rect(g, 140, 160, 120, 300, C.ink); t(g, 200, 490, "the peak", { s: 18, w: 800, a: "middle" });
      rect(g, 340, 310, 120, 150, C.red); t(g, 400, 490, "half of it", { s: 18, w: 800, a: "middle", c: C.red });
      ln(g, 130, 310, 470, 310, C.red, 2, "6 5"); return g; }],
  });

  // ---- R-Value
  add("R-Value", {
    B: ["Gain in units of loss", e => { const g = card(e, "Absolute Gain divided by Absolute Loss", "R-Value");
      const base = 460, U = 120;
      rect(g, 140, base - U, 100, U, C.band, C.grey, 1.5); t(g, 190, base + 30, "loss", { s: 18, w: 800, a: "middle" }); num(g, 190, base - U - 12, "1", { s: 36, a: "middle" });
      [0, 1].forEach(k => rect(g, 330, base - U * (k + 1), 100, U - 4, C.red)); t(g, 380, base + 30, "gain", { s: 18, w: 800, a: "middle" }); num(g, 380, base - 2 * U - 14, "2", { s: 36, a: "middle", c: C.red });
      t(g, L, 150, "the minimum", { s: 15, w: 700, c: C.dim, up: true }); return g; }],
    C: ["The scale", e => { const g = card(e, "Where R must land", "R-Value");
      const x0 = L, k = (R - L) / 4, y = 300;
      rect(g, x0, y, 2 * k, 40, C.band); rect(g, x0 + 2 * k, y, 2 * k, 40, C.ink);
      [0, 1, 2, 2.5, 3, 4].forEach(v => { ln(g, x0 + v * k, y + 40, x0 + v * k, y + 54, C.ink, 2); num(g, x0 + v * k, y + 82, v.toFixed(v % 1 ? 1 : 0), { s: 24, a: v === 0 ? "start" : v === 4 ? "end" : "middle", c: v === 2 ? C.red : C.ink }); });
      t(g, x0 + 2 * k, y - 16, "minimum 2.0", { s: 16, w: 800, a: "middle", c: C.red }); t(g, x0 + 2.5 * k, y - 50, "average about 2.5", { s: 15, w: 700, a: "start", c: C.dim });
      t(g, x0 + k, y + 26, "no trade", { s: 15, w: 800, a: "middle", c: C.dim }); return g; }],
  });

  // ---- Runners (no current diagram)
  add("Runners", {
    A: ["After the scales", e => { const g = card(e, "The last few contracts", "Runners");
      const N = 16; for (let k = 0; k < N; k++) { const x = L + (k % 8) * 66, y = 170 + Math.floor(k / 8) * 70; rect(g, x, y, 54, 54, k >= 13 ? C.red : C.band, k >= 13 ? null : C.grey, 1.5); }
      t(g, L, 340, "scaled out along the way", { s: 15, w: 700, up: true, c: C.dim });
      t(g, L, 420, "1 to 4 left: the Runners", { s: 22, w: 800, c: C.red }); t(g, L, 454, "still in as price trends further", { s: 18, w: 600 });
      t(g, L, 510, "Squares are contracts, illustrative.", { s: 14, w: 600, c: C.dim }); return g; }],
    B: ["On the chart", e => { const g = card(e, "Riding the trend further", "Runners");
      const c = chart(g, [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47], [47, 55, 45, 54], [54, 62, 52, 60], [60, 68, 58, 67], [67, 74, 65, 72]], { y0: 150, y1: 480, x1: 470 });
      [[2, 48], [3, 55], [4, 62]].forEach(([i, hi]) => t(g, c.X(i), c.Y(hi) - 16, "scale", { s: 14, w: 800, a: "middle", up: true }));
      t(g, c.X(6), c.Y(74) - 16, "runners", { s: 14, w: 800, a: "middle", up: true, c: C.red }); return g; }],
    C: ["How many", e => { const g = card(e, "What is left", "Runners");
      num(g, L, 330, "1–4", { s: 180, f: "big", c: C.red }); t(g, L, 380, "contracts, after multiple scales", { s: 20, w: 700 }); return g; }],
  });

  // ---- Scaling
  add("Scale / Scaling", {
    B: ["The three scales", e => { const g = card(e, "Lock in profit, reduce risk", "Scale / Scaling");
      steps(g, [["First scale", "50% of contracts at 30–40% profit", true], ["Second scale", "at 50–70% profit"], ["Final scale", "at 100% profit"]], 160, { h: 220, bodyY: 130 });
      t(g, L, 470, "The first is always 50% of contracts.", { s: 19, w: 700 }); return g; }],
    C: ["On the profit line", e => { const g = card(e, "Where each scale happens", "Scale / Scaling");
      const x = 140, Y = v => 480 - v * 3.1; ln(g, x, Y(0), x, Y(105), C.ink, 3);
      [[30, 40, "first: 50% of contracts"], [50, 70, "second"], [100, 100, "final"]].forEach(([a, b, lab], k) => { rect(g, x - 20, Y(b), 40, Math.max(6, Y(a) - Y(b)), k ? C.ink : C.red); t(g, x + 40, Y((a + b) / 2) + 6, lab, { s: 18, w: 800, c: k ? C.ink : C.red }); num(g, x - 30, Y((a + b) / 2) + 6, a === b ? `${a}%` : `${a}–${b}%`, { s: 18, a: "end" }); });
      num(g, x - 30, Y(0) + 6, "0%", { s: 18, a: "end" }); return g; }],
  });

  // ---- Slippage (no current diagram)
  add("Slippage", {
    A: ["The test", e => { const g = card(e, "When slippage is allowed", "Slippage");
      checklist(g, [["projected Absolute Loss below 25%", null], ["R above 2.5", null], ["option price $1.00 or more", null]], 160, { rh: 70 });
      t(g, L, 420, "All three:", { s: 20, w: 800 }); num(g, L, 490, "up to $0.05", { s: 52, f: "big", c: C.red }); return g; }],
    B: ["Around the fill", e => { const g = card(e, "Deviation from the target fill price", "Slippage");
      ln(g, L, 320, R, 320, C.ink, 2); ln(g, 300, 260, 300, 380, C.ink, 4); t(g, 300, 250, "target fill", { s: 17, w: 800, a: "middle" });
      rect(g, 300, 290, 160, 60, "rgba(199,32,38,.18)"); ln(g, 460, 280, 460, 360, C.red, 3); num(g, 460, 400, "+$0.05", { s: 26, a: "middle", c: C.red });
      t(g, L, 470, wrap("Only if Absolute Loss is under 25% and R is above 2.5.", R - L, 18), { s: 18, w: 700, lh: 23 }); return g; }],
    C: ["When it does not apply", e => { const g = card(e, "Not below $1.00", "Slippage");
      rect(g, L, 170, 250, 220, "#fff", C.ink, 2.5); num(g, L + 125, 290, "$1.00+", { s: 50, f: "big", a: "middle" }); t(g, L + 125, 340, "slippage can apply", { s: 16, w: 700, a: "middle" });
      rect(g, 314, 170, 250, 220, C.band); num(g, 439, 290, "< $1.00", { s: 50, f: "big", a: "middle", c: C.dim }); t(g, 439, 340, "not applicable", { s: 16, w: 800, a: "middle", c: C.red }); return g; }],
  });

  // ---- SOH
  add("SOH", {
    B: ["On the calendar", e => { const g = card(e, "No qualifying setup", "SOH · Sit On Hands");
      month(g, 140, (r, c) => (r * 5 + c) % 7 === 3 ? { fill: C.ink, label: "setup", ink: "#fff" } : { label: "SOH", ink: C.dim });
      t(g, L, 490, "Illustrative month. Every SOH day protected capital.", { s: 15, w: 700 }); return g; }],
    C: ["A choice, not a miss", e => { const g = card(e, "Deliberate inaction", "SOH · Sit On Hands");
      t(g, L, 200, "no qualifying setup", { s: 20, w: 700, c: C.dim }); arrow(g, L + 100, 220, L + 100, 280, C.ink, 3);
      big(g, L, 380, "SOH", 110, C.red); t(g, L, 430, "Not a failure.", { s: 22, w: 800 }); t(g, L, 466, "It is PROTECTING CAPITAL.", { s: 22, w: 800, c: C.red }); return g; }],
  });

  // ---- Speedbumps
  add("Speedbumps", {
    B: ["On the chart", e => { const g = card(e, "Between the entry and the target", "Speedbumps");
      const c = chart(g, [[34, 44, 30, 42], [42, 48, 38, 46], [46, 53, 44, 52]], { y0: 160, y1: 500, x1: 260, slots: 3, lo: 26, hi: 90 });
      level(g, c.Y(53), c.X(2), "Entry", { x1: 420 });
      [[60, "50DMA"], [70, "POC"], [84, "52-wk high"]].forEach(([v, lab]) => { ln(g, 280, c.Y(v), 420, c.Y(v), C.ink, 2); t(g, 430, c.Y(v) + 6, lab, { s: 15, w: 800 }); });
      rect(g, 290, c.Y(60), 20, c.Y(53) - c.Y(60), C.red); t(g, 300, c.Y(53) + 26, "open road", { s: 14, w: 800, a: "middle", c: C.red });
      t(g, L, 534, "Under 4% of open road: no entry.", { s: 15, w: 700 }); return g; }],
    C: ["The road", e => { const g = card(e, "What could slow or stop momentum", "Speedbumps");
      ["POC", "200DMA", "50DMA", "all-time highs", "52-week highs"].forEach((x, k) => { const y = 160 + k * 56; el("path", { d: `M${L} ${y + 26} q 20 -24 40 0`, fill: C.ink }, g); t(g, L + 56, y + 24, x, { s: 20, w: 700 }); });
      t(g, L, 486, "At least 4% of open road clear of them.", { s: 19, w: 800, c: C.red }); return g; }],
  });

  // ---- Standard Trade Structure
  add("Standard Trade Structure", {
    B: ["On the timeline", e => { const g = card(e, "About two months from expiration", "Standard Trade Structure");
      ln(g, L, 300, R, 300, C.ink, 3); t(g, L, 340, "today", { s: 15, w: 700 }); t(g, R, 340, "expiration", { s: 15, w: 700, a: "end" });
      rect(g, L, 270, R - L, 60, "rgba(199,32,38,.15)"); t(g, 300, 250, "about two months", { s: 22, w: 800, a: "middle", c: C.red });
      t(g, L, 450, wrap("All 1SD and probability math here is calibrated for this.", R - L, 19), { s: 19, w: 700, lh: 24 }); return g; }],
    C: ["Calibrated for one length", e => { const g = card(e, "The math fits one structure", "Standard Trade Structure");
      [["shorter", false], ["about 2 months", true], ["longer", false]].forEach(([lab, ok], k) => { const x = L + k * 180; rect(g, x, 200, 160, 160, ok ? C.ink : C.band); t(g, x + 80, 290, lab, { s: 18, w: 800, a: "middle", c: ok ? "#fff" : C.dim }); });
      t(g, L, 440, "Shorter or longer: recalibrate the math first.", { s: 18, w: 700 }); return g; }],
  });

  // ---- Stick Save
  add("Stick Save", {
    B: ["On the chart", e => { const g = card(e, "Closed beyond the stop, back by morning", "Stick Save");
      const c = chart(g, [[70, 74, 64, 66], [66, 68, 60, 62], [62, 63, 52, 54], [55, 66, 54, 64]], { y0: 150, y1: 480, x1: 380, slots: 5, mark: { 2: "hl", 3: "hl" } });
      level(g, c.Y(58), c.X(0), "Stop", { x1: 380 });
      call(g, 120, 470, c.X(2), c.Y(54), "daily close\nbeyond the stop", { s: 16 });
      call(g, 420, 190, c.X(3), c.Y(64) - 2, "next morning:\nback beyond", { s: 16 }); return g; }],
    C: ["Two days", e => { const g = card(e, "Not a stop condition after all", "Stick Save");
      steps(g, [["Day close", "beyond the stop level"], ["Next morning", "price moves back beyond the stop", true]], 170, { h: 200, bodyY: 120 });
      t(g, L, 460, "More common than most traders expect.", { s: 19, w: 700 }); return g; }],
  });

  // ---- Straight Line Extrapolation
  add("Straight Line Extrapolation", {
    B: ["On the chart", e => { const g = card(e, "Forever, in one direction", "Straight Line Extrapolation");
      const c = chart(g, [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47], [47, 55, 45, 54]], { y0: 150, y1: 480, x1: 280, slots: 4, lo: 20, hi: 100 });
      arrow(g, c.X(3), c.Y(55), 560, c.Y(98), C.dim, 2.5, "8 6"); t(g, 560, c.Y(98) + 30, "what you expect", { s: 15, w: 700, a: "end", c: C.dim });
      path(g, `M${c.X(3)} ${c.Y(55)} C 360 ${c.Y(66)}, 420 ${c.Y(66)}, 520 ${c.Y(44)}`, C.red, 3); t(g, 520, c.Y(44) + 30, "held too long", { s: 15, w: 800, a: "end", c: C.red }); return g; }],
    C: ["The cost", e => { const g = card(e, "A primary cause of", "Straight Line Extrapolation");
      t(g, L, 200, "holding too long", { s: 34, w: 800 }); t(g, L, 250, "not taking profits", { s: 34, w: 800, c: C.red });
      ln(g, L, 300, R, 300, C.ink, 2); t(g, L, 340, "The answer in the method:", { s: 17, w: 700, c: C.dim }); t(g, L, 372, "scale on the numbers, not the feeling.", { s: 19, w: 700 }); return g; }],
  });

  // ---- Theta
  add("Theta Decay", {
    B: ["Time value, day by day", e => { const g = card(e, "The one predictable variable", "Theta Decay");
      for (let k = 0; k < 12; k++) { const x = L + k * 44, h = 260 - k * 20; rect(g, x, 460 - h, 34, h, k >= 9 ? C.band : C.ink, k >= 9 ? C.grey : null, 1); }
      t(g, L, 150, "time value", { s: 15, w: 700, c: C.dim, up: true }); t(g, R, 490, "expiration", { s: 15, w: 700, a: "end", c: C.dim });
      rect(g, L + 9 * 44 - 6, 170, 3 * 44 + 4, 300, null, C.red, 2, "6 4"); t(g, L + 9 * 44, 196, "under 30 days:\nnot traded", { s: 14, w: 800, c: C.red, lh: 17 }); return g; }],
    C: ["Fixed and unavoidable", e => { const g = card(e, "Why options expire worthless", "Theta Decay");
      [["fixed", "every day"], ["unavoidable", "no way around it"], ["predictable", "the only variable that is"]].forEach(([a, b], k) => { num(g, L, 200 + k * 90, a, { s: 40, f: "big", c: k === 2 ? C.red : C.ink }); t(g, L + 220, 192 + k * 90, b, { s: 17, w: 600, c: C.dim }); }); return g; }],
  });

  // ---- Tiers
  add("Tier 1 Variables", { B: ["Gate and weather", e => tiers(e, 1)], C: ["The gate", e => { const g = card(e, "Go or no go", "Tier 1 Variables");
      ["price discovery levels", "R-value", "Absolute Gain and Loss"].forEach((x, k) => { rect(g, L, 160 + k * 66, 300, 52, "#fff", C.ink, 2); t(g, L + 14, 193 + k * 66, x, { s: 18, w: 700 }); arrow(g, 340, 186 + k * 66, 400, 256, C.ink, 2); });
      rect(g, 404, 210, 140, 90, C.ink); t(g, 474, 264, "GO?", { s: 28, w: 900, a: "middle", c: "#fff" });
      t(g, L, 450, "If Tier 1 does not work, there is no trade.", { s: 20, w: 800, c: C.red }); return g; }] });
  add("Tier 2 Variables", { B: ["Gate and weather", e => tiers(e, 2)], C: ["The weather report", e => { const g = card(e, "Wind in your face, or at your back", "Tier 2 Variables");
      t(g, L, 150, "your trade: left to right", { s: 15, w: 700, c: C.dim, up: true });
      arrow(g, 100, 220, 300, 220, C.ink, 4); t(g, 320, 228, "at your back: favorable", { s: 19, w: 800 });
      arrow(g, 300, 320, 100, 320, C.dim, 4); t(g, 320, 328, "in your face: less so", { s: 19, w: 800, c: C.dim });
      t(g, L, 440, "seasonality · institutional buying · broader momentum", { s: 15, w: 700 }); t(g, L, 476, "They never disqualify a trade.", { s: 19, w: 800, c: C.red }); return g; }] });

  // ---- Time Stop
  add("Time Stop", {
    B: ["On the timeline", e => { const g = card(e, "Three days to reach the first scale", "Time Stop");
      ["Entry", "Day 2", "Day 3", "Day 4"].forEach((x, k) => { const xx = L + k * 134; rect(g, xx, 200, 120, 140, k === 3 ? C.red : "#fff", k === 3 ? null : C.ink, 2); t(g, xx + 60, 280, x, { s: 20, w: 800, a: "middle", c: k === 3 ? "#fff" : C.ink }); });
      t(g, L + 3 * 134 + 60, 370, "morning: close", { s: 16, w: 800, a: "middle", c: C.red });
      t(g, L, 440, "No first scale by day 3: closed. No questions asked.", { s: 17, w: 700 }); return g; }],
    C: ["The question on day 4", e => { const g = card(e, "Ask on the morning of day 4", "Time Stop");
      t(g, L, 200, "First scale reached?", { s: 28, w: 800 });
      t(g, L, 290, "yes", { s: 24, w: 800 }); t(g, L + 80, 290, "the trade goes on", { s: 20, w: 600 });
      t(g, L, 360, "no", { s: 24, w: 800, c: C.red }); t(g, L + 80, 360, "close the position", { s: 20, w: 800, c: C.red }); return g; }],
  });

  // ---- Trade Thesis
  add("Trade Thesis", {
    B: ["On the chart", e => { const g = card(e, "Defined before entry", "Trade Thesis");
      const c = chart(g, [[36, 46, 32, 44], [44, 50, 40, 48], [48, 55, 46, 53]], { y0: 150, y1: 470, x1: 230, slots: 3, lo: 30, hi: 90 });
      level(g, c.Y(84), c.X(2), "Target", { x1: 440 }); level(g, c.Y(54), c.X(2), "Entry", { x1: 440 }); level(g, c.Y(40), c.X(2), "Stop", { x1: 440 });
      rect(g, 260, 482, 180, 30, null, C.ink, 1.5, "5 4"); t(g, 350, 503, "timeframe", { s: 14, w: 800, a: "middle", up: true });
      t(g, L, 530, "+ the reasoning that ties them together", { s: 15, w: 700 }); return g; }],
    C: ["Five parts", e => { const g = card(e, "Every trade, before entry", "Trade Thesis"); checklist(g, [["Entry Level", "ok"], ["stop level", "ok"], ["target price", "ok"], ["timeframe", "ok"], ["the reasoning", "ok"]], 140, { rh: 60 });
      t(g, L, 480, "Without it: gambling.", { s: 22, w: 800, c: C.red }); return g; }],
  });

  // ------------------------------------------------------------ version D
  // D (Av, 12 Nov): another picture of the idea, not text. B puts the term on
  // the chart, C draws the shape of the idea; D is an everyday image or a
  // different diagram of the same idea. Words and numbers only from the HB
  // glossary, as B and C. Pictures are illustrative: no prices.
  const circ = (p, cx, cy, r, fill, stroke, sw = 2, dash) => el("circle", { cx, cy, r, fill: fill || "none", stroke, "stroke-width": stroke ? sw : null, "stroke-dasharray": dash }, p);
  // A pie slice, angles in degrees clockwise from twelve o'clock.
  const wedge = (p, cx, cy, r, a0, a1, fill) => {
    const P = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1);
    return el("path", { d: `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`, fill }, p);
  };
  // 100 squares, n of them red: a share of the whole.
  const waffle = (p, x, y, n, cell = 27, gap = 4) => {
    for (let k = 0; k < 100; k++) { const r = 9 - Math.floor(k / 10), c = k % 10; rect(p, x + c * (cell + gap), y + r * (cell + gap), cell, cell, k < n ? C.red : "#fff", k < n ? null : C.line, 1); }
  };
  // A horseshoe magnet, open to the left, arms at y ± 34.
  const magnet = (p, x, y) => {
    path(p, `M${x} ${y - 34} L${x + 34} ${y - 34} A34 34 0 0 1 ${x + 34} ${y + 34} L${x} ${y + 34}`, C.red, 24);
    rect(p, x - 16, y - 46, 18, 24, C.ink); rect(p, x - 16, y + 22, 18, 24, C.ink);
  };
  // A padlock; open lifts the shackle.
  const lock = (p, x, y, open, col = C.ink) => {
    path(p, open ? `M${x - 18} ${y} L${x - 18} ${y - 34} A18 18 0 0 1 ${x + 18} ${y - 34} L${x + 18} ${y - 26}` : `M${x - 18} ${y} L${x - 18} ${y - 22} A18 18 0 0 1 ${x + 18} ${y - 22} L${x + 18} ${y}`, col, 7);
    rect(p, x - 30, y - 4, 60, 48, col); circ(p, x, y + 16, 6, C.bg); rect(p, x - 2.5, y + 18, 5, 14, C.bg);
  };
  const robot = (p, x, y) => { rect(p, x - 13, y - 26, 26, 22, C.ink); circ(p, x - 5, y - 15, 3, C.bg); circ(p, x + 5, y - 15, 3, C.bg); ln(p, x, y - 26, x, y - 33, C.ink, 2); circ(p, x, y - 35, 3, C.red); };
  const pick = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  const sizeWaffle = (e, n, kicker, lines) => {
    const g = card(e, kicker, shortTerm(e.term));
    waffle(g, L, 140, n, 25, 4);
    big(g, 340, 250, `${n}%`, 120);
    t(g, 340, 290, "maximum\nposition size", { s: 20, w: 800, lh: 24 });
    t(g, 340, 370, lines, { s: 16, w: 600, lh: 21 });
    t(g, L, 450, `${n} square${n > 1 ? "s" : ""} of 100`, { s: 14, w: 700, c: C.dim, up: true });
    return g;
  };
  // LCD and HCD as one stroke: down to the Trigger, back through its range.
  const vee = (e, bull) => {
    const g = card(e, bull ? "Down, the low, then back up" : "Up, the high, then back down", shortTerm(e.term));
    const Y = y => bull ? y : 650 - y;
    path(g, `M70 ${Y(160)} L250 ${Y(430)} L300 ${Y(410)} L470 ${Y(190)}`, C.ink, 6);
    head(g, 470, Y(190), Math.atan2(Y(190) - Y(410), 170) * 180 / Math.PI, C.ink, 18);
    dot(g, 250, Y(430), 12, C.red);
    t(g, 250, Y(430) + (bull ? 44 : -26), bull ? "Trigger Candle: the low" : "Trigger Candle: the high", { s: 18, w: 800, a: "middle", c: C.red });
    ln(g, 200, Y(370), R, Y(370), C.lvl, 3, "9 6");
    t(g, R, Y(370) + (bull ? 26 : -12), bull ? "the Trigger's high" : "the Trigger's low", { s: 15, w: 800, a: "end", up: true });
    const cx = 300 + (Y(370) - Y(410)) / (Y(190) - Y(410)) * 170;
    dot(g, cx, Y(370), 10, C.ink);
    t(g, cx + 34, Y(370) - (bull ? 16 : -30), bull ? "Confirmation: closes above" : "Confirmation: closes below", { s: 16, w: 800 });
    ln(g, 470, Y(190), 470, Y(bull ? 130 : 130), C.ink, 2); el("polygon", { points: `470,${Y(130)} 510,${Y(142)} 470,${Y(154)}`, fill: C.red }, g);
    t(g, 462, Y(bull ? 140 : 140) + (bull ? 0 : 6), "entry, next day", { s: 15, w: 800, a: "end", c: C.red, up: true });
    return g;
  };

  const D = {
    "Rule 1 PROTECT CAPITAL": ["The shield", e => { const g = card(e, "Everything meets the shield first", "Rule 1 · PROTECT CAPITAL");
      path(g, "M410 150 L520 190 L520 300 C520 382 470 432 410 468 C350 432 300 382 300 300 L300 190 Z", C.ink, 3, C.ink);
      t(g, 410, 296, "PROTECT", { s: 17, w: 700, a: "middle", c: "#cfcac0", ls: ".1em" }); t(g, 410, 330, "CAPITAL", { s: 30, w: 900, a: "middle", c: "#fff" });
      ["every micro-decision", "every trade", "every step"].forEach((x, k) => { const y = 214 + k * 80; t(g, L, y + 6, x, { s: 18, w: 700 }); arrow(g, 236, y, 292, y, C.ink, 2.5); t(g, 264, y - 12, "?", { s: 20, w: 800, a: "middle", c: C.red }); });
      t(g, L, 512, "No: you do not proceed.", { s: 20, w: 800, c: C.red }); return g; }],
    "Rule 2 Statistical Probability": ["Two pies", e => { const g = card(e, "Feelings or numbers", "Rule 2 · Statistical Probability");
      circ(g, 170, 300, 105, C.band, C.grey, 1.5); t(g, 170, 328, "?", { s: 90, w: 800, a: "middle", c: C.dim });
      wedge(g, 430, 300, 105, 0, 360 * .999, C.band); wedge(g, 430, 300, 105, 0, 225, C.red); circ(g, 430, 300, 105, null, C.ink, 2);
      t(g, 170, 444, "how you feel", { s: 19, w: 800, a: "middle", c: C.dim }); t(g, 430, 444, "Tier 1 numbers", { s: 19, w: 800, a: "middle" });
      t(g, 430, 468, "odds in your favor", { s: 15, w: 700, a: "middle", c: C.red });
      t(g, L, 512, "Put the odds in your favor or do not take the trade.", { s: 17, w: 700 }); t(g, L, 534, "Illustrative shares.", { s: 12, w: 600, c: C.dim }); return g; }],
    "Rule 3 Catching Momentum": ["The train station", e => { const g = card(e, "Wait for the train to leave the station", "Rule 3 · Catching Momentum");
      ln(g, L, 410, R, 410, C.ink, 3);
      rect(g, 50, 300, 130, 110, "#fff", C.ink, 2.5); path(g, "M40 300 L115 250 L190 300 Z", C.ink, 2.5, C.band); t(g, 115, 368, "station", { s: 16, w: 800, a: "middle", up: true });
      ln(g, 230, 160, 230, 410, C.lvl, 3, "9 6"); t(g, 238, 176, "the level", { s: 14, w: 800, up: true });
      [0, 1, 2].forEach(k => { const x = 270 + k * 92; rect(g, x, 330, 84, 62, k === 2 ? C.red : C.ink); circ(g, x + 20, 398, 9, C.bg, C.ink, 3); circ(g, x + 64, 398, 9, C.bg, C.ink, 3); rect(g, x + 12, 342, 22, 18, "#cfcac0"); rect(g, x + 48, 342, 22, 18, "#cfcac0"); });
      arrow(g, 540, 300, 560, 300, C.red, 3); [282, 300, 318].forEach(y => ln(g, 480, y, 530, y, C.red, 2));
      t(g, L, 208, "Most traders board\nat the station.", { s: 18, w: 700, c: C.dim, lh: 22 });
      t(g, L, 470, "Board after a daily close beyond the level.", { s: 19, w: 800 }); t(g, L, 498, "Then the train is moving your way.", { s: 17, w: 600 }); return g; }],
    "Rule 4 Price Discovery": ["Where the crowd waits", e => { const g = card(e, "Bots and algos gather at the edges", "Rule 4 · Price Discovery");
      const rnd = pick(7);
      [200, 430].forEach(y => { ln(g, L, y, R, y, C.lvl, 4, "10 7"); for (let k = 0; k < 46; k++) dot(g, L + 20 + rnd() * (R - L - 40), y + (rnd() - .5) * 46, 4.5, C.ink); });
      for (let k = 0; k < 7; k++) dot(g, L + 40 + rnd() * (R - L - 80), 260 + rnd() * 110, 4.5, C.grey);
      t(g, R, 172, "price discovery ended", { s: 14, w: 800, a: "end", up: true }); t(g, R, 470, "price discovery ended", { s: 14, w: 800, a: "end", up: true });
      t(g, 300, 322, "the middle: few watch here", { s: 15, w: 700, a: "middle", c: C.dim });
      t(g, L, 510, "Where price discovery ends is where the game is played.", { s: 16, w: 800 }); t(g, L, 532, "Each dot: a bot or algo watching. Illustrative.", { s: 12, w: 600, c: C.dim }); return g; }],
    "Rule 5 Reading Charts Backwards": ["Reading order", e => { const g = card(e, "Read it right to left", "Rule 5 · Reading Charts Backwards");
      const n = 10, w = 44, gap = 8, x0 = R - n * (w + gap) + gap;
      for (let k = 0; k < n; k++) { const x = R - (k + 1) * w - k * gap, on = k < 7; rect(g, x, 250, w, 90, k === 0 ? C.red : on ? C.ink : C.band, on ? null : C.grey, 1); num(g, x + w / 2, 306, String(k + 1), { s: 24, a: "middle", c: on ? "#fff" : C.dim }); }
      const bx = R - 7 * w - 6 * gap; ln(g, bx, 226, R, 226, C.ink, 2); ln(g, bx, 226, bx, 238, C.ink, 2); ln(g, R, 226, R, 238, C.ink, 2);
      t(g, bx, 214, "60 to 90 days of lookback", { s: 15, w: 800, up: true });
      t(g, R, 366, "the most recent candle", { s: 14, w: 800, a: "end", c: C.red, up: true }); t(g, x0, 366, "older: more bias", { s: 14, w: 700, c: C.dim, up: true });
      arrow(g, R - 10, 410, x0 + 10, 410, C.red, 4);
      t(g, L, 470, "Start at the most recent candle and work backwards.", { s: 18, w: 800 }); t(g, L, 500, "Numbers: the reading order. Blocks: stretches of time.", { s: 13, w: 600, c: C.dim }); return g; }],
    "1SD Calculation (1 Standard Deviation)": ["The bell curve", e => { const g = card(e, "The expected move, either side of price", "1SD Calculation");
      const c0 = 300, s = 82, base = 430, h = 250, pts = [];
      for (let x = 50; x <= 550; x += 5) pts.push(`${x} ${base - h * Math.exp(-(((x - c0) / s) ** 2) / 2)}`);
      const inside = pts.filter(p => Math.abs(+p.split(" ")[0] - c0) <= s);
      el("path", { d: `M${c0 - s} ${base} L${inside.join(" L")} L${c0 + s} ${base} Z`, fill: C.band }, g);
      path(g, "M" + pts.join(" L"), C.ink, 3); ln(g, 40, base, 560, base, C.ink, 2);
      [[-1, "−1SD"], [1, "+1SD"]].forEach(([k, lab]) => { ln(g, c0 + k * s, base, c0 + k * s, 190, C.red, 2.5, "7 5"); num(g, c0 + k * s, 178, lab, { s: 24, a: "middle", c: C.red }); });
      ln(g, c0, base, c0, base - h, C.ink, 1.5, "3 4"); t(g, c0, base + 28, "price now", { s: 15, w: 800, a: "middle" });
      t(g, L, 494, "From the stock price and implied volatility.", { s: 17, w: 700 }); t(g, L, 520, "Two-month contracts only, unless recalibrated.", { s: 15, w: 600, c: C.dim }); return g; }],
    "1Up / 2Up / 1Down / 2Down": ["Exits on the road", e => { const g = card(e, "First exit to enter, second to aim for", "1Up / 2Up / 1Down / 2Down");
      rect(g, L, 282, R - L, 44, C.band); ln(g, L, 304, R, 304, "#fff", 3, "14 10");
      dot(g, 300, 304, 13, C.ink); t(g, 300, 352, "price now", { s: 15, w: 800, a: "middle" });
      const sign = (x, up, lab, sub, red) => { ln(g, x, up ? 282 : 326, x, up ? 220 : 388, C.ink, 3); rect(g, x - 52, up ? 180 : 388, 104, 40, red ? C.red : C.ink); t(g, x, up ? 207 : 415, lab, { s: 18, w: 800, a: "middle", c: "#fff" }); t(g, x, up ? 168 : 446, sub, { s: 13, w: 700, a: "middle", c: C.dim, up: true }); };
      sign(400, true, "1Up", "entry", true); sign(510, true, "2Up", "target"); sign(200, false, "1Down", "entry", true); sign(90, false, "2Down", "target");
      t(g, L, 500, "At least 4% of open road between them.", { s: 18, w: 800 }); return g; }],
    "Absolute Gain": ["The hurdle", e => { const g = card(e, "The bar every trade must clear", "Absolute Gain");
      ln(g, L, 460, R, 460, C.ink, 3); t(g, L, 486, "entry price", { s: 14, w: 700, up: true, c: C.dim });
      ln(g, 280, 460, 280, 280, C.ink, 5); ln(g, 360, 460, 360, 280, C.ink, 5); rect(g, 266, 270, 108, 16, C.red);
      num(g, 320, 254, "40%", { s: 40, a: "middle", c: C.red, f: "big" });
      path(g, "M80 458 Q320 50 540 458", C.ink, 3, "none", "2 8"); dot(g, 540, 452, 9, C.ink); tick(g, 540, 410, 13, C.ink);
      path(g, "M100 458 Q240 220 300 300", C.grey, 3, "none", "2 8"); cross(g, 300, 312, 10);
      t(g, R, 500, "clears it: valid", { s: 16, w: 800, a: "end" }); t(g, L, 230, "short of it:\nno trade", { s: 16, w: 800, c: C.red, lh: 20 });
      t(g, L, 530, "The minimum theoretical profit, from entry price.", { s: 16, w: 700 }); return g; }],
    "Absolute Loss": ["The slice", e => { const g = card(e, "The most the stop may take", "Absolute Loss");
      wedge(g, 220, 320, 150, 0, 359.9, C.band); wedge(g, 220, 320, 150, 0, 90, C.red); circ(g, 220, 320, 150, null, C.ink, 2);
      const a = 72 * Math.PI / 180; ln(g, 220, 320, 220 + 150 * Math.sin(a), 320 - 150 * Math.cos(a), "#fff", 2.5, "6 5");
      num(g, 400, 220, "25%", { s: 60, f: "big", c: C.red }); t(g, 400, 248, "maximum", { s: 18, w: 800 });
      t(g, 400, 300, "average\nbelow 20%", { s: 18, w: 800, lh: 22 }); t(g, 400, 350, "the dashed line", { s: 13, w: 700, c: C.dim, up: true });
      t(g, 220, 500, "the option contract", { s: 15, w: 800, a: "middle", up: true, c: C.dim });
      t(g, L, 534, "The estimated loss if the stop is triggered.", { s: 16, w: 700 }); return g; }],
    "Battlelines": ["Between two walls", e => { const g = card(e, "Price trades between them", "Battlelines");
      [170, 450].forEach(y => { rect(g, L, y + (y < 300 ? -18 : 0), R - L, 18, C.band); ln(g, L, y, R, y, C.lvl, 5, "12 8"); });
      t(g, L, 140, "Battleline · entry or stop boundary", { s: 14, w: 800, up: true }); t(g, L, 492, "Battleline · entry or stop boundary", { s: 14, w: 800, up: true });
      path(g, "M50 380 L130 186 L210 434 L290 186 L370 434 L450 220", C.ink, 3); dot(g, 450, 220, 11, C.red);
      [130, 290].forEach(x => dot(g, x, 186, 6, C.ink)); [210, 370].forEach(x => dot(g, x, 434, 6, C.ink));
      t(g, 470, 226, "price", { s: 16, w: 800, c: C.red });
      t(g, L, 526, "Where previous price discovery has ended.", { s: 16, w: 700 }); return g; }],
    "Battlezone Rules": ["The pull to the middle", e => { const g = card(e, "Through the line, the middle pulls first", "Battlezone Rules");
      rect(g, L, 170, R - L, 280, C.band); ln(g, L, 170, R, 170, C.lvl, 5, "12 8"); ln(g, L, 450, R, 450, C.lvl, 5, "12 8");
      ln(g, L, 310, 430, 310, C.ink, 1.5, "3 5"); t(g, L + 4, 302, "the middle", { s: 13, w: 800, up: true });
      magnet(g, 470, 310);
      path(g, "M100 500 C 110 440, 140 380, 230 340 S 380 312, 430 310", C.red, 3.5, "none", "9 6"); head(g, 432, 310, 0, C.red, 14);
      t(g, 118, 494, "breaks through", { s: 15, w: 800 });
      t(g, R, 156, "trade at the edges, never the middle", { s: 14, w: 800, a: "end", up: true });
      t(g, L, 534, "Reversion to the mean.", { s: 16, w: 700 }); return g; }],
    "Battlezones": ["Zone to zone", e => { const g = card(e, "It settles, then it hops", "Battlezones");
      [[150, C.band], [260, "#fff"], [370, C.band]].forEach(([y, f]) => rect(g, L, y, R - L, 110, f));
      [150, 260, 370, 480].forEach(y => ln(g, L, y, R, y, C.lvl, 3.5, "10 7"));
      ["zone 3", "zone 2", "zone 1"].forEach((x, k) => t(g, R - 6, 178 + k * 110, x, { s: 14, w: 800, a: "end", up: true, c: C.dim }));
      path(g, "M60 430 l14 -14 l14 14 l14 -14 l14 14 l14 -14 C 150 380, 170 330, 200 320 l14 -14 l14 14 l14 -14 l14 14 C 300 270, 320 220, 350 210 l14 -14 l14 14 l14 -14", C.ink, 3);
      dot(g, 420, 196, 10, C.red);
      t(g, L, 512, "Price moves from zone to zone; each behaves its own way.", { s: 16, w: 700 }); return g; }],
    "Binary Events": ["The coin toss", e => { const g = card(e, "A known date, a coin in the air", "Binary Events");
      el("ellipse", { cx: 300, cy: 250, rx: 92, ry: 32, fill: C.band, stroke: C.ink, "stroke-width": 3 }, g); t(g, 300, 262, "?", { s: 34, w: 800, a: "middle", c: C.red });
      path(g, "M190 230 C 170 180, 200 150, 240 150", C.dim, 2, "none", "5 5"); path(g, "M410 270 C 430 320, 400 350, 360 350", C.dim, 2, "none", "5 5");
      ["earnings", "news and social media", "macro data", "FOMC days", "holidays"].forEach((x, k) => t(g, L + (k % 2) * 270, 388 + Math.floor(k / 2) * 30, x, { s: 17, w: 700 }));
      t(g, L, 506, "Outcomes cannot be predicted.", { s: 18, w: 800 }); t(g, L, 532, "Too much risk for the thesis: the trade is not taken.", { s: 15, w: 600 }); return g; }],
    "Blackout Conditions": ["The traffic light", e => { const g = card(e, "Before any new trade", "Blackout Conditions");
      rect(g, 60, 136, 120, 352, C.ink);
      [[200, C.red, "Stop", "FOMC days and the 2 before;\na pre-market gap of 1% or more"], [312, C.lvl, "Generally not", "Fridays: two days of Theta\nover the weekend"], [424, "#6f9a55", "Go", "the 48% of calendar days\nthat are tradeable"]].forEach(([y, col, a, b]) => {
        circ(g, 120, y, 42, col); t(g, 210, y - 14, a, { s: 22, w: 800, c: col === C.lvl ? C.ink : col }); t(g, 210, y + 12, b, { s: 15, w: 600, lh: 19 }); });
      t(g, L, 526, "No new trades in a blackout.", { s: 17, w: 800 }); return g; }],
    "Break Level": ["The tape", e => { const g = card(e, "A close beyond breaks the tape", "Break Level");
      rect(g, 66, 200, 14, 280, C.ink); rect(g, 520, 200, 14, 280, C.ink);
      path(g, "M80 300 L250 300 L268 330", C.red, 10); path(g, "M520 300 L350 300 L332 270", C.red, 10);
      ln(g, 300, 210, 300, 470, C.upE, 2); rect(g, 280, 250, 40, 180, C.up, C.upE, 2);
      call(g, 380, 196, 318, 254, "the daily close,\nbeyond the level", { s: 16 });
      t(g, L, 512, "Confirms a valid setup. Also the 3rd Choice Stop.", { s: 17, w: 700 }); return g; }],
    "Confirmation Bias": ["The echo", e => { const g = card(e, "Only your own voice comes back", "Confirmation Bias");
      const bub = (x, y, w, h, s, txt, col) => { rect(g, x, y, w, h, col === C.ink ? C.ink : "#fff", C.ink, 2); el("polygon", { points: `${x + 22},${y + h} ${x + 40},${y + h} ${x + 18},${y + h + 20}`, fill: C.ink }, g); t(g, x + w / 2, y + h / 2 + s * .35, txt, { s, w: 800, a: "middle", c: col === C.ink ? "#fff" : col }); };
      bub(L, 160, 270, 76, 26, "It will go up.", C.ink);
      bub(330, 180, 170, 56, 22, "up", "#333"); bub(380, 270, 140, 48, 19, "agreed", "#555"); bub(410, 350, 110, 40, 16, "up!", "#888");
      t(g, L, 340, "probability?", { s: 22, w: 800, c: C.dim }); ln(g, L, 334, L + 140, 334, C.red, 3);
      t(g, L, 470, "Agreement means nothing about the probability.", { s: 18, w: 800 }); t(g, L, 498, "Trading inside an echo chamber always leads to failure.", { s: 15, w: 600 }); return g; }],
    "LCD (Low Close Doji)": ["One stroke", e => vee(e, true)],
    "HCD (High Close Doji)": ["One stroke", e => vee(e, false)],
    "Trigger Candle": ["The pin", e => { const g = card(e, "A pin in the trend's extreme", "Trigger Candle");
      const pin = (x, y) => { ln(g, x, y, x, y - 60, C.ink, 3); circ(g, x, y - 72, 16, C.red, C.ink, 2); };
      path(g, "M50 170 L110 230 L150 220 L200 300 L240 290 L270 400", C.ink, 4); pin(270, 400); t(g, 160, 450, "LCD: the low of\nthe downtrend", { s: 17, w: 800, lh: 21 });
      path(g, "M330 470 L380 400 L420 410 L470 320 L500 330 L540 220", C.ink, 4); pin(540, 220); t(g, 320, 170, "HCD: the high of\nthe uptrend", { s: 17, w: 800, lh: 21 });
      t(g, L, 530, "Its range sets the level to break.", { s: 17, w: 700 }); return g; }],
    "Confirmation Candle": ["The door opens", e => { const g = card(e, "The close that opens the door", "Confirmation Candle");
      rect(g, 330, 160, 190, 300, C.band, C.ink, 3); path(g, "M330 160 L430 190 L430 490 L330 460 Z", C.ink, 3, "#fff"); dot(g, 415, 340, 6, C.ink);
      t(g, 425, 150, "entry", { s: 15, w: 800, a: "middle", up: true, c: C.red });
      t(g, L, 210, "LCD: closes above\nthe Trigger's high", { s: 18, w: 800, lh: 22 }); t(g, L, 300, "HCD: closes below\nthe Trigger's low", { s: 18, w: 800, lh: 22 });
      arrow(g, 230, 330, 320, 330, C.red, 4);
      t(g, L, 512, "Entry is authorized the following trading day.", { s: 17, w: 700 }); return g; }],
    "Core Trade": ["A share of 100", e => sizeWaffle(e, 4, "The standard trade type", "The standard trade.\nMeets Absolute Gain,\nAbsolute Loss and R.")],
    "Lotto Trade": ["A share of 100", e => sizeWaffle(e, 1, "News or event driven", "All-or-None.\nNot based on technicals\nor probability.")],
    "Macro Trade": ["A share of 100", e => sizeWaffle(e, 2, "Longer-term, macro or fundamental", "More than 90 days.\n50% hard stop.\n1–2 a year at most.")],
    "DCA (Dollar Cost Averaging)": ["Two buttons", e => { const g = card(e, "The stop is triggered. Press one.", "DCA · Dollar Cost Averaging");
      rect(g, L + 20, 190, 230, 150, C.ink); t(g, L + 135, 280, "CLOSE", { s: 40, w: 900, a: "middle", c: "#fff" }); tick(g, L + 135, 380, 20, C.ink, 6);
      rect(g, 334, 190, 210, 150, C.band, C.grey, 2); t(g, 439, 260, "BUY", { s: 30, w: 900, a: "middle", c: C.dim }); t(g, 439, 296, "MORE", { s: 30, w: 900, a: "middle", c: C.dim }); cross(g, 439, 380, 18, C.red, 6);
      t(g, L, 470, "Never add to a losing position.", { s: 20, w: 800, c: C.red }); t(g, L, 500, "The trade is closed. Period.", { s: 17, w: 700 }); return g; }],
    "Dirty Downtrend / Dirty Uptrend": ["The stairs", e => { const g = card(e, "One step out of line", "Dirty Downtrend / Uptrend");
      path(g, "M50 170 L50 210 L100 210 L100 260 L150 260 L150 310 L200 310 L200 360 L250 360", C.ink, 5); t(g, 150, 420, "clean", { s: 20, w: 800, a: "middle" });
      path(g, "M330 170 L330 210 L380 210 L380 250 L430 250 L430 200 L480 200 L480 310 L530 310 L530 360 L560 360", C.red, 5); circ(g, 455, 222, 34, null, C.red, 2, "5 4"); t(g, 445, 420, "dirty", { s: 20, w: 800, a: "middle", c: C.red });
      t(g, L, 476, "Most, not all, of the requirements. Still tradeable.", { s: 17, w: 700 }); t(g, L, 504, "Position size down at least 1%.", { s: 18, w: 800, c: C.red }); return g; }],
    "Doji Candle": ["The tug of war", e => { const g = card(e, "Neither side wins the day", "Doji Candle");
      ln(g, 60, 300, 540, 300, C.ink, 6); arrow(g, 200, 300, 60, 300, C.ink, 6); arrow(g, 400, 300, 540, 300, C.ink, 6);
      ln(g, 300, 160, 300, 440, C.dnE, 3); rect(g, 270, 294, 60, 12, C.dn, C.dnE, 2);
      t(g, 300, 470, "open ≈ close", { s: 20, w: 800, a: "middle" });
      t(g, L, 512, "Traditionally a sign of market indecision.", { s: 17, w: 700 }); t(g, L, 536, "In LCD and HCD it does not have to be a doji.", { s: 14, w: 600, c: C.dim }); return g; }],
    "Emotional Tolerance": ["The cup grows", e => { const g = card(e, "Capacity, built over time", "Emotional Tolerance");
      [[70, 60, 70], [200, 90, 110], [370, 130, 170]].forEach(([x, w, h], k) => { const y = 440 - h; path(g, `M${x} ${y} L${x + 8} 440 L${x + w - 8} 440 L${x + w} ${y}`, C.ink, 3, "#fff"); rect(g, x + 6, y + h * .35, w - 12, h * .65 - 2, k === 2 ? C.red : C.band); });
      t(g, 100, 470, "small size", { s: 15, w: 800, a: "middle" }); t(g, 245, 470, "repetition", { s: 15, w: 800, a: "middle" }); t(g, 435, 470, "the capacity", { s: 15, w: 800, a: "middle", c: C.red });
      t(g, L, 512, "To absorb wins and losses without deviating.", { s: 17, w: 700 }); t(g, L, 534, "Cups: illustrative.", { s: 12, w: 600, c: C.dim }); return g; }],
    "Entry Level": ["The crosshair", e => { const g = card(e, "Aim at 1Up, fine-tune on the morning", "Entry Level");
      circ(g, 300, 310, 140, null, C.ink, 3); circ(g, 300, 310, 70, null, C.ink, 1.5);
      ln(g, 300, 150, 300, 470, C.ink, 1.5); ln(g, 60, 310, 540, 310, C.lvl, 4, "10 7");
      dot(g, 300, 310, 8, C.red); t(g, 548, 302, "1Up", { s: 16, w: 800, a: "end" });
      arrow(g, 456, 292, 456, 262, C.red, 2.5); arrow(g, 456, 328, 456, 358, C.red, 2.5);
      t(g, L, 500, "Set at 1Up or 1Down in the plan; adjusted to", { s: 16, w: 700 }); t(g, L, 524, "the first 5-minute candle on the morning.", { s: 16, w: 700 }); return g; }],
    "Financial Physics": ["Until something stops it", e => { const g = card(e, "In motion, stays in motion", "Financial Physics");
      ln(g, L, 380, R, 380, C.ink, 3);
      const c = chart(g, [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47]], { x0: L, x1: 200, y0: 220, y1: 370, lo: 25, hi: 50 });
      t(g, 118, 206, "three candles", { s: 14, w: 800, a: "middle", up: true });
      circ(g, 300, 350, 30, C.red); [320, 340, 360].forEach(y => ln(g, 220, y, 262, y, C.dim, 2));
      arrow(g, 340, 350, 470, 350, C.red, 3, "8 6");
      rect(g, 490, 240, 22, 140, C.ink); t(g, 500, 200, "an outside\nforce", { s: 14, w: 800, a: "middle", lh: 17 });
      t(g, L, 450, "A three-candle trend is likely to continue,", { s: 17, w: 700 }); t(g, L, 474, "unless acted upon by an outside force.", { s: 17, w: 700 }); return g; }],
    "Implied Volatility (IV)": ["Which reading", e => { const g = card(e, "Read the right thermometer", "Implied Volatility");
      const th = (x, lvl, lab, ok) => { rect(g, x - 16, 160, 32, 240, "#fff", C.ink, 2.5); circ(g, x, 420, 30, ok ? C.red : C.grey, C.ink, 2.5); rect(g, x - 9, 400 - lvl, 18, lvl + 6, ok ? C.red : C.grey); [0, 1, 2, 3, 4].forEach(k => ln(g, x + 16, 200 + k * 40, x + 28, 200 + k * 40, C.ink, 2)); t(g, x, 480, lab, { s: 17, w: 800, a: "middle", c: ok ? C.ink : C.dim }); if (ok) tick(g, x + 70, 300, 16); else cross(g, x + 70, 300, 14); };
      th(170, 150, "this contract's IV", true); th(420, 90, "the monthly IV", false);
      t(g, L, 526, "The variance the market expects to expiration.", { s: 16, w: 700 }); return g; }],
    "Index Trends": ["The tide", e => { const g = card(e, "A rising tide, a falling tide", "Index Trends");
      path(g, "M36 360 C 120 340, 160 380, 240 350 S 380 330, 460 300 S 540 280, 564 270 L564 470 L36 470 Z", "none", 0, C.band);
      arrow(g, 480, 420, 540, 380, C.ink, 3); t(g, R, 452, "the index trend", { s: 14, w: 800, a: "end", up: true });
      const boat = (x, y, col) => { path(g, `M${x - 40} ${y} L${x + 40} ${y} L${x + 28} ${y + 20} L${x - 28} ${y + 20} Z`, col, 2, col); ln(g, x, y, x, y - 56, C.ink, 2); el("polygon", { points: `${x},${y - 56} ${x + 34},${y - 8} ${x},${y - 8}`, fill: col === C.ink ? "#fff" : col, stroke: C.ink, "stroke-width": 1.5 }, g); };
      boat(170, 344, C.ink); boat(390, 304, C.ink);
      t(g, L, 180, "Trading in its direction", { s: 18, w: 800 }); t(g, L, 204, "increases the probability of success.", { s: 16, w: 600 });
      t(g, L, 512, "Typically measured by SPY. Against a strong index,", { s: 15, w: 700 }); t(g, L, 534, "no strong justification: no trade.", { s: 15, w: 700, c: C.red }); return g; }],
    "LEAPs (MrNotAdvice definition)": ["The hourglass", e => { const g = card(e, "Plenty of time left in the glass", "LEAPs");
      path(g, "M150 150 L330 150 L250 300 L330 450 L150 450 L230 300 Z", C.ink, 3, "#fff");
      path(g, "M165 162 L315 162 L252 280 L228 280 Z", "none", 0, C.red); path(g, "M240 300 L246 440", C.red, 2); path(g, "M200 450 L240 420 L280 450 Z", "none", 0, C.red);
      rect(g, 140, 140, 200, 12, C.ink); rect(g, 140, 448, 200, 12, C.ink);
      num(g, 370, 290, "> 90", { s: 70, f: "big", c: C.red }); t(g, 370, 322, "days of time\nvalue remaining", { s: 18, w: 800, lh: 22 });
      t(g, L, 512, "MrNotAdvice's definition, not the traditional one.", { s: 16, w: 700 }); return g; }],
    "Leg In / Scale In": ["Written first", e => { const g = card(e, "On the plan before the trade", "Leg In / Scale In");
      rect(g, 120, 150, 360, 330, "#fff", C.ink, 3); rect(g, 240, 136, 120, 30, C.ink);
      [["tranche 1", true], ["tranche 2", true], ["LEAPs only", true], ["short-term volatility expected", true]].forEach(([x], k) => { const y = 210 + k * 56; rect(g, 146, y - 18, 24, 24, null, C.ink, 2); tick(g, 158, y - 6, 9, C.red, 3); t(g, 186, y + 1, x, { s: 18, w: 700 }); });
      t(g, 300, 456, "BEFORE ENTRY", { s: 18, w: 900, a: "middle", c: C.red, ls: ".12em" });
      t(g, L, 524, "Rare. Never a reaction to a trade moving against you.", { s: 15, w: 700 }); return g; }],
    "Macro Data Drops": ["The seismograph", e => { const g = card(e, "Scheduled, and the market jumps", "Macro Data Drops");
      const xs = [[110, "CPI"], [200, "PPI"], [300, "jobs"], [390, "GDP"], [490, "retail sales"]];
      let d = `M${L} 320`; let x = L; xs.forEach(([px]) => { for (; x < px - 20; x += 12) d += ` L${x + 6} ${316 + ((x / 12) % 2 ? 6 : -6)}`; d += ` L${px - 8} 320 L${px - 2} 200 L${px + 6} 420 L${px + 12} 300 L${px + 18} 320`; x = px + 18; });
      for (; x < R; x += 12) d += ` L${x + 6} ${316 + ((x / 12) % 2 ? 6 : -6)}`;
      path(g, d, C.ink, 2.5); xs.forEach(([px, lab]) => t(g, px + 2, 460, lab, { s: 15, w: 800, a: "middle", c: C.red }));
      t(g, L, 510, "Inside the trade thesis timeframe: a Binary Event.", { s: 17, w: 700 }); return g; }],
    "Micro-decisions": ["One thread or a rope", e => { const g = card(e, "Many small steps, braided", "Micro-decisions");
      ln(g, 80, 160, 80, 440, C.grey, 2); t(g, 80, 472, "one indicator", { s: 15, w: 800, a: "middle", c: C.dim });
      for (let k = 0; k < 6; k++) { let d = ""; for (let y = 160; y <= 440; y += 6) d += `${d ? " L" : "M"}${380 + 26 * Math.sin(y / 30 + k * Math.PI / 3)} ${y}`; path(g, d, k === 0 ? C.red : C.ink, 3); }
      t(g, 380, 472, "many small steps", { s: 15, w: 800, a: "middle" });
      t(g, L, 512, "Together they raise the probability beyond any", { s: 16, w: 700 }); t(g, L, 534, "single indicator.", { s: 16, w: 700 }); return g; }],
    "Nesting": ["The nest", e => { const g = card(e, "An order left waiting, in plain sight", "Nesting");
      el("ellipse", { cx: 260, cy: 410, rx: 150, ry: 42, fill: C.band, stroke: C.ink, "stroke-width": 3 }, g);
      for (let k = 0; k < 7; k++) path(g, `M${130 + k * 38} ${400 + (k % 2) * 10} q 20 -14 40 0`, C.ink, 2);
      el("ellipse", { cx: 260, cy: 362, rx: 46, ry: 58, fill: "#fff", stroke: C.ink, "stroke-width": 3 }, g); t(g, 260, 360, "your\norder", { s: 15, w: 800, a: "middle", lh: 18 });
      path(g, "M420 200 Q480 160 540 200 Q480 240 420 200 Z", C.ink, 3, "#fff"); circ(g, 480, 200, 16, C.ink); t(g, 480, 166, "market makers", { s: 15, w: 800, a: "middle" });
      arrow(g, 450, 226, 320, 330, C.red, 2.5, "6 5"); cross(g, 385, 278, 16, C.red, 5);
      t(g, L, 512, "Never pre-enter an order before the open.", { s: 18, w: 800, c: C.red }); return g; }],
    "Options Expiration (OPEX)": ["A year of third Fridays", e => { const g = card(e, "Twelve a year, one a month", "Options Expiration");
      "JFMAMJJASOND".split("").forEach((m, k) => { const x = L + 6 + k * 44; t(g, x + 13, 170, m, { s: 15, w: 800, a: "middle", c: C.dim });
        for (let w = 0; w < 5; w++) { const on = w === 2; rect(g, x, 190 + w * 46, 26, 36, on ? C.red : "#fff", on ? null : C.line, 1); } });
      t(g, L, 450, "Red: the third Friday of each month.", { s: 15, w: 700, c: C.red });
      t(g, L, 490, "Positions unwind and can override Battleline signals.", { s: 15, w: 700 }); t(g, L, 514, "Flagged as a binary event, avoided in planning.", { s: 15, w: 700 }); return g; }],
    "Point of Control (POC)": ["The magnet", e => { const g = card(e, "Price is drawn to it", "Point of Control");
      ln(g, L, 300, 450, 300, C.ink, 3); t(g, L, 290, "POC", { s: 16, w: 800, up: true });
      magnet(g, 480, 300);
      [[150, 160], [200, 450], [330, 190]].forEach(([x, y]) => { dot(g, x, y, 10, C.ink); path(g, `M${x} ${y} Q ${(x + 440) / 2} ${y} 440 ${300 + (y - 300) * .15}`, C.ink, 2, "none", "6 5"); });
      t(g, L, 490, "The most volume over the one-year lookback.", { s: 16, w: 700 }); t(g, L, 514, "A major Speedbump: within 4% of entry, no trade.", { s: 16, w: 800, c: C.red }); return g; }],
    "Price Discovery": ["Flags at the tips", e => { const g = card(e, "The furthest price went, both ways", "Price Discovery");
      ln(g, 260, 170, 260, 460, C.dnE, 3); rect(g, 230, 240, 60, 140, C.dn, C.dnE, 2);
      const flag = (y, lab) => { ln(g, 260, y, 340, y, C.ink, 2); ln(g, 340, y, 340, y - 40, C.ink, 2.5); el("polygon", { points: `340,${y - 40} 384,${y - 30} 340,${y - 20}`, fill: C.red }, g); t(g, 396, y - 22, lab, { s: 16, w: 800 }); };
      flag(170, "stopped going up"); flag(460, "stopped going down");
      t(g, L, 512, "The high and the low, wicks included, on the Daily Chart.", { s: 16, w: 700 }); return g; }],
    "Price Discovery Levels": ["Where the bots wait", e => { const g = card(e, "Lined up where price stopped", "Price Discovery Levels");
      [190, 300, 410].forEach((y, k) => { ln(g, L, y, R, y, C.lvl, 4, "10 7"); [0, 1, 2, 3].forEach(j => robot(g, 90 + j * 46 + k * 60, y)); });
      t(g, R, 180, "entries", { s: 16, w: 800, a: "end" }); t(g, R, 400, "stops", { s: 16, w: 800, a: "end" });
      t(g, L, 490, "Where bots and algos are most likely to act.", { s: 17, w: 700 }); t(g, L, 514, "Where all trade entries and stops are set.", { s: 17, w: 700 }); return g; }],
    "Profit Drawdown Rule / The 50% Drawdown Rule": ["Half the glass", e => { const g = card(e, "When half the peak has drained", "The 50% Drawdown Rule");
      const glass = (x, frac, col, lab) => { path(g, `M${x} 170 L${x + 14} 440 L${x + 136} 440 L${x + 150} 170`, C.ink, 3, "#fff"); const top = 440 - 262 * frac; path(g, `M${x + 14 - 14 * (1 - (440 - top) / 270) + 2} ${top} L${x + 16} 438 L${x + 134} 438 L${x + 136 + 14 * (1 - (440 - top) / 270) - 2} ${top} Z`, "none", 0, col); t(g, x + 75, 476, lab, { s: 16, w: 800, a: "middle", c: col === C.red ? C.red : C.ink }); };
      glass(80, .95, C.ink, "highest profit"); glass(350, .47, C.red, "50% of it");
      arrow(g, 250, 300, 330, 300, C.ink, 2.5);
      t(g, L, 518, "After scaling: close all remaining. No questions asked.", { s: 16, w: 800 }); return g; }],
    "R-Value": ["The fraction", e => { const g = card(e, "Gain over loss", "R-Value");
      rect(g, 110, 150, 120, 60, C.red); rect(g, 234, 150, 120, 60, C.red); t(g, 232, 140, "Absolute Gain", { s: 15, w: 800, a: "middle", up: true });
      ln(g, 90, 240, 380, 240, C.ink, 5);
      rect(g, 172, 270, 120, 60, C.band, C.grey, 1.5); t(g, 232, 360, "Absolute Loss", { s: 15, w: 800, a: "middle", up: true });
      num(g, 410, 258, "= 2.0", { s: 54, f: "big", c: C.red }); t(g, 410, 290, "minimum", { s: 17, w: 800 });
      t(g, L, 440, "Average about 2.5.", { s: 19, w: 800 }); t(g, L, 470, "Blocks: units of loss, illustrative.", { s: 13, w: 600, c: C.dim }); return g; }],
    "Runners": ["The last cars", e => { const g = card(e, "Cars drop off at each scale", "Runners");
      ln(g, L, 330, R, 330, C.ink, 3);
      [[60, 8, C.ink], [250, 4, C.ink], [430, 2, C.red]].forEach(([x, n, col]) => { for (let k = 0; k < n; k++) rect(g, x + k * 20, 304, 16, 22, col); });
      [[220, "scale"], [400, "scale"]].forEach(([x, lab]) => { ln(g, x, 260, x, 400, C.dim, 2, "4 4"); t(g, x, 250, lab, { s: 14, w: 800, a: "middle", up: true, c: C.dim }); [0, 1, 2, 3].forEach(k => rect(g, x - 34 + k * 18, 360 + (k % 2) * 6, 14, 18, C.band, C.grey, 1)); });
      arrow(g, 480, 315, 550, 315, C.red, 3);
      t(g, 460, 200, "runners:\n1–4 contracts", { s: 18, w: 800, c: C.red, lh: 22, a: "middle" });
      t(g, L, 480, "Held to keep participating as price trends", { s: 17, w: 700 }); t(g, L, 504, "further in the thesis direction.", { s: 17, w: 700 }); return g; }],
    "Scale / Scaling": ["The pie", e => { const g = card(e, "Half off at the first scale", "Scale / Scaling");
      wedge(g, 210, 310, 140, 180, 360, C.band); circ(g, 210, 310, 140, null, C.ink, 0);
      const s = wedge(g, 194, 310, 140, 0, 180, C.red); s.setAttribute("transform", "translate(30 0)");
      path(g, "M70 310 A140 140 0 0 1 210 170", C.ink, 2); path(g, "M70 310 A140 140 0 0 0 210 450", C.ink, 2); ln(g, 210, 170, 210, 450, C.ink, 2);
      t(g, 410, 230, "first scale:", { s: 17, w: 800, c: C.red }); t(g, 410, 254, "50% of contracts", { s: 17, w: 800, c: C.red }); t(g, 410, 278, "at 30–40% profit", { s: 16, w: 600 });
      t(g, 410, 340, "then 50–70%,", { s: 16, w: 700 }); t(g, 410, 364, "then 100%", { s: 16, w: 700 });
      t(g, L, 512, "Lock in profit, reduce risk.", { s: 18, w: 800 }); return g; }],
    "Slippage": ["Three locks", e => { const g = card(e, "All three open, or no slippage", "Slippage");
      [["Absolute Loss", "below 25%"], ["R", "above 2.5"], ["option price", "$1.00 or more"]].forEach(([a, b], k) => { const x = 120 + k * 180; lock(g, x, 230, true, C.ink); t(g, x, 320, a, { s: 16, w: 800, a: "middle" }); t(g, x, 342, b, { s: 15, w: 700, a: "middle", c: C.red }); });
      t(g, L, 420, "Then:", { s: 18, w: 800 }); num(g, L, 480, "up to $0.05", { s: 50, f: "big", c: C.red });
      t(g, L, 520, "from the target fill price", { s: 15, w: 700, c: C.dim }); return g; }],
    "SOH": ["The pause button", e => { const g = card(e, "No qualifying setup: press pause", "SOH · Sit On Hands");
      circ(g, 190, 310, 130, C.ink); rect(g, 145, 245, 30, 130, "#fff"); rect(g, 205, 245, 30, 130, "#fff");
      t(g, 350, 270, "Deliberate\ninaction.", { s: 22, w: 800, lh: 26 });
      t(g, 350, 360, "Not a failure.", { s: 18, w: 700 }); t(g, 350, 386, "It is PROTECTING", { s: 18, w: 800, c: C.red }); t(g, 350, 410, "CAPITAL.", { s: 18, w: 800, c: C.red }); return g; }],
    "Speedbumps": ["The road ahead", e => { const g = card(e, "Clear road first, then the bumps", "Speedbumps");
      ln(g, L, 360, R, 360, C.ink, 4);
      rect(g, 46, 322, 54, 26, C.ink); circ(g, 60, 352, 8, C.bg, C.ink, 3); circ(g, 88, 352, 8, C.bg, C.ink, 3); t(g, 72, 396, "entry", { s: 14, w: 800, a: "middle", up: true });
      ln(g, 540, 360, 540, 280, C.ink, 2.5); el("polygon", { points: "540,280 572,292 540,304", fill: C.red }, g); t(g, 540, 396, "target", { s: 14, w: 800, a: "middle", up: true });
      [[300, "50DMA"], [380, "POC"], [460, "52-wk high"]].forEach(([x, lab]) => { path(g, `M${x - 26} 360 q 26 -40 52 0`, C.ink, 2, C.ink); t(g, x, 396, lab, { s: 14, w: 800, a: "middle" }); });
      ln(g, 110, 300, 270, 300, C.red, 2.5); ln(g, 110, 290, 110, 310, C.red, 2.5); ln(g, 270, 290, 270, 310, C.red, 2.5); t(g, 190, 284, "at least 4% open road", { s: 15, w: 800, a: "middle", c: C.red });
      t(g, L, 470, "Levels that could slow or stop momentum.", { s: 17, w: 700 }); t(g, L, 498, "Bumps shown: some of them, illustrative.", { s: 13, w: 600, c: C.dim }); return g; }],
    "Standard Trade Structure": ["Two calendar pages", e => { const g = card(e, "About two months on the calendar", "Standard Trade Structure");
      [L, 310].forEach((x, k) => { rect(g, x, 160, 250, 240, "#fff", C.ink, 2.5); rect(g, x, 160, 250, 40, C.ink); t(g, x + 125, 187, k ? "month 2" : "month 1", { s: 16, w: 800, a: "middle", c: "#fff", up: true });
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) rect(g, x + 12 + c * 46, 212 + r * 36, 38, 28, C.band); });
      rect(g, L + 12, 212, 38, 28, C.red); t(g, L + 31, 432, "today", { s: 14, w: 800, a: "middle", up: true, c: C.red });
      rect(g, 310 + 12 + 4 * 46, 212 + 4 * 36, 38, 28, C.ink); t(g, 310 + 31 + 4 * 46, 432, "expiration", { s: 14, w: 800, a: "middle", up: true });
      t(g, L, 490, "All 1SD and probability math is calibrated for this.", { s: 16, w: 700 }); t(g, L, 512, "Calendar blocks: illustrative.", { s: 12, w: 600, c: C.dim }); return g; }],
    "Stick Save": ["The bounce back", e => { const g = card(e, "Through at the close, back by morning", "Stick Save");
      ln(g, L, 300, R, 300, C.lvl, 4, "10 7"); t(g, L, 290, "stop level", { s: 14, w: 800, up: true });
      path(g, "M60 200 C 160 220, 220 280, 260 380 C 290 440, 340 420, 380 300 C 400 240, 440 210, 520 200", C.ink, 3); dot(g, 265, 392, 10, C.red); dot(g, 520, 200, 10, C.ink);
      t(g, 265, 440, "daily close beyond", { s: 15, w: 800, a: "middle", c: C.red }); t(g, 470, 180, "next morning: back", { s: 15, w: 800, a: "middle" });
      t(g, L, 500, "No longer a stop condition. More common than", { s: 16, w: 700 }); t(g, L, 522, "most traders expect: worth waiting for.", { s: 16, w: 700 }); return g; }],
    "Straight Line Extrapolation": ["The ruler on the curve", e => { const g = card(e, "Price bends; the ruler does not", "Straight Line Extrapolation");
      path(g, "M50 460 C 160 380, 260 250, 340 220 S 470 260, 540 360", C.ink, 4);
      const rg = el("g", { transform: "rotate(-33 200 330)" }, g); rect(rg, 120, 318, 460, 34, "rgba(199,32,38,.18)", C.red, 2); for (let k = 0; k < 23; k++) ln(rg, 130 + k * 20, 318, 130 + k * 20, k % 5 ? 328 : 336, C.red, 1.5);
      t(g, L, 170, "the ruler: what you expect", { s: 15, w: 800, c: C.red }); t(g, 470, 400, "what price did", { s: 15, w: 800 });
      t(g, L, 500, "Projecting price infinitely in one direction:", { s: 16, w: 700 }); t(g, L, 522, "a cause of holding too long.", { s: 16, w: 700 }); return g; }],
    "Theta Decay": ["The ice cube", e => { const g = card(e, "It melts every day, no matter what", "Theta Decay");
      [110, 92, 74, 56, 40].forEach((s, k) => { const x = 50 + k * 104, y = 380 - s; rect(g, x, y, s, s, k === 4 ? C.band : "#dfe9ee", C.ink, 2); el("path", { d: `M${x + s * .3} ${y + s} q 5 14 0 20 q -5 -6 0 -20`, fill: "#9db8c4" }, g); });
      t(g, 70, 430, "more time", { s: 14, w: 800, up: true, c: C.dim }); t(g, R, 430, "less than 30 days", { s: 14, w: 800, a: "end", up: true, c: C.red }); cross(g, 486, 330, 16);
      t(g, L, 486, "Fixed, unavoidable, the one predictable variable.", { s: 16, w: 700 }); t(g, L, 510, "No option is traded with less than thirty days.", { s: 16, w: 800, c: C.red }); return g; }],
    "Tier 1 Variables": ["Three switches", e => { const g = card(e, "All on, or no trade", "Tier 1 Variables");
      ["price discovery levels", "R-value", "Absolute Gain and Loss"].forEach((x, k) => { const y = 180 + k * 90; rect(g, L, y, 80, 40, C.ink); circ(g, L + 60, y + 20, 15, "#fff"); t(g, L + 100, y + 27, x, { s: 18, w: 800 }); ln(g, L + 330, y + 20, 440, y + 20, C.ink, 2); });
      ln(g, 440, 200, 440, 380, C.ink, 2); ln(g, 440, 290, 470, 290, C.ink, 2);
      circ(g, 506, 280, 34, "#ffe7a0", C.ink, 3); rect(g, 492, 314, 28, 20, C.ink); t(g, 506, 360, "GO", { s: 20, w: 900, a: "middle" });
      t(g, L, 490, "If Tier 1 does not work, there is no trade.", { s: 18, w: 800, c: C.red }); return g; }],
    "Tier 2 Variables": ["The forecast", e => { const g = card(e, "Good weather or bad, the trip is decided", "Tier 2 Variables");
      circ(g, 110, 240, 34, C.lvl); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ln(g, 110 + Math.cos(a) * 44, 240 + Math.sin(a) * 44, 110 + Math.cos(a) * 58, 240 + Math.sin(a) * 58, C.lvl, 4); }
      [[270, 250, 30], [300, 232, 36], [334, 250, 28]].forEach(([x, y, r]) => circ(g, x, y, r, C.band, C.grey, 1.5));
      [210, 240, 270].forEach((y, k) => path(g, `M440 ${y} q 30 -14 60 0 t 50 ${k === 1 ? 6 : -6}`, C.ink, 3));
      t(g, 110, 330, "seasonality", { s: 16, w: 800, a: "middle" }); t(g, 300, 330, "institutional\nbuying", { s: 16, w: 800, a: "middle", lh: 19 }); t(g, 490, 330, "broader\nmomentum", { s: 16, w: 800, a: "middle", lh: 19 });
      t(g, L, 450, "Soft data: whether conditions are favorable.", { s: 17, w: 700 }); t(g, L, 478, "They never disqualify a trade.", { s: 18, w: 800, c: C.red }); return g; }],
    "Time Stop": ["The stopwatch", e => { const g = card(e, "Three days on the clock", "Time Stop");
      const cx = 220, cy = 320, r = 140;
      [["entry", 0], ["day 2", 90], ["day 3", 180], ["day 4", 270]].forEach(([lab, a], k) => { wedge(g, cx, cy, r, a, a + 90, k === 3 ? C.red : k ? C.band : "#fff"); const m = (a + 45) * Math.PI / 180; t(g, cx + Math.sin(m) * 84, cy - Math.cos(m) * 84 + 6, lab, { s: 16, w: 800, a: "middle", c: k === 3 ? "#fff" : C.ink }); });
      circ(g, cx, cy, r, null, C.ink, 4); rect(g, cx - 14, cy - r - 30, 28, 22, C.ink);
      ln(g, cx, cy, cx - 118, cy - 40, C.ink, 4); dot(g, cx, cy, 8, C.ink);
      t(g, 390, 280, "No first scale\nby day 3:", { s: 19, w: 800, lh: 23 }); t(g, 390, 340, "close on the\nmorning of day 4.", { s: 19, w: 800, c: C.red, lh: 23 });
      t(g, 390, 410, "No questions asked.", { s: 16, w: 700 }); return g; }],
    "Trade Thesis": ["The route map", e => { const g = card(e, "Mapped before you set off", "Trade Thesis");
      rect(g, L, 140, R - L, 330, "#fff", C.line, 1);
      for (let k = 1; k < 6; k++) ln(g, L + k * 88, 140, L + k * 88, 470, C.band, 1); for (let k = 1; k < 4; k++) ln(g, L, 140 + k * 82, R, 140 + k * 82, C.band, 1);
      ln(g, L, 430, R, 430, C.red, 3, "8 6"); t(g, R - 6, 454, "stop: the cliff edge", { s: 14, w: 800, a: "end", c: C.red, up: true });
      path(g, "M110 380 C 200 380, 220 260, 320 260 S 440 200, 480 190", C.ink, 3, "none", "9 6");
      const pin = (x, y, lab) => { circ(g, x, y - 22, 14, C.ink); ln(g, x, y - 8, x, y, C.ink, 3); t(g, x, y + 24, lab, { s: 14, w: 800, a: "middle", up: true }); };
      pin(110, 380, "entry"); pin(480, 190, "target");
      circ(g, 140, 210, 34, "#fff", C.ink, 3); ln(g, 140, 210, 140, 188, C.ink, 3); ln(g, 140, 210, 158, 216, C.ink, 3); t(g, 140, 266, "timeframe", { s: 14, w: 800, a: "middle", up: true });
      t(g, 320, 300, "the reasoning", { s: 14, w: 700, a: "middle", c: C.dim });
      t(g, L, 512, "Without it, it is gambling.", { s: 18, w: 800, c: C.red }); return g; }],
  };
  for (const term in D) if (K[term]) K[term].D = D[term];

  // ------------------------------------------------- redo round, 18 Nov
  // Av's notes of 16 Nov (course/dev/edits/cards.json), drawn 18 Nov. Each
  // entry replaces the slot Av asked to redo; E, F, G are extra versions where
  // a note asked for more than the Redo slots hold. Same rules as B to D:
  // words and numbers from the HB glossary (or the HB text where named),
  // Stock XYZ, illustrative, no prices.
  const RD = {}, ON = {};
  // on: the round's date. answers: the Redo count each slot answers (the
  // count in edits/cards.json when drawn), so a later click asks again.
  const redo = (term, v, on = "18 Nov", answers = {}) => {
    RD[term] = Object.assign(RD[term] || {}, v);
    for (const s in v) ON[term + "|" + s] = { on, n: answers[s] ?? 1 };
  };
  const box = (g, x, y, w, h, label, o = {}) => { rect(g, x, y, w, h, o.fill || "#fff", o.stroke === undefined ? C.ink : o.stroke, o.sw || 2, o.dash); if (label) t(g, x + (o.a === "middle" ? w / 2 : 12), y + (o.ty || h / 2 + 6), label, { s: o.s || 16, w: o.w || 700, a: o.a || "start", c: o.c || C.ink, lh: o.lh }); };
  const note = (g, y, str, o = {}) => t(g, L, y, wrap(str, R - L, o.s || 17), { s: o.s || 17, w: o.w || 700, c: o.c || C.ink, lh: (o.s || 17) * 1.3 });
  const zone = (g, x0, x1, y0, y1, fill) => rect(g, x0, y0, x1 - x0, y1 - y0, fill || C.band);

  // ---- Slippage: C and D from A (the test) and B (around the fill)
  const fillLine = (g, y, o = {}) => {
    ln(g, L, y, R, y, C.ink, 2);
    const x0 = o.x0 || 250, w = o.w || 120;
    rect(g, x0, y - 22, w, 44, "rgba(199,32,38,.16)"); ln(g, x0, y - 40, x0, y + 40, C.ink, 3); ln(g, x0 + w, y - 26, x0 + w, y + 26, C.red, 2.5);
    t(g, x0, y - 50, "target fill", { s: 16, w: 800, a: "middle" }); num(g, x0 + w, y + 54, "+$0.05", { s: 22, a: "middle", c: C.red });
    return { x0, w };
  };
  redo("Slippage", {
    C: ["Test, then the window", e => {
      const g = card(e, "All three, then up to $0.05", "Slippage");
      checklist(g, [["projected Absolute Loss below 25%", "ok"], ["R above 2.5", "ok"], ["option price $1.00 or more", "ok"]], 126, { rh: 50, s: 18 });
      fillLine(g, 410);
      note(g, 512, "Deviation allowed from the computed target fill price.", { s: 16, w: 600 });
      return g; }],
    D: ["Inside or outside", e => {
      const g = card(e, "The fill, against the window", "Slippage");
      const { x0, w } = fillLine(g, 260);
      dot(g, x0 + w * .55, 260, 11, C.ink); tick(g, x0 + w * .55, 344, 12);
      dot(g, x0 + w + 70, 260, 11, C.red); cross(g, x0 + w + 70, 346, 11);
      t(g, x0 + w * .55, 378, "inside", { s: 16, w: 800, a: "middle" }); t(g, x0 + w + 70, 378, "outside", { s: 16, w: 800, a: "middle", c: C.red });
      rect(g, L, 400, R - L, 110, C.band);
      t(g, L + 16, 434, "Only if Absolute Loss is under 25% and R is above 2.5.", { s: 16, w: 700 });
      t(g, L + 16, 466, "Not applicable if the option price is below $1.00.", { s: 16, w: 700, c: C.red });
      return g; }],
  });

  // ---- Nesting: C and D from A (the clock) and B (who sees it)
  redo("Nesting", {
    C: ["Before and after the open", e => {
      const g = card(e, "An order before the open is on display", "Nesting");
      const y = 330; ln(g, L, y, R, y, C.ink, 2); ln(g, 300, y - 160, 300, y + 30, C.ink, 3);
      t(g, 300, y + 56, "market opens", { s: 16, w: 800, a: "middle" });
      box(g, L + 10, y - 70, 200, 50, "order waiting", { dash: "6 4", stroke: C.red, fill: C.band, a: "middle" }); cross(g, L + 210, y - 70, 12);
      box(g, L + 40, 150, 140, 46, "market makers", { fill: C.ink, c: "#fff", a: "middle", s: 15 });
      arrow(g, L + 110, y - 72, L + 110, 202, C.red, 2, "5 4");
      tick(g, 360, y - 44, 14); t(g, 384, y - 36, "enter after the open,\nby the method", { s: 16, w: 800, lh: 20 });
      t(g, L, 480, "Never done.", { s: 20, w: 800, c: C.red }); t(g, L, 508, "It exposes your intent to market makers.", { s: 16, w: 600 });
      return g; }],
    D: ["Your hand, face up", e => {
      const g = card(e, "Pre-entered at a target fill price", "Nesting");
      box(g, L, 200, 210, 90, "", {}); t(g, L + 105, 236, "your order", { s: 18, w: 800, a: "middle" }); t(g, L + 105, 262, "a target fill price", { s: 14, w: 600, a: "middle", c: C.dim });
      box(g, 360, 200, 204, 90, "market makers", { fill: C.ink, c: "#fff", a: "middle", s: 18 });
      arrow(g, L + 214, 245, 354, 245, C.red, 3);
      t(g, 290, 228, "seen", { s: 14, w: 800, a: "middle", up: true, c: C.red });
      ln(g, L, 360, R, 360, C.ink, 2); ln(g, 300, 340, 300, 380, C.ink, 3);
      t(g, 168, 400, "before the open", { s: 15, w: 800, a: "middle", up: true, c: C.red }); t(g, 432, 400, "after", { s: 15, w: 800, a: "middle", up: true, c: C.dim });
      note(g, 480, "Never pre-enter an order before the market opens.", { c: C.red });
      return g; }],
  });

  // ---- Blackout Conditions: C and D from A (48%, the squares) and B (the calendar)
  redo("Blackout Conditions", {
    C: ["The month, then the share", e => {
      const g = card(e, "Days with no new trades", "Blackout Conditions");
      month(g, 132, (r, c) => {
        if (c === 4) return { fill: C.band, label: "Fri", ink: C.dim };
        if (r === 2 && c < 3) return { fill: C.ink, label: c === 2 ? "FOMC" : "before", ink: "#fff" };
        if (r === 0 && c === 2) return { fill: "#f6dcda", stroke: C.red, label: "gap 1%+", ink: C.red, dash: "5 4" };
        return null;
      });
      big(g, L, 520, "48%", 64); t(g, 190, 492, "of calendar days\ntruly tradeable", { s: 17, w: 800, lh: 21 });
      return g; }],
    D: ["A hundred days", e => {
      const g = card(e, "Only 48% of calendar days are tradeable", "Blackout Conditions");
      for (let k = 0; k < 100; k++) { const r = Math.floor(k / 10), c = k % 10, on = [1, 2, 4, 6, 9, 12, 13, 15, 19, 21, 24, 25, 27, 30, 32, 33, 34, 38, 41, 44, 45, 47, 49, 50, 52, 55, 56, 59, 61, 63, 66, 67, 68, 70, 73, 74, 76, 79, 81, 82, 85, 87, 88, 90, 92, 93, 95, 98].includes(k); rect(g, L + c * 30, 128 + r * 30, 26, 26, on ? "#fff" : C.red, on ? C.line : null, 1); }
      big(g, 360, 210, "48%", 76, C.ink); t(g, 360, 238, "white: tradeable", { s: 15, w: 800 });
      t(g, 360, 290, "red: blackout", { s: 15, w: 800, c: C.red });
      t(g, 360, 318, "FOMC days and\nthe 2 before\npre-market gaps\nof 1% or more\nFridays, generally", { s: 14, w: 600, lh: 18, c: C.dim });
      t(g, L, 452, "100 days, illustrative", { s: 13, w: 700, up: true, c: C.dim });
      note(g, 500, "No new trades in a blackout.");
      return g; }],
  });

  // ---- Straight Line Extrapolation: C and D from A (the curve) and B (on the chart)
  redo("Straight Line Extrapolation", {
    C: ["The candles keep going", e => {
      const g = card(e, "Forever, in one direction", "Straight Line Extrapolation");
      const c = chart(g, [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47], [47, 55, 45, 54], [54, 58, 50, 52], [52, 54, 45, 47], [47, 49, 40, 42], [42, 44, 35, 37]], { y0: 150, y1: 470, x1: 500, lo: 20, hi: 100 });
      ln(g, c.X(0), c.Y(32), c.X(7) + 20, c.Y(92), C.red, 2.5, "8 6"); t(g, c.X(7) + 20, c.Y(92) - 12, "what you project", { s: 15, w: 800, a: "end", c: C.red, up: true });
      t(g, c.X(7), c.Y(30), "what price does", { s: 15, w: 800, a: "end", up: true });
      note(g, 512, "A primary cause of holding too long and not taking profits.", { s: 16 });
      return g; }],
    D: ["The gap grows", e => {
      const g = card(e, "Projection against price", "Straight Line Extrapolation");
      path(g, "M50 450 C 150 400, 250 280, 330 250 S 460 300, 540 400", C.ink, 4);
      ln(g, 50, 450, 560, 150, C.red, 2.5, "8 6");
      ln(g, 520, 175, 520, 382, C.red, 2); head(g, 520, 382, 90, C.red, 10); head(g, 520, 175, -90, C.red, 10);
      call(g, 300, 440, 516, 330, "holding too long", { s: 16, c: C.red });
      dot(g, 330, 250, 9, C.ink); t(g, 330, 228, "take profits here", { s: 15, w: 800, a: "middle" });
      t(g, L, 150, "what you project", { s: 15, w: 800, c: C.red, up: true }); t(g, L, 172, "what price does", { s: 15, w: 800, up: true });
      note(g, 510, "The human tendency to project current price movement infinitely in one direction.", { s: 15, w: 600 });
      return g; }],
  });

  // ---- Scaling: C and D from A (bars on the profit line) and B (three scales)
  const profitAxis = (g, y, x0 = L + 10, x1 = R - 10) => { ln(g, x0, y, x1, y, C.ink, 2); const X = v => x0 + (x1 - x0) * v / 100; [0, 30, 40, 50, 70, 100].forEach(v => { ln(g, X(v), y, X(v), y + 8, C.ink, 2); num(g, X(v), y + 30, `${v}%`, { s: 16, a: "middle" }); }); t(g, x0, y + 56, "option profit", { s: 13, w: 800, up: true, c: C.dim }); return X; };
  redo("Scale / Scaling", {
    C: ["Three boxes on the line", e => {
      const g = card(e, "Where each scale happens", "Scale / Scaling");
      const X = profitAxis(g, 400);
      [[30, 40, "First scale", "50% of contracts", true], [50, 70, "Second scale", "", false], [100, 100, "Final scale", "", false]].forEach(([a, b, h1, h2, on], k) => {
        const xa = X(a), xb = Math.max(X(b), xa + 8); rect(g, xa, 370, xb - xa, 30, on ? C.red : C.ink);
        const bx = [L, 230, 420][k]; box(g, bx, 160, 144, 110, "", { fill: on ? C.ink : "#fff" });
        num(g, bx + 12, 192, String(k + 1), { s: 26, c: C.red }); t(g, bx + 12, 222, h1, { s: 16, w: 800, c: on ? "#fff" : C.ink }); if (h2) t(g, bx + 12, 248, h2, { s: 14, w: 600, c: "#ddd" });
        ln(g, bx + 72, 272, (xa + xb) / 2, 366, C.dim, 1.5, "4 4");
      });
      note(g, 512, "The first is always 50% of contracts.", { s: 16 });
      return g; }],
    D: ["Contracts left", e => {
      const g = card(e, "Half off at the first scale", "Scale / Scaling");
      const X = profitAxis(g, 420);
      const col = (x, n, lab, red) => { for (let k = 0; k < n; k++) rect(g, x - 14, 380 - k * 22, 28, 18, red ? C.red : C.ink); t(g, x, 380 - n * 22 - 6, lab, { s: 14, w: 800, a: "middle", c: red ? C.red : C.ink }); };
      col(X(0) + 16, 10, "all", false); col(X(35), 5, "half", true); col(X(60), 3, "", false); col(X(100) - 16, 1, "", false);
      t(g, L, 128, "contracts held, illustrative", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 512, "Lock in profit, reduce risk.", { s: 16 });
      return g; }],
  });

  // ---- 50% Drawdown: C and D from A and B
  const profitCurve = (g, d, o = {}) => { path(g, d, C.ink, 4); };
  redo("Profit Drawdown Rule / The 50% Drawdown Rule", {
    C: ["Measured from the peak", e => {
      const g = card(e, "After scaling, half the highest profit is the line", "The 50% Drawdown Rule");
      ln(g, L, 470, R, 470, C.ink, 1.5); t(g, L, 494, "no profit", { s: 13, w: 800, up: true, c: C.dim });
      profitCurve(g, "M50 470 C 120 420, 170 330, 230 300 S 300 160, 340 160 S 430 300, 500 330");
      dot(g, 230, 300, 9, C.ink); t(g, 214, 290, "scale", { s: 14, w: 800, a: "end", up: true });
      ln(g, 340, 160, R, 160, C.ink, 1.5, "4 4"); t(g, 546, 150, "highest profit reached", { s: 14, w: 800, a: "end", up: true });
      ln(g, L, 315, R, 315, C.red, 2.5, "8 6"); t(g, L + 4, 305, "50% of it", { s: 14, w: 800, up: true, c: C.red });
      ln(g, 556, 160, 556, 470, C.dim, 1.5); head(g, 556, 160, -90, C.dim, 9); head(g, 556, 470, 90, C.dim, 9);
      dot(g, 480, 318, 11, C.red); t(g, 470, 352, "close all remaining", { s: 15, w: 800, a: "end", c: C.red });
      return g; }],
    D: ["Hold or close", e => {
      const g = card(e, "At any time after scaling", "The 50% Drawdown Rule");
      const panel = (x, dip, ok) => {
        const top = 200, base = 430, half = (top + base) / 2;
        ln(g, x, base, x + 240, base, C.ink, 1.5); ln(g, x, top, x + 240, top, C.ink, 1, "4 4"); ln(g, x, half, x + 240, half, C.red, 2, "6 5");
        path(g, `M${x} ${base} C ${x + 50} ${base - 80}, ${x + 70} ${top}, ${x + 110} ${top} S ${x + 180} ${dip}, ${x + 230} ${dip - 20}`, C.ink, 3.5);
        if (ok) tick(g, x + 120, 480, 14); else cross(g, x + 120, 480, 12);
        t(g, x + 120, 516, ok ? "above half: hold" : "half reached: close all", { s: 16, w: 800, a: "middle", c: ok ? C.ink : C.red });
      };
      panel(L, 290, true); panel(320, 360, false);
      t(g, L, 160, "highest profit · dashed: 50% of it", { s: 13, w: 800, up: true, c: C.dim });
      return g; }],
  });

  // ---- Runners: C and D from A (contracts) and B (on the chart)
  redo("Runners", {
    C: ["Along the trend", e => {
      const g = card(e, "Fewer contracts at each scale", "Runners");
      const S = [[30, 34, 28, 33], [33, 38, 32, 37], [37, 43, 36, 42], [42, 48, 41, 47], [47, 53, 46, 52], [52, 59, 51, 58]];
      const c = chart(g, S, { y0: 140, y1: 330, x1: R - 10, lo: 24, hi: 64 });
      [[0, 10, ""], [2, 5, "scale"], [4, 3, "scale"], [5, 2, "runners"]].forEach(([i, n, lab], k) => {
        for (let j = 0; j < n; j++) rect(g, c.X(i) - 15 + (j % 2) * 16, 450 - Math.floor(j / 2) * 18, 14, 14, k === 3 ? C.red : C.ink);
        ln(g, c.X(i), c.Y(S[i][2]) + 6, c.X(i), 360, C.dim, 1, "3 4");
        if (lab) t(g, c.X(i), 486, lab, { s: 13, w: 800, a: "middle", up: true, c: k === 3 ? C.red : C.ink });
      });
      note(g, 520, "The final 1–4 contracts, held as price trends further.", { s: 15, w: 600 });
      return g; }],
    D: ["What stays in", e => {
      const g = card(e, "Scaled out along the way", "Runners");
      [[10, "entry"], [5, "scale"], [3, "scale"], [2, "runners"]].forEach(([n, lab], k) => { const x = L + 20 + k * 132; for (let j = 0; j < n; j++) rect(g, x + (j % 2) * 34, 430 - Math.floor(j / 2) * 34 - 30, 30, 30, k === 3 ? C.red : k ? C.ink : C.band, k ? null : C.grey, 1.5); t(g, x + 32, 466, lab, { s: 15, w: 800, a: "middle", up: true, c: k === 3 ? C.red : C.ink }); if (k < 3) head(g, x + 104, 330, 0, C.dim, 10); });
      num(g, R, 190, "1–4", { s: 60, a: "end", c: C.red, f: "big" });
      t(g, L, 150, "contracts, illustrative", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 510, "Still in as price trends further.", { s: 16 });
      return g; }],
  });
  const d6 = i => [33, 37, 42, 47, 52, 58][i] + 6;

  // ---- Stick Save: C and D from A and B
  redo("Stick Save", {
    C: ["Two candles", e => {
      const g = card(e, "Through at the close, back by morning", "Stick Save");
      const c = chart(g, [[60, 62, 44, 46], [46, 60, 45, 58]], { x0: 120, x1: 420, y0: 150, y1: 460, lo: 36, hi: 70 });
      level(g, c.Y(52), L, "stop level", { x1: 450 });
      t(g, c.X(0), 490, "daily close\nbeyond the stop", { s: 15, w: 800, a: "middle", lh: 19 }); t(g, c.X(1), 490, "next morning:\nback beyond", { s: 15, w: 800, a: "middle", lh: 19, c: C.red });
      t(g, L, 140, "no longer a stop condition", { s: 14, w: 800, up: true, c: C.red });
      return g; }],
    D: ["Worth waiting for", e => {
      const g = card(e, "Removed from a stop condition", "Stick Save");
      const c = chart(g, [[40, 46, 38, 45], [45, 52, 44, 51], [51, 56, 49, 54], [54, 55, 41, 43], [43, 57, 42, 56], [56, 62, 55, 61]], { y0: 160, y1: 450, x1: 440, mark: { 3: "hl", 4: "hl" }, lo: 30, hi: 68 });
      level(g, c.Y(47), L + 6, "stop", { x1: 440 });
      call(g, 70, 200, c.X(3), c.Y(43) - 4, "closes beyond", { s: 15 }); call(g, 290, 160, c.X(4), c.Y(57), "next morning: back", { s: 15, c: C.red });
      note(g, 500, "Occurs more often than most traders expect.", { s: 16 });
      return g; }],
  });

  // ---- Trigger Candle: D from A, B, C (both setups on the chart)
  redo("Trigger Candle", {
    D: ["Both trends", e => {
      const g = card(e, "The candle at the trend's extreme", "Trigger Candle");
      const draw = (x, bull) => { const S = bull ? LCD : HCD; const c = chart(g, S.slice(0, 7), { x0: x, x1: x + 240, y0: 170, y1: 440, mark: { 5: "hl" } }); const v = bull ? S[5][1] : S[5][2]; ln(g, c.X(5), c.Y(v), x + 240, c.Y(v), C.lvl, 2.5, "7 5"); t(g, x + 120, 150, bull ? "LCD · the low" : "HCD · the high", { s: 17, w: 800, a: "middle" }); t(g, x + 120, 478, bull ? "sets the high\nto break" : "sets the low\nto break", { s: 15, w: 700, a: "middle", lh: 19, c: C.red }); };
      draw(L, true); draw(320, false);
      return g; }],
  });

  // ---- Trade sizes: C and E, a share of the total allocation
  const SZ = { "Lotto Trade": ["Lotto", 1], "Macro Trade": ["Macro", 2], "Core Trade": ["Core", 4] };
  const allocBar = e => {
    const [nm, v] = SZ[e.term], g = card(e, "Out of your total allocation", shortTerm(e.term));
    const top = 140, base = 500, x = L + 10, w = 110, U = (base - top) / 100;
    rect(g, x, top, w, base - top, "#fff", C.ink, 2); rect(g, x, base - v * U, w, v * U, C.red);
    t(g, x + w / 2, top + 30, "100%", { s: 22, w: 800, a: "middle", f: "num" }); t(g, x + w / 2, top + 52, "total\nallocation", { s: 14, w: 700, a: "middle", c: C.dim, lh: 17 });
    ln(g, x + w, base - v * U, 250, 240, C.dim, 1.5, "4 4"); ln(g, x + w, base, 250, 440, C.dim, 1.5, "4 4");
    rect(g, 250, 240, 200, 200, C.red); num(g, 350, 360, `${v}%`, { s: 72, a: "middle", c: "#fff", f: "big" });
    t(g, 470, 300, nm, { s: 22, w: 800, c: C.red }); t(g, 470, 326, "maximum\nposition\nsize", { s: 15, w: 700, lh: 19 });
    t(g, 250, 476, "zoomed in", { s: 13, w: 800, up: true, c: C.dim });
    return g;
  };
  const allocPie = e => {
    const [nm, v] = SZ[e.term], g = card(e, "A slice of the whole", shortTerm(e.term));
    const cx = 200, cy = 320, r = 160;
    circ(g, cx, cy, r, "#fff", C.ink, 2);
    let a = 0; [["Lotto", 1], ["Macro", 2], ["Core", 4]].forEach(([n, p]) => { wedge(g, cx, cy, r, a, a + p * 3.6, n === nm ? C.red : C.band); a += p * 3.6 + 1.5; });
    circ(g, cx, cy, r, null, C.ink, 2);
    t(g, cx, cy + 6, "total allocation", { s: 16, w: 700, a: "middle", c: C.dim });
    [["Lotto", 1], ["Macro", 2], ["Core", 4]].forEach(([n, p], k) => { const on = n === nm, y = 210 + k * 70; num(g, 400, y, `${p}%`, { s: 40, c: on ? C.red : C.dim, f: "big" }); t(g, 470, y - 6, n, { s: 18, w: 800, c: on ? C.red : C.dim }); });
    t(g, 400, 410, "maximum position size,\nslices to scale", { s: 14, w: 700, c: C.dim, lh: 18 });
    return g;
  };
  ["Lotto Trade", "Macro Trade", "Core Trade"].forEach(term => redo(term, { C: ["Zoomed in", allocBar], E: ["A slice of the whole", allocPie] }));

  // ---- LCD and HCD: C and D, versions of A and B on the chart
  const reversalFull = (e, bull, kicker, withEntry) => {
    const g = card(e, kicker, shortTerm(e.term));
    const S = bull ? LCD : HCD, c = chart(g, S, { y0: 150, y1: 480, x1: 420, mark: { 5: "hl", 6: "hl" } });
    const v = bull ? S[5][1] : S[5][2];
    level(g, c.Y(v), c.X(5), bull ? "Trigger high" : "Trigger low", { x1: 420 });
    t(g, c.X(5), bull ? c.Y(S[5][2]) + 26 : c.Y(S[5][1]) - 14, "trigger", { s: 13, w: 800, a: "middle", up: true, c: C.red });
    t(g, c.X(6), bull ? c.Y(S[6][2]) + 26 : c.Y(S[6][1]) - 14, "confirmation", { s: 13, w: 800, a: "middle", up: true });
    if (withEntry) { ln(g, c.X(7), 150, c.X(7), 480, C.red, 2, "4 4"); t(g, c.X(7) - 10, bull ? 170 : 440, "entry authorized,\nthe following\ntrading day", { s: 13, w: 800, a: "end", c: C.red, lh: 16 }); }
    note(g, 516, bull ? "The Confirmation Candle must close above the Trigger Candle's high on the Daily Chart." : "The Confirmation Candle must close below the Trigger Candle's low on the Daily Chart.", { s: 14, w: 600 });
    return g;
  };
  redo("LCD (Low Close Doji)", { C: ["Both candles marked", e => reversalFull(e, true, "A bullish reversal", false)], D: ["The day after", e => reversalFull(e, true, "Entry authorized the following trading day", true)] });
  redo("HCD (High Close Doji)", { C: ["Both candles marked", e => reversalFull(e, false, "A bearish reversal", false)], D: ["The day after", e => reversalFull(e, false, "Entry authorized the following trading day", true)] });
  redo("Confirmation Candle", { D: ["On the chart, bearish", e => reversal(e, false, "confirm", "The close that authorizes entry")] });

  // ---- Financial Physics: B to D, like A, with the outside force
  const physics = (e, kind) => {
    const g = card(e, { start: "An outside force puts it in motion", stop: "An outside force stops it", both: "At rest, in motion, at rest" }[kind], "Financial Physics");
    const data = kind === "start" ? [[40, 42, 38, 41], [41, 43, 39, 40], [40, 42, 38, 41], [41, 56, 40, 55], [55, 60, 53, 59], [59, 64, 57, 63], [63, 68, 61, 67]]
      : kind === "stop" ? [[30, 36, 29, 35], [35, 41, 34, 40], [40, 46, 39, 45], [45, 51, 44, 50], [50, 53, 46, 48], [48, 51, 45, 49], [49, 52, 46, 48]]
      : [[30, 32, 28, 31], [31, 33, 29, 30], [30, 42, 29, 41], [41, 47, 40, 46], [46, 52, 45, 51], [51, 55, 50, 54], [54, 56, 49, 51], [51, 54, 49, 52]];
    const c = chart(g, data, { y0: 170, y1: 460, x1: R - 20, lo: 20, hi: 70, mark: kind === "start" ? { 3: "hl" } : kind === "both" ? { 2: "hl" } : {} });
    const wall = (i, y0, y1) => { rect(g, c.X(i) + c.step / 2 - 4, c.Y(y1), 8, c.Y(y0) - c.Y(y1), C.ink); t(g, c.X(i) + c.step / 2, c.Y(y1) - 10, "outside force", { s: 13, w: 800, a: "middle", up: true }); };
    if (kind === "start") { t(g, c.X(1), c.Y(46), "at rest", { s: 15, w: 800, a: "middle", up: true, c: C.dim }); call(g, 60, 220, c.X(3) - 8, c.Y(50), "an outside force", { s: 15, c: C.red }); ln(g, c.X(4), c.Y(52), c.X(6) + 30, c.Y(76), C.red, 2.5, "6 5"); head(g, c.X(6) + 30, c.Y(76), -50, C.red, 10); t(g, c.X(5), c.Y(48), "in motion", { s: 15, w: 800, a: "middle", up: true }); }
    if (kind === "stop") { t(g, c.X(1), c.Y(48), "in motion", { s: 15, w: 800, a: "middle", up: true }); wall(3, 40, 58); t(g, c.X(5) + 10, c.Y(40), "at rest", { s: 15, w: 800, a: "middle", up: true, c: C.dim }); }
    if (kind === "both") { t(g, c.X(0) + 10, c.Y(38), "at rest", { s: 14, w: 800, a: "middle", up: true, c: C.dim }); call(g, 60, 220, c.X(2) - 8, c.Y(37), "a force starts it", { s: 15, c: C.red }); t(g, c.X(3) + 10, c.Y(56), "in motion", { s: 14, w: 800, a: "middle", up: true }); wall(5, 44, 60); t(g, c.X(7), c.Y(44), "at rest", { s: 14, w: 800, a: "middle", up: true, c: C.dim }); }
    note(g, 506, kind === "stop" ? "Price in motion stays in motion unless acted upon by an outside force." : kind === "start" ? "Price at rest stays at rest unless acted upon by an outside force." : "At least a three-candle trend: likely to continue or return to that trend.", { s: 15, w: 600 });
    return g;
  };
  redo("Financial Physics", { B: ["Put in motion", e => physics(e, "start")], C: ["Stopped", e => physics(e, "stop")], D: ["Started and stopped", e => physics(e, "both")] });

  // ---- Dirty trends: B to D, like A (on the chart)
  const dirty = (e, kind) => {
    const g = card(e, { up: "Dirty uptrend, into an HCD", step: "One candle out of line", two: "Clean against dirty" }[kind], "Dirty Downtrend / Uptrend");
    if (kind === "two") {
      const clean = [[86, 88, 78, 80], [80, 83, 71, 73], [73, 75, 64, 66], [66, 69, 57, 60], [60, 62, 50, 53]], dirt = [[86, 88, 78, 80], [80, 82, 72, 74], [74, 84, 73, 82], [82, 83, 62, 64], [64, 66, 52, 54]];
      chart(g, clean, { x0: L, x1: 280, y0: 170, y1: 420, lo: 44, hi: 92 }); const c = chart(g, dirt, { x0: 320, x1: R, y0: 170, y1: 420, lo: 44, hi: 92, mark: { 2: "hl" } });
      circ(g, c.X(2), c.Y(78), 34, null, C.red, 2, "5 4");
      t(g, 158, 150, "clean", { s: 17, w: 800, a: "middle" }); t(g, 442, 150, "dirty", { s: 17, w: 800, a: "middle", c: C.red });
      tick(g, 158, 456, 14); t(g, 442, 462, "size down at least 1%", { s: 15, w: 800, a: "middle", c: C.red });
      note(g, 510, "Most, not all, of the requirements. Still tradeable.", { s: 16 });
      return g;
    }
    const down = kind === "step" ? [[86, 88, 78, 80], [80, 83, 71, 73], [73, 75, 64, 66], [66, 69, 57, 60], [60, 70, 59, 68], [68, 69, 48, 50], [50, 52, 41, 45], [46, 60, 44, 58], [58, 65, 56, 63]]
      : [[86, 88, 78, 80], [80, 83, 71, 73], [73, 82, 72, 80], [80, 81, 64, 66], [66, 69, 57, 60], [60, 62, 50, 53], [53, 57, 41, 46], [47, 61, 45, 59], [59, 66, 57, 64]];
    const ci = kind === "step" ? 4 : 2;
    const S = kind === "up" ? mirror(down) : down, c = chart(g, S, { y0: 150, y1: 470, x1: 440, mark: { [ci]: "hl" } });
    const tv = kind === "up" ? S[6][2] : S[6][1];
    ln(g, c.X(6), c.Y(tv), 440, c.Y(tv), C.lvl, 2.5, "8 6"); rect(g, 444, c.Y(tv) - 14, 116, 28, C.tag); t(g, 502, c.Y(tv) + 6, kind === "up" ? "TRIGGER LOW" : "TRIGGER HIGH", { s: 13, w: 800, a: "middle" });
    const mid = ci === 2 ? 77 : 64, cy = kind === "up" ? 100 - mid : mid; circ(g, c.X(ci), c.Y(cy), 36, null, C.red, 2, "5 4");
    call(g, 230, kind === "up" ? 470 : 170, c.X(ci) + 30, c.Y(cy), "breaks the clean\nstep", { s: 15, c: C.red });
    note(g, 510, "Still tradeable: position size down at least 1%.", { s: 16 });
    return g;
  };
  redo("Dirty Downtrend / Dirty Uptrend", { B: ["Dirty uptrend", e => dirty(e, "up")], C: ["Side by side", e => dirty(e, "two")], D: ["A bigger break", e => { const g = dirty(e, "step"); return g; }] });

  // ---- 1Up / 2Up: C to E, like B (on the chart)
  const UPD = [[50, 82, 48, 78], [78, 80, 60, 62], [62, 66, 54, 64], [64, 70, 60, 68], [68, 69, 52, 54], [54, 58, 30, 34], [42, 50, 41, 47], [47, 48, 40, 43], [43, 50, 42, 48], [48, 52, 45, 50]];
  const road = (g, x, ya, yb, lab, col = C.ink) => { ln(g, x, ya, x, yb, col, 2); head(g, x, ya, ya < yb ? -90 : 90, col, 9); head(g, x, yb, ya < yb ? 90 : -90, col, 9); t(g, x + 10, (ya + yb) / 2 + 5, lab, { s: 14, w: 800, c: col }); };
  redo("1Up / 2Up / 1Down / 2Down", {
    C: ["The upside", e => {
      const g = card(e, "1Up to enter, 2Up to aim for", "1Up / 2Up");
      const c = chart(g, UPD, { y0: 130, y1: 500, x1: 400, mark: { 9: "hl" } });
      level(g, c.Y(82), c.X(0), "2Up", { x1: 400 }); level(g, c.Y(70), c.X(3), "1Up", { x1: 400 });
      road(g, 380, c.Y(70), c.Y(82), "");
      t(g, 404, c.Y(70) + 40, "at least 4%\nopen road", { s: 14, w: 800, lh: 18, c: C.red });
      t(g, L, 530, "1Up: entry candidate · 2Up: momentum target", { s: 15, w: 700 });
      return g; }],
    D: ["The downside", e => {
      const g = card(e, "1Down to enter, 2Down to aim for", "1Down / 2Down");
      const c = chart(g, mirror(UPD), { y0: 130, y1: 500, x1: 400, mark: { 9: "hl" } });
      level(g, c.Y(18), c.X(0), "2Down", { x1: 400 }); level(g, c.Y(30), c.X(3), "1Down", { x1: 400 });
      road(g, 380, c.Y(30), c.Y(18), "");
      t(g, 404, c.Y(30) - 42, "at least 4%\nopen road", { s: 14, w: 800, lh: 18, c: C.red });
      t(g, L, 530, "1Down: entry candidate · 2Down: momentum target", { s: 15, w: 700 });
      return g; }],
    E: ["A Speedbump in the road", e => {
      const g = card(e, "The road must be free of Speedbumps", "1Up / 2Up / 1Down / 2Down");
      const c = chart(g, UPD, { y0: 130, y1: 500, x1: 400, mark: { 9: "hl" } });
      level(g, c.Y(82), c.X(0), "2Up", { x1: 400 }); level(g, c.Y(70), c.X(3), "1Up", { x1: 400 });
      ln(g, c.X(1), c.Y(76), 400, c.Y(76), C.red, 3); t(g, 396, c.Y(76) - 8, "speedbump", { s: 13, w: 800, a: "end", up: true, c: C.red });
      cross(g, 430, c.Y(76) + 2, 12);
      note(g, 520, "At least 4% of open road, free of Speedbumps, between the Entry Level and the target.", { s: 15, w: 600 });
      return g; }],
  });

  // ---- Battlezones: C to E, like B
  const zonesChart = (g, d, lines, o = {}) => {
    const c = chart(g, d, { y0: 140, y1: 500, x1: 440, lo: o.lo ?? 14, hi: o.hi ?? 86, pre: (X, Y) => lines.slice(0, -1).forEach((a, k) => rect(g, L + 6, Y(lines[k + 1]), 440 - L - 6, Y(a) - Y(lines[k + 1]), k % 2 ? "#f0dcd8" : C.band)), mark: o.mark });
    lines.forEach(v => level(g, c.Y(v), L + 6, "Battleline", { x1: 440 }));
    return c;
  };
  redo("Battlezones", {
    C: ["Three zones", e => {
      const g = card(e, "Zone to zone, upward", "Battlezones");
      const c = zonesChart(g, [[20, 24, 18, 22], [22, 30, 21, 28], [28, 36, 27, 34], [34, 40, 31, 36], [36, 50, 35, 48], [48, 54, 44, 46], [46, 64, 45, 62], [62, 72, 60, 70]], [18, 34, 50, 66, 82]);
      ["zone 1", "zone 2", "zone 3", "zone 4"].forEach((z, k) => t(g, L + 14, c.Y(26 + k * 16) + 5, z, { s: 13, w: 800, up: true, c: C.dim }));
      return g; }],
    D: ["Settles, then moves", e => {
      const g = card(e, "Each zone has its own behaviour", "Battlezones");
      const c = zonesChart(g, [[38, 44, 36, 42], [42, 46, 37, 39], [39, 45, 36, 43], [43, 46, 38, 40], [40, 45, 37, 44], [44, 58, 43, 57], [57, 62, 52, 54], [54, 61, 53, 59], [59, 62, 54, 56]], [34, 50, 66], { lo: 26, hi: 74 });
      call(g, 70, 470, c.X(2), c.Y(36), "inside a zone: back and forth", { s: 14 }); call(g, 250, 180, c.X(5), c.Y(56), "through the line: the next zone", { s: 14, c: C.red });
      return g; }],
    E: ["Downward", e => {
      const g = card(e, "Zone to zone, downward", "Battlezones");
      zonesChart(g, mirror([[20, 24, 18, 22], [22, 30, 21, 28], [28, 36, 27, 34], [34, 40, 31, 36], [36, 50, 35, 48], [48, 54, 44, 46], [46, 64, 45, 62], [62, 72, 60, 70]]), [82, 66, 50, 34, 18].reverse());
      note(g, 530, "Behaving uniquely within each zone, from bot and algo programming.", { s: 14, w: 600 });
      return g; }],
  });

  // ---- Battlezone Rules: C to E, like B
  redo("Battlezone Rules", {
    C: ["Breaks down, to the middle", e => {
      const g = card(e, "Through the line, then to the middle", "Battlezone Rules");
      const d = mirror([[30, 36, 28, 34], [34, 40, 32, 38], [38, 44, 36, 42], [42, 52, 41, 50], [50, 60, 48, 58], [58, 66, 56, 64]]);
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, slots: 7, lo: 10, hi: 80, pre: (X, Y) => rect(g, L + 6, Y(54), 440 - L - 6, Y(16) - Y(54), C.band) });
      level(g, c.Y(54), L + 6, "Battleline", { x1: 440 }); level(g, c.Y(16), L + 6, "Battleline", { x1: 440 });
      ln(g, L + 6, c.Y(35), 440, c.Y(35), C.ink, 1.5, "3 5"); t(g, L + 14, c.Y(35) - 8, "middle", { s: 14, w: 800, up: true });
      call(g, 110, 470, c.X(3) + 6, c.Y(53), "breaks through", { s: 15 }); arrow(g, c.X(5) + 20, c.Y(40), c.X(6), c.Y(35) + 4, C.red, 3);
      return g; }],
    D: ["Where trades go", e => {
      const g = card(e, "Edges only", "Battlezone Rules");
      const d = [[48, 52, 46, 50], [50, 56, 49, 55], [55, 62, 54, 60], [60, 66, 58, 64], [64, 68, 60, 62], [62, 64, 56, 58], [58, 60, 50, 52], [52, 56, 49, 54]];
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, lo: 38, hi: 78, pre: (X, Y) => rect(g, L + 6, Y(70), 440 - L - 6, Y(48) - Y(70), C.band) });
      level(g, c.Y(70), L + 6, "Battleline", { x1: 440 }); level(g, c.Y(48), L + 6, "Battleline", { x1: 440 });
      ln(g, L + 6, c.Y(59), 440, c.Y(59), C.ink, 1.5, "3 5");
      tick(g, 470, c.Y(70) + 34, 12); tick(g, 470, c.Y(48) - 30, 12); cross(g, 470, c.Y(59), 10);
      t(g, 492, c.Y(70) + 40, "edge", { s: 14, w: 800 }); t(g, 492, c.Y(48) - 24, "edge", { s: 14, w: 800 }); t(g, 492, c.Y(59) + 6, "never", { s: 14, w: 800, c: C.red });
      return g; }],
    E: ["The middle first", e => {
      const g = card(e, "Reversion to the mean", "Battlezone Rules");
      const d = [[30, 36, 28, 34], [34, 40, 32, 38], [38, 48, 37, 46], [46, 56, 45, 55], [55, 66, 54, 64], [64, 67, 60, 62], [62, 66, 60, 65]];
      const c = chart(g, d, { y0: 140, y1: 500, x1: 440, lo: 20, hi: 90, pre: (X, Y) => rect(g, L + 6, Y(84), 440 - L - 6, Y(44) - Y(84), C.band) });
      level(g, c.Y(84), L + 6, "Battleline", { x1: 440 }); level(g, c.Y(44), L + 6, "Battleline", { x1: 440 });
      ln(g, L + 6, c.Y(64), 440, c.Y(64), C.red, 2.5, "8 5"); t(g, L + 14, c.Y(64) - 10, "the middle: price goes here first", { s: 14, w: 800, up: true, c: C.red });
      note(g, 528, "Trades are taken only at the edges, never the middle.", { s: 15 });
      return g; }],
  });

  // ---- Doji: B to D, like A (the anatomy)
  const dojiAt = (e, kind) => {
    const g = card(e, kind === "top" ? "At the high of a trend" : kind === "low" ? "At the low of a trend" : "Open and close nearly equal", "Doji Candle");
    if (kind === "three") {
      [[150, 300, 230, 330], [300, 190, 300, 420], [450, 260, 250, 270]].forEach(([x, oc, hi, lo], k) => { const H = [[200, 440], [170, 470], [180, 300]][k]; ln(g, x, H[0], x, H[1], C.dnE, 3); rect(g, x - 28, oc - 4, 56, 8, C.dn, C.dnE, 1.5); });
      t(g, 300, 500, "small body, wicks above and below", { s: 17, w: 800, a: "middle" });
      t(g, 300, 150, "open ≈ close", { s: 17, w: 800, a: "middle", c: C.red });
      return g;
    }
    const S = kind === "top" ? [[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47], [47, 54, 46, 53], [53, 60, 46, 53.4], [53, 54, 45, 46]] : mirror([[30, 36, 28, 35], [35, 42, 34, 41], [41, 48, 40, 47], [47, 54, 46, 53], [53, 60, 46, 53.4], [53, 54, 45, 46]]);
    const c = chart(g, S, { y0: 150, y1: 480, x1: 360, lo: 20, hi: 80, mark: { 4: "hl" } });
    const d = S[4];
    [["high", d[1]], ["open / close", d[0]], ["low", d[2]]].forEach(([lab, v]) => { ln(g, c.X(4) + 20, c.Y(v), 420, c.Y(v), C.dim, 1, "3 4"); t(g, 428, c.Y(v) + 5, lab, { s: 14, w: 800, up: true }); });
    note(g, 510, "Traditionally: indecision at a price level.", { s: 16 });
    return g;
  };
  redo("Doji Candle", { B: ["At the top", e => dojiAt(e, "top")], C: ["At the bottom", e => dojiAt(e, "low")], D: ["Three shapes", e => dojiAt(e, "three")] });

  // ---- Time Stop: C and D, like A and B
  redo("Time Stop", {
    C: ["On the chart", e => {
      const g = card(e, "Three days to reach the first scale", "Time Stop");
      const c = chart(g, [[40, 46, 38, 44], [44, 47, 41, 42], [42, 46, 40, 45], [45, 47, 41, 43]], { y0: 170, y1: 460, x1: 460, slots: 4, lo: 30, hi: 70 });
      ln(g, L, c.Y(58), 460, c.Y(58), C.ink, 2, "8 6"); t(g, L, c.Y(58) - 10, "minimum first scale", { s: 14, w: 800, up: true });
      ["entry", "day 2", "day 3", "day 4"].forEach((d, i) => t(g, c.X(i), 490, d, { s: 14, w: 800, a: "middle", up: true, c: i === 3 ? C.red : C.ink }));
      rect(g, c.X(3) - c.step / 2 + 4, 160, c.step - 8, 304, "rgba(199,32,38,.12)"); t(g, 478, 300, "morning:\nclose", { s: 15, w: 800, c: C.red, lh: 19 });
      note(g, 528, "Not reached within 3 days: closed on the morning of day 4.", { s: 15, w: 600 });
      return g; }],
    D: ["The progress bar", e => {
      const g = card(e, "No questions asked", "Time Stop");
      ["entry", "day 2", "day 3"].forEach((d, k) => { const y = 160 + k * 80; t(g, L, y + 26, d, { s: 17, w: 800 }); rect(g, 150, y, 380, 36, "#fff", C.ink, 2); rect(g, 150, y, [90, 150, 200][k], 36, C.band); });
      ln(g, 150 + 300, 150, 150 + 300, 390, C.ink, 2, "6 5"); t(g, 450, 412, "first scale", { s: 14, w: 800, a: "middle", up: true });
      rect(g, L, 430, R - L, 70, C.red); t(g, L + 16, 474, "Day 4, morning: close the position", { s: 20, w: 800, c: "#fff" });
      return g; }],
  });

  // ---- Leg In / Scale In: B to D new
  redo("Leg In / Scale In", {
    B: ["Both tranches, on the plan", e => {
      const g = card(e, "Pre-declared: two tranches", "Leg In / Scale In");
      const c = chart(g, [[50, 56, 48, 54], [54, 58, 46, 48], [48, 50, 40, 42], [42, 48, 41, 47], [47, 54, 45, 53], [53, 60, 52, 58]], { y0: 160, y1: 440, x1: 460, lo: 30, hi: 70 });
      [[0, 54, "tranche 1"], [3, 44, "tranche 2"]].forEach(([i, v, lab]) => { dot(g, c.X(i), c.Y(v), 10, C.red); t(g, c.X(i), c.Y(v) + (i ? 52 : -40), lab, { s: 14, w: 800, a: "middle", c: C.red, up: true }); });
      t(g, L, 150, "written before entry", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 480, "LEAPs only, when anticipating short-term volatility.", { s: 16 }); t(g, L, 520, "Rare.", { s: 18, w: 800, c: C.red });
      return g; }],
    C: ["The plan, not a reaction", e => {
      const g = card(e, "Same action, different reason", "Leg In / Scale In");
      box(g, L, 150, 250, 230, "", {}); t(g, L + 16, 186, "the plan", { s: 20, w: 800 }); ["tranche 1", "tranche 2", "LEAPs", "declared before entry"].forEach((x, k) => { tick(g, L + 30, 228 + k * 36, 9); t(g, L + 50, 234 + k * 36, x, { s: 15, w: 700 }); });
      box(g, 314, 150, 250, 230, "", { fill: C.band, stroke: C.grey }); t(g, 330, 186, "a reaction", { s: 20, w: 800, c: C.dim });
      path(g, "M340 230 L 400 260 L 450 300 L 520 330", C.dnE, 3); t(g, 330, 336, "the trade moved\nagainst you: add", { s: 14, w: 700, c: C.dim, lh: 18 }); cross(g, 520, 220, 14);
      note(g, 450, "Never a reaction to a trade moving against you.", { c: C.red });
      return g; }],
    D: ["Two halves", e => {
      const g = card(e, "One position, entered in two tranches", "Leg In / Scale In");
      rect(g, L, 220, 250, 110, C.ink); rect(g, L + 264, 220, 250, 110, "#fff", C.ink, 2, "8 6");
      t(g, L + 125, 284, "tranche 1", { s: 20, w: 800, a: "middle", c: "#fff" }); t(g, L + 389, 284, "tranche 2", { s: 20, w: 800, a: "middle" });
      t(g, L, 206, "at entry", { s: 13, w: 800, up: true, c: C.dim }); t(g, L + 264, 206, "as pre-declared", { s: 13, w: 800, up: true, c: C.dim });
      ["LEAPs only", "short-term volatility expected", "rare"].forEach((x, k) => t(g, L, 390 + k * 30, x, { s: 17, w: 700, c: k === 2 ? C.red : C.ink }));
      return g; }],
  });

  // ---- Emotional Tolerance: A and D, the loop (B) with the steady line (C)
  const loopWave = (g, cx, cy, r) => {
    circ(g, cx, cy, r, null, C.ink, 2.5);
    [["small size", -90], ["a trade", 30], ["win or loss,\nsame method", 150]].forEach(([lab, a]) => { const x = cx + r * Math.cos(a * Math.PI / 180), y = cy + r * Math.sin(a * Math.PI / 180); dot(g, x, y, 8, C.red); t(g, x + (a === 30 ? 12 : 0), y + (a === -90 ? -14 : 26), lab, { s: 14, w: 800, a: a === 30 ? "start" : "middle", lh: 17 }); });
    head(g, cx + r, cy - 6, 90, C.ink, 9);
  };
  redo("Emotional Tolerance", {
    A: ["Loop and line", e => {
      const g = card(e, "Built through small sizes and repetition", "Emotional Tolerance");
      loopWave(g, 180, 290, 85);
      const y = 300; ln(g, 330, y, R, y, C.ink, 3);
      let d = `M330 ${y}`; for (let k = 0; k < 6; k++) { const a = 60 - k * 10; d += ` q 19 ${k % 2 ? a : -a} 38 0`; } path(g, d, C.red, 2, "none", "5 4");
      t(g, 330, 400, "each repeat, the swing\nhas less pull", { s: 14, w: 700, c: C.dim, lh: 18 });
      note(g, 480, "The capacity to absorb wins and losses without deviating from the methodology.", { s: 15, w: 600 });
      return g; }],
    D: ["The waves settle", e => {
      const g = card(e, "Emotion arrives, the method holds", "Emotional Tolerance");
      const y = 300; ln(g, L, y, R, y, C.ink, 3); t(g, L, 150, "the methodology: the black line", { s: 13, w: 800, up: true });
      let d = `M${L} ${y}`; for (let k = 0; k < 10; k++) { const a = 120 - k * 12; d += ` q 26 ${k % 2 ? a : -a} 52 0`; } path(g, d, C.red, 2.5, "none", "6 4");
      for (let k = 0; k < 5; k++) { const x = L + 30 + k * 112; circ(g, x, 450, 16, null, C.ink, 2); head(g, x + 16, 446, 90, C.ink, 7); }
      t(g, L, 494, "small size, a trade, repeat", { s: 14, w: 800, up: true, c: C.dim });
      t(g, R, 150, "wins and losses", { s: 13, w: 800, a: "end", up: true, c: C.red });
      return g; }],
  });

  // ---- DCA: B to D, like A and B (redo all)
  const dcaChart = (g, o = {}) => {
    const c = chart(g, [[70, 72, 64, 66], [66, 68, 58, 60], [60, 62, 52, 54], [54, 56, 44, 46], [46, 48, 40, 42]], { y0: 160, y1: 460, x1: 420, slots: 6, lo: 30, hi: 80 });
    level(g, c.Y(48), L + 6, "stop", { x1: 420 });
    return c;
  };
  redo("DCA (Dollar Cost Averaging)", {
    B: ["Stop means close", e => {
      const g = card(e, "The stop triggers: the trade is closed", "DCA · Dollar Cost Averaging");
      const c = dcaChart(g);
      [1, 2].forEach(i => { const y = c.Y([0, 72, 66][i]) - 20; circ(g, c.X(i), y, 13, null, C.red, 2, "4 3"); cross(g, c.X(i), y, 6, C.red, 2.5); t(g, c.X(i) + 20, y - 8, "add?", { s: 13, w: 800, c: C.red }); });
      dot(g, c.X(3), c.Y(48), 10, C.ink); t(g, L + 6, c.Y(48) + 34, "closed. Period.", { s: 16, w: 800 });
      note(g, 510, "Never add to a losing position to reduce the cost basis.", { s: 15 });
      return g; }],
    C: ["Two paths at the stop", e => {
      const g = card(e, "A trade moves against you", "DCA · Dollar Cost Averaging");
      const c = dcaChart(g);
      const x = c.X(3), y = c.Y(48);
      path(g, `M${x} ${y} L ${x + 120} ${y - 30}`, C.ink, 3); t(g, x + 126, y - 30, "close", { s: 17, w: 800 }); tick(g, x + 190, y - 36, 10);
      path(g, `M${x} ${y} L ${x + 120} ${y + 70}`, C.red, 2.5, "none", "6 4"); t(g, x + 70, y + 110, "add more to lower\nthe cost basis", { s: 14, w: 800, c: C.red, lh: 17 }); cross(g, x + 140, y + 70, 10);
      t(g, L, 510, "Never done.", { s: 20, w: 800, c: C.red });
      return g; }],
    D: ["Each candle, the same answer", e => {
      const g = card(e, "No adding on the way down", "DCA · Dollar Cost Averaging");
      const c = dcaChart(g);
      [0, 1, 2].forEach(i => cross(g, c.X(i), c.Y([72, 68, 62][i]) - 22, 9));
      t(g, c.X(1), c.Y(72) - 50, "no add", { s: 14, w: 800, a: "middle", up: true, c: C.red });
      rect(g, L + 6, c.Y(48) + 24, 130, 40, C.ink); t(g, L + 71, c.Y(48) + 50, "CLOSE", { s: 18, w: 800, a: "middle", c: "#fff" });
      note(g, 510, "If the stop is triggered, the trade is closed. Period.", { s: 15 });
      return g; }],
  });

  // ---- Break Level: C and D, like A and B
  redo("Break Level", {
    C: ["Close, not touch", e => {
      const g = card(e, "Price must close beyond it", "Break Level");
      const c = chart(g, [[44, 58, 43, 48], [48, 60, 47, 57]], { x0: 120, x1: 440, y0: 160, y1: 460, lo: 36, hi: 66 });
      level(g, c.Y(52), L, "break level", { x1: 460 });
      cross(g, c.X(0), 490, 11); tick(g, c.X(1), 490, 13);
      t(g, c.X(0), 524, "touched, closed back", { s: 14, w: 800, a: "middle", c: C.red }); t(g, c.X(1), 524, "closed beyond", { s: 14, w: 800, a: "middle" });
      return g; }],
    D: ["Two jobs, one line", e => {
      const g = card(e, "Confirms the setup; also the 3rd Choice Stop", "Break Level");
      const c = chart(g, [[60, 62, 52, 54], [54, 56, 46, 48], [48, 50, 42, 44], [44, 54, 43, 53], [53, 60, 52, 58], [58, 63, 55, 61]], { y0: 150, y1: 460, x1: 440, mark: { 3: "hl" }, lo: 34, hi: 70 });
      level(g, c.Y(50), c.X(1), "break", { x1: 440 });
      call(g, 70, 200, c.X(3), c.Y(53) - 4, "1 · a close beyond: confirmed", { s: 14 });
      t(g, L, 500, "2 · after entry: the 3rd Choice Stop", { s: 15, w: 800, c: C.red });
      return g; }],
  });

  // ---- Absolute Loss: C and D, the style of A with the comparison of B
  redo("Absolute Loss", {
    C: ["Three contracts", e => {
      const g = card(e, "Inside 25%, or past it", "Absolute Loss");
      const top = 180, U = 8;
      [[15, true], [22, true], [31, false]].forEach(([v, ok], k) => { const x = 80 + k * 120; rect(g, x, top, 80, v * U, ok ? C.red : C.band, ok ? null : C.grey, 1.5); num(g, x + 40, top + v * U + 32, `${v}%`, { s: 26, a: "middle", c: ok ? C.ink : C.dim }); if (ok) tick(g, x + 40, top + v * U + 58, 10); else cross(g, x + 40, top + v * U + 58, 9); });
      ln(g, L, top, R, top, C.ink, 2); t(g, L, top - 12, "entry", { s: 14, w: 800, up: true, c: C.dim });
      ln(g, L, top + 20 * U, R, top + 20 * U, C.ink, 1.5, "4 4"); t(g, R, top + 20 * U - 8, "average below 20%", { s: 13, w: 800, a: "end", up: true });
      ln(g, L, top + 25 * U, R, top + 25 * U, C.red, 2.5, "8 6"); t(g, R, top + 25 * U + 22, "25% maximum", { s: 13, w: 800, a: "end", up: true, c: C.red });
      t(g, L, 140, "illustrative estimates", { s: 13, w: 800, up: true, c: C.dim });
      return g; }],
    D: ["Gain above, loss below", e => {
      const g = card(e, "On the option contract, from the entry price", "Absolute Loss");
      const y0 = 320; ln(g, L, y0, R, y0, C.ink, 2); t(g, R, y0 - 10, "entry", { s: 13, w: 800, a: "end", up: true, c: C.dim });
      const col = (x, gain, loss, ok) => { rect(g, x, y0 - gain * 4, 90, gain * 4, C.ink); rect(g, x, y0, 90, loss * 4, ok ? C.red : C.band, ok ? null : C.red, 2); num(g, x + 45, y0 + loss * 4 + 34, `${loss}%`, { s: 30, a: "middle", c: ok ? C.red : C.dim, f: "big" }); if (ok) tick(g, x + 130, y0 + loss * 2, 12); else cross(g, x + 130, y0 + loss * 2, 11); };
      col(80, 40, 20, true); col(330, 40, 32, false);
      t(g, L, 150, "black: Absolute Gain · red: Absolute Loss", { s: 13, w: 800, up: true, c: C.dim });
      t(g, L, 530, "Maximum acceptable 25%; average below 20%.", { s: 16, w: 800 });
      return g; }],
  });

  // ---- Battlelines: B corrected (no text over candles), C to E close to B
  const blines = (e, kicker, o = {}) => {
    const g = card(e, kicker, "Battlelines");
    const c = chart(g, RANGE, { y0: 150, y1: 470, x1: 440, mark: { 8: "hl" } });
    level(g, c.Y(76), c.X(3), "Battleline", { x1: 440 }); level(g, c.Y(30), c.X(6), "Battleline", { x1: 440 });
    return [g, c];
  };
  redo("Battlelines", {
    B: ["On the chart", e => {
      const [g, c] = blines(e, "Above and below the current price");
      dot(g, c.X(3), c.Y(76), 7, C.ink); dot(g, c.X(6), c.Y(30), 7, C.ink);
      t(g, L, 504, "Previous price discovery ended at each dot.", { s: 15, w: 700 });
      t(g, L, 530, "The entry and stop boundaries for every trade.", { s: 15, w: 700 });
      return g; }],
    C: ["Today between them", e => {
      const [g, c] = blines(e, "Price now sits between two lines");
      arrow(g, c.X(8), c.Y(57), c.X(8), c.Y(76) + 6, C.dim, 2, "5 4"); arrow(g, c.X(8), c.Y(46), c.X(8), c.Y(30) - 6, C.dim, 2, "5 4");
      t(g, c.X(8) + 18, c.Y(52) + 5, "today", { s: 13, w: 800, up: true, c: C.red });
      t(g, L, 520, "Every trade sits between two Battlelines.", { s: 16, w: 700 });
      return g; }],
    D: ["Where discovery ended", e => {
      const [g, c] = blines(e, "Where previous price discovery has ended");
      circ(g, c.X(3), c.Y(76), 18, null, C.red, 2.5); circ(g, c.X(6), c.Y(30), 18, null, C.red, 2.5);
      t(g, L, 140, "the high that held", { s: 13, w: 800, up: true, c: C.red });
      t(g, L, 520, "Each line starts at a turn in price.", { s: 16, w: 700 });
      return g; }],
    E: ["Entry and stop", e => {
      const [g, c] = blines(e, "The boundaries for every trade");
      t(g, 444, c.Y(76) + 36, "entry or stop", { s: 13, w: 800, up: true }); t(g, 444, c.Y(30) - 22, "entry or stop", { s: 13, w: 800, up: true });
      t(g, L, 520, "Which is which depends on the trade's direction.", { s: 15, w: 700 });
      return g; }],
  });

  // ---- Theta Decay: B to D, refined versions of A (numbers from the HB, Ch 6)
  const thetaCurve = (g, o = {}) => {
    const x0 = L + 20, x1 = 500, y0 = 460, X = d => x0 + (100 - d) / 80 * (x1 - x0), Y = p => y0 - p * 52;
    ln(g, x0, y0, x1 + 30, y0, C.ink, 2); ln(g, x0, y0, x0, 170, C.ink, 2);
    rect(g, X(30), 170, x1 + 30 - X(30), y0 - 170, "rgba(199,32,38,.08)");
    let d = ""; for (let k = 100; k >= 20; k -= 2) d += (d ? " L" : "M") + `${X(k)} ${Y(k > 30 ? 100 / k : 100 / k)}`;
    path(g, d, C.ink, 3.5);
    [[100, "100 days"], [30, "30"], [20, "20"]].forEach(([v, lab]) => { ln(g, X(v), y0, X(v), y0 + 8, C.ink, 2); t(g, X(v), y0 + 28, lab, { s: 14, w: 800, a: "middle" }); });
    t(g, x1 + 30, y0 + 48, "days to expiration", { s: 13, w: 800, a: "end", up: true, c: C.dim });
    return { X, Y };
  };
  redo("Theta Decay", {
    B: ["The curve, labelled", e => {
      const g = card(e, "The gain needed each day just to stand still", "Theta Decay");
      const { X, Y } = thetaCurve(g);
      dot(g, X(30), Y(3.33), 8, C.red); t(g, X(30) - 12, Y(3.33) - 6, "30 days: 3.33% a day", { s: 14, w: 800, a: "end", c: C.red });
      dot(g, X(20), Y(5), 8, C.red); t(g, X(20) - 12, Y(5) - 4, "20 days: 5%", { s: 14, w: 800, a: "end", c: C.red });
      t(g, X(95), Y(1) - 60, "a penny a day is nothing", { s: 14, w: 700, c: C.dim });
      t(g, X(30) + 8, 430, "never\nunder 30", { s: 13, w: 800, up: true, c: C.red, lh: 16 });
      return g; }],
    C: ["Two numbers", e => {
      const g = card(e, "The same penny, less time value left", "Theta Decay");
      const { X, Y } = thetaCurve(g);
      [[30, 3.33], [20, 5]].forEach(([d, p]) => { ln(g, X(d), Y(p), X(d), 460, C.red, 2, "4 4"); ln(g, L + 20, Y(p), X(d), Y(p), C.red, 2, "4 4"); num(g, L + 30, Y(p) - 8, `${p}%`, { s: 28, c: C.red, f: "big" }); });
      note(g, 528, "No option is traded with less than thirty days to expiration.", { s: 15 });
      return g; }],
    D: ["Steeper at the end", e => {
      const g = card(e, "Fixed, unavoidable, predictable", "Theta Decay");
      const { X, Y } = thetaCurve(g);
      ln(g, X(90), Y(100 / 90) + 30, X(60), Y(100 / 60) + 26, C.dim, 2); t(g, X(80), Y(1.2) + 56, "gentle", { s: 14, w: 800, a: "middle", c: C.dim, up: true });
      ln(g, X(26), Y(100 / 26) + 40, X(20) + 10, Y(5) - 30, C.red, 3); t(g, X(30) - 16, Y(4.2), "brutal", { s: 15, w: 800, a: "end", c: C.red, up: true });
      note(g, 528, "The primary reason options expire worthless.", { s: 15 });
      return g; }],
  });

  // ---- LEAPs: B to D, refined A, out to a year
  const dayLine = (g, y, max = 365) => {
    const x0 = L + 4, x1 = R - 4, X = d => x0 + (x1 - x0) * d / max;
    ln(g, x0, y, x1, y, C.ink, 2); head(g, x1, y, 0, C.ink, 9);
    [0, 30, 60, 90, 180, 270, 365].forEach(d => { ln(g, X(d), y, X(d), y + 8, C.ink, 2); t(g, X(d), y + 28, String(d), { s: 14, w: 800, a: "middle", f: "num" }); });
    t(g, x1, y + 52, "days of time value left", { s: 13, w: 800, a: "end", up: true, c: C.dim });
    return X;
  };
  redo("LEAPs (MrNotAdvice definition)", {
    B: ["Out to a year", e => {
      const g = card(e, "Days of time value left on the option", "LEAPs");
      const X = dayLine(g, 380);
      rect(g, X(0), 300, X(30) - X(0), 60, C.band); t(g, X(0), 276, "under 30:\nnot traded", { s: 13, w: 800, c: C.dim, lh: 16 });
      dot(g, X(60), 380, 9, C.ink); t(g, X(60) + 8, 200, "standard structure,\nabout two months", { s: 13, w: 800, lh: 16 }); ln(g, X(60), 190, X(60), 370, C.ink, 1.5, "3 3");
      rect(g, X(90), 320, X(365) - X(90), 40, C.red); t(g, X(90) + 12, 346, "LEAPs: more than 90 days", { s: 16, w: 800, c: "#fff" });
      note(g, 500, "Not the traditional definition.", { s: 16 });
      return g; }],
    C: ["Twelve months", e => {
      const g = card(e, "A year of time value", "LEAPs");
      for (let m = 0; m < 12; m++) { const x = L + (m % 6) * 88, y = 160 + Math.floor(m / 6) * 130, lp = m >= 3; rect(g, x, y, 80, 100, m === 0 ? C.band : lp ? C.red : "#fff", m === 0 ? C.grey : lp ? null : C.ink, 2); t(g, x + 40, y + 58, `month ${m + 1}`, { s: 13, w: 800, a: "middle", c: lp ? "#fff" : m === 0 ? C.dim : C.ink }); }
      t(g, L, 440, "month 1: under 30 days, not traded", { s: 14, w: 700, c: C.dim }); t(g, L, 466, "month 2: the standard two-month structure", { s: 14, w: 700 });
      t(g, L, 492, "after 90 days: LEAPs, by this definition", { s: 14, w: 800, c: C.red });
      t(g, L, 530, "Read as time value remaining, counting from expiration.", { s: 13, w: 600, c: C.dim });
      return g; }],
    D: ["The countdown", e => {
      const g = card(e, "As time passes, the option leaves LEAPs", "LEAPs");
      const x0 = L + 4, x1 = R - 4, X = d => x1 - (x1 - x0) * d / 365, y = 330;
      ln(g, x0, y, x1, y, C.ink, 2); head(g, x1, y, 0, C.ink, 9);
      rect(g, X(365), y - 50, X(90) - X(365), 40, C.red); t(g, X(365) + 12, y - 24, "LEAPs: over 90 days left", { s: 15, w: 800, c: "#fff" });
      rect(g, X(30), y - 50, X(0) - X(30), 40, C.band); t(g, X(15), y - 60, "under 30", { s: 12, w: 800, a: "middle", c: C.dim });
      [365, 180, 90, 60, 30, 0].forEach(d => { ln(g, X(d), y, X(d), y + 8, C.ink, 2); t(g, X(d), y + 28, String(d), { s: 14, w: 800, a: "middle", f: "num" }); });
      t(g, x1, y + 56, "expiration", { s: 13, w: 800, a: "end", up: true });
      note(g, 480, "Any option with more than 90 days of time value remaining.", { s: 16 });
      return g; }],
  });

  // ---- IV: B to D, clearer than A (redo all)
  const cone = (g, x, y, x1, spread, fill, stroke) => { path(g, `M${x} ${y} L${x1} ${y - spread} L${x1} ${y + spread} Z`, stroke || C.ink, 2, fill || C.band, "6 5"); };
  redo("Implied Volatility (IV)", {
    B: ["Two cones from one price", e => {
      const g = card(e, "The variance the market expects", "Implied Volatility");
      const c = chart(g, [[44, 50, 40, 48], [48, 52, 44, 46], [46, 54, 45, 52], [52, 55, 48, 50]], { x1: 220, slots: 4, y0: 160, y1: 460, lo: 10, hi: 90 });
      const x = c.X(3), y = c.Y(50);
      cone(g, x + 10, y, 500, 140, "rgba(199,32,38,.10)", C.red); cone(g, x + 10, y, 500, 60, C.band, C.ink);
      t(g, 508, y - 140, "higher IV", { s: 15, w: 800, c: C.red }); t(g, 508, y - 52, "lower IV", { s: 15, w: 800 });
      t(g, 360, 500, "to expiration", { s: 14, w: 800, a: "middle", up: true, c: C.dim });
      note(g, 530, "Wider expected range, higher IV.", { s: 15 });
      return g; }],
    C: ["Same stock, two readings", e => {
      const g = card(e, "How far price may travel by expiration", "Implied Volatility");
      [[L, 120, "higher IV", C.red], [310, 50, "lower IV", C.ink]].forEach(([x, sp, lab, col]) => {
        const c = chart(g, [[44, 50, 40, 48], [48, 52, 44, 46], [46, 54, 45, 52]], { x0: x, x1: x + 90, slots: 3, y0: 180, y1: 440, lo: 10, hi: 90 });
        cone(g, c.X(2) + 8, c.Y(52), x + 250, sp, col === C.red ? "rgba(199,32,38,.10)" : C.band, col);
        t(g, x + 125, 160, lab, { s: 17, w: 800, a: "middle", c: col });
      });
      note(g, 500, "Always use the IV of the specific contract being traded, not the monthly IV.", { s: 15, c: C.red });
      return g; }],
    D: ["The range to expiration", e => {
      const g = card(e, "Used to calculate the 1SD move", "Implied Volatility");
      const y = 300; ln(g, L, y, R, y, C.line, 1);
      rect(g, 130, y - 30, 340, 60, "rgba(199,32,38,.12)", C.red, 2); dot(g, 300, y, 12, C.ink);
      t(g, 300, y - 48, "price now", { s: 15, w: 800, a: "middle" }); t(g, 130, y + 58, "−1SD", { s: 18, w: 800, a: "middle", f: "num", c: C.red }); t(g, 470, y + 58, "+1SD", { s: 18, w: 800, a: "middle", f: "num", c: C.red });
      t(g, 300, y + 100, "the expected variance, set by IV", { s: 15, w: 700, a: "middle", c: C.dim });
      t(g, L, 160, "IV feeds: the 1SD move · the option price at the target and the stop", { s: 14, w: 700 });
      return g; }],
  });

  // ---- POC: B to D, versions of A (the profile beside the chart)
  const profile = (g, x0, yTop, yBot, poc, o = {}) => {
    const n = 16, h = (yBot - yTop) / n;
    for (let k = 0; k < n; k++) { const v = Math.max(.08, 1 - Math.abs(k - poc) / 7) * (o.w || 120) * (0.75 + 0.25 * Math.cos(k * 1.7)); const on = k === poc; rect(g, x0 + (o.w || 120) - (on ? (o.w || 120) : v), yTop + k * h + 1, on ? (o.w || 120) : v, h - 3, on ? C.red : C.ink); }
    return yTop + poc * h + h / 2;
  };
  redo("Point of Control (POC)", {
    B: ["Chart and profile", e => {
      const g = card(e, "Most volume over the one-year lookback", "Point of Control");
      const c = chart(g, [[40, 46, 36, 44], [44, 50, 42, 48], [48, 52, 44, 46], [46, 54, 45, 52], [52, 58, 50, 56], [56, 60, 52, 54], [54, 57, 49, 51]], { x1: 400, y0: 150, y1: 480, lo: 20, hi: 80 });
      const py = profile(g, 430, 150, 480, 6);
      ln(g, L, py, 430, py, C.red, 2, "6 5"); t(g, L, py - 8, "POC", { s: 14, w: 800, up: true, c: C.red });
      t(g, R, 506, "volume at each price", { s: 13, w: 800, a: "end", up: true, c: C.dim });
      t(g, L, 534, "A magnet for price, and a major Speedbump.", { s: 15, w: 700 });
      return g; }],
    C: ["Within 4% of entry", e => {
      const g = card(e, "If the POC is within 4% of entry, no trade", "Point of Control");
      const c = chart(g, [[40, 46, 36, 44], [44, 50, 42, 48], [48, 52, 44, 46], [46, 54, 45, 52], [52, 58, 50, 56]], { x1: 400, y0: 150, y1: 480, lo: 20, hi: 80 });
      const py = profile(g, 430, 150, 480, 5);
      ln(g, L, py, 430, py, C.red, 2.5, "6 5"); t(g, L, py - 8, "POC", { s: 14, w: 800, up: true, c: C.red });
      const ey = py + 26; ln(g, L, ey, 430, ey, C.lvl, 2.5, "8 6"); t(g, L, ey + 22, "entry", { s: 14, w: 800, up: true });
      rect(g, 300, py, 40, ey - py, "rgba(199,32,38,.2)"); t(g, 200, ey + 22, "within 4%", { s: 13, w: 800, c: C.red, up: true }); cross(g, 470, ey + 50, 11);
      note(g, 520, "The trade is not taken.", { c: C.red });
      return g; }],
    D: ["The pull", e => {
      const g = card(e, "Price is drawn toward it", "Point of Control");
      const c = chart(g, [[70, 72, 64, 66], [66, 68, 60, 62], [62, 64, 56, 58], [58, 60, 52, 54]], { x1: 300, slots: 6, y0: 150, y1: 480, lo: 20, hi: 80 });
      const py = profile(g, 430, 150, 480, 9);
      ln(g, L, py, 430, py, C.red, 2.5, "6 5"); t(g, L, py + 22, "POC", { s: 14, w: 800, up: true, c: C.red });
      path(g, `M${c.X(3) + 20} ${c.Y(54)} Q ${c.X(5)} ${c.Y(50)}, 410 ${py - 6}`, C.red, 2.5, "none", "6 5"); head(g, 410, py - 6, 30, C.red, 10);
      note(g, 520, "Acts as a magnet for price and a major Speedbump.", { s: 15 });
      return g; }],
  });

  // ---- Entry Level: B to E (redo all)
  const fiveMin = (g, x, y, w, h, bull) => {
    rect(g, x, y, w, h, "#fff", C.ink, 1.5, "5 4");
    const c = chart(g, bull ? [[50, 56, 47, 54], [54, 55, 50, 51], [51, 53, 49, 52]] : [[54, 57, 48, 50], [50, 53, 49, 52], [52, 53, 49, 50]], { x0: x + 8, x1: x + w - 8, y0: y + 40, y1: y + h - 30, lo: 44, hi: 60, slots: 3, mark: { 0: "hl" } });
    const v = bull ? 56 : 48; ln(g, x, c.Y(v), x + w, c.Y(v), C.red, 2.5);
    t(g, x + w / 2, y + 18, "first\n5-minute candle", { s: 11, w: 800, a: "middle", up: true, lh: 13 });
    return c.Y(v);
  };
  const dailyPlan = (g, bull, x1 = 300) => {
    const d = bull ? [[40, 46, 38, 44], [44, 54, 43, 52], [52, 56, 46, 48], [48, 50, 42, 44], [44, 50, 43, 49]] : mirror([[40, 46, 38, 44], [44, 54, 43, 52], [52, 56, 46, 48], [48, 50, 42, 44], [44, 50, 43, 49]]);
    const c = chart(g, d, { x1, y0: 170, y1: 460, lo: bull ? 34 : 40, hi: bull ? 62 : 66 });
    const v = bull ? 56 : 44; level(g, c.Y(v), c.X(2), bull ? "1Up" : "1Down", { x1 });
    return c;
  };
  redo("Entry Level", {
    B: ["Plan, then the morning", e => {
      const g = card(e, "Set at 1Up, adjusted on the morning", "Entry Level");
      dailyPlan(g, true, 280);
      fiveMin(g, 400, 160, 164, 300, true);
      t(g, L, 150, "daily chart: the plan", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 500, "Entry: adjusted using the first 5-minute candle's high.", { s: 15 });
      return g; }],
    C: ["The bearish side", e => {
      const g = card(e, "Set at 1Down, adjusted on the morning", "Entry Level");
      dailyPlan(g, false, 280);
      fiveMin(g, 400, 160, 164, 300, false);
      t(g, L, 150, "daily chart: the plan", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 500, "Entry: adjusted using the first 5-minute candle's low.", { s: 15 });
      return g; }],
    D: ["Two lines", e => {
      const g = card(e, "The plan, then the fine-tune", "Entry Level");
      ln(g, L, 330, R, 330, C.lvl, 3, "8 6"); t(g, L, 360, "1Up: set in the plan", { s: 15, w: 800 });
      ln(g, L, 250, R, 250, C.red, 3); t(g, L, 238, "entry: the first 5-minute candle's high", { s: 15, w: 800, c: C.red });
      arrow(g, 450, 324, 450, 258, C.red, 2.5);
      t(g, L, 440, "Adjusted in real time on the morning of entry.", { s: 17, w: 700 });
      return g; }],
    E: ["From daily to 5-minute", e => {
      const g = card(e, "Zoom into the morning of entry", "Entry Level");
      const c = dailyPlan(g, true, 250);
      rect(g, c.X(4) - 18, c.Y(58), 36, c.Y(46) - c.Y(58), null, C.ink, 2);
      ln(g, c.X(4) + 18, c.Y(58), 320, 160, C.dim, 1.5, "4 4"); ln(g, c.X(4) + 18, c.Y(46), 320, 460, C.dim, 1.5, "4 4");
      fiveMin(g, 320, 160, 244, 300, true);
      note(g, 510, "Set at 1Up or 1Down, then adjusted to the first 5-minute candle.", { s: 15 });
      return g; }],
  });

  // ---- 1SD: B, C, E, versions of D (the bell curve), two on a chart
  const bell = (g, cx, base, wid, ht, o = {}) => {
    let d = ""; for (let k = -30; k <= 30; k++) { const z = k / 10, x = cx + z * wid / 6, y = base - ht * Math.exp(-z * z / 2); d += (d ? " L" : "M") + `${x} ${y}`; }
    if (o.fill) { let f = ""; for (let k = -10; k <= 10; k++) { const z = k / 10, x = cx + z * wid / 6, y = base - ht * Math.exp(-z * z / 2); f += (f ? " L" : `M${cx - wid / 6} ${base} L`) + `${x} ${y}`; } path(g, f + ` L${cx + wid / 6} ${base} Z`, "none", 0, o.fill); }
    path(g, d, C.ink, 3); ln(g, cx - wid / 2, base, cx + wid / 2, base, C.ink, 1.5);
    return { lo: cx - wid / 6, hi: cx + wid / 6 };
  };
  const vbell = (g, x, cy, len, ht) => { let d = ""; for (let k = -30; k <= 30; k++) { const z = k / 10, y = cy + z * len / 6, xx = x + ht * Math.exp(-z * z / 2); d += (d ? " L" : "M") + `${xx} ${y}`; } path(g, d, C.ink, 3); ln(g, x, cy - len / 2, x, cy + len / 2, C.ink, 1.5); return { up: cy - len / 6, dn: cy + len / 6 }; };
  redo("1SD Calculation (1 Standard Deviation)", {
    B: ["The bell on the chart", e => {
      const g = card(e, "The expected move, either side of price", "1SD Calculation");
      const c = chart(g, [[38, 50, 34, 46], [46, 52, 40, 44], [44, 52, 42, 50], [50, 58, 46, 55], [55, 58, 48, 51]], { x1: 300, y0: 150, y1: 480, lo: 10, hi: 90 });
      const b = vbell(g, 360, c.Y(51), 330, 150);
      ln(g, c.X(4), b.up, R, b.up, C.red, 2, "6 5"); ln(g, c.X(4), b.dn, R, b.dn, C.red, 2, "6 5");
      t(g, R, b.up - 8, "+1SD", { s: 16, w: 800, a: "end", c: C.red, f: "num" }); t(g, R, b.dn + 22, "−1SD", { s: 16, w: 800, a: "end", c: C.red, f: "num" });
      note(g, 520, "From the stock price and implied volatility.", { s: 15 });
      return g; }],
    C: ["Cone and bell", e => {
      const g = card(e, "Two months out, the spread of outcomes", "1SD Calculation");
      const c = chart(g, [[38, 50, 34, 46], [46, 52, 40, 44], [44, 52, 42, 50], [50, 58, 46, 55], [55, 58, 48, 51]], { x1: 220, y0: 150, y1: 480, lo: 10, hi: 90 });
      const y = c.Y(51); cone(g, c.X(4) + 10, y, 420, 110, C.band, C.ink);
      vbell(g, 430, y, 330, 120);
      t(g, 320, 500, "about two months", { s: 14, w: 800, a: "middle", up: true, c: C.dim });
      note(g, 530, "Calibrated for the standard two-month structure.", { s: 15 });
      return g; }],
    E: ["The bell, labelled", e => {
      const g = card(e, "A probability-based measure of the expected move", "1SD Calculation");
      const b = bell(g, 300, 420, 480, 230, { fill: "rgba(199,32,38,.14)" });
      ln(g, b.lo, 160, b.lo, 420, C.red, 2, "5 4"); ln(g, b.hi, 160, b.hi, 420, C.red, 2, "5 4"); ln(g, 300, 180, 300, 420, C.ink, 1.5, "3 4");
      t(g, b.lo, 150, "−1SD", { s: 20, w: 800, a: "middle", c: C.red, f: "num" }); t(g, b.hi, 150, "+1SD", { s: 20, w: 800, a: "middle", c: C.red, f: "num" });
      t(g, 300, 448, "price now", { s: 14, w: 800, a: "middle" });
      note(g, 500, "Used to calculate the profit target and to check the trade has room to work.", { s: 15, w: 600 });
      return g; }],
  });

  // ---- Tier 2: C and D, the wind (C) with the icons (D)
  const icons = (g, x, y, k) => {
    if (k === 0) { circ(g, x, y, 20, C.lvl); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; ln(g, x + Math.cos(a) * 27, y + Math.sin(a) * 27, x + Math.cos(a) * 36, y + Math.sin(a) * 36, C.lvl, 3); } }
    if (k === 1) [[x - 14, y + 4, 18], [x + 4, y - 8, 22], [x + 20, y + 4, 16]].forEach(([a, b, r]) => circ(g, a, b, r, C.band, C.grey, 1.5));
    if (k === 2) [-10, 0, 10].forEach((d, j) => path(g, `M${x - 26} ${y + d} q 13 -8 26 0 t 26 ${j === 1 ? 3 : -3}`, C.ink, 2.5));
  };
  const T2 = ["seasonality", "institutional buying", "broader momentum"];
  redo("Tier 2 Variables", {
    C: ["Wind at your back", e => {
      const g = card(e, "The weather report", "Tier 2 Variables");
      T2.forEach((n, k) => { const y = 180 + k * 90; icons(g, 70, y, k); arrow(g, 120, y, 300, y, C.ink, 3); t(g, 120, y + 30, n, { s: 14, w: 800 }); });
      rect(g, 330, 210, 220, 120, C.ink); t(g, 440, 268, "your trade", { s: 18, w: 800, a: "middle", c: "#fff" }); head(g, 556, 270, 0, C.ink, 14);
      t(g, 330, 360, "at your back: favorable", { s: 16, w: 800 });
      t(g, L, 500, "They never disqualify a trade.", { s: 17, w: 800, c: C.red });
      return g; }],
    D: ["Back or face", e => {
      const g = card(e, "Wind in your face, or at your back", "Tier 2 Variables");
      [[170, true], [370, false]].forEach(([y, back]) => {
        rect(g, 230, y - 40, 140, 80, C.ink); t(g, 300, y + 6, "your trade", { s: 15, w: 800, a: "middle", c: "#fff" });
        T2.forEach((n, k) => { const yy = y - 40 + k * 40; if (back) { icons(g, 60, y, 0); arrow(g, 110, yy + 2, 220, yy + 2, C.ink, 2); } else { icons(g, 530, y, 2); arrow(g, 490, yy + 2, 380, yy + 2, C.dim, 2); } });
        t(g, back ? L : R, y + 70, back ? "at your back: favorable" : "in your face: less so", { s: 15, w: 800, a: back ? "start" : "end", c: back ? C.ink : C.dim });
      });
      t(g, L, 520, "seasonality · institutional buying · broader momentum", { s: 14, w: 700, c: C.dim });
      return g; }],
  });

  // ---- Tier 1: C and D, the Tier 1 and Tier 2 comparison
  redo("Tier 1 Variables", {
    C: ["The gate, then the weather", e => {
      const g = card(e, "Tier 1 decides; Tier 2 informs", "Tier 1 Variables");
      ["price discovery levels", "R-value", "Absolute Gain and Loss"].forEach((x, k) => { box(g, L, 160 + k * 56, 220, 42, x, { s: 15 }); arrow(g, L + 222, 181 + k * 56, 290, 236, C.ink, 2); });
      rect(g, 292, 196, 20, 84, C.ink); rect(g, 352, 196, 20, 84, C.ink); t(g, 332, 300, "gate", { s: 13, w: 800, a: "middle", up: true });
      t(g, 332, 246, "GO", { s: 18, w: 900, a: "middle", c: C.red });
      [0, 1, 2].forEach(k => icons(g, 430 + k * 50, 230, k));
      t(g, 400, 300, "Tier 2: the weather", { s: 13, w: 800, up: true, c: C.dim });
      t(g, L, 420, "Tier 1: go or no go.", { s: 18, w: 800 }); t(g, L, 450, "If Tier 1 does not work, there is no trade.", { s: 17, w: 800, c: C.red });
      return g; }],
    D: ["Must pass, nice to have", e => {
      const g = card(e, "Two tiers, two jobs", "Tier 1 Variables");
      t(g, L, 150, "Tier 1 · must pass", { s: 18, w: 800, c: C.red });
      ["price discovery levels", "R-value", "Absolute Gain and Loss"].forEach((x, k) => { tick(g, L + 14, 186 + k * 40, 10); t(g, L + 36, 192 + k * 40, x, { s: 16, w: 700 }); });
      t(g, L, 330, "one fails: no trade", { s: 15, w: 800, c: C.red });
      ln(g, 300, 130, 300, 360, C.ink, 2);
      t(g, 320, 150, "Tier 2 · the weather", { s: 18, w: 800, c: C.dim });
      [0, 1, 2].forEach(k => { icons(g, 350, 190 + k * 44, k); t(g, 390, 196 + k * 44, T2[k], { s: 14, w: 700, c: C.dim }); });
      t(g, 320, 330, "never disqualifies", { s: 15, w: 800, c: C.dim });
      t(g, L, 440, "Mathematical and statistical criteria first.", { s: 17, w: 700 });
      return g; }],
  });

  // ---- Rule 5: C and D on the chart, starting at today
  const R5 = [[50, 56, 46, 54], [54, 60, 48, 50], [50, 52, 40, 44], [44, 50, 42, 48], [48, 58, 46, 56], [56, 62, 52, 54], [54, 58, 44, 47], [47, 55, 45, 53], [53, 64, 51, 62], [62, 66, 56, 58], [58, 63, 54, 61]];
  redo("Rule 5 Reading Charts Backwards", {
    B: ["On the chart", e => {
      const g = card(e, "Start at the most recent candle", "Rule 5 · Reading Charts Backwards");
      const c = chart(g, R5, { y0: 170, y1: 470, x1: 560, mark: { 0: "grey", 1: "grey", 2: "grey", 3: "grey", 10: "hl" } });
      rect(g, c.X(4) - c.step / 2, 150, c.X(10) - c.X(4) + c.step, 340, null, C.ink, 1.5, "6 5");
      t(g, c.X(4) - c.step / 2 + 6, 142, "60 to 90 days of lookback", { s: 15, w: 800, up: true });
      t(g, c.X(10), c.Y(66) - 12, "today", { s: 14, w: 800, a: "middle", up: true, c: C.red });
      arrow(g, c.X(10), 512, c.X(4) - 10, 512, C.red, 3); t(g, c.X(10), 536, "start here", { s: 14, w: 700, a: "end", c: C.red });
      t(g, L, 140, "older:\nmore bias", { s: 14, w: 700, c: C.dim, lh: 17 });
      return g; }],
    C: ["Counting back from today", e => {
      const g = card(e, "Today is candle 1", "Rule 5 · Reading Charts Backwards");
      const c = chart(g, R5, { y0: 170, y1: 460, x1: 560, mark: { 0: "grey", 1: "grey", 2: "grey", 10: "hl" } });
      for (let i = 10; i >= 3; i--) num(g, c.X(i), 492, String(11 - i), { s: 18, a: "middle", c: i === 10 ? C.red : C.ink });
      t(g, c.X(10), c.Y(66) - 12, "today", { s: 14, w: 800, a: "middle", up: true, c: C.red });
      t(g, L, 150, "older: more bias", { s: 13, w: 800, up: true, c: C.dim });
      note(g, 530, "Start at today and work backwards: 60 to 90 days, no more.", { s: 15 });
      return g; }],
    D: ["Fading with age", e => {
      const g = card(e, "The closer to today, the more it counts", "Rule 5 · Reading Charts Backwards");
      const c = chart(g, R5, { y0: 170, y1: 460, x1: 560, mark: { 10: "hl" } });
      for (let i = 0; i < 10; i++) rect(g, c.X(i) - c.step / 2, 160, c.step, 310, `rgba(241,238,232,${(.85 - i * .085).toFixed(2)})`);
      ln(g, c.X(10), 150, c.X(10), 480, C.red, 2, "4 4"); t(g, c.X(10) - 8, 148, "today", { s: 14, w: 800, a: "end", up: true, c: C.red });
      arrow(g, c.X(10) - 10, 500, c.X(2), 500, C.red, 2.5);
      note(g, 534, "The only price history that matters is the history closest to now.", { s: 14, w: 600 });
      return g; }],
  });

  // ------------------------------------------------- redo round, 19 Nov
  // Av's notes on the first three cards (edits/cards.json, 19 Nov).

  // ---- Confirmation Bias: keep A; B, C, D as versions of A, with the real
  // world price drawn as candles so it reads, kept apart from the thesis.
  const CB_SRC = ["research reports", "Twitter", "YouTube", "“experts”", "indicators", "lines on charts"];
  const cbFunnel = (g, o) => {
    const { x0, y0, gap, s, tw, cx, cy, r } = o;
    CB_SRC.forEach((src, i) => {
      const y = y0 + i * gap, ty = cy + (i - 2.5) * r / 4.5, x1 = x0 + tw, m = (x1 + cx - r) / 2;
      t(g, x0, y + s * .35, src, { s, w: 600 });
      path(g, `M${x1} ${y} C${m} ${y} ${m} ${ty} ${cx - r * .9} ${ty}`, C.ink, 1.5);
    });
    circ(g, cx, cy, r, C.red);
    const fs = Math.round(r / 3.2);
    t(g, cx, cy - 2, "what I want", { s: fs, w: 700, a: "middle", c: "#fff" });
    t(g, cx, cy + fs + 1, "it to mean", { s: fs, w: 700, a: "middle", c: "#fff" });
  };
  const PXD = [[52, 56, 49, 55], [55, 58, 50, 51], [51, 54, 46, 48], [48, 53, 45, 52], [52, 53, 43, 44], [44, 47, 40, 46], [46, 48, 38, 39], [39, 44, 37, 42], [42, 43, 34, 35], [35, 39, 32, 37]];
  const PXC = [[55, 58, 52, 56], [56, 59, 51, 52], [52, 56, 49, 54], [54, 55, 47, 48], [48, 52, 45, 50], [50, 51, 42, 43], [43, 47, 41, 45], [45, 46, 38, 39], [39, 43, 36, 41], [41, 42, 33, 34], [34, 38, 31, 36], [36, 37, 29, 31]];
  const cbLab = (g, x, y, str) => t(g, x, y, str, { s: 13, w: 800, c: C.dim, up: true });
  redo("Confirmation Bias", {
    B: ["Bias above, price below", e => {
      const g = card(e, "What you want it to mean", "Confirmation Bias");
      cbFunnel(g, { x0: L, y0: 136, gap: 23, s: 15, tw: 140, cx: 318, cy: 194, r: 46 });
      arrow(g, 366, 194, 436, 194, C.ink, 3);
      t(g, 448, 188, "confirms\nmy thesis", { s: 20, w: 800, lh: 24 });
      ln(g, L, 304, R, 304, C.ink, 1.5);
      cbLab(g, L, 294, "the trader’s bias"); cbLab(g, L, 326, "the real world");
      ln(g, 486, 226, 486, 340, C.dim, 1.5, "4 4"); cross(g, 486, 304, 10);
      chart(g, PXD, { x0: 236, x1: 560, y0: 350, y1: 500 });
      t(g, L, 392, "price", { s: 26, w: 800 });
      t(g, L, 416, "Stock XYZ, illustrative", { s: 13, w: 600, c: C.dim });
      t(g, L, 452, "not connected\nto the thesis", { s: 16, w: 800, c: C.red, lh: 20 });
      t(g, L, 530, "Trading inside an echo chamber always leads to failure.", { s: 15, w: 700 });
      return g; }],
    C: ["The thesis, then price", e => {
      const g = card(e, "Agreement is not probability", "Confirmation Bias");
      cbFunnel(g, { x0: L, y0: 138, gap: 18, s: 13, tw: 116, cx: 236, cy: 183, r: 36 });
      arrow(g, 276, 183, 330, 183, C.ink, 3);
      t(g, 342, 178, "confirms my thesis:", { s: 17, w: 800 });
      t(g, 342, 202, "“it will go up”", { s: 17, w: 800, c: C.red });
      const c = chart(g, PXC, { x0: L + 6, x1: 560, y0: 262, y1: 492, lo: 22, hi: 84 });
      arrow(g, c.X(0), c.Y(56), c.X(11), c.Y(82), C.red, 2.5, "8 6");
      t(g, c.X(7), c.Y(80), "the thesis", { s: 15, w: 800, c: C.red, a: "end" });
      t(g, c.X(11) + 14, c.Y(29) + 4, "price", { s: 15, w: 800, a: "end" });
      t(g, c.X(11) + 14, c.Y(29) + 22, "Stock XYZ, illustrative", { s: 12, w: 600, c: C.dim, a: "end" });
      t(g, L, 530, "Agreement means nothing about the probability.", { s: 16, w: 800 });
      return g; }],
    D: ["Two worlds", e => {
      const g = card(e, "Not connected", "Confirmation Bias");
      cbLab(g, L, 142, "the trader’s bias"); cbLab(g, 318, 142, "the real world");
      cbFunnel(g, { x0: L, y0: 172, gap: 22, s: 13, tw: 112, cx: 224, cy: 228, r: 36 });
      arrow(g, 224, 266, 224, 330, C.ink, 3);
      t(g, 160, 360, "confirms\nmy thesis", { s: 20, w: 800, a: "middle", lh: 24 });
      t(g, 160, 430, "“it will go up”", { s: 17, w: 800, a: "middle", c: C.red });
      ln(g, 292, 128, 292, 300, C.ink, 1.5); ln(g, 292, 340, 292, 490, C.ink, 1.5); cross(g, 292, 320, 9);
      chart(g, PXD, { x0: 318, x1: 562, y0: 168, y1: 420 });
      t(g, 318, 456, "price", { s: 22, w: 800 });
      t(g, 318, 478, "Stock XYZ, illustrative", { s: 13, w: 600, c: C.dim });
      t(g, 300, 530, "Not connected to the thesis.", { s: 17, w: 800, a: "middle", c: C.red });
      return g; }],
  }, "19 Nov", { B: 1, C: 1, D: 1 });

  // ---- Micro-decisions: C's six logic steps (picked), with the accumulation
  // shown: a stack, a running total, a staircase. "They stack": HB, Ch 3.
  const STEPS6 = ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"];
  redo("Micro-decisions", {
    A: ["The steps, stacked", e => {
      const g = card(e, "The six logic steps stack", "Micro-decisions");
      STEPS6.forEach((x, k) => { const y = 494 - (k + 1) * 54;
        rect(g, L, y, 290, 48, k === 5 ? C.red : C.ink);
        num(g, L + 16, y + 32, String(k + 1), { s: 22, c: "#fff" }); t(g, L + 46, y + 31, x, { s: 18, w: 700, c: "#fff" }); });
      arrow(g, 372, 494, 372, 176, C.ink, 3); t(g, 384, 186, "probability", { s: 13, w: 800, up: true, c: C.dim });
      rect(g, 430, 446, 130, 48, C.band, C.grey, 1.5); t(g, 495, 476, "one indicator", { s: 14, w: 700, a: "middle", c: C.dim });
      ln(g, L, 494, R, 494, C.ink, 2);
      t(g, L, 528, "Every step of the trade process is a micro-decision.", { s: 15, w: 700 });
      return g; }],
    B: ["The running total", e => {
      const g = card(e, "Each step adds to the last", "Micro-decisions");
      ln(g, 288, 136, 288, 462, C.grey, 1.5, "5 4"); t(g, 294, 134, "one indicator", { s: 12, w: 700, c: C.dim, up: true });
      STEPS6.forEach((x, k) => { const y = 176 + k * 54;
        num(g, L, y, String(k + 1), { s: 22, c: C.red }); t(g, L + 28, y - 1, x, { s: 17, w: 700 });
        for (let j = 0; j <= k; j++) rect(g, 236 + j * 54, y - 20, 50, 26, j === k ? C.red : C.ink); });
      note(g, 500, "Together they raise the probability beyond what any single indicator provides.", { s: 16 });
      return g; }],
    D: ["The staircase", e => {
      const g = card(e, "Step by step, the probability rises", "Micro-decisions");
      const base = 466, tw2 = 82, rise = 48, x0 = 70, nm = ["PROTECT\nCAPITAL", "the stop", "the target", "the\ntimeframe", "binary\nevents", "index\ntrends"];
      let d = `M${x0} ${base}`;
      for (let k = 0; k < 6; k++) d += ` L${x0 + k * tw2} ${base - (k + 1) * rise} L${x0 + (k + 1) * tw2} ${base - (k + 1) * rise}`;
      path(g, d + ` L${x0 + 6 * tw2} ${base} Z`, C.ink, 2.5, C.band);
      ln(g, x0 + 5 * tw2, base - 6 * rise, x0 + 6 * tw2, base - 6 * rise, C.red, 6);
      ln(g, x0 + tw2, base - rise, R, base - rise, C.grey, 1.5, "5 4");
      t(g, R - 6, base - rise + 18, "one indicator", { s: 12, w: 700, c: C.dim, up: true, a: "end" });
      nm.forEach((x, k) => { const xx = x0 + k * tw2 + 8, y = base - (k + 1) * rise;
        num(g, xx, y - 10, String(k + 1), { s: 20, c: C.red });
        if (k) t(g, xx, y + 20, x, { s: 13, w: 700, lh: 15 }); });
      t(g, x0 + 8, base - rise + 20, nm[0], { s: 12, w: 800, lh: 14 });
      arrow(g, 50, base, 50, 150, C.ink, 2.5); t(g, 60, 156, "probability", { s: 13, w: 800, up: true, c: C.dim });
      ln(g, 50, base, R, base, C.ink, 2);
      t(g, L, 506, "Every step of the trade process is a micro-decision.", { s: 16, w: 700 });
      return g; }],
  }, "19 Nov", { A: 0, B: 1, D: 17 });

  // ---- Rule 1: keep A and C; B and D with the binary of C and the steps of A.
  redo("Rule 1 PROTECT CAPITAL", {
    B: ["Each step, yes or no", e => {
      const g = card(e, "One question at every step", "Rule 1 · PROTECT CAPITAL");
      num(g, L, 150, "1", { s: 22, c: C.red }); t(g, L + 24, 150, "Does this action PROTECT CAPITAL?", { s: 20, w: 800, c: C.red });
      STEPS6.slice(1).forEach((x, k) => { const y = 172 + k * 56;
        box(g, L, y, 220, 38, null);
        num(g, L + 14, y + 26, String(k + 2), { s: 18, c: C.red }); t(g, L + 40, y + 25, x, { s: 17, w: 700 });
        if (k < 4) { arrow(g, L + 110, y + 38, L + 110, y + 55, C.ink, 2); t(g, L + 120, y + 52, "yes", { s: 11, w: 800, c: C.dim, up: true }); }
        ln(g, L + 220, y + 19, 470, y + 19, C.red, 2); t(g, 364, y + 12, "no", { s: 12, w: 800, c: C.red, a: "middle", up: true });
      });
      arrow(g, L + 110, 434, L + 110, 458, C.ink, 2.5);
      ln(g, 470, 191, 470, 440, C.red, 3); arrow(g, 470, 440, 470, 458, C.red, 3);
      big(g, L + 110, 508, "YES", 56, C.ink, "middle"); t(g, L + 110, 532, "proceed", { s: 16, w: 600, a: "middle" });
      big(g, 470, 508, "NO", 56, C.red, "middle"); t(g, 470, 532, "do not proceed", { s: 16, w: 600, a: "middle" });
      return g; }],
    D: ["The rings, yes or no", e => {
      const g = card(e, "Every step answers to the centre", "Rule 1 · PROTECT CAPITAL");
      const cx = 200, cy = 296, rings = [62, 82, 102, 122, 142];
      rings.forEach(r => circ(g, cx, cy, r, null, C.ink, 1.5));
      circ(g, cx, cy, 44, C.red);
      t(g, cx, cy - 2, "PROTECT", { s: 12, w: 800, a: "middle", c: "#fff", ls: ".06em" });
      t(g, cx, cy + 16, "CAPITAL", { s: 15, w: 900, a: "middle", c: "#fff" });
      rings.forEach((r, i) => { const y = cy + 40 - i * 24, x = cx + Math.sqrt(r * r - (y - cy) ** 2);
        dot(g, x, y, 3.5); ln(g, x + 5, y, 370, y, C.dim, 1);
        num(g, 378, y + 6, String(i + 2), { s: 16, c: C.red }); t(g, 396, y + 6, STEPS6[i + 1], { s: 16, w: 700 }); });
      ln(g, L, 456, R, 456, C.ink, 1.5);
      big(g, L, 514, "YES", 52, C.ink); t(g, L + 82, 498, "at every step:", { s: 14, w: 600, c: C.dim }); t(g, L + 82, 516, "proceed", { s: 17, w: 800 });
      big(g, 300, 514, "NO", 52, C.red); t(g, 362, 498, "at any step:", { s: 14, w: 600, c: C.dim }); t(g, 362, 516, "you do not proceed", { s: 17, w: 800, c: C.red });
      return g; }],
  }, "19 Nov", { B: 1, D: 1 });

  for (const term in RD) K[term] = Object.assign(K[term] || {}, RD[term]);

  // ------------------------------------------------------------------- api
  const make = (e, slot) => { const v = K[e.term] && K[e.term][slot]; if (!v) return null; return { form: v[0], svg: v[1](e) }; };
  // slots: every slot a term has, A to D first, then extras (E, F, ...).
  // redrawn: the date of the redo round that drew the slot, or "".
  // answered: the Redo count that round answered.
  const slots = term => Array.from(new Set(["A", "B", "C", "D"].concat(Object.keys(K[term] || {}).sort())));
  const redrawn = (term, slot) => (ON[term + "|" + slot] || {}).on || "";
  const answered = (term, slot) => (ON[term + "|" + slot] || {}).n || 0;
  return { make, has: (term, slot) => !!(K[term] && K[term][slot]), terms: () => Object.keys(K), slots, redrawn, answered };
})();

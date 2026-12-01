// Diagrams in the PC brand style: solid shapes on the dark ground, reds
// layered from bright to deep, greys from light to dark, one red point per
// diagram. Schematic only: no prices, no tickers. Words on a diagram are
// either the book's own (passed in from the content JSON) or short labels
// the owner tests.
//
// Learn diagrams carry one small interaction tied to the idea (tap to
// switch, step the R, tap a loss). Each works by tapping alone, with the
// keyboard too, and the diagram reads correctly before anything is tapped.
// Key-term diagrams are static.
//
// Style A (owner, 18 Oct) replaces the dark style diagram by diagram, each
// redrawn from its concept: the key terms and the R-Value lesson so far.

const Diagrams = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const t = (p, x, y, str, cls = "", anchor = "middle") => { const e = s("text", { x, y, "text-anchor": anchor, class: cls }, p); e.textContent = str; return e; };
  const svg = (w, h, label) => s("svg", { viewBox: `0 0 ${w} ${h}`, class: "dg", role: "img", "aria-label": label });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const V = n => `var(--${n})`;
  const GREYS = [V("grey-1"), V("grey-2"), V("grey-3"), V("grey-4"), V("grey-5")];
  const candle = (p, x, o, hi, lo, c, w = 16) => {
    const up = c < o, col = up ? V("gain-candle") : V("loss-candle"); // svg y grows downwards
    s("line", { x1: x, x2: x, y1: hi, y2: lo, stroke: col, "stroke-width": 2 }, p);
    s("rect", { x: x - w / 2, y: Math.min(o, c), width: w, height: Math.max(3, Math.abs(o - c)), fill: col }, p);
  };
  // A tappable group: click or Enter/Space.
  const tap = (g, label, fn) => {
    Object.assign(g.dataset, { tap: 1 });
    g.setAttribute("tabindex", 0); g.setAttribute("role", "button"); g.setAttribute("aria-label", label);
    g.addEventListener("click", fn);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  };
  // Reset: puts an interactive diagram back to how it first appeared.
  const resetBtn = fn => { const b = el("button", "btn pick dg-reset", "Reset"); b.onclick = fn; return b; };
  const controls = fn => { const c = el("div", "dg-ctl"); c.append(resetBtn(fn)); return c; };
  // A style A plate that redraws from its state. Taps on its parts arrive as
  // "pa-tap" events carrying the part's index; keyboard focus stays on the
  // part that was tapped. An optional extra button fills the state.
  const live = (draw, init, onTap, fill, fillLabel) => {
    const box = el("div", "dgi");
    let st = init(), g = draw(st);
    const redraw = k => {
      const n = draw(st); g.replaceWith(n); g = n;
      if (k != null) { const t = g.querySelectorAll("[data-tap]")[k]; t && t.focus({ focusVisible: false }); }
    };
    box.addEventListener("pa-tap", e => { onTap(st, e.detail); redraw(e.detail); });
    const ctl = controls(() => { st = init(); redraw(); });
    if (fill) { const b = el("button", "btn pick", fillLabel); b.onclick = () => { fill(st); redraw(); }; ctl.prepend(b); }
    box.append(g, ctl);
    return box;
  };
  const wrap = (str, n) => str.split(" ").reduce((ls, w) => { const l = ls[ls.length - 1]; if ((l + " " + w).trim().length > n) ls.push(w); else ls[ls.length - 1] = (l + " " + w).trim(); return ls; }, [""]);

  // ---------------------------------------------------------- style A
  // Key terms and the R-Value lesson are drawn in style A (owner, 18 Oct):
  // a cream plate, solid red and black forms, hairlines, a big serif for the
  // idea and small caps for labels. Each plate is 640 x 400, with text sized
  // to stay readable at the glossary popover's width. The plate keeps its
  // own colours on every page, so they are fixed here rather than themed.
  const PA = (() => {
    const BG = "#ebe6dd", INK = "#151413", RED = "#c72026", MID = "#8f8a82", BAND = "#e0d9cc", GREEN = "#2b7d50";
    // Every candle (Av, 6 Nov): body lighter; wick and thin outline one darker colour.
    const CANDLE = { up: ["#bccd84", "#7f914a"], dn: ["#d4504f", "#a33535"] };
    const FAM = { serif: '"EB Garamond", Garamond, Georgia, serif', sans: 'Montserrat, "Helvetica Neue", Arial, sans-serif', mono: '"JetBrains Mono", Menlo, monospace' };
    const tx = (p, x, y, str, o = {}) => { const e = s("text", { x, y, "text-anchor": o.a || "start", "font-family": FAM[o.f || "sans"], "font-size": o.s || 14, "font-weight": o.w || 500, fill: o.c || INK, "letter-spacing": o.ls || 0, "font-style": o.i ? "italic" : "normal" }, p); e.textContent = str; return e; };
    const cap = (p, x, y, str, c = INK, o = {}) => tx(p, x, y, str.toUpperCase(), { s: 12, w: 600, ls: "0.12em", c, ...o });
    const ln = (p, x1, y1, x2, y2, c = INK, w = 1, o = {}) => s("line", { x1, y1, x2, y2, stroke: c, "stroke-width": w, ...o }, p);
    const rect = (p, x, y, w, h, fill, o = {}) => s("rect", { x, y, width: w, height: h, fill, ...o }, p);
    const dot = (p, cx, cy, r, fill) => s("circle", { cx, cy, r, fill }, p);
    const path = (p, d, o) => s("path", { d, fill: "none", ...o }, p);
    const plate = label => { const g = s("svg", { viewBox: "0 0 640 400", class: "pa", role: "img", "aria-label": label }); rect(g, 0, 0, 640, 400, BG); return g; };
    // The Handbook's examples, used on more than one plate.
    const SOURCES = ["research reports", "Twitter", "YouTube", "“experts”", "indicators", "lines on charts"];
    const STEPS = ["the stop", "the target", "the timeframe", "binary events", "index trends"];
    const EVENTS = "earnings · news and social media · macro data · FOMC · OPEX · holidays";

    // R-Value: the gain counted in units of the loss; 2.0 is the minimum.
    const rvalueTerm = () => {
      const g = plate("R-Value: estimated gain divided by estimated loss, minimum 2.0"), base = 340, u = 90;
      tx(g, 40, 64, "R-Value", { f: "serif", s: 32 });
      cap(g, 40, 90, "estimated gain ÷ estimated loss", MID);
      tx(g, 32, 258, "2.0", { f: "serif", s: 150 });
      cap(g, 42, 292, "minimum", RED);
      tx(g, 42, 322, "average is closer to 2.5", { f: "serif", i: 1, s: 19 });
      ln(g, 340, base, 610, base);
      rect(g, 380, base - u, 80, u, RED);
      rect(g, 490, base - 2 * u, 80, 2 * u, INK);
      ln(g, 490, base - u, 570, base - u, BG, 1.5);
      ln(g, 350, base - 2 * u, 610, base - 2 * u, INK, 1, { "stroke-dasharray": "2 4" });
      cap(g, 610, base - 2 * u - 10, "two times the loss", MID, { a: "end" });
      cap(g, 420, base + 26, "loss", INK, { a: "middle" });
      cap(g, 530, base + 26, "gain", INK, { a: "middle" });
      return g;
    };
    // The lesson version at a given R: the loss stays one unit, the gain is stepped.
    const rvalueStep = r => {
      const g = plate(`R-Value ${r.toFixed(1)}: ${r >= 2 ? "qualifies" : "below 2.0, no trade"}`), base = 330, U = 62, ok = r >= 2, gx = 300;
      tx(g, 40, 58, "R-Value", { f: "serif", s: 32 });
      cap(g, 40, 84, "step the gain, the loss stays one unit", MID);
      tx(g, 36, 250, r.toFixed(1), { f: "serif", s: 110, c: ok ? INK : MID });
      tx(g, 42, 292, ok ? "Qualifies." : "Below 2.0: no trade.", { f: "serif", i: 1, s: 22 });
      ln(g, 280, base, 540, base);
      for (let k = 0; k < Math.ceil(r); k++) {
        const h = Math.min(1, r - k) * U;
        rect(g, gx, base - k * U - h, 80, h - 2, ok ? INK : MID);
      }
      rect(g, 420, base - U, 80, U, RED);
      ln(g, 280, base - 2 * U, 620, base - 2 * U, RED, 1.2, { "stroke-dasharray": "4 4" });
      cap(g, 620, base - 2 * U - 10, "minimum 2.0", RED, { a: "end" });
      cap(g, gx + 40, base + 26, "gain", INK, { a: "middle" });
      cap(g, 460, base + 26, "loss", INK, { a: "middle" });
      return g;
    };
    // $SOH: one month, each trading day a decision. Most are $SOH; two qualify.
    const soh = () => {
      const g = plate("$SOH: a month in which most trading days are sit on hands and two are trades"), x0 = 330, y0 = 92, a = 44, gap = 12, trades = ["0,3", "2,1"];
      tx(g, 40, 92, "$SOH", { f: "serif", s: 72 });
      tx(g, 42, 126, "Sit On Hands.", { f: "serif", i: 1, s: 22 });
      tx(g, 42, 286, "Not a failure.", { f: "serif", s: 20 });
      tx(g, 42, 312, "It is PROTECTING CAPITAL.", { f: "serif", s: 20 });
      cap(g, 42, 352, "one month, illustrative", MID);
      ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, x0 + c * (a + gap) + a / 2, y0 - 14, d, MID, { a: "middle" }));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const x = x0 + c * (a + gap), y = y0 + r * (a + gap), trade = trades.includes(r + "," + c);
        if (trade) dot(g, x + a / 2, y + a / 2, a / 2, RED); else rect(g, x, y, a, a, INK);
        cap(g, x + a / 2, y + a / 2 + 4, trade ? "trade" : "$soh", trade ? "#fff" : BG, { a: "middle", s: 10, ls: "0.04em" });
      }
      return g;
    };
    // Binary events: the trade week; the event on Thursday splits the outcome, and it cannot be predicted.
    const binary = () => {
      const g = plate("Binary events: an event inside the trade thesis timeframe splits the outcome"), fx = i => 60 + i * 106, top = 130, bot = 290, ex = fx(3) + 48, ey = 212;
      tx(g, 40, 50, "Binary Events", { f: "serif", s: 32 });
      tx(g, 40, 78, "inside the trade thesis timeframe", { f: "serif", i: 1, s: 17 });
      ln(g, fx(0), 110, fx(4) + 96, 110, INK, .8); ln(g, fx(0), 110, fx(0), 118, INK, .8); ln(g, fx(4) + 96, 110, fx(4) + 96, 118, INK, .8);
      cap(g, 320, 102, "your trade thesis timeframe", MID, { a: "middle" });
      ["mon", "tue", "wed", "thu", "fri"].forEach((d, i) => {
        rect(g, fx(i), top, 96, bot - top, BAND);
        cap(g, fx(i) + 48, bot + 20, d, i === 3 ? RED : MID, { a: "middle" });
      });
      s("polyline", { points: `70,222 120,210 170,224 230,206 290,216 340,204 395,214 ${ex},${ey}`, fill: "none", stroke: INK, "stroke-width": 4, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
      path(g, `M${ex} ${ey} C490 ${ey} 500 152 572 148`, { stroke: INK, "stroke-width": 2.4 });
      path(g, `M${ex} ${ey} C490 ${ey} 500 272 572 276`, { stroke: INK, "stroke-width": 2.4 });
      dot(g, 574, 148, 4, INK); dot(g, 574, 276, 4, INK);
      tx(g, 606, 160, "?", { f: "serif", i: 1, s: 30, a: "middle" });
      tx(g, 606, 288, "?", { f: "serif", i: 1, s: 30, a: "middle" });
      dot(g, ex, ey, 16, RED);
      cap(g, ex, 172, "the event", RED, { a: "middle" });
      tx(g, ex, 338, "its outcome cannot be predicted", { f: "serif", i: 1, s: 17, a: "middle" });
      tx(g, 40, 382, EVENTS, { f: "serif", s: 16 });
      return g;
    };
    // Price discovery: the high and the low, wicks included; data between, none beyond.
    const discovery = () => {
      const g = plate("Price discovery: data between the high and the low, none beyond them");
      const y = v => 340 - v * 28, hi = y(8.4), lo = y(1.6);
      const cs = [[2, 3.2, 3.6, 1.6], [3.2, 4.6, 5, 2.8], [4.5, 5.8, 6.4, 4.1], [5.8, 7.2, 7.6, 5.5], [7.2, 6.6, 8.4, 6.2], [6.6, 5.9, 7, 5.4], [5.9, 6.7, 7.3, 5.6], [6.7, 6.1, 7.1, 5.8]];
      tx(g, 40, 44, "Price Discovery", { f: "serif", s: 30 });
      rect(g, 40, hi, 570, lo - hi, BAND);
      ln(g, 40, hi, 610, hi, RED, 1.2); ln(g, 40, lo, 610, lo, RED, 1.2);
      cap(g, 40, hi - 9, "high, including the wick");
      cap(g, 40, lo + 20, "low, including the wick");
      tx(g, 606, hi - 26, "no data", { f: "serif", i: 1, s: 21, a: "end" });
      tx(g, 606, lo + 42, "no data", { f: "serif", i: 1, s: 21, a: "end" });
      tx(g, 600, 212, "data", { f: "serif", i: 1, s: 21, a: "end" });
      cs.forEach(([o, c, h, l], i) => {
        const x = 240 + i * 40, top = y(Math.max(o, c)), ht = Math.abs(y(o) - y(c));
        ln(g, x, y(h), x, y(l), INK, 1.2);
        rect(g, x - 9, top, 18, ht, c >= o ? INK : BAND, c >= o ? {} : { stroke: INK, "stroke-width": 1.2 });
      });
      dot(g, 400, hi, 4, RED); dot(g, 240, lo, 4, RED);
      tx(g, 40, 384, "Where price previously stopped going up or down on the Daily Chart.", { f: "serif", i: 1, s: 15 });
      return g;
    };
    // Confirmation bias: every source flows into what I want it to mean, and out comes my thesis.
    // Below the line, the real world: price, not connected to any of it.
    const bias = () => {
      const g = plate("Confirmation bias: every source flows into what I want it to mean and confirms my thesis; price is not connected"), cx = 360, cy = 163;
      tx(g, 40, 50, "Confirmation Bias", { f: "serif", s: 32 });
      SOURCES.forEach((src, i) => {
        const y = 88 + i * 30, ty = cy + (i - 2.5) * 6;
        tx(g, 40, y + 5, src, { f: "serif", s: 16 });
        path(g, `M172 ${y} C250 ${y} 262 ${ty} ${cx - 50} ${ty}`, { stroke: INK, "stroke-width": 1.6 });
      });
      dot(g, cx, cy, 48, RED);
      tx(g, cx, cy - 4, "what I want", { s: 12.5, w: 600, c: "#fff", a: "middle" });
      tx(g, cx, cy + 14, "it to mean", { s: 12.5, w: 600, c: "#fff", a: "middle" });
      ln(g, cx + 48, cy, 486, cy, INK, 4);
      s("polygon", { points: `484,${cy - 9} 500,${cy} 484,${cy + 9}`, fill: INK }, g);
      tx(g, 510, cy - 4, "confirms", { f: "serif", s: 20 });
      tx(g, 510, cy + 19, "my thesis", { f: "serif", s: 20 });
      ln(g, 80, 292, 560, 292, INK, 1.5);
      cap(g, 80, 282, "the trader’s bias", MID);
      cap(g, 80, 316, "the real world", MID);
      const zig = [[0, 8], [.1, -4], [.2, 10], [.32, 2], [.44, 16], [.56, 6], [.68, 22], [.8, 12], [.9, 26], [1, 20]].map(([f, d]) => `${370 + f * 230},${318 + d}`).join(" ");
      s("polyline", { points: zig, fill: "none", stroke: INK, "stroke-width": 1.4, "stroke-linejoin": "round" }, g);
      cap(g, 160, 334, "price", INK);
      tx(g, 160, 353, "not connected to the thesis", { f: "serif", i: 1, s: 15, c: MID });
      tx(g, 40, 388, "“Trading inside an echo chamber always leads to failure.”", { f: "serif", i: 1, s: 16 });
      return g;
    };
    // Rule 1: every decision passes through one question at the centre.
    const protect = () => {
      const g = plate("PROTECT CAPITAL at the centre of every step: the stop, the target, the timeframe, binary events, index trends"), cx = 440, cy = 210, rings = [85, 110, 135, 160, 185];
      rings.forEach(r => s("circle", { cx, cy, r, fill: "none", stroke: INK, "stroke-width": 1 }, g));
      dot(g, cx, cy, 60, RED);
      tx(g, cx, cy - 3, "PROTECT", { s: 13, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
      tx(g, cx, cy + 15, "CAPITAL", { s: 13, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
      rings.forEach((r, i) => {
        const y = cy + 52 - i * 26, x = cx - Math.sqrt(r * r - (y - cy) ** 2);
        dot(g, x, y, 3.2, INK);
        ln(g, 212, y, x - 6, y, MID, .7);
        tx(g, 204, y + 5, (i + 2) + "  " + STEPS[i], { f: "serif", s: 16, a: "end" });
      });
      tx(g, 40, 56, "Does this action", { f: "serif", s: 25 });
      tx(g, 40, 86, "PROTECT CAPITAL?", { f: "serif", s: 25 });
      tx(g, 40, 380, "If the answer is no, you do not proceed.", { f: "serif", i: 1, s: 17 });
      return g;
    };

    // ------------------------------------------------ glossary terms
    // One plate per Appendix A term (or pair of terms) where a picture
    // helps. Numbers come only from the term's own definition; candles and
    // curves are schematic, never market data.
    const head = (g, title, sub) => { tx(g, 40, 58, title, { f: "serif", s: 32 }); cap(g, 40, 84, sub, MID); };
    const foot = (g, ...lines) => lines.forEach((l, k) => tx(g, 40, 386 - (lines.length - 1 - k) * 20, l, { f: "serif", i: 1, s: 15 }));
    // A candle on a price scale y(v). `mark` rings the one the diagram is about.
    const candle = (g, y, x, [o, c, h, l], w = 22, mark) => {
      const [body, edge] = c >= o ? CANDLE.up : CANDLE.dn;
      ln(g, x, y(h), x, y(l), edge, 1.2);
      const top = y(Math.max(o, c)), ht = Math.max(3, Math.abs(y(o) - y(c)));
      rect(g, x - w / 2, top, w, ht, body, { stroke: edge, "stroke-width": 1.2 });
      if (mark) rect(g, x - w / 2 - 6, y(h) - 6, w + 12, y(l) - y(h) + 12, "none", { stroke: mark, "stroke-width": 1.4, "stroke-dasharray": "4 3" });
    };
    const dimV = (g, x, y1, y2, c = INK) => { ln(g, x, y1, x, y2, c, .9); ln(g, x - 5, y1, x + 5, y1, c, .9); ln(g, x - 5, y2, x + 5, y2, c, .9); };
    const dimH = (g, x1, x2, y, c = INK) => { ln(g, x1, y, x2, y, c, .9); ln(g, x1, y - 5, x1, y + 5, c, .9); ln(g, x2, y - 5, x2, y + 5, c, .9); };
    const arrowHead = (g, x, y, dir, c = INK) => s("polygon", { points: dir < 0 ? `${x + 10},${y - 6} ${x},${y} ${x + 10},${y + 6}` : `${x - 10},${y - 6} ${x},${y} ${x - 10},${y + 6}`, fill: c }, g);

    // Doji: open and close nearly equal, wicks above and below.
    const doji = () => {
      const g = plate("Doji candle: open and close nearly equal, with wicks above and below");
      head(g, "Doji Candle", "open and close nearly equal");
      const x = 420;
      ln(g, x, 110, x, 320, CANDLE.dn[1], 1.4);
      rect(g, x - 40, 210, 80, 8, CANDLE.dn[0], { stroke: CANDLE.dn[1], "stroke-width": 1.4 });
      [[110, "high"], [208, "open"], [222, "close"], [320, "low"]].forEach(([y, l]) => { ln(g, x + 12, y, 520, y, MID, .7); cap(g, 528, y + 4, l); });
      tx(g, 40, 200, "indecision", { f: "serif", i: 1, s: 30 });
      tx(g, 40, 230, "at a price level", { f: "serif", i: 1, s: 30 });
      foot(g, "In LCD and HCD, “Doji” names the candle at the low or high of a trend;", "the candle itself does not have to be a doji.");
      return g;
    };
    // 1Up, 2Up, 1Down, 2Down: the price discovery levels either side of price.
    const levels = () => {
      const g = plate("1Up and 2Up above price, 1Down and 2Down below"), x1 = 150, x2 = 440;
      head(g, "1Up · 2Up · 1Down · 2Down", "price discovery levels above and below");
      [[118, "2Up", "momentum target"], [170, "1Up", "entry candidate"], [270, "1Down", "entry candidate"], [322, "2Down", "momentum target"]].forEach(([y, l, r]) => {
        ln(g, x1, y, x2, y, INK, 1.4);
        tx(g, x1 - 12, y + 6, l, { f: "serif", s: 20, a: "end" });
        cap(g, x2 + 14, y + 4, r, MID);
      });
      s("polyline", { points: "160,232 190,214 215,236 240,210 268,228 296,206 320,222", fill: "none", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
      dot(g, 320, 222, 7, RED);
      cap(g, 334, 226, "price now", RED);
      dimV(g, 418, 170, 118);
      cap(g, 408, 148, "at least 4%", INK, { a: "end", s: 10 });
      foot(g, "At least 4% of open road, free of Speedbumps, between the Entry Level and the target.");
      return g;
    };
    // Speedbumps: levels between entry and target; the first 4% must be open road.
    const speedbumps = () => {
      const g = plate("Speedbumps: levels that could slow or stop momentum, beyond at least 4% of open road"), y = 236, e = 80, open = 300;
      head(g, "Speedbumps", "levels that could slow or stop momentum");
      ln(g, e, y, 610, y, INK, 3);
      ln(g, e, y, open, y, RED, 7);
      dot(g, e, y, 9, RED);
      cap(g, e - 10, y + 34, "entry level");
      dimH(g, e, open, 196);
      cap(g, (e + open) / 2, 186, "at least 4% open road", INK, { a: "middle" });
      ["POC", "200DMA", "50DMA", "all-time high", "52-week high"].forEach((l, k) => {
        const x = 344 + k * 60;
        path(g, `M${x - 16} ${y} A16 16 0 0 1 ${x + 16} ${y}`, { fill: INK });
        ln(g, x, y + 10, x, y + 26 + (k % 2) * 22, MID, .7);
        tx(g, x, y + 42 + (k % 2) * 22, l, { f: "serif", s: 15, a: "middle" });
      });
      foot(g, "If the POC is within 4% of entry, the trade is not taken.");
      return g;
    };
    // Battlelines bound Battlezones; price moves from zone to zone.
    const battlezones = () => {
      const g = plate("Battlelines and Battlezones: price moves from zone to zone"), L = [118, 218, 318];
      head(g, "Battlelines and Battlezones", "price moves from zone to zone");
      rect(g, 60, L[0], 540, L[1] - L[0], BAND);
      L.forEach(y => { ln(g, 60, y, 600, y, RED, 1.4); cap(g, 600, y - 8, "battleline", RED, { a: "end" }); });
      tx(g, 80, 176, "battlezone", { f: "serif", i: 1, s: 20 });
      tx(g, 80, 276, "battlezone", { f: "serif", i: 1, s: 20 });
      s("polyline", { points: "240,300 270,282 296,298 326,262 352,276 384,236 410,248 440,206 470,190 500,178 530,186 560,168", fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
      foot(g, "Battlelines: where previous price discovery has ended, above and below the current price.");
      return g;
    };
    // Battlezone rules: into a zone, price heads for the middle; trades only at the edges.
    const battlezoneRules = () => {
      const g = plate("Battlezone rules: price moves toward the middle; trades only at the edges"), top = 118, bot = 318, mid = 218;
      head(g, "Battlezone Rules", "trades at the edges, never the middle");
      rect(g, 60, top, 540, bot - top, BAND);
      ln(g, 60, top, 600, top, RED, 2); ln(g, 60, bot, 600, bot, RED, 2);
      ln(g, 60, mid, 600, mid, INK, 1, { "stroke-dasharray": "3 4" });
      cap(g, 600, top - 8, "edge: trades here", RED, { a: "end" });
      cap(g, 600, bot + 18, "edge: trades here", RED, { a: "end" });
      cap(g, 600, mid - 8, "the middle: no trades", INK, { a: "end" });
      s("polyline", { points: "80,346 120,336 150,342 180,326 208,330 228,304 252,284 280,262", fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
      path(g, "M280 262 C300 246 316 232 336 224", { stroke: INK, "stroke-width": 2.4, "stroke-dasharray": "5 5" });
      dot(g, 228, bot, 5, RED);
      cap(g, 236, 344, "breaks through", INK);
      tx(g, 352, 252, "reversion to the mean", { f: "serif", i: 1, s: 16 });
      return g;
    };
    // LCD and HCD: trigger candle at the end of a trend, a confirmation candle beyond its range, entry the next day.
    const reversal = up => {
      const g = plate(up ? "LCD: a confirmation candle closes above the trigger candle's high" : "HCD: a confirmation candle closes below the trigger candle's low");
      head(g, up ? "LCD (Low Close Doji)" : "HCD (High Close Doji)", up ? "a bullish reversal" : "a bearish reversal");
      const y = v => 360 - (v - 3) * 45;
      const cs = up
        ? [[8, 7, 8.4, 6.6], [7, 6, 7.3, 5.6], [6, 5, 6.2, 4.6], [5, 4.4, 5.2, 3.6], [4.6, 5.8, 6, 4.4]]
        : [[4, 5, 5.4, 3.6], [5, 6, 6.4, 4.7], [6, 7, 7.4, 5.8], [7, 7.6, 8.4, 6.8], [7.4, 6.2, 7.6, 6]];
      const xs = [90, 150, 210, 270, 330], ty = up ? y(5.2) : y(6.8);
      cs.forEach((c, k) => candle(g, y, xs[k], c, 26, k === 3 ? RED : null));
      ln(g, 250, ty, 370, ty, INK, 1, { "stroke-dasharray": "4 4" });
      cap(g, 378, ty + 4, up ? "trigger candle high" : "trigger candle low", INK);
      cap(g, 270, up ? y(3.6) + 24 : y(8.4) - 12, "trigger", RED, { a: "middle" });
      cap(g, 340, up ? y(4.4) + 24 : y(6) + 24, "confirmation", INK);
      ln(g, 560, 150, 560, 340, RED, 1.2, { "stroke-dasharray": "2 4" });
      cap(g, 600, 120, "entry authorized", RED, { a: "end" });
      tx(g, 600, 140, "the following trading day", { f: "serif", i: 1, s: 15, a: "end" });
      foot(g, up ? "The Confirmation Candle must close above the Trigger Candle’s high on the Daily Chart." : "The Confirmation Candle must close below the Trigger Candle’s low on the Daily Chart.");
      return g;
    };
    // Stick save: the stop is triggered on a close, and the next morning price moves back beyond it.
    const stickSave = () => {
      const g = plate("Stick Save: a stop triggered on the close, then price moves back beyond the stop the next morning"), y = v => 360 - (v - 3) * 50;
      head(g, "Stick Save", "the stop triggered, then undone");
      const cs = [[4, 5, 5.3, 3.8], [5, 6, 6.3, 4.8], [6, 6.8, 7, 5.8], [6.6, 5.5, 6.8, 5.3], [5.5, 6.6, 6.8, 5.4]], xs = [120, 200, 280, 360, 440];
      cs.forEach((c, k) => candle(g, y, xs[k], c, 28, k === 4 ? RED : null));
      ln(g, 262, y(5.8), 600, y(5.8), INK, 1, { "stroke-dasharray": "4 4" });
      cap(g, 600, y(5.8) - 8, "stop level", INK, { a: "end" });
      cap(g, 360, y(5.3) + 26, "closes below", INK, { a: "middle" });
      cap(g, 440, y(6.8) - 14, "next morning", RED, { a: "middle" });
      foot(g, "The very next morning price reverses and moves back beyond the stop level,", "removing the trade from a stop condition.");
      return g;
    };
    // Absolute gain and loss on the option: gain at least 40%, loss at most 25%, average below 20%.
    const absolute = () => {
      const g = plate("Absolute gain at least 40 percent; absolute loss at most 25 percent, average below 20"), e = 230, u = 3, bx = 400;
      head(g, "Absolute Gain and Loss", "on the option contract, from the entry price");
      ln(g, 340, e, 560, e, INK, 1.2);
      cap(g, 568, e + 4, "entry", INK);
      rect(g, bx, e - 40 * u, 80, 40 * u, INK);
      rect(g, bx, e, 80, 25 * u, RED);
      ln(g, 392, e + 20 * u, 500, e + 20 * u, INK, 1, { "stroke-dasharray": "3 3" });
      cap(g, 384, e + 20 * u + 4, "average below 20%", INK, { a: "end" });
      tx(g, 40, 168, "40%", { f: "serif", s: 64 });
      cap(g, 44, 192, "absolute gain, minimum", INK);
      tx(g, 40, 288, "25%", { f: "serif", s: 64, c: RED });
      cap(g, 44, 312, "absolute loss, maximum", RED);
      return g;
    };
    // Time stop: three days to reach the minimum first scale; otherwise close on the morning of day 4.
    const timeStop = () => {
      const g = plate("Time stop: three days to reach the first scale, otherwise close on the morning of day 4"), w = 120, top = 130, bot = 290, lv = 160;
      head(g, "Time Stop", "three days to reach the first scale");
      ["day 1", "day 2", "day 3"].forEach((d, k) => { rect(g, 50 + k * (w + 6), top, w, bot - top, BAND); cap(g, 50 + k * (w + 6) + w / 2, bot + 22, d, MID, { a: "middle" }); });
      rect(g, 50 + 3 * (w + 6), top, 34, bot - top, RED);
      cap(g, 50 + 3 * (w + 6), bot + 22, "day 4, morning", RED);
      ln(g, 50, lv, 50 + 3 * (w + 6) - 6, lv, INK, 1, { "stroke-dasharray": "4 4" });
      cap(g, 56, lv - 10, "minimum first scale", INK);
      s("polyline", { points: "60,250 100,238 140,252 180,232 220,244 260,226 300,240 340,222 380,234 420,218", fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
      tx(g, 434 + 34 + 14, 216, "close the", { f: "serif", i: 1, s: 17 });
      tx(g, 434 + 34 + 14, 238, "position", { f: "serif", i: 1, s: 17 });
      foot(g, "Not reached within 3 days of entry: closed on the morning of day 4, no questions asked.");
      return g;
    };
    // 50% drawdown: after scaling, profit falls to half its highest, close the rest.
    const drawdown = () => {
      const g = plate("The 50 percent drawdown rule: after scaling, close the rest if profit falls to half its highest"), z = 330, pk = 120, half = (z + pk) / 2;
      head(g, "The 50% Drawdown Rule", "after a scale, half the highest profit is the line");
      ln(g, 60, z, 600, z, INK, 1);
      cap(g, 60, z + 20, "no profit", MID);
      s("polyline", { points: `60,${z} 120,300 200,240 280,170 360,${pk} 420,150 470,200 500,${half} 540,252`, fill: "none", stroke: INK, "stroke-width": 2.6, "stroke-linejoin": "round" }, g);
      ln(g, 300, pk, 580, pk, MID, .8, { "stroke-dasharray": "2 4" });
      cap(g, 372, pk - 10, "highest profit reached", INK);
      ln(g, 300, half, 580, half, RED, 1.2, { "stroke-dasharray": "4 4" });
      dimV(g, 590, z, pk, MID); dimV(g, 576, z, half, RED);
      cap(g, 568, (z + half) / 2 + 4, "50%", RED, { a: "end" });
      dot(g, 200, 240, 6, INK); cap(g, 190, 236, "scale", INK, { a: "end" });
      dot(g, 500, half, 8, RED);
      cap(g, 494, half + 30, "close all remaining", RED, { a: "end" });
      return g;
    };
    // Scaling: first scale 50% of contracts at 30-40% profit, second at 50-70%, final at 100%.
    const scaling = () => {
      const g = plate("Scaling: first scale is 50 percent of contracts at 30 to 40 percent profit, second at 50 to 70, final at 100"), y = 290, X = p => 80 + p * 5;
      head(g, "Scaling", "selling part of the position to lock in profit");
      ln(g, X(0), y, X(100) + 10, y, INK, 1.2);
      [0, 30, 40, 50, 70, 100].forEach(p => { ln(g, X(p), y, X(p), y + 8, INK, 1); tx(g, X(p), y + 26, p + "%", { f: "serif", s: 15, a: "middle" }); });
      cap(g, X(0), y + 50, "option profit", MID);
      // Bar widths are the profit ranges; heights are equal and say nothing about size.
      rect(g, X(30), y - 70, X(40) - X(30), 70, RED);
      rect(g, X(50), y - 70, X(70) - X(50), 70, INK);
      rect(g, X(100) - 6, y - 70, 12, 70, INK);
      tx(g, X(30), y - 152, "first scale", { f: "serif", s: 20 });
      cap(g, X(30), y - 130, "always 50% of contracts", RED);
      tx(g, X(60), y - 84, "second", { f: "serif", s: 20, a: "middle" });
      tx(g, X(100), y - 84, "final", { f: "serif", s: 20, a: "middle" });
      return g;
    };
    // Blackout conditions: only 48% of calendar days are truly tradeable.
    const blackout = () => {
      const g = plate("Blackout conditions: only 48 percent of calendar days are truly tradeable"), x0 = 384, y0 = 110, a = 20, gp = 4;
      head(g, "Blackout Conditions", "days when no new trades are entered");
      tx(g, 36, 220, "48%", { f: "serif", s: 100, c: RED });
      cap(g, 42, 246, "of calendar days truly tradeable", INK);
      ["FOMC days and the 2 before", "pre-market gaps of 1% or more", "Fridays, generally (Theta)"].forEach((l, k) => tx(g, 42, 290 + k * 24, l, { f: "serif", s: 16 }));
      // Which 48 cells are open is schematic: a fixed scatter, not a real calendar.
      // k -> (37k + 11) mod 100 is a permutation of 0..99, so exactly 48 cells are open.
      const isOpen = k => (k * 37 + 11) % 100 < 48;
      for (let k = 0; k < 100; k++) {
        const x = x0 + (k % 10) * (a + gp), y = y0 + Math.floor(k / 10) * (a + gp);
        rect(g, x, y, a, a, isOpen(k) ? RED : BAND);
      }
      cap(g, x0, y0 + 10 * (a + gp) + 14, "100 days, illustrative", MID);
      return g;
    };
    // Reading charts backwards: start at the most recent candle; 60 to 90 days of lookback.
    const backwards = () => {
      const g = plate("Reading charts backwards: start at the most recent candle, 60 to 90 days of lookback"), y = v => 330 - v * 22, n = 26, x = k => 60 + k * 21;
      head(g, "Reading Charts Backwards", "start at the most recent candle");
      let v = 6; const cs = [];
      for (let k = 0; k < n; k++) { const d = Math.sin(k * 1.7) * 1.1 + (k % 3 - 1) * .4; const o = v, c = v + d; cs.push([o, c, Math.max(o, c) + .5, Math.min(o, c) - .5]); v = c; }
      const cut = 16;
      rect(g, x(cut) - 12, 96, x(n - 1) - x(cut) + 24, 250, BAND);
      cs.forEach((c, k) => {
        const old = k < cut, col = old ? MID : INK;
        ln(g, x(k), y(c[2]), x(k), y(c[3]), col, 1.1);
        rect(g, x(k) - 6, y(Math.max(c[0], c[1])), 12, Math.max(2, Math.abs(y(c[0]) - y(c[1]))), k === n - 1 ? RED : c[1] >= c[0] ? col : BG, k === n - 1 || c[1] >= c[0] ? {} : { stroke: col, "stroke-width": 1.1 });
      });
      ln(g, x(n - 1), 112, x(cut), 112, INK, 1.2); arrowHead(g, x(cut), 112, -1);
      cap(g, x(n - 1), 132, "read this way", INK, { a: "end" });
      cap(g, x(cut) + (x(n - 1) - x(cut)) / 2, 362, "60 to 90 days", INK, { a: "middle" });
      cap(g, 60, 362, "older: more bias", MID);
      return g;
    };
    // Rule 3: a daily close beyond the price discovery level is the only valid confirmation.
    const momentum = () => {
      const g = plate("Catching momentum: a daily close beyond the price discovery level confirms"), y = v => 360 - (v - 3) * 40, lv = y(7);
      head(g, "Catching Momentum", "wait for the train to leave the station");
      ln(g, 60, lv, 600, lv, INK, 1.4);
      cap(g, 60, lv - 10, "price discovery level", INK);
      const cs = [[4, 5, 5.3, 3.8], [5, 5.8, 6.2, 4.8], [5.8, 6.6, 6.9, 5.5], [6.6, 6.4, 6.95, 6.1], [6.4, 7.6, 7.8, 6.3]];
      cs.forEach((c, k) => candle(g, y, 120 + k * 80, c, 28, k === 4 ? RED : null));
      cap(g, 440, y(6.3) + 24, "daily close beyond", RED, { a: "middle" });
      ln(g, 530, y(7.8) - 10, 530, 330, INK, 1, { "stroke-dasharray": "2 4" });
      cap(g, 540, 330, "next day", INK);
      foot(g, "A daily close beyond the price discovery level is the only valid confirmation.");
      return g;
    };
    // Entry level: set at 1Up, adjusted to the first 5-minute candle's high on the morning of entry.
    const entryLevel = () => {
      const g = plate("Entry level: set at 1Up, then adjusted to the first 5-minute candle's high");
      head(g, "Entry Level", "set at 1Up, adjusted on the morning");
      cap(g, 60, 128, "daily chart", MID);
      ln(g, 60, 190, 320, 190, INK, 1.4);
      tx(g, 66, 182, "1Up", { f: "serif", s: 18 });
      s("polyline", { points: "60,300 100,284 140,296 180,262 220,272 260,240 300,226", fill: "none", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
      rect(g, 360, 110, 240, 230, BAND);
      cap(g, 376, 132, "morning of entry", MID);
      ln(g, 360, 190, 600, 190, MID, 1, { "stroke-dasharray": "3 4" });
      cap(g, 592, 206, "1Up", MID, { a: "end" });
      ln(g, 440, 160, 440, 290, INK, 1.3);
      rect(g, 424, 196, 32, 60, INK);
      cap(g, 440, 312, "first 5-minute candle", INK, { a: "middle" });
      ln(g, 456, 160, 600, 160, RED, 1.4);
      cap(g, 592, 152, "entry: its high", RED, { a: "end" });
      foot(g, "Set at 1Up or 1Down, then adjusted using the first 5-minute candle’s high or low.");
      return g;
    };
    // Financial physics: a trend of at least three candles is likely to continue or return to that trend.
    const physics = () => {
      const g = plate("Financial physics: a three-candle trend is statistically likely to continue"), y = v => 360 - (v - 3) * 40;
      head(g, "Financial Physics", "price in motion stays in motion");
      [[4, 5, 5.3, 3.8], [5, 6, 6.2, 4.8], [6, 7, 7.2, 5.8]].forEach((c, k) => candle(g, y, 160 + k * 70, c, 30));
      dimH(g, 145, 315, y(7.2) - 24);
      cap(g, 230, y(7.2) - 34, "at least three candles", INK, { a: "middle" });
      path(g, `M330 ${y(7)} L540 ${y(9.2)}`, { stroke: RED, "stroke-width": 2.4, "stroke-dasharray": "6 6" });
      dot(g, 544, y(9.25), 6, RED);
      cap(g, 600, 210, "likely to continue", RED, { a: "end" });
      cap(g, 600, 228, "or return to the trend", RED, { a: "end" });
      foot(g, "Price at rest stays at rest; price in motion stays in motion,", "unless acted upon by an outside force.");
      return g;
    };
    // Point of control: the price with the most volume over a one-year lookback.
    const poc = () => {
      const g = plate("Point of control: the price level with the most volume, a magnet for price");
      head(g, "Point of Control (POC)", "most volume over the one-year lookback");
      const lens = [40, 60, 90, 120, 150, 190, 240, 170, 130, 100, 70, 40];
      lens.forEach((L, k) => { const y = 110 + k * 19, top = L === 240; rect(g, 600 - L, y, L, 14, top ? RED : INK); if (top) cap(g, 600 - L - 10, y + 11, "POC", RED, { a: "end" }); });
      s("polyline", { points: "60,300 100,286 140,300 180,270 220,282 260,252 300,262", fill: "none", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
      dot(g, 300, 262, 6, INK);
      path(g, "M310 254 C320 240 330 232 344 228", { stroke: INK, "stroke-width": 1.2, "stroke-dasharray": "3 4" });
      cap(g, 60, 330, "a magnet for price, and a major Speedbump", INK);
      cap(g, 600, 350, "volume at each price", MID, { a: "end" });
      foot(g, "If the POC is within 4% of entry, the trade is not taken.");
      return g;
    };
    // Straight line extrapolation: projecting the current move forever.
    const extrapolation = () => {
      const g = plate("Straight line extrapolation: projecting the move forever while price rolls over");
      head(g, "Straight Line Extrapolation", "projecting the move in one direction forever");
      path(g, "M60 330 L470 91", { stroke: RED, "stroke-width": 2, "stroke-dasharray": "7 6" });
      cap(g, 484, 100, "what you project", RED);
      s("polyline", { points: "60,330 140,296 220,246 300,190 360,160 420,154 480,172 560,212", fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, g);
      cap(g, 560, 236, "what price does", INK, { a: "end" });
      foot(g, "A primary cause of holding too long and not taking profits.");
      return g;
    };
    // DCA: never add to a losing position; the stop closes the trade.
    const dca = () => {
      const g = plate("Dollar cost averaging: never adding to a losing position; the stop closes the trade"), sy = 290;
      head(g, "Dollar Cost Averaging", "never adding to a losing position");
      ln(g, 60, sy, 600, sy, RED, 1.4);
      cap(g, 600, sy + 20, "stop", RED, { a: "end" });
      s("polyline", { points: `100,140 160,170 220,160 280,205 340,195 400,240 456,${sy}`, fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
      dot(g, 100, 140, 6, INK); cap(g, 92, 130, "entry", INK, { a: "end" });
      [[280, 205], [400, 240]].forEach(([x, y]) => {
        s("circle", { cx: x, cy: y - 34, r: 11, fill: BG, stroke: MID, "stroke-width": 1.2 }, g);
        ln(g, x - 6, y - 40, x + 6, y - 28, MID, 1.4); ln(g, x + 6, y - 40, x - 6, y - 28, MID, 1.4);
        cap(g, x + 18, y - 30, "add?", MID);
      });
      dot(g, 456, sy, 8, RED);
      tx(g, 470, 262, "closed", { f: "serif", i: 1, s: 18 });
      foot(g, "If the stop is triggered, the trade is closed. Period.");
      return g;
    };
    // Tier 1 decides; Tier 2 is the weather report.
    const tiers = () => {
      const g = plate("Tier 1 variables decide go or no-go; Tier 2 variables are the weather report");
      head(g, "Tier 1 and Tier 2", "the maths decides, the weather informs");
      ln(g, 322, 110, 322, 350, INK, .8);
      tx(g, 40, 136, "Tier 1", { f: "serif", s: 26 });
      cap(g, 40, 158, "go or no-go", RED);
      ["price discovery levels", "R-Value", "absolute gain and loss"].forEach((l, k) => tx(g, 40, 194 + k * 26, l, { f: "serif", s: 17 }));
      rect(g, 40, 278, 250, 6, RED);
      tx(g, 40, 312, "If Tier 1 does not work,", { f: "serif", i: 1, s: 16 });
      tx(g, 40, 332, "there is no trade.", { f: "serif", i: 1, s: 16 });
      tx(g, 350, 136, "Tier 2", { f: "serif", s: 26 });
      cap(g, 350, 158, "the weather report", MID);
      ["seasonality", "institutional buying", "broader momentum"].forEach((l, k) => tx(g, 350, 194 + k * 26, l, { f: "serif", s: 17 }));
      ln(g, 350, 290, 450, 290, INK, 1.6); arrowHead(g, 460, 290, 1);
      cap(g, 474, 294, "wind at your back", INK);
      ln(g, 360, 324, 460, 324, INK, 1.6); arrowHead(g, 350, 324, -1);
      cap(g, 474, 328, "wind in your face", INK);
      return g;
    };
    // Maximum position size by trade type.
    const sizes = () => {
      const g = plate("Maximum position size: core trade 4 percent, macro trade 2 percent, lotto trade 1 percent"), x0 = 316, u = 56;
      head(g, "Position Size by Trade Type", "maximum position size");
      [["Core Trade", 4, "the standard trade type"], ["Macro Trade", 2, "over 90 days, 50% hard stop"], ["Lotto Trade", 1, "news or event driven, all-or-none"]].forEach(([n, p, note], k) => {
        const y = 136 + k * 78;
        tx(g, 40, y + 20, n, { f: "serif", s: 21 });
        cap(g, 40, y + 42, note, MID, { s: 10 });
        rect(g, x0, y, p * u, 34, k ? INK : RED);
        tx(g, x0 + p * u + 12, y + 27, p + "%", { f: "serif", s: 26 });
      });
      return g;
    };
    // Time to expiration: under 30 days never traded; the standard structure about two months; LEAPs over 90 days.
    const expiry = () => {
      const g = plate("Time to expiration: under 30 days not traded, standard structure about two months, LEAPs over 90 days"), y = 250, X = d => 60 + d * 4.4;
      head(g, "Time to Expiration", "days of time value left on the option");
      rect(g, X(0), 150, X(30) - X(0), y - 150, BAND);
      tx(g, X(15), 200, "under 30:", { f: "serif", i: 1, s: 16, a: "middle" });
      tx(g, X(15), 220, "not traded", { f: "serif", i: 1, s: 16, a: "middle" });
      ln(g, X(0), y, X(120), y, INK, 1.2); arrowHead(g, X(120) + 6, y, 1);
      [0, 30, 60, 90].forEach(d => { ln(g, X(d), y, X(d), y + 8, INK, 1); tx(g, X(d), y + 28, String(d), { f: "serif", s: 15, a: "middle" }); });
      cap(g, X(120), y + 28, "days", MID, { a: "end" });
      dot(g, X(60), y, 10, RED);
      cap(g, X(60), 160, "standard trade structure", RED, { a: "middle" });
      tx(g, X(60), 182, "about two months", { f: "serif", i: 1, s: 16, a: "middle" });
      ln(g, X(60), 192, X(60), y - 14, RED, 1);
      dimH(g, X(90), X(120), y - 40);
      cap(g, X(105), y - 52, "LEAPs: over 90", INK, { a: "middle" });
      foot(g, "No option is traded with less than thirty days to expiration.");
      return g;
    };
    // Theta: the daily gain needed just to stand still, from the Handbook's figures at 30 and 20 days.
    const theta = () => {
      const g = plate("Theta decay: at thirty days the option must gain 3.33 percent a day to stand still, at twenty days five percent"), X = d => 80 + (100 - d) * 6, Y = p => 330 - p * 40;
      head(g, "Theta Decay", "the gain needed each day just to stand still");
      rect(g, X(30), 110, X(20) - X(30) + 20, 330 - 110, BAND);
      ln(g, X(100), 330, X(20) + 20, 330, INK, 1);
      const pts = []; for (let d = 100; d >= 20; d -= 2) pts.push(`${X(d)},${Y(100 / d)}`);
      s("polyline", { points: pts.join(" "), fill: "none", stroke: INK, "stroke-width": 2.6, "stroke-linejoin": "round" }, g);
      [[100, "100 days"], [30, "30"], [20, "20"]].forEach(([d, l]) => tx(g, X(d), 352, l, { f: "serif", s: 15, a: "middle" }));
      dot(g, X(30), Y(100 / 30), 6, RED); dot(g, X(20), Y(5), 6, RED);
      cap(g, X(30) - 12, Y(100 / 30) + 4, "30 days: 3.33% a day", RED, { a: "end" });
      cap(g, X(20) - 12, Y(5) + 4, "20 days: 5%", RED, { a: "end" });
      tx(g, X(100), Y(1) - 32, "a penny a day is nothing", { f: "serif", i: 1, s: 15 });
      cap(g, X(30) - 8, 320, "never under 30", INK, { a: "end" });
      foot(g, "“The closer you get to expiration the more brutal the arithmetic becomes.”");
      return g;
    };
    // One standard deviation: the expected range from price and implied volatility.
    const sd = () => {
      const g = plate("One standard deviation: the expected move from price and implied volatility; higher IV, wider range"), px = 260, py = 230;
      head(g, "1 Standard Deviation", "the expected move, from price and implied volatility");
      s("polygon", { points: `${px},${py} 560,130 560,330`, fill: BAND }, g);
      path(g, `M${px} ${py} L560 104 M${px} ${py} L560 356`, { stroke: MID, "stroke-width": 1, "stroke-dasharray": "3 4" });
      path(g, `M${px} ${py} L560 130 M${px} ${py} L560 330`, { stroke: INK, "stroke-width": 1.4 });
      s("polyline", { points: `60,280 100,266 140,276 180,250 220,240 ${px},${py}`, fill: "none", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
      dot(g, px, py, 6, INK);
      dot(g, 560, 130, 7, RED);
      cap(g, 572, 134, "+1SD", RED);
      cap(g, 572, 334, "−1SD", INK);
      cap(g, 548, 100, "higher IV", MID, { a: "end" });
      cap(g, 300, 352, "over the timeframe", MID);
      foot(g, "Calibrated for the standard two-month options trade structure.");
      return g;
    };
    // OPEX: the third Friday of each month.
    const opex = () => {
      const g = plate("Options expiration: the third Friday of each month"), x0 = 330, y0 = 120, a = 46, gp = 8;
      head(g, "Options Expiration (OPEX)", "the third Friday of each month");
      ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, x0 + c * (a + gp) + a / 2, y0 - 12, d, MID, { a: "middle" }));
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        if (r === 0 && c < 2) continue;
        const x = x0 + c * (a + gp), y = y0 + r * (a + gp) * .82, fri = c === 4, third = fri && r === 2;
        rect(g, x, y, a, a * .72, third ? RED : fri ? INK : BAND);
        if (fri) cap(g, x + a / 2, y + a * .36 + 4, third ? "opex" : ["1st", "2nd", "", "4th", "5th"][r], third ? "#fff" : BG, { a: "middle", s: 9.5 });
      }
      tx(g, 40, 180, "Flagged as a binary event", { f: "serif", s: 18 });
      tx(g, 40, 204, "and avoided during", { f: "serif", s: 18 });
      tx(g, 40, 228, "trade planning.", { f: "serif", s: 18 });
      cap(g, x0, 372, "a month, illustrative", MID);
      return g;
    };
    // Index trends: trading with the broader market, or against it.
    const indexTrends = () => {
      const g = plate("Index trends: long with a strong SPY is in trend; short against a rallying SPY is counter-trend");
      head(g, "Index Trends", "what is the broader market doing?");
      [[40, true], [340, false]].forEach(([x, inTrend]) => {
        s("polyline", { points: `${x},300 ${x + 50},284 ${x + 100},270 ${x + 150},250 ${x + 200},230 ${x + 260},204`, fill: "none", stroke: MID, "stroke-width": 1.6 }, g);
        cap(g, x + 262, 196, "spy", MID, { a: "end" });
        const c = inTrend ? INK : RED, y1 = inTrend ? 270 : 150, y2 = inTrend ? 140 : 270;
        ln(g, x + 120, y1, x + 120, y2 + (inTrend ? 12 : -12), c, 5);
        s("polygon", { points: inTrend ? `${x + 108},${y2 + 14} ${x + 120},${y2 - 4} ${x + 132},${y2 + 14}` : `${x + 108},${y2 - 14} ${x + 120},${y2 + 4} ${x + 132},${y2 - 14}`, fill: c }, g);
        cap(g, x, 336, inTrend ? "going long, spy strong" : "going short, spy rallying", c);
        tx(g, x, 360, inTrend ? "in trend: great" : "you better have a good reason", { f: "serif", i: 1, s: 16 });
      });
      return g;
    };
    // Trade thesis: entry, stop, target, timeframe and the reasoning, defined before entry.
    const thesis = () => {
      const g = plate("Trade thesis: entry level, stop, target and timeframe, defined before entry"), ex = 250, ey = 230;
      head(g, "Trade Thesis", "defined before entry");
      s("polyline", { points: `60,280 100,266 140,276 180,250 220,244 ${ex},${ey}`, fill: "none", stroke: INK, "stroke-width": 2.2, "stroke-linejoin": "round" }, g);
      ln(g, ex, 130, 560, 130, INK, 1.4); cap(g, 566, 134, "target", INK);
      ln(g, ex, ey, 560, ey, INK, .8, { "stroke-dasharray": "3 4" }); cap(g, 566, ey + 4, "entry", INK);
      ln(g, ex, 290, 560, 290, INK, 1.4); cap(g, 566, 294, "stop", INK);
      dot(g, ex, ey, 8, RED);
      cap(g, ex - 12, ey - 14, "entry level", RED, { a: "end" });
      dimH(g, ex, 560, 318);
      cap(g, 405, 340, "timeframe", INK, { a: "middle" });
      foot(g, "Trading without a defined thesis is gambling.");
      return g;
    };
    // ------------------------------------------------ lesson plates
    // Interactive Learn diagrams in style A. Each redraws from its state;
    // the D wrappers below hold the state and the Reset.

    // Principle #1: the feeling on the left, the process move once tapped.
    const switchPlate = (rows, on) => {
      const g = plate("From emotion to your process: tap a feeling to make the switch");
      head(g, "The switch", "tap a feeling");
      const RH = 78, y0 = 112;
      rows.forEach((r, k) => {
        const y = y0 + k * (RH + 14), row = s("g", {}, g);
        s("path", { d: `M40 ${y} H170 L200 ${y + RH / 2} L170 ${y + RH} H40 Z`, fill: [RED, "#a31a1f", "#7a1418"][k % 3] }, row);
        tx(row, 58, y + RH / 2 + 8, r.feel, { s: 21, w: 700, c: "#fff" });
        if (on[k]) {
          rect(row, 222, y, 378, RH, INK);
          const lines = wrap(r.instead, 40);
          lines.forEach((l, i) => tx(row, 242, y + RH / 2 + 7 + (i - (lines.length - 1) / 2) * 24, l, { f: "serif", s: 20, c: BG }));
        } else {
          rect(row, 222, y, 378, RH, BAND);
          tx(row, 411, y + RH / 2 + 7, "what instead?", { f: "serif", i: 1, s: 20, c: MID, a: "middle" });
        }
        tap(row, r.feel + ": switch to the process", () => row.dispatchEvent(new CustomEvent("pa-tap", { bubbles: true, detail: k })));
      });
      return g;
    };

    // Workbook Appendix B, Loss Recovery: the loss in red, the gain it needs
    // in black, both to one scale. Tap a loss to show its gain.
    const recoveryPlate = (table, shown) => {
      const g = plate("Loss taken and the gain needed to get back to even, Workbook Appendix B");
      head(g, "Loss recovery", "tap a loss to see the gain it needs");
      const base = 350, top = 156, max = Math.max(...table.map(r => r[1])), sc = v => (base - top) * v / max;
      const step = 560 / table.length, w = 26;
      ln(g, 40, base, 600, base, INK, 1);
      table.forEach(([loss, gain], k) => {
        const x = 52 + k * step, grp = s("g", {}, g);
        rect(grp, x, base - sc(loss), w, sc(loss), RED);
        tx(grp, x + w / 2, base + 24, loss + "%", { s: 13, w: 600, c: RED, a: "middle" });
        if (shown.has(k)) {
          rect(grp, x + w + 4, base - sc(gain), w, sc(gain), INK);
          tx(grp, x + w + 4 + w / 2, base - sc(gain) - 8, gain + "%", { f: "serif", s: 18, a: "middle" });
        } else rect(grp, x + w + 4, base - 2, w, 2, MID);
        tap(grp, `${loss}% loss`, () => grp.dispatchEvent(new CustomEvent("pa-tap", { bubbles: true, detail: k })));
      });
      rect(g, 40, 108, 10, 10, RED); cap(g, 58, 118, "loss taken", RED);
      rect(g, 170, 108, 10, 10, INK); cap(g, 188, 118, "gain needed to get back", INK);
      return g;
    };

    // The six logic steps, worked in order: passed steps ink, the current one red.
    const stepsPlate = cur => {
      const g = plate("The six logic steps, in order");
      head(g, "The six logic steps", "tap a step to reach it");
      const L = ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"];
      const sub = ["first goal: not to take the trade", "how much you could lose", "how much you could make", "how long your money is at risk", "earnings, news, macro data, FOMC, OPEX", "in trend with the indexes"];
      L.forEach((l, k) => {
        const y = 106 + k * 46, grp = s("g", {}, g), state = k === cur ? 2 : k < cur ? 1 : 0;
        rect(grp, 40, y, 40, 38, state === 2 ? RED : state === 1 ? INK : BAND);
        tx(grp, 60, y + 27, String(k + 1), { f: "serif", s: 22, c: state ? "#fff" : MID, a: "middle" });
        rect(grp, 88, y, 512, 38, state === 2 ? BAND : BG);
        tx(grp, 102, y + 26, l, { f: "serif", s: 20, c: state ? INK : MID });
        if (state) tx(grp, 588, y + 25, sub[k], { f: "serif", i: 1, s: 15, c: state === 2 ? RED : MID, a: "end" });
        tap(grp, `Step ${k + 1}: ${l}`, () => grp.dispatchEvent(new CustomEvent("pa-tap", { bubbles: true, detail: k })));
      });
      return g;
    };

    // The MrNotAdvice ecosystem (HB Ch 22): PROTECT CAPITAL is the root rule
    // and four branches grow from it by what each does. No arrows, no
    // centre product (owner, 18 Oct).
    const ecosystem = groups => {
      const W = 720, H = 470, cx = 360, cy = 235, bw = 240, bh = 40;
      const g = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa", role: "img", "aria-label": "The MrNotAdvice ecosystem: PROTECT CAPITAL is the root rule, with four branches: " + groups.map(b => b.group).join(", ") });
      rect(g, 0, 0, W, H, BG);
      // Each branch is a hairline growing out of the bar; its group hangs on it.
      groups.forEach((b, k) => {
        const left = k % 2 === 0, top = k < 2, lx = left ? cx - 30 : cx + 30, tx0 = left ? lx - 14 : lx + 14, a = left ? "end" : "start";
        const y0 = top ? 44 : cy + bh / 2 + 52, n = b.items.length;
        ln(g, lx, top ? y0 - 14 : cy + bh / 2, lx, top ? cy - bh / 2 : y0 + 20 + n * 28, INK, 1.2);
        cap(g, tx0, y0, b.group, MID, { a, s: 13 });
        b.items.forEach((it, j) => {
          const iy = y0 + 32 + j * 28;
          tx(g, tx0, iy, it.name, { f: "serif", s: 18, c: it.here ? RED : INK, a });
          if (it.here) { dot(g, lx, iy - 6, 5, RED); cap(g, left ? tx0 - it.name.length * 8.4 - 12 : tx0 + it.name.length * 8.4 + 12, iy, "you are here", RED, { a, s: 10 }); }
        });
      });
      rect(g, cx - bw / 2, cy - bh / 2, bw, bh, RED);
      tx(g, cx, cy + 6, "PROTECT CAPITAL", { s: 16, w: 700, ls: "0.08em", c: "#fff", a: "middle" });
      tx(g, cx - bw / 2 - 16, cy + 6, "the one rule", { f: "serif", i: 1, s: 16, c: MID, a: "end" });
      tx(g, cx + bw / 2 + 16, cy + 6, "under all of it", { f: "serif", i: 1, s: 16, c: MID });
      return g;
    };

    // ------------------------------------------------ drill figures
    // Shown with a drill's answer: the item's own numbers, drawn to scale.
    const mini = (h, label) => { const g = s("svg", { viewBox: `0 0 640 ${h}`, class: "pa mini", role: "img", "aria-label": label }); rect(g, 0, 0, 640, h, BG); return g; };

    // Gain and loss in units of the loss, against the 2.0 line.
    const drillR = (gain, loss) => {
      const R = gain / loss, ok = R >= 2, U = 48, base = 214, g = mini(240, `R-Value ${R.toFixed(2)}: ${ok ? "qualifies" : "below 2.0, no trade"}`);
      tx(g, 40, 110, R.toFixed(2), { f: "serif", s: 72, c: ok ? INK : MID });
      tx(g, 44, 150, ok ? "Qualifies." : "Below 2.0: no trade.", { f: "serif", i: 1, s: 20 });
      ln(g, 300, base, 600, base);
      rect(g, 330, base - U, 80, U, RED);
      rect(g, 450, base - Math.min(R, 3.9) * U, 80, Math.min(R, 3.9) * U, ok ? INK : MID);
      ln(g, 310, base - 2 * U, 600, base - 2 * U, RED, 1.2, { "stroke-dasharray": "4 4" });
      cap(g, 600, base - 2 * U - 8, "2.0", RED, { a: "end" });
      cap(g, 370, base + 20, "loss", INK, { a: "middle" });
      cap(g, 490, base + 20, "gain", INK, { a: "middle" });
      return g;
    };
    // A loss and the gain it needs, on one scale (Workbook Appendix B formula).
    // gain null: the question view, the gain still to find.
    const drillRecovery = (loss, gain) => {
      const g = mini(170, gain == null ? `A ${loss}% loss` : `A ${loss}% loss needs a ${gain}% gain`), max = Math.max(100, gain || 0, loss * 1.5), sc = v => 440 * v / max;
      cap(g, 40, 62, "lose", RED); rect(g, 120, 44, sc(loss), 26, RED); tx(g, 128 + sc(loss), 64, loss + "%", { f: "serif", s: 22, c: RED });
      cap(g, 40, 118, "need", INK);
      if (gain == null) { rect(g, 120, 100, 440, 26, "none", { stroke: MID, "stroke-dasharray": "4 4" }); tx(g, 340, 120, "?", { f: "serif", i: 1, s: 22, c: MID, a: "middle" }); }
      else { rect(g, 120, 100, sc(gain), 26, INK); tx(g, 128 + sc(gain), 120, gain + "%", { f: "serif", s: 22 }); }
      ln(g, 120, 36, 120, 136, INK, 1);
      return g;
    };
    // The thesis, then the timeframe you plan for: twice as long.
    // ask: the question view, the planned timeframe still to find.
    const drillDouble = (n, ask) => {
      const g = mini(170, ask ? `Thesis ${n} days` : `Thesis ${n} days, planned ${2 * n} days`), sc = d => 440 * d / Math.max(30, 2 * n);
      cap(g, 40, 62, "thesis", MID); rect(g, 140, 44, sc(n), 26, BAND); tx(g, 148 + sc(n), 64, n + " days", { f: "serif", s: 20, c: MID });
      cap(g, 40, 118, "plan for", RED);
      if (ask) { rect(g, 140, 100, 440, 26, "none", { stroke: MID, "stroke-dasharray": "4 4" }); tx(g, 360, 120, "?", { f: "serif", i: 1, s: 22, c: MID, a: "middle" }); }
      else { rect(g, 140, 100, sc(n), 26, INK); rect(g, 140 + sc(n), 100, sc(n), 26, RED); tx(g, 148 + sc(2 * n), 120, 2 * n + " days", { f: "serif", s: 22 }); }
      return g;
    };
    // R-Value question view: the option's three values on one scale, the gain
    // above the entry and the loss below it, the R still to find.
    const drillLadder = (entry, target, stop) => {
      const g = mini(250, `Option values: target ${target}, entry ${entry}, stop ${stop}`), top = 30, bot = 220;
      const y = v => bot - (v - stop) / (target - stop) * (bot - top), x0 = 300, x1 = 520, m = v => "$" + v.toFixed(2);
      ln(g, x0, y(target), x1, y(target), INK, 1.6); ln(g, x0, y(entry), x1, y(entry), MID, 1.2, { "stroke-dasharray": "5 4" }); ln(g, x0, y(stop), x1, y(stop), RED, 1.6);
      [[target, "value at target", INK], [entry, "entry", MID], [stop, "value at stop", RED]].forEach(([v, l, c]) => {
        tx(g, x1 + 14, y(v) + 6, m(v), { f: "mono", s: 16, w: 600, c }); cap(g, x0 - 14, y(v) + 4, l, c, { a: "end", s: 11 });
      });
      rect(g, 380, y(target), 60, y(entry) - y(target), INK); rect(g, 380, y(entry), 60, y(stop) - y(entry), RED);
      cap(g, 410, (y(target) + y(entry)) / 2 + 4, "gain", "#fff", { a: "middle", s: 11 });
      cap(g, 410, (y(entry) + y(stop)) / 2 + 4, "loss", "#fff", { a: "middle", s: 11 });
      tx(g, 40, 120, "R = gain \u00f7 loss", { f: "serif", s: 24 });
      return g;
    };
    // Break-even: of every 1 + R trades' worth of risk, the wins needed.
    const drillBreakeven = (R, w) => {
      const g = mini(150, `At R ${R.toFixed(1)} you break even winning ${w}% of the time`), W = 560;
      rect(g, 40, 40, W * w / 100, 34, INK); rect(g, 40 + W * w / 100, 40, W * (1 - w / 100), 34, BAND);
      tx(g, 40, 108, `${w}% wins`, { f: "serif", s: 22 }); tx(g, 600, 108, `${100 - w}% losses`, { f: "serif", s: 22, c: MID, a: "end" });
      cap(g, 40, 132, `each win pays ${R.toFixed(1)} times each loss: 1 \u00f7 (1 + R)`, MID, { s: 11 });
      return g;
    };
    // Candles walking to a level; today's candle, at the close, is boxed.
    const confirm = (dir, closes, variant, rnd) => {
      const W = 1000, H = 340, g = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa", role: "img", "aria-label": "Candles approaching a level; today's candle at the close" });
      rect(g, 0, 0, W, H, BG);
      const up = dir === "up", L = up ? 110 : 220, n = 7 + variant;
      ln(g, 40, L, W - 40, L, INK, 1.4, { "stroke-dasharray": "7 6" });
      cap(g, W - 40, up ? L - 12 : L + 24, "the level", MID, { a: "end", s: 14 });
      let p = up ? 230 : 100;
      const cw = 28, gap = (W - 260) / n;
      for (let i = 0; i < n; i++) {
        const last = i === n - 1, x = 80 + i * gap;
        let o = p, c, hi, lo;
        if (!last) {
          c = o + (up ? -1 : 1) * rnd(4, 16) + rnd(-14, 14);
          c = up ? Math.max(c, L + 18) : Math.min(c, L - 18);
          hi = Math.min(o, c) - rnd(4, 12); lo = Math.max(o, c) + rnd(4, 12);
          if (up) hi = Math.max(hi, L + 6); else lo = Math.min(lo, L - 6);
        } else {
          o = up ? L + 26 : L - 26;
          const beyond = rnd(16, 34), back = rnd(8, 18);
          if (up) { hi = L - beyond; c = closes ? L - rnd(6, 14) : L + back; lo = Math.max(o, c) + 8; }
          else { lo = L + beyond; c = closes ? L + rnd(6, 14) : L - back; hi = Math.min(o, c) - 8; }
          if (up && !closes && c <= o) c = o + 6; // a red candle that only poked through
        }
        // Green up, red down, as on the book charts (owner, 18 Oct); today's
        // candle is boxed. svg y grows downwards: a close above the open is c < o.
        const [body, edge] = c < o ? CANDLE.up : CANDLE.dn;
        ln(g, x, hi, x, lo, edge, 1.2);
        rect(g, x - cw / 2, Math.min(o, c), cw, Math.max(3, Math.abs(o - c)), body, { stroke: edge, "stroke-width": 1.2 });
        if (last) {
          rect(g, x - cw / 2 - 10, Math.min(hi, o, c) - 10, cw + 20, Math.max(lo, o, c) - Math.min(hi, o, c) + 20, "none", { stroke: INK, "stroke-width": 1.2, "stroke-dasharray": "3 3" });
          cap(g, x, H - 20, "today, at the close", INK, { a: "middle", s: 14 });
        }
        p = c;
      }
      return g;
    };

    // ------------------------------------------------ trade plan builder
    // A plan's chart: generated candles (content_plans.py), today's in red,
    // the target, the level and the stop drawn and priced on the right.
    const planChart = p => {
      const W = 640, H = 360, X0 = 24, X1 = 500, Y0 = 20, Y1 = H - 36, n = p.ohlc.length;
      const g = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa plan-chart", role: "img", "aria-label": `Stock XYZ, illustrative: the level at ${p.price}, stop ${p.stop}, target ${p.target}` });
      rect(g, 0, 0, W, H, BG);
      const all = p.ohlc.flat().concat([p.stop, p.target]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .06;
      const y = v => Y0 + (hi + pad - v) / (hi - lo + 2 * pad) * (Y1 - Y0), sx = (X1 - X0) / n, x = i => X0 + sx * (i + .5);
      const line = (v, c, label, dash) => {
        ln(g, X0, y(v), X1 + 8, y(v), c, dash ? 1.2 : 1.6, dash ? { "stroke-dasharray": "5 4" } : {});
        tx(g, X1 + 14, y(v) + 5, v.toFixed(2), { f: "mono", s: 14, w: 600, c });
        cap(g, W - 14, y(v) + 5, label, c, { a: "end", s: 11 });
      };
      line(p.target, INK, "target"); line(p.price, MID, "level", true); line(p.stop, RED, "stop");
      candles(g, p.ohlc, x, y, sx);
      cap(g, x(n - 1), H - 12, "today", INK, { a: "middle", s: 11 });
      tx(g, X0, H - 12, "Illustrative chart, not market data", { f: "serif", i: 1, s: 13, c: MID });
      return g;
    };
    // Green up, red down, as on the book charts (owner, 18 Oct); today's candle boxed.
    const candles = (g, ohlc, x, y, sx) => {
      const n = ohlc.length, w = Math.max(4, sx * .62);
      ohlc.forEach(([o, h, l, c], i) => {
        const [body, edge] = c >= o ? CANDLE.up : CANDLE.dn;
        ln(g, x(i), y(h), x(i), y(l), edge, 1.2);
        rect(g, x(i) - w / 2, y(Math.max(o, c)), w, Math.max(2, Math.abs(y(o) - y(c))), body, { stroke: edge, "stroke-width": 1.2 });
        if (i === n - 1) rect(g, x(i) - w / 2 - 5, y(h) - 6, w + 10, y(l) - y(h) + 12, "none", { stroke: INK, "stroke-width": 1, "stroke-dasharray": "3 3" });
      });
    };
    // The calendar over the doubled timeframe and a little past it: each event
    // a mark on its day, earnings in red; the window bracketed.
    const planCalendar = p => {
      const days = Math.max(p.window + 6, ...p.calendar.map(e => e.day + 2)), W = 640, H = 120, x0 = 24, w = (W - 48) / days;
      const g = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa plan-cal", role: "img", "aria-label": `Calendar: your window is ${p.window} days. ` + p.calendar.map(e => `${e.what} on day ${e.day}`).join(", ") });
      rect(g, 0, 0, W, H, BG);
      for (let d = 1; d <= days; d++) rect(g, x0 + (d - 1) * w + 1, 52, w - 2, 26, d <= p.window ? BAND : BG, d <= p.window ? {} : { stroke: BAND });
      ln(g, x0, 40, x0 + p.window * w, 40, INK, 1); ln(g, x0, 36, x0, 44, INK, 1); ln(g, x0 + p.window * w, 36, x0 + p.window * w, 44, INK, 1);
      cap(g, x0, 28, `your window: ${p.window} days`, INK, { s: 11 });
      p.calendar.forEach(e => {
        const cx = x0 + (e.day - .5) * w, red = e.what === "Earnings";
        dot(g, cx, 65, 6, red ? RED : INK);
        cap(g, cx, 98, e.what, red ? RED : INK, { a: "middle", s: 10 });
        tx(g, cx, 114, "day " + e.day, { f: "serif", i: 1, s: 12, c: MID, a: "middle" });
      });
      if (!p.calendar.length) tx(g, W / 2, 104, "no known events", { f: "serif", i: 1, s: 15, c: MID, a: "middle" });
      return g;
    };

    // Chart replay: candles up to `upto`, the level dashed, the newest in red.
    const replayChart = (ohlc, level, upto) => {
      const W = 1000, H = 440, X0 = 30, X1 = 900, Y0 = 20, Y1 = H - 40, n = ohlc.length;
      const g = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa replay-chart", role: "img", "aria-label": `Chart replay: candle ${upto + 1} of ${n}` });
      rect(g, 0, 0, W, H, BG);
      const all = ohlc.flat().concat(level), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .08;
      const y = v => Y0 + (hi + pad - v) / (hi - lo + 2 * pad) * (Y1 - Y0), sx = (X1 - X0) / n, x = i => X0 + sx * (i + .5);
      ln(g, X0, y(level), X1 + 6, y(level), INK, 1.3, { "stroke-dasharray": "7 6" });
      tx(g, X1 + 12, y(level) + 5, level.toFixed(2), { f: "mono", s: 15, w: 600 });
      cap(g, X1 + 12, y(level) - 12, "the level", MID, { s: 11 });
      candles(g, ohlc.slice(0, upto + 1), x, y, sx);
      tx(g, X0, H - 12, "Illustrative chart, not market data", { f: "serif", i: 1, s: 14, c: MID });
      cap(g, X1, H - 12, `day ${upto + 1} of ${n}`, MID, { a: "end", s: 11 });
      return g;
    };

    // ------------------------------------------------ Chapters 2 to 4
    // Ch 2: the five Core Trading Rules as one stack, PROTECT CAPITAL on top,
    // every rule resting under it. Tap a rule for its line.
    const fiveRules = (rules, open) => {
      const g = plate("The five Core Trading Rules, one stack, PROTECT CAPITAL on top");
      head(g, "Five Core Trading Rules", "tap a rule");
      rules.forEach((r, k) => {
        const y = 100 + k * 56, row = s("g", {}, g), on = open === k, first = k === 0;
        rect(row, 40, y, 560, 48, first ? RED : on ? INK : BAND);
        tx(row, 62, y + 32, String(k + 1), { f: "serif", s: 24, c: first || on ? "#fff" : RED });
        tx(row, 94, y + 31, on ? r.line : r.name, { f: "serif", s: on ? 15.5 : 21, c: first || on ? "#fff" : INK, i: on });
        tap(row, `Rule ${k + 1}: ${r.name}`, () => row.dispatchEvent(new CustomEvent("pa-tap", { bubbles: true, detail: k })));
      });
      foot(g, "Everything else hangs off them.");
      return g;
    };
    // Ch 3: ten trades, two systems. Wins up, losses down, each square one unit;
    // illustrative counts. The high win rate loses; the 2.0+ R system compounds.
    const winRate = () => {
      const g = plate("Two systems over ten trades: eight small wins and two big losses end lower; four wins at three times the loss end higher");
      head(g, "Win rate is not the score", "ten trades each, illustrative units");
      const sys = [["80% win rate", 8, 1, 2, 5], ["40% win rate, R 3.0", 4, 3, 6, 1]], u = 9;
      sys.forEach(([name, w, win, l, loss], k) => {
        const x0 = 40 + k * 300, base = 230;
        cap(g, x0, 120, name, k ? INK : MID);
        for (let i = 0; i < 10; i++) {
          const isWin = i < w, hgt = (isWin ? win : i < w + l ? loss : 0) * u * 2;
          rect(g, x0 + i * 24, isWin ? base - hgt : base, 18, Math.max(hgt, 1), isWin ? INK : RED);
        }
        ln(g, x0 - 6, base, x0 + 240, base, INK, 1);
        const net = w * win - l * loss;
        tx(g, x0, 362, (net > 0 ? "+" : "") + net + " units", { f: "serif", s: 34, c: net > 0 ? INK : RED });
      });
      tx(g, 40, 388, "Expectancy: how often you win and how much, against how often you lose and how much.", { f: "serif", i: 1, s: 14 });
      return g;
    };
    // Ch 4: eight states by name. Tap one for the move his method gives it.
    const states = (list, open) => {
      const g = plate("Eight emotional states by name; tap one for the move the method gives it");
      head(g, "Know it by name", "tap a state");
      list.forEach((st, k) => {
        const col = k % 2, rw = Math.floor(k / 2), x = 40 + col * 284, y = 100 + rw * 66, row = s("g", {}, g), on = open === k;
        rect(row, x, y, 276, 58, on ? INK : BAND);
        if (on) { cap(row, x + 14, y + 15, st.name, st.name === "Anger" ? "#e8a3a5" : "#b9b2a6", { s: 9 }); wrap(st.move, 36).slice(0, 2).forEach((l, i) => tx(row, x + 14, y + 33 + i * 18, l, { f: "serif", s: 14.5, c: BG })); }
        else { tx(row, x + 14, y + 37, st.name, { f: "serif", s: 22 }); if (st.name === "Anger") cap(row, x + 262, y + 35, "costs the most", RED, { a: "end", s: 10 }); }
        tap(row, `${st.name}: the move`, () => row.dispatchEvent(new CustomEvent("pa-tap", { bubbles: true, detail: k })));
      });
      return g;
    };

    // ------------------------------------------------------ video scenes
    // One 16:9 plate per idea of a video script (owner, 18 Oct: the script
    // is the foundation, the video follows it). Parts carry data-at
    // "group.sentence": the player shows them as the voice reaches that
    // sentence of the cue that opens the group (video.js). Outside a video
    // every part shows. Labels are short course copy; the words themselves
    // live in the captions.
    const scene = label => { const g = s("svg", { viewBox: "0 0 960 540", class: "pa scene", role: "img", "aria-label": label }); rect(g, 0, 0, 960, 540, BG); return g; };
    const at = (e, a, delay) => { e.setAttribute("data-at", a); if (delay) e.style.transitionDelay = delay + "s"; return e; };
    const part = (p, a, delay) => at(s("g", {}, p), a, delay);
    const strike = (p, x1, x2, y, a, delay) => at(ln(p, x1, y, x2, y, RED, 3), a, delay);
    const tick = (p, x, y, c = RED) => path(p, `M${x - 9} ${y} l7 8 l13 -16`, { stroke: c, "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round" });

    const p1 = {
      // Knowing what to do, knowing how to do it, and the gap between.
      gap: () => {
        const g = scene("Knowing what to do and knowing how to do it, with a gap between them");
        const a = part(g, "gap.1"), b = part(g, "gap.2");
        rect(a, 80, 190, 320, 170, INK);
        tx(a, 240, 285, "knowing what to do", { f: "serif", s: 30, c: BG, a: "middle" });
        rect(b, 560, 190, 320, 170, RED);
        tx(b, 720, 285, "knowing how to do it", { f: "serif", s: 30, c: "#fff", a: "middle" });
        ln(b, 400, 400, 560, 400, INK, 1.2); ln(b, 400, 390, 400, 410, INK, 1.2); ln(b, 560, 390, 560, 410, INK, 1.2);
        cap(b, 480, 452, "the gap", RED, { a: "middle", s: 28 });
        return g;
      },
      // Two ways emotion costs you: sizing up at the wrong time, a small loss let grow.
      killer: () => {
        const g = scene("Emotions, the number one killer: sizing up at the wrong time, and a small loss let grow past the stop");
        const h = part(g, "killer.0");
        tx(h, 60, 110, "#1", { f: "serif", s: 96, c: RED });
        tx(h, 180, 92, "killer of repeatable trading", { f: "serif", s: 30 });
        cap(h, 182, 120, "emotions", MID, { s: 15 });
        // Too excited (Av, 19 Oct): a trade that is up, the moment to scale
        // out, then sized up instead and everything given back (HB 663, 1474).
        const a = part(g, "killer.1"), e0 = 360;
        cap(a, 60, 200, "too excited", INK, { s: 15 });
        ln(a, 60, e0, 440, e0, MID, 1, { "stroke-dasharray": "2 5" });
        cap(a, 60, e0 + 24, "entry", MID, { s: 13 });
        s("polyline", { points: `60,${e0} 110,338 150,346 200,300 240,310 280,262`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, a);
        dot(a, 280, 262, 8, GREEN);
        cap(a, 264, 250, "up: time to scale out", GREEN, { s: 13, a: "end" });
        const a2 = part(g, "killer.1", 1.2);
        s("circle", { cx: 280, cy: 262, r: 15, fill: "none", stroke: RED, "stroke-width": 3 }, a2);
        cap(a2, 302, 256, "sized up", RED, { s: 13 });
        s("polyline", { points: `280,262 320,300 350,290 390,380 420,440`, fill: "none", stroke: RED, "stroke-width": 3.4, "stroke-linejoin": "round" }, a2);
        cap(a2, 430, 464, "lost everything", RED, { s: 13, a: "end" });
        // Ignoring a stop (Av, 19 Oct): stop on the left; the small loss is entry to stop.
        const b = part(g, "killer.2"), x0 = 540, entry = 250, stop = 300;
        cap(b, x0, 200, "ignoring a stop", INK, { s: 15 });
        ln(b, x0, entry, 900, entry, MID, 1, { "stroke-dasharray": "2 5" });
        ln(b, x0, stop, 900, stop, INK, 1.4, { "stroke-dasharray": "6 5" });
        cap(b, x0, entry - 12, "entry", MID, { s: 13 });
        cap(b, x0, stop + 24, "stop", INK, { s: 13 });
        ln(b, 900, entry, 900, stop, INK, 1.4); ln(b, 892, entry, 900, entry, INK, 1.4); ln(b, 892, stop, 900, stop, INK, 1.4);
        cap(b, 884, entry + 30, "small loss", INK, { s: 13, a: "end" });
        s("polyline", { points: `${x0},${entry} ${x0 + 60},268 ${x0 + 110},290 ${x0 + 150},${stop} ${x0 + 210},336 ${x0 + 270},382 ${x0 + 330},440`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, b);
        s("path", { d: `M${x0 + 150} ${stop} L${x0 + 210} 336 L${x0 + 270} 382 L${x0 + 330} 440 L${x0 + 330} ${stop} Z`, fill: RED, opacity: .85 }, b);
        tx(b, x0 + 340, 470, "a loss you have to explain", { f: "serif", i: 1, s: 20, a: "end" });
        const c = part(g, "killer.3");
        tx(c, 480, 520, "Emotional decision-making will cost you.", { f: "serif", s: 22, a: "middle" });
        return g;
      },
      // Emotion never reaches zero; the trained trader redirects it into a process.
      redirect: () => {
        const g = scene("Emotion never goes to zero; it is redirected into a structured analytical process");
        const base = 420, a = part(g, "redirect.1");
        ln(a, 60, base, 620, base, INK, 1.2, { "stroke-dasharray": "3 5" });
        cap(a, 60, base + 30, "zero emotion: never reached", MID, { s: 14 });
        s("polyline", { points: "60,380 110,300 150,360 200,250 250,350 300,320 350,370 400,290 450,360 500,330 540,250", fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, a);
        cap(a, 60, 120, "emotion", INK, { s: 15 });
        const b = part(g, "redirect.2");
        dot(b, 540, 250, 9, INK);
        tx(b, 540, 205, "after learning a system: still there", { f: "serif", i: 1, s: 20, a: "middle" });
        const c = part(g, "redirect.4");
        path(c, "M550 250 C 640 250 650 300 700 300", { stroke: RED, "stroke-width": 5, "stroke-linecap": "round" });
        s("polygon", { points: "698,288 720,300 698,312", fill: RED }, c);
        rect(c, 728, 220, 200, 160, INK);
        ["structured", "analytical", "process"].forEach((w, k) => tx(c, 828, 278 + k * 32, w, { f: "serif", s: 26, c: BG, a: "middle" }));
        return g;
      },
      // The methodology as the anchor under a volatile market: the impulse stops at it.
      anchor: () => {
        const g = scene("Your mental checklist: the methodology anchors you under a volatile market and overrides the impulse");
        const a = part(g, "anchor.1");
        rect(a, 80, 130, 300, 300, BAND);
        tx(a, 104, 180, "your mental checklist", { f: "serif", s: 26 });
        [0, 1, 2, 3].forEach(k => {
          rect(a, 104, 216 + k * 52, 26, 26, "none", { stroke: INK, "stroke-width": 2 });
          ln(a, 148, 229 + k * 52, 350, 229 + k * 52, MID, 2);
          at(tick(a, 117, 229 + k * 52), "anchor.2", .4 + k * .35);
        });
        const b = part(g, "anchor.3");
        cap(b, 460, 130, "volatile market", MID, { s: 14 });
        s("polyline", { points: "460,200 500,160 530,230 570,150 610,240 650,170 690,250 730,160 770,230 810,180 860,220", fill: "none", stroke: MID, "stroke-width": 2.4, "stroke-linejoin": "round" }, b);
        s("polygon", { points: "856,208 880,232 848,236", fill: MID }, b);
        ln(b, 460, 380, 870, 380, INK, 6);
        s("polygon", { points: "866,366 894,380 866,394", fill: INK }, b);
        cap(b, 460, 412, "the methodology: your anchor", INK, { s: 14 });
        const c = part(g, "anchor.4");
        ln(c, 680, 270, 680, 352, RED, 4);
        s("polygon", { points: "668,348 680,368 692,348", fill: RED }, c);
        cap(c, 694, 300, "impulse", RED, { s: 14 });
        ln(c, 650, 378, 710, 378, RED, 6);
        return g;
      },
      // The one question: math, numbers and probability, or belief and feeling; data or stimulus.
      question: () => {
        const g = scene("One question every time: what I believe and feel or math, numbers and probability; new stimulus or new data; you decide");
        const h = part(g, "question.0");
        tx(h, 480, 100, "One question. Every time.", { f: "serif", s: 36, a: "middle" });
        const row = (y, l, r, a) => {
          const p = part(g, a);
          rect(p, 120, y, 330, 110, BAND); tx(p, 285, y + 64, l, { f: "serif", s: 26, a: "middle" });
          tx(p, 480, y + 64, "or", { f: "serif", i: 1, s: 22, a: "middle", c: MID });
          rect(p, 510, y, 330, 110, INK); tx(p, 675, y + 64, r, { f: "serif", s: 26, c: BG, a: "middle" });
        };
        row(150, "what I believe, how I feel", "math, numbers, probability", "question.1");
        row(300, "new stimulus", "new data", "question.3");
        tx(part(g, "question.3", 1.6), 480, 480, "You decide.", { f: "serif", i: 1, s: 30, a: "middle" });
        return g;
      },
      // A sample size of one, against every participant and the machines.
      sample: () => {
        const g = scene("Your feelings are a sample size of one; other participants cannot see them; the bots and algos have none");
        const a = part(g, "sample.1");
        dot(a, 140, 270, 34, RED);
        cap(a, 140, 430, "you", RED, { a: "middle", s: 14 });
        tx(a, 140, 460, "sample size: 1", { f: "serif", i: 1, s: 19, a: "middle" });
        const b = part(g, "sample.2");
        for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) dot(b, 270 + c * 34 + (r % 2) * 17, 160 + r * 34, 7, MID);
        cap(b, 270, 430, "every other participant", INK, { s: 14 });
        tx(b, 270, 460, "does not know, does not care", { f: "serif", i: 1, s: 19 });
        const c = part(g, "sample.3");
        for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) rect(c, 600 + k * 30, 110 + r * 30, 26, 26, INK);
        cap(c, 600, 430, "bots and algos", INK, { s: 14 });
        tx(c, 600, 460, "driving the bulk of the price action", { f: "serif", i: 1, s: 19 });
        tx(c, 600, 488, "no feelings at all", { f: "serif", i: 1, s: 19, c: RED });
        return g;
      },
      // Three feelings, the untrained reaction struck out, the trained response beside it.
      switch: () => {
        const g = scene("Fear, euphoria and FOMO: the untrained reaction struck out, the trained response in its place");
        const hd = part(g, "switch.0");
        cap(hd, 60, 70, "feeling", MID, { s: 14 }); cap(hd, 290, 70, "untrained", MID, { s: 14 }); cap(hd, 620, 70, "trained", INK, { s: 14 });
        const rows = [
          ["Fear", "fear", [1, "sell in a panic", "before the stop"], [4, "review stop and size,", "wait for the stop"], [5, "trust the methodology"]],
          ["Euphoria", "euph", [1, "size up the", "next trade"], [1, "back to your rules:", "PROTECT CAPITAL"], [2, "discipline in trading, always"]],
          ["FOMO", "fomo", [1, "chase it"], [1, "check your criteria;", "if not, move on"], [3, "there are always other trades"]],
        ];
        rows.forEach(([feel, id, bad, good, note], k) => {
          const y = 96 + k * 146, f = part(g, id + ".0");
          s("path", { d: `M60 ${y} H210 L250 ${y + 60} L210 ${y + 120} H60 Z`, fill: [RED, "#a31a1f", "#7a1418"][k] }, f);
          tx(f, 84, y + 70, feel, { s: 26, w: 700, c: "#fff" });
          const u = part(g, id + "." + bad[0]), late = bad[0] === good[0] ? 1.4 : 0;
          bad.slice(1).forEach((l, i) => {
            const yb = y + 66 + i * 32 - (bad.length - 2) * 16;
            tx(u, 290, yb, l, { f: "serif", s: 25, c: MID });
            strike(g, 284, 296 + l.length * 10.5, yb - 8, id + "." + good[0], late);
          });
          const ok = part(g, id + "." + good[0], late + .4);
          rect(ok, 600, y, 320, 120, INK);
          good.slice(1).forEach((l, i) => tx(ok, 620, y + 52 + i * 32, l, { f: "serif", s: 24, c: BG }));
          if (note) cap(part(g, id + "." + note[0]), 620, y + 142, note[1], RED, { s: 13 });
        });
        return g;
      },
      // Each switch: instinct shrinks, structure grows, one micro-decision at a time.
      rewire: () => {
        const g = scene("Each switch trains the brain: instinct shrinks and structure grows, one micro-decision at a time");
        const base = 420, n = 10;
        for (let k = 0; k < n; k++) {
          const x = 110 + k * 76, p = part(g, "rewire.0", .5 + k * .45), ins = 250 - k * 22, str = 30 + k * 22;
          rect(p, x, base - ins, 24, ins, MID);
          rect(p, x + 28, base - str, 24, str, INK);
          at(dot(g, x + 26, 128, 9, RED), "rewire.1", .2 + k * .2);
        }
        ln(g, 100, base, 870, base, INK, 1.2);
        const l = part(g, "rewire.0");
        cap(l, 110, base + 34, "each repetition", INK, { s: 14 });
        rect(l, 620, 470, 18, 18, MID); cap(l, 646, 485, "instinct", MID, { s: 13 });
        rect(l, 760, 470, 18, 18, INK); cap(l, 786, 485, "structure", INK, { s: 13 });
        cap(part(g, "rewire.1"), 110, 96, "micro-decisions: math and numbers, not feelings and hope", RED, { s: 14 });
        return g;
      },
      // Success is the plan followed, every trade, whatever the outcome. The
      // dollar sign first, as the script has it; plan first, results follow (Av, 19 Oct).
      plan: () => {
        const g = scene("Success is not measured in dollars: it is the plan followed on every trade, whatever the outcome. Plan first, results follow");
        cap(part(g, "plan.0"), 80, 70, "a discipline of repetition", INK, { s: 15 });
        const d = part(g, "plan.1");
        tx(d, 120, 214, "$", { f: "serif", s: 110, a: "middle", c: MID });
        ln(d, 76, 222, 164, 128, RED, 6);
        cap(d, 200, 180, "not the measure", RED, { s: 15 });
        const out = ["+", "−", "+", "+", "−", "+", "−", "+"], a = part(g, "plan.0");
        cap(a, 80, 264, "outcome", MID, { s: 13 });
        out.forEach((o, k) => {
          const x = 80 + k * 100;
          rect(a, x, 274, 84, 74, BAND);
          tx(a, x + 42, 324, o, { f: "serif", s: 38, a: "middle", c: MID });
          const p = part(g, "plan.2", .3 + k * .3);
          rect(p, x, 362, 84, 74, INK);
          tick(p, x + 40, 399, BG);
        });
        cap(part(g, "plan.2", .1), 80, 460, "plan followed", INK, { s: 13 });
        tx(part(g, "plan.2", 2.8), 480, 512, "Plan first, results follow.", { f: "serif", i: 1, s: 26, a: "middle" });
        return g;
      },
      // $SOH: two weeks of trading days; trades only where the setup lines up.
      soh: () => {
        const g = scene("$SOH: two weeks of trading days, most sit on hands, a trade only where the setup lines up with the rules");
        const x0 = 420, y0 = 150, a = 74, gap = 16, trades = ["0,2", "1,4"];
        ["mon", "tue", "wed", "thu", "fri"].forEach((d, c) => cap(g, x0 + c * (a + gap) + a / 2, y0 - 18, d, MID, { a: "middle", s: 13 }));
        for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
          const x = x0 + c * (a + gap), y = y0 + r * (a + gap + 40), trade = trades.includes(r + "," + c);
          if (trade) {
            const p = part(g, "soh.0", .6 + r);
            dot(p, x + a / 2, y + a / 2, a / 2, RED);
            cap(p, x + a / 2, y + a / 2 + 5, "trade", "#fff", { a: "middle", s: 13 });
          } else {
            const p = part(g, "soh.2", (r * 5 + c) * .12);
            rect(p, x, y, a, a, INK);
            cap(p, x + a / 2, y + a / 2 + 5, "$soh", BG, { a: "middle", s: 13 });
          }
        }
        const t = part(g, "soh.2");
        tx(t, 60, 230, "$SOH", { f: "serif", s: 96 });
        tx(t, 64, 276, "Sit On Hands.", { f: "serif", i: 1, s: 28 });
        const w = part(g, "soh.0");
        cap(w, 60, 440, "a trade only when the setup lines up", RED, { s: 14 });
        return g;
      },
      // Weeks without a trade while the market runs on headlines; then conditions line up.
      // Av, 19 Oct: a bracket over the no trade weeks, the trade inside week 6.
      wait: () => {
        const g = scene("Weeks without a trade while headlines drive a market that cannot be measured; then conditions line up and the trade is taken");
        const a = part(g, "wait.0"), wx = k => 60 + k * 140;
        for (let k = 0; k < 6; k++) { rect(a, wx(k), 120, 130, 300, BAND); cap(a, wx(k) + 65, 446, "week " + (k + 1), MID, { a: "middle", s: 13 }); }
        ln(a, 60, 100, 750, 100, MID, 1.4); ln(a, 60, 100, 60, 110, MID, 1.4); ln(a, 750, 100, 750, 110, MID, 1.4);
        cap(a, 405, 88, "no trade", MID, { a: "middle", s: 14 });
        const b = part(g, "wait.3");
        s("polyline", { points: "70,260 110,180 140,330 180,200 220,350 260,170 300,320 340,190 380,360 420,210 460,330 500,180 540,340 580,220 620,300 660,240 740,262", fill: "none", stroke: INK, "stroke-width": 2.6, "stroke-linejoin": "round" }, b);
        [["headline", 80, 136], ["policy announcement", 250, 374], ["headline", 480, 136]].forEach(([h, x, y]) => {
          const w = h.length * 9.6 + 24;
          rect(b, x, y, w, 26, INK);
          cap(b, x + w / 2, y + 18, h, BG, { a: "middle", s: 11, ls: "0.08em" });
        });
        cap(b, 60, 40, "frenetic: inputs I cannot measure", RED, { s: 14 });
        tx(part(g, "wait.5"), 405, 504, "So I wait.", { f: "serif", i: 1, s: 26, a: "middle" });
        const d = part(g, "wait.6");
        s("polyline", { points: "740,262 770,268 795,262 825,270", fill: "none", stroke: INK, "stroke-width": 2.6, "stroke-linejoin": "round" }, d);
        dot(d, 825, 270, 30, RED);
        cap(d, 825, 275, "trade", "#fff", { a: "middle", s: 12 });
        tx(d, 825, 504, "until conditions line up", { f: "serif", i: 1, s: 20, a: "middle" });
        return g;
      },
      // End card, option A (Av, 19 Oct, for review): what each one leaves you
      // with. No result claimed. HB 230, 252, 255, 314, 236.
      endA: () => {
        const g = scene("Emotion leaves a loss to explain, a win you cannot repeat and someone to blame; methodology leaves a loss you knew, a process you can repeat and every step to check");
        const h = part(g, "endA.0");
        rect(h, 60, 60, 410, 64, RED); tx(h, 265, 102, "EMOTION", { s: 22, w: 700, c: "#fff", a: "middle", ls: "0.12em" });
        rect(h, 490, 60, 410, 64, INK); tx(h, 695, 102, "METHODOLOGY", { s: 22, w: 700, c: BG, a: "middle", ls: "0.12em" });
        cap(h, 60, 156, "leaves you with", MID, { s: 13 });
        [["a loss you have to explain", "a loss you knew before you entered"],
         ["a win you cannot repeat", "a process you can repeat"],
         ["someone else to blame", "every step to check"]].forEach(([l, r], k) => {
          const p = part(g, "endA." + (k + 1)), y = 186 + k * 92;
          rect(p, 60, y, 410, 74, BAND); tx(p, 84, y + 46, l, { f: "serif", s: 25, c: MID });
          rect(p, 490, y, 410, 74, BAND); tx(p, 514, y + 46, r, { f: "serif", s: 25 });
        });
        tx(part(g, "endA.4"), 480, 500, "Success is following your plan, every trade.", { f: "serif", s: 26, a: "middle" });
        return g;
      },
      // End card, option B: two paths over many trades. In the P1 video
      // before the end card, under the illustrative label (Av, 20 Oct).
      // Two sentences play over it: the frame first, then both paths.
      endB: () => {
        const g = scene("Illustrative: over many trades, emotional trading takes deep losses from sizing up and ignored stops; methodical trading keeps each loss at the stop");
        const h = part(g, "endB.0");
        tx(h, 60, 80, "Over many trades", { f: "serif", s: 34 });
        cap(h, 60, 108, "illustrative, not a result and not a promise of one", MID, { s: 12 });
        ln(h, 60, 470, 900, 470, MID, 1); cap(h, 900, 494, "trades", MID, { a: "end", s: 12 });
        ln(h, 60, 150, 60, 470, MID, 1); cap(h, 70, 160, "account", MID, { s: 12 });
        const b = part(g, "endB.1");
        s("polyline", { points: "60,330 120,316 160,326 210,300 260,310 310,284 360,292 410,266 460,276 510,250 560,258 610,232 660,242 710,216 760,226 810,200 860,208", fill: "none", stroke: INK, "stroke-width": 3.5, "stroke-linejoin": "round" }, b);
        cap(b, 866, 196, "methodology", INK, { a: "end", s: 13 });
        tx(b, 600, 196, "each loss kept at the stop", { f: "serif", i: 1, s: 18, a: "end" });
        const c = part(g, "endB.1");
        s("polyline", { points: "60,330 110,300 150,320 200,270 240,290 280,250 330,420 380,390 430,400 480,350 520,370 570,330 620,440 670,430 720,450 780,420 860,440", fill: "none", stroke: RED, "stroke-width": 3.5, "stroke-linejoin": "round" }, c);
        cap(c, 300, 446, "sized up", RED, { a: "middle", s: 12 });
        cap(c, 600, 466, "stop ignored", RED, { a: "middle", s: 12 });
        cap(c, 866, 470, "emotion", RED, { a: "end", s: 13 });
        return g;
      },
    };

    const p2 = {
      // Not hope, not a hunch: probability.
      basis: () => {
        const g = scene("The methodology is based on probability, not on hope and not on a hunch");
        [["hope", 170, 1], ["a hunch", 410, 2]].forEach(([w, x, n]) => {
          const p = part(g, "basis." + n);
          cap(p, x, 220, "not on", MID, { a: "middle", s: 14 });
          tx(p, x, 290, w, { f: "serif", s: 52, c: MID, a: "middle" });
          strike(g, x - w.length * 12, x + w.length * 12, 274, "basis." + n, .5);
        });
        const p = part(g, "basis.3");
        cap(p, 720, 220, "on", RED, { a: "middle", s: 14 });
        tx(p, 720, 290, "probability", { f: "serif", s: 60, c: RED, a: "middle" });
        return g;
      },
      // The loose approach: one wish, then the analysis ends; right direction, money still lost.
      loose: () => {
        const g = scene("The loose approach: I want to buy something that goes up, and the analysis ends there");
        const a = part(g, "loose.0");
        ln(a, 70, 440, 170, 190, INK, 10);
        s("polygon", { points: "148,192 182,152 194,204", fill: INK }, a);
        tx(a, 390, 236, "“I want to buy something", { f: "serif", i: 1, s: 32, a: "middle" });
        tx(a, 390, 276, "that goes up.”", { f: "serif", i: 1, s: 32, a: "middle" });
        const b = part(g, "loose.1");
        ln(b, 325, 330, 455, 330, INK, 2); ln(b, 325, 318, 325, 342, INK, 2); ln(b, 455, 318, 455, 342, RED, 4);
        cap(b, 390, 370, "the whole analysis", INK, { a: "middle", s: 14 });
        const c = part(g, "loose.2");
        rect(c, 600, 150, 300, 270, BAND);
        cap(c, 624, 200, "direction", MID, { s: 14 }); tick(c, 860, 192, INK);
        ln(c, 624, 240, 876, 240, MID, 1);
        cap(c, 624, 290, "the money", MID, { s: 14 }); tx(c, 876, 300, "lost", { f: "serif", s: 30, c: RED, a: "end" });
        tx(c, 624, 380, "happy anyway", { f: "serif", i: 1, s: 24 });
        return g;
      },
      // Blame points outward; there are no steps to trace back.
      blame: () => {
        const g = scene("A losing trade: most traders blame others because there are no process steps to evaluate");
        const a = part(g, "blame.0"), cx = 260, cy = 220;
        dot(a, cx, cy, 46, RED);
        cap(a, cx, cy + 82, "a losing trade", RED, { a: "middle", s: 14 });
        tx(a, 420, 72, "blame", { f: "serif", i: 1, s: 34, c: RED, a: "middle" });
        ["the market", "the news", "someone else"].forEach((w, k) => {
          const y = 110 + k * 110;
          ln(a, cx + 54, cy + (y - cy) * .25, 560, y, INK, 2);
          s("polygon", { points: `552,${y - 7} 568,${y} 552,${y + 7}`, fill: INK }, a);
          tx(a, 586, y + 9, w, { f: "serif", s: 28 });
        });
        const b = part(g, "blame.2");
        for (let k = 0; k < 5; k++) {
          rect(b, 120 + k * 150, 410, 120, 54, "none", { stroke: MID, "stroke-width": 1.6, "stroke-dasharray": "5 5" });
          tx(b, 180 + k * 150, 446, "?", { f: "serif", s: 30, c: MID, a: "middle" });
        }
        cap(b, 120, 500, "no process: no steps to evaluate", INK, { s: 14 });
        return g;
      },
      // An idea first, then out looking for support; only what agrees comes back.
      // Av, 19 Oct: the idea on the left, and an idea, not a thesis.
      filter: () => {
        const g = scene("You have a trade idea, then go looking for support: research reports, Twitter, YouTube, experts, indicators; only the ones that agree are kept");
        const tiles = [["research reports", 2], ["Twitter", 3], ["YouTube", 4], ["“experts”", 5], ["indicators", 6], ["lines on charts", 6]];
        const box = part(g, "filter.1");
        rect(box, 60, 210, 240, 120, INK);
        tx(box, 180, 262, "your", { f: "serif", s: 28, c: BG, a: "middle" });
        tx(box, 180, 296, "trade idea", { f: "serif", s: 28, c: BG, a: "middle" });
        cap(box, 650, 60, "looking for support", MID, { s: 14 });
        tiles.forEach(([w, n], k) => {
          const y = 84 + k * 70, p = part(g, "filter." + n, k === 5 ? .6 : 0), agree = k % 2 === 0;
          rect(p, 650, y, 250, 54, BAND);
          tx(p, 670, y + 35, w, { f: "serif", s: 24 });
          if (agree) {
            const q = part(g, "filter.7", .3 + k * .2);
            path(q, `M642 ${y + 27} C 480 ${y + 27} 440 270 308 270`, { stroke: INK, "stroke-width": 2.4 });
          } else strike(g, 660, 890, y + 27, "filter.7", .3 + k * .2);
        });
        cap(part(g, "filter.7", 1.6), 60, 380, "only what agrees", RED, { s: 14 });
        return g;
      },
      // Confirmation bias: belief plus agreement leaves the probability where it was; the echo chamber.
      echo: () => {
        const g = scene("Confirmation bias: your belief and someone agreeing change nothing about the probability; an echo chamber");
        const h = part(g, "echo.0");
        tx(h, 60, 90, "Confirmation Bias", { f: "serif", s: 42 });
        cap(h, 62, 122, "extremely dangerous and destructive", RED, { s: 14 });
        const cx = 400, cy = 320, r = part(g, "echo.4");
        [112, 140, 168].forEach((rr, k) => s("circle", { cx, cy, r: rr, fill: "none", stroke: MID, "stroke-width": 1.4, "stroke-dasharray": "4 6", opacity: 1 - k * .25 }, r));
        cap(r, cx, cy + 200, "echo chamber", MID, { a: "middle", s: 14 });
        const a = part(g, "echo.1");
        dot(a, cx - 84, cy - 10, 28, INK); cap(a, cx - 84, cy + 44, "your trade idea", INK, { a: "middle", s: 11 });
        dot(a, cx + 84, cy - 10, 28, MID); cap(a, cx + 84, cy + 44, "someone agrees", MID, { a: "middle", s: 11 });
        tx(a, cx, cy, "+", { f: "serif", s: 30, a: "middle" });
        tx(a, 640, 300, "= the probability:", { f: "serif", s: 28 });
        tx(a, 640, 340, "unchanged", { f: "serif", i: 1, s: 28 });
        tx(r, 640, 420, "always leads to failure", { f: "serif", i: 1, s: 24, c: RED });
        return g;
      },
      // Right once; can it be repeated?
      repeat: () => {
        const g = scene("Even if you are right once, how do you repeat it on the next trade, and the next?");
        const a = part(g, "repeat.0");
        rect(a, 100, 150, 220, 220, INK);
        path(a, "M168 262 l30 32 l56 -68", { stroke: BG, "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round" });
        cap(a, 100, 400, "you were right", INK, { s: 14 });
        [["the next trade", 380, 0, 1.6], ["and the next", 660, 1, 0]].forEach(([w, x, n, d]) => {
          const p = part(g, "repeat." + n, d);
          rect(p, x, 150, 220, 220, BAND);
          tx(p, x + 110, 296, "?", { f: "serif", s: 110, c: MID, a: "middle" });
          cap(p, x, 400, w, MID, { s: 14 });
        });
        cap(part(g, "repeat.1", .6), 100, 110, "is it repeatable?", RED, { s: 16 });
        return g;
      },
      // What feels good; put the odds in your favour and anxiety drops.
      odds: () => {
        const g = scene("What feels good: making money, no anxiety mid-trade, a loss that will not knock you out; odds up, anxiety down");
        cap(part(g, "odds.0"), 60, 120, "what feels good", MID, { s: 14 });
        ["making money", "no anxiety mid-trade", "a loss that won’t", "knock you out of the game"].forEach((w, k) => {
          const p = part(g, "odds.1", k === 3 ? .9 : k * .9);
          if (k !== 3) dot(p, 72, 172 + k * 60 - 9, 7, RED);
          tx(p, 96, 172 + (k === 3 ? 2 * 60 + 34 : k * 60), w, { f: "serif", s: 28 });
        });
        const b = part(g, "odds.4"), base = 440;
        rect(b, 620, base - 290, 90, 290, INK);
        cap(b, 665, base + 30, "odds", INK, { a: "middle", s: 14 });
        ln(b, 665, base - 104, 665, base - 230, BG, 3);
        s("polygon", { points: `653,${base - 226} 665,${base - 246} 677,${base - 226}`, fill: BG }, b);
        rect(b, 780, base - 260, 90, 260, "none", { stroke: MID, "stroke-width": 1.4, "stroke-dasharray": "5 5" });
        rect(b, 780, base - 70, 90, 70, RED);
        ln(b, 825, base - 230, 825, base - 104, RED, 3);
        s("polygon", { points: `813,${base - 106} 825,${base - 86} 837,${base - 106}`, fill: RED }, b);
        cap(b, 825, base + 30, "anxiety", RED, { a: "middle", s: 14 });
        return g;
      },
      // The car: keys, weather, gas, then a road map to the destination.
      // Av, 19 Oct: no plan gets lost; the two roads plainly different.
      roadmap: () => {
        const g = scene("Before driving: keys, weather, gas. Trading needs the same road map to the destination; without one you get lost");
        cap(part(g, "roadmap.0"), 60, 120, "before you drive", MID, { s: 14 });
        ["keys", "weather", "gas"].forEach((w, k) => {
          const p = part(g, "roadmap." + (k + 1)), y = 170 + k * 80;
          rect(p, 60, y, 32, 32, "none", { stroke: INK, "stroke-width": 2 });
          tick(p, 76, y + 16);
          tx(p, 112, y + 26, w, { f: "serif", s: 30 });
        });
        const r = part(g, "roadmap.4"), road = "M380 300 C 520 300 560 150 720 140 S 860 120 880 120";
        dot(r, 380, 300, 12, INK);
        path(r, road, { stroke: INK, "stroke-width": 22, "stroke-linecap": "round" });
        path(r, road, { stroke: BG, "stroke-width": 2.5, "stroke-dasharray": "14 12" });
        ln(r, 892, 120, 892, 60, INK, 2.5);
        s("polygon", { points: "892,60 928,72 892,84", fill: RED }, r);
        cap(r, 560, 100, "road map: you arrive", INK, { s: 14 });
        const x = part(g, "roadmap.5");
        path(x, "M380 300 C 440 360 520 330 500 400 C 480 470 400 430 440 380 C 480 330 600 420 640 470 C 670 510 740 420 700 400 C 660 380 640 470 760 480", { stroke: MID, "stroke-width": 3, "stroke-dasharray": "6 8" });
        tx(x, 800, 494, "?", { f: "serif", s: 54, c: RED, a: "middle" });
        cap(x, 560, 525, "no plan: you get lost", MID, { s: 14 });
        return g;
      },
      // Litmus test: opinions, feelings, a story; or many micro-decisions summed into a probability model.
      litmus: () => {
        const g = scene("Litmus test: opinions, feelings or a story, or many micro-decisions summed into a statistical probability model");
        tx(part(g, "litmus.0"), 60, 90, "Litmus test", { f: "serif", s: 42 });
        const a = part(g, "litmus.2");
        ["opinions", "feelings", "a story"].forEach((w, k) => {
          s("ellipse", { cx: 200, cy: 190 + k * 110, rx: 120, ry: 42, fill: BAND }, a);
          tx(a, 200, 199 + k * 110, w, { f: "serif", s: 28, a: "middle", c: MID });
        });
        tx(a, 410, 310, "or", { f: "serif", i: 1, s: 28, c: MID, a: "middle" });
        const b = part(g, "litmus.5");
        for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) at(rect(b, 476 + c * 34, 150 + r * 34, 26, 26, INK), "litmus.5", (r * 8 + c) * .03);
        cap(b, 476, 384, "micro-decisions", INK, { s: 13 });
        ln(b, 766, 150, 766, 350, INK, 2); ln(b, 756, 150, 766, 150, INK, 2); ln(b, 756, 350, 766, 350, INK, 2);
        tx(b, 782, 240, "probability", { f: "serif", s: 26 });
        tx(b, 782, 274, "model", { f: "serif", s: 26 });
        return g;
      },
      // The questions on every trade.
      questions: () => {
        const g = scene("Every trade: the probability of losing money, the probability price moves my way within my timeframe, how much I could make, how much I could lose");
        cap(part(g, "questions.0"), 80, 100, "every trade", MID, { s: 14 });
        [["Will I lose money?", "probability"], ["Will price move my way, in my timeframe?", "probability"], ["How much could I make?", "size"], ["How much could I lose?", "size"]].forEach(([q, tag], k) => {
          const p = part(g, "questions." + (k + 1)), y = 130 + k * 92;
          rect(p, 80, y, 64, 64, k < 2 ? INK : RED);
          tx(p, 112, y + 44, String(k + 1), { f: "serif", s: 34, c: k < 2 ? BG : "#fff", a: "middle" });
          tx(p, 168, y + 42, q, { f: "serif", s: 30 });
        });
        return g;
      },
      // R-Value: estimated gain divided by estimated loss.
      ratio: () => {
        const g = scene("The answers give estimated gain, estimated loss and how long; gain divided by loss is the R-Value, reward to risk");
        [["estimated gain", INK, BG], ["estimated loss", RED, "#fff"], ["how long", BAND, INK]].forEach(([w, f, c], k) => {
          const p = part(g, "ratio.0", k * .8);
          rect(p, 80 + k * 280, 90, 240, 80, f);
          tx(p, 200 + k * 280, 140, w, { f: "serif", s: 26, c, a: "middle" });
        });
        const b = part(g, "ratio.1");
        tx(b, 330, 300, "estimated gain", { f: "serif", s: 36, a: "middle" });
        ln(b, 160, 326, 500, 326, INK, 3);
        tx(b, 330, 376, "estimated loss", { f: "serif", s: 36, a: "middle", c: RED });
        tx(b, 560, 344, "=", { f: "serif", s: 48, a: "middle" });
        tx(b, 620, 352, "R-Value", { f: "serif", s: 60 });
        cap(b, 624, 400, "reward-to-risk", MID, { s: 14 });
        return g;
      },
      // Minimum 2.0: the gain at least twice the loss; enter or move on.
      minimum: () => {
        const g = scene("Minimum R-Value 2.0: the possible gain at least twice the possible loss; enter if it is, move on if it is not");
        const base = 440, U = 80;
        [[140, 2.5, "enter", INK, 2], [560, 1.5, "move on", MID, 3]].forEach(([x0, r, verdict, col, n]) => {
          const a = part(g, "minimum.0");
          ln(a, x0 - 20, base, x0 + 260, base, INK, 1.2);
          rect(a, x0, base - U, 90, U, RED);
          cap(a, x0 + 45, base + 26, "loss", INK, { a: "middle", s: 13 });
          ln(a, x0 - 20, base - 2 * U, x0 + 260, base - 2 * U, RED, 1.6, { "stroke-dasharray": "6 5" });
          cap(a, x0 + 260, base - 2 * U - 10, "2.0", RED, { a: "end", s: 14 });
          const b = part(g, "minimum." + n);
          rect(b, x0 + 120, base - r * U, 90, r * U, col);
          cap(b, x0 + 165, base + 26, "gain", INK, { a: "middle", s: 13 });
          tx(b, x0 + 120, 120, verdict, { f: "serif", s: 40, c: n === 2 ? INK : MID });
        });
        cap(part(g, "minimum.1"), 140, 80, "the gain at least twice the loss", RED, { s: 14 });
        return g;
      },
      // What is not in the decision.
      notin: () => {
        const g = scene("Not in the decision process: what I think or feel, how high it could go, how confident I am");
        const a = part(g, "notin.0");
        rect(a, 80, 120, 440, 320, BAND);
        cap(a, 104, 160, "the decision process", INK, { s: 14 });
        ["the probabilities", "gain ÷ loss", "R-Value 2.0 or more"].forEach((w, k) => tx(a, 104, 230 + k * 64, w, { f: "serif", s: 30 }));
        cap(a, 600, 160, "not in it", RED, { s: 14 });
        ["what I think or feel", "how high it could go", "how confident I am"].forEach((w, k) => {
          const p = part(g, "notin." + (k + 1)), y = 230 + k * 64;
          tx(p, 600, y, w, { f: "serif", i: 1, s: 28, c: MID });
          strike(g, 594, 600 + w.length * 10.4, y - 9, "notin." + (k + 1), .8);
        });
        return g;
      },
    };

    const p3 = {
      // The secret: the story does not matter.
      secret: () => {
        const g = scene("The secret insiders know: the story does not matter");
        const a = part(g, "secret.2");
        cap(a, 480, 180, "what insiders know", MID, { a: "middle", s: 14 });
        tx(a, 480, 290, "The story", { f: "serif", s: 96, a: "middle" });
        tx(a, 480, 360, "does not matter.", { f: "serif", i: 1, s: 40, a: "middle", c: RED });
        return g;
      },
      // Your trade is days; the story plays out over years; the industry sells to your feelings.
      time: () => {
        const g = scene("Most money, least time, least risk: a trade lasts days, a story plays out over years; the industry sells stories to your feelings");
        const a = part(g, "time.1");
        ["most money", "least time", "least risk"].forEach((w, k) => cap(a, 60 + k * 200, 90, w, INK, { s: 15 }));
        const b = part(g, "time.2");
        rect(b, 60, 170, 140, 40, INK); cap(b, 60, 240, "your trade: days", INK, { s: 14 });
        ln(b, 60, 300, 900, 300, MID, 3, { "stroke-dasharray": "10 8" });
        s("polygon", { points: "896,290 916,300 896,310", fill: MID }, b);
        cap(b, 60, 330, "the story playing out: years", MID, { s: 14 });
        const c = part(g, "time.3");
        rect(c, 60, 400, 200, 70, BAND); tx(c, 160, 444, "the industry", { f: "serif", s: 24, a: "middle" });
        ln(c, 270, 435, 470, 435, INK, 2.4); s("polygon", { points: "466,426 484,435 466,444", fill: INK }, c);
        rect(c, 494, 400, 380, 70, RED); tx(c, 684, 444, "your feelings and emotions", { f: "serif", s: 24, a: "middle", c: "#fff" });
        return g;
      },
      // A story is a hypothesized path, not math, not probability; new information changes it.
      path: () => {
        const g = scene("A story is a hypothesized path to a wanted result; not math, not probability; it changes when new information comes in");
        const a = part(g, "path.0");
        dot(a, 100, 380, 10, INK); cap(a, 100, 410, "now", INK, { a: "middle", s: 13 });
        path(a, "M100 380 C 250 380 300 280 460 270", { stroke: INK, "stroke-width": 3, "stroke-dasharray": "9 7" });
        path(a, "M460 270 C 620 260 700 150 820 140", { stroke: INK, "stroke-width": 3, "stroke-dasharray": "9 7" });
        s("polygon", { points: [...Array(10)].map((_, i) => { const r = i % 2 ? 9 : 22, t = -Math.PI / 2 + i * Math.PI / 5; return `${820 + r * Math.cos(t)},${140 + r * Math.sin(t)}`; }).join(" "), fill: INK }, a);
        cap(a, 820, 96, "the result someone wants", INK, { a: "middle", s: 13 });
        tx(a, 220, 250, "a hypothesized path", { f: "serif", i: 1, s: 26 });
        [["math", 1, 300], ["probability", 2, 520]].forEach(([w, n, x]) => {
          const p = part(g, "path." + n);
          cap(p, x, 476, "not based on", MID, { a: "middle", s: 12 });
          tx(p, x, 510, w, { f: "serif", s: 30, a: "middle", c: MID });
          strike(g, x - w.length * 8, x + w.length * 8, 500, "path." + n, .5);
        });
        // the old route is painted out once new information arrives
        at(path(g, "M460 270 C 620 260 700 158 794 146", { stroke: BG, "stroke-width": 5 }), "path.3", .4);
        const c = part(g, "path.3");
        dot(c, 460, 270, 13, RED);
        cap(c, 480, 246, "new information", RED, { s: 13 });
        path(c, "M460 270 C 600 280 700 380 840 400", { stroke: RED, "stroke-width": 3, "stroke-dasharray": "9 7" });
        return g;
      },
      // The battery company: the story's bubbles; buy, then buy more on the way down.
      battery: () => {
        const g = scene("The battery company story: great technology, revolutionize the world, this is the year, the group agrees; buy, then buy more as it falls");
        [["great new technology", 0], ["revolutionize the world", 1], ["this is the year", 2], ["the group agrees", 3]].forEach(([w, n], k) => {
          const p = part(g, "battery." + n);
          rect(p, 40 + k * 224, 70, 208, 64, BAND, { rx: 32 });
          tx(p, 144 + k * 224, 109, w, { f: "serif", s: 19, a: "middle" });
        });
        const b = part(g, "battery.4");
        dot(b, 140, 230, 14, RED); cap(b, 140, 200, "buy", RED, { a: "middle", s: 14 });
        const c = part(g, "battery.5");
        s("polyline", { points: "140,230 220,260 280,250 360,300 420,290 520,360 600,350 700,420 800,440 880,470", fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, c);
        dot(c, 520, 360, 14, RED); cap(c, 520, 400, "buy more", RED, { a: "middle", s: 14 });
        tx(c, 610, 300, "“on sale”", { f: "serif", i: 1, s: 26, c: MID });
        tx(part(g, "battery.6"), 700, 520, "I don’t.", { f: "serif", i: 1, s: 28 });
        return g;
      },
      // Three years later: back at the buy price if lucky, no product, twice as long.
      years: () => {
        const g = scene("Three years later: the same price if you are lucky, no product released; stories take twice as long");
        const a = part(g, "years.0"), y0 = 230;
        for (let k = 0; k < 3; k++) { rect(a, 60 + k * 190, 90, 180, 270, BAND); cap(a, 150 + k * 190, 384, "year " + (k + 1), MID, { a: "middle", s: 13 }); }
        ln(a, 60, y0, 620, y0, INK, 1.2, { "stroke-dasharray": "5 5" });
        cap(a, 66, y0 - 12, "your buy price", INK, { s: 12 });
        s("polyline", { points: `60,${y0} 120,270 170,300 230,330 290,300 350,320 410,280 470,300 530,250 600,${y0}`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, a);
        tx(a, 610, 200, "if you are lucky", { f: "serif", i: 1, s: 20, a: "end" });
        const b = part(g, "years.2");
        cap(b, 690, 120, "products released", INK, { s: 14 });
        tx(b, 690, 300, "0", { f: "serif", s: 180, c: RED });
        const c = part(g, "years.4");
        rect(c, 60, 430, 200, 26, MID); cap(c, 270, 449, "the story promised", MID, { s: 12 });
        at(rect(c, 60, 470, 400, 26, RED), "years.4", .8); cap(part(g, "years.4", .8), 470, 489, "twice as long", RED, { s: 12 });
        return g;
      },
      // Fundamentals have a place; the methodology filters the story; down has a reason.
      sieve: () => {
        const g = scene("Fundamentals have a place, but a methodology in math and probability filters the story; a falling stock probably has a good reason");
        const a = part(g, "sieve.0");
        ["the fundamentals", "the macro", "the story"].forEach((w, k) => {
          rect(a, 60 + k * 230, 80, 210, 64, BAND, { rx: 32 });
          tx(a, 165 + k * 230, 119, w, { f: "serif", s: 22, a: "middle" });
        });
        const b = part(g, "sieve.1");
        [165, 395, 625].forEach(x => { ln(b, x, 152, x, 240, MID, 2); s("polygon", { points: `${x - 7},236 ${x},250 ${x + 7},236`, fill: MID }, b); });
        rect(b, 60, 256, 640, 34, INK);
        cap(b, 380, 278, "methodology: math and probability", BG, { a: "middle", s: 13 });
        ln(b, 395, 298, 395, 360, INK, 3); s("polygon", { points: "386,356 395,374 404,356", fill: INK }, b);
        tx(b, 395, 410, "filtered", { f: "serif", i: 1, s: 24, a: "middle" });
        const c = part(g, "sieve.2");
        s("polyline", { points: "760,250 790,280 810,270 840,320 860,310 900,370", fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, c);
        tx(c, 900, 430, "going down?", { f: "serif", s: 22, a: "end" });
        tx(c, 900, 462, "probably a good reason", { f: "serif", i: 1, s: 22, a: "end", c: RED });
        return g;
      },
      // Hundreds of due diligences: every company had a great story; none had a bad one.
      pitches: () => {
        const g = scene("Hundreds of public company due diligences: every presenting company had a great story, not one a bad one; they are biased");
        const cols = 14, rows = 6;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = 60 + c * 60, y = 110 + r * 52;
          at(rect(g, x, y, 50, 40, BAND), "pitches.0", (r * cols + c) * .012);
          at(dot(g, x + 25, y + 20, 7, INK), "pitches.2", (r * cols + c) * .012);
        }
        cap(part(g, "pitches.0"), 60, 86, "public company due diligences", MID, { s: 14 });
        const b = part(g, "pitches.1");
        tx(b, 60, 470, "bad stories: 0", { f: "serif", s: 30 });
        cap(part(g, "pitches.2"), 400, 462, "every one: a great story", INK, { s: 14 });
        tx(part(g, "pitches.3"), 900, 470, "biased", { f: "serif", i: 1, s: 34, a: "end", c: RED });
        return g;
      },
      // Garbage in, garbage out: the data matters more than the analysis.
      gigo: () => {
        const g = scene("The data you base your analysis on matters more than the analysis: garbage in, garbage out");
        const a = part(g, "gigo.0");
        rect(a, 60, 120, 420, 180, INK); tx(a, 270, 222, "the data", { f: "serif", s: 44, a: "middle", c: BG });
        ln(a, 490, 210, 590, 210, INK, 2.4); s("polygon", { points: "586,201 604,210 586,219", fill: INK }, a);
        rect(a, 614, 165, 220, 90, BAND); tx(a, 724, 220, "the analysis", { f: "serif", s: 26, a: "middle" });
        cap(a, 60, 96, "matters more", RED, { s: 14 });
        const b = part(g, "gigo.1");
        tx(b, 60, 440, "garbage in", { f: "serif", i: 1, s: 36 });
        ln(b, 280, 428, 600, 428, MID, 2.4); s("polygon", { points: "596,419 614,428 596,437", fill: MID }, b);
        tx(b, 630, 440, "garbage out", { f: "serif", i: 1, s: 36, c: RED });
        return g;
      },
      // The bulk of the price action is machines; they trade off price, not stories.
      machines: () => {
        const g = scene("The bulk of every day's price action is bots and algos; they trigger off price, not stories");
        cap(part(g, "machines.0"), 60, 90, "the data used by the most participants", MID, { s: 14 });
        const b = part(g, "machines.1");
        for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) rect(b, 560 + k * 34, 130 + r * 34, 30, 30, INK);
        cap(b, 560, 470, "the bulk of the price action", INK, { s: 13 });
        tx(part(g, "machines.2"), 560, 510, "bots and algos", { f: "serif", s: 28 });
        const c = part(g, "machines.3");
        tx(c, 100, 230, "stories", { f: "serif", s: 36, c: MID });
        strike(g, 94, 226, 218, "machines.3", .8);
        tx(c, 100, 380, "price", { f: "serif", s: 44 });
        ln(c, 220, 366, 530, 300, INK, 4); s("polygon", { points: "524,290 546,296 530,312", fill: INK }, c);
        return g;
      },
      // When others think what you think, it shows in price.
      crowd: () => {
        const g = scene("If no one else thinks what you think, price does not move; when others do, it shows in price");
        const a = part(g, "crowd.1");
        dot(a, 120, 280, 26, RED); cap(a, 120, 330, "you", RED, { a: "middle", s: 14 });
        for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
          dot(a, 260 + c * 36, 180 + r * 36, 8, MID);
          at(dot(g, 260 + c * 36, 180 + r * 36, 8, INK), "crowd.2", (r * 6 + c) * .03);
        }
        ln(a, 520, 380, 900, 380, MID, 2.4);
        cap(a, 520, 410, "no one else: no move", MID, { s: 13 });
        cap(part(g, "crowd.2"), 260, 140, "others thinking the same", INK, { s: 13 });
        const c = part(g, "crowd.3");
        s("polyline", { points: "520,380 600,360 660,330 720,300 790,250 860,190 900,170", fill: "none", stroke: RED, "stroke-width": 5, "stroke-linejoin": "round" }, c);
        tx(c, 900, 130, "PRICE", { f: "serif", s: 56, a: "end", c: RED });
        return g;
      },
    };

    // The six logic steps share a header: the step's number and name.
    const stepHead = (g, n, name, grp) => {
      const p = part(g, grp + ".0");
      rect(p, 60, 50, 56, 56, RED);
      tx(p, 88, 90, String(n), { f: "serif", s: 34, c: "#fff", a: "middle" });
      tx(p, 134, 90, name, { f: "serif", s: 34 });
      cap(p, 900, 86, "step " + n + " of 6", MID, { a: "end", s: 13 });
    };
    const p4 = {
      // No stop, no target, no timeframe: gambling.
      gamble: () => {
        const g = scene("No stop, no target, no timeframe: you are not trading, you are gambling");
        const a = part(g, "gamble.1");
        ["stop", "target", "timeframe"].forEach((w, k) => {
          rect(a, 100 + k * 260, 140, 220, 150, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 6" });
          tx(a, 210 + k * 260, 236, "?", { f: "serif", s: 64, c: MID, a: "middle" });
          cap(a, 210 + k * 260, 320, w, INK, { a: "middle", s: 14 });
        });
        tx(part(g, "gamble.1", .8), 480, 440, "gambling", { f: "serif", s: 72, c: RED, a: "middle" });
        return g;
      },
      // The trip: four unknowns, then the speedbumps on the road.
      trip: () => {
        const g = scene("A trip with unknown cost, time, chances and worth; then obstacles on the road, the Speedbumps");
        const road = part(g, "trip.0");
        path(road, "M60 400 C 300 400 400 330 600 330 S 820 300 900 290", { stroke: INK, "stroke-width": 8, "stroke-linecap": "round" });
        ln(road, 900, 290, 900, 220, INK, 2.5); s("polygon", { points: "900,220 936,232 900,244", fill: RED }, road);
        ["cost?", "how long?", "chances?", "worth it?"].forEach((w, k) => {
          const p = part(g, "trip." + [1, 2, 3, 3][k], k === 3 ? .6 : 0), x = 150 + k * 190;
          ln(p, x, 170, x, 250, MID, 2);
          rect(p, x - 70, 120, 140, 50, BAND);
          tx(p, x, 154, w, { f: "serif", s: 24, a: "middle" });
        });
        const b = part(g, "trip.6");
        [[330, 372], [520, 336], [720, 318]].forEach(([x, y]) => path(b, `M${x - 26} ${y} Q ${x} ${y - 30} ${x + 26} ${y}`, { stroke: RED, "stroke-width": 7, "stroke-linecap": "round" }));
        tx(b, 520, 470, "Speedbumps", { f: "serif", i: 1, s: 34, c: RED, a: "middle" });
        return g;
      },
      // The six logic steps; three of them force the stop, target and timeframe.
      steps6: () => {
        const g = scene("The six logic steps: protect capital, the stop, the target, the timeframe, binary events, index trends");
        cap(part(g, "steps6.0"), 60, 76, "a framework that measures probability", MID, { s: 14 });
        ["PROTECT CAPITAL", "the stop", "the target", "the timeframe", "binary events", "index trends"].forEach((w, k) => {
          const p = part(g, "steps6.1", k * .35), x = 60 + (k % 3) * 284, y = 110 + Math.floor(k / 3) * 180;
          rect(p, x, y, 264, 150, k ? BAND : INK);
          tx(p, x + 22, y + 56, String(k + 1), { f: "serif", s: 40, c: k ? RED : BG });
          tx(p, x + 22, y + 118, w, { f: "serif", s: k ? 26 : 22, c: k ? INK : BG });
          if (k >= 1 && k <= 3) at(rect(g, x - 6, y - 6, 276, 162, "none", { stroke: RED, "stroke-width": 4 }), "steps6.2", .3 * k);
        });
        cap(part(g, "steps6.2", 1.2), 60, 490, "forced: a stop, a target and a timeframe", RED, { s: 14 });
        return g;
      },
      // Step 1: every gate is a chance to kick the trade out; few get through.
      kickout: () => {
        const g = scene("Step 1, protect capital: every step is meant to kick the trade out; only when enough data points pass is the trade taken");
        stepHead(g, 1, "PROTECT CAPITAL", "kickout");
        tx(part(g, "kickout.1"), 60, 160, "first goal: not to take the trade", { f: "serif", i: 1, s: 26 });
        const gates = part(g, "kickout.2");
        for (let k = 0; k < 5; k++) rect(gates, 260 + k * 110, 200, 14, 160, INK);
        // each gate turns a trade away: it bounces back up and out
        [0, 1, 2, 3].forEach(k => {
          const x = 267 + k * 110, p = part(g, "kickout.2", .2 + k * .5);
          dot(p, x - 28, 290, 10, MID);
          path(p, `M${x - 30} 278 C ${x - 34} 240 ${x - 50} 224 ${x - 70} 216`, { stroke: RED, "stroke-width": 2.4 });
          s("polygon", { points: `${x - 64},208 ${x - 80},214 ${x - 66},224`, fill: RED }, p);
          cap(p, x - 74, 198, "out", RED, { a: "middle", s: 11 });
        });
        const c = part(g, "kickout.3");
        ln(c, 200, 330, 830, 330, INK, 1.6, { "stroke-dasharray": "4 6" });
        dot(c, 860, 330, 18, RED);
        cap(c, 860, 376, "take the trade", RED, { a: "middle", s: 13 });
        const d = part(g, "kickout.5");
        rect(d, 60, 420, 200, 70, RED); tx(d, 160, 465, "$ at risk", { f: "serif", s: 28, c: "#fff", a: "middle" });
        tx(d, 290, 466, "=", { f: "serif", s: 36, a: "middle" });
        rect(d, 320, 420, 300, 70, INK); tx(d, 470, 465, "hours at your job", { f: "serif", s: 28, c: BG, a: "middle" });
        return g;
      },
      // Step 2: the stop, where the thesis is wrong, for now.
      stop: () => {
        const g = scene("Step 2, the stop: trading is not a video game; you can do everything right and still lose; the stop is where the thesis is wrong, for now");
        stepHead(g, 2, "the stop", "stop");
        tx(part(g, "stop.2"), 560, 180, "not a video game", { f: "serif", s: 32 });
        tx(part(g, "stop.3"), 560, 226, "everything right, still a loss", { f: "serif", i: 1, s: 24, c: MID });
        const b = part(g, "stop.4"), sy = 400;
        dot(b, 90, 220, 10, INK); cap(b, 90, 196, "entry", INK, { a: "middle", s: 12 });
        s("polyline", { points: `90,220 150,250 200,240 260,300 320,290 380,350 440,${sy}`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, b);
        ln(b, 60, sy, 900, sy, RED, 3, { "stroke-dasharray": "10 6" });
        ln(b, 428, sy - 12, 452, sy + 12, RED, 5); ln(b, 452, sy - 12, 428, sy + 12, RED, 5);
        cap(b, 60, sy + 34, "the stop", RED, { s: 14 });
        tx(b, 900, sy + 70, "the thesis is wrong, for now", { f: "serif", i: 1, s: 26, a: "end" });
        return g;
      },
      // Loss recovery: 20% needs 25%, 50% needs 100% (HB Ch 1).
      recover: () => {
        const g = scene("Loss recovery: lose 20% and you need 25%; lose 50% and you need 100%");
        const base = 470, k = 3.3;
        [[20, 25, 120, 1], [50, 100, 520, 2]].forEach(([loss, need, x, n]) => {
          const p = part(g, "recover." + n);
          ln(p, x - 20, base, x + 260, base, INK, 1.2);
          rect(p, x, base - loss * k, 100, loss * k, RED);
          rect(p, x + 130, base - need * k, 100, need * k, INK);
          tx(p, x + 50, base - loss * k - 14, loss + "%", { f: "serif", s: 30, c: RED, a: "middle" });
          tx(p, x + 180, base - need * k - 14, need + "%", { f: "serif", s: 30, a: "middle" });
          cap(p, x + 50, base + 28, "lose", RED, { a: "middle", s: 13 });
          cap(p, x + 180, base + 28, "need", INK, { a: "middle", s: 13 });
        });
        tx(part(g, "recover.3"), 60, 80, "Which recovery is more probable?", { f: "serif", i: 1, s: 30 });
        return g;
      },
      // Step 3: the target above, the stop below; gain over loss is the R-Value.
      target: () => {
        const g = scene("Step 3, the target: a clear, measurable upside target; with the stop it gives the R-Value; skip the trade if the gain does not justify the risk");
        stepHead(g, 3, "the target", "target");
        const ey = 330, ty = 170, sy = 410;
        const a = part(g, "target.1");
        dot(a, 140, ey, 11, INK); cap(a, 140, ey + 30, "entry", INK, { a: "middle", s: 12 });
        ln(a, 152, ey, 556, ey, INK, 1.2, { "stroke-dasharray": "3 5" });
        ln(a, 160, ty, 620, ty, INK, 3); cap(a, 160, ty - 12, "target: clear, measurable", INK, { s: 13 });
        const b = part(g, "target.3");
        ln(b, 160, sy, 620, sy, RED, 3, { "stroke-dasharray": "10 6" }); cap(b, 160, sy + 26, "stop", RED, { s: 13 });
        rect(b, 560, ty, 40, ey - ty, INK); rect(b, 560, ey, 40, sy - ey, RED);
        tx(b, 680, 250, "gain", { f: "serif", s: 30 }); ln(b, 680, 268, 800, 268, INK, 2); tx(b, 680, 302, "loss", { f: "serif", s: 30, c: RED });
        tx(b, 820, 286, "= R", { f: "serif", s: 30 });
        tx(part(g, "target.4"), 680, 420, "not worth it? skip", { f: "serif", i: 1, s: 26, c: RED });
        return g;
      },
      // Pause and place (Av, 20 Oct): the boards the student places on,
      // before the scene draws the answer. The video adds the line to drag.
      stopPlace: () => {
        const g = scene("Place the stop: a long trade from entry; drag the stop line to its side of entry");
        stepHead(g, 2, "the stop", "x");
        dot(g, 140, 330, 11, INK); cap(g, 140, 360, "entry, long", INK, { a: "middle", s: 12 });
        ln(g, 152, 330, 900, 330, INK, 1.2, { "stroke-dasharray": "3 5" });
        return g;
      },
      targetPlace: () => {
        const g = scene("Place the target: entry and stop are set; drag the target line so the gain is worth the risk");
        stepHead(g, 3, "the target", "x");
        dot(g, 140, 330, 11, INK); cap(g, 140, 360, "entry", INK, { a: "middle", s: 12 });
        ln(g, 152, 330, 620, 330, INK, 1.2, { "stroke-dasharray": "3 5" });
        ln(g, 160, 410, 620, 410, RED, 3, { "stroke-dasharray": "10 6" }); cap(g, 160, 436, "stop", RED, { s: 13 });
        rect(g, 560, 330, 40, 80, RED);
        return g;
      },
      // Step 4: the window your capital is at risk; the 3-day time stop.
      window: () => {
        const g = scene("Step 4, the timeframe: how long your capital is at risk, not how long to profit; a three day time stop");
        stepHead(g, 4, "the timeframe", "window");
        const y = 330, d = k => 80 + k * 52;
        const a = part(g, "window.1");
        ln(a, 80, y, 880, y, INK, 1.4);
        for (let k = 0; k <= 15; k++) ln(a, d(k), y - 6, d(k), y + 6, INK, 1.2);
        cap(a, 80, y + 34, "days", MID, { s: 12 });
        tx(a, 80, 190, "not how long until profit", { f: "serif", i: 1, s: 24, c: MID });
        strike(g, 74, 360, 182, "window.2", .4);
        const b = part(g, "window.2");
        rect(b, d(0), y - 70, d(14) - d(0), 40, BAND);
        tx(b, (d(0) + d(14)) / 2, y - 42, "your capital at risk", { f: "serif", s: 22, a: "middle" });
        const c = part(g, "window.3");
        ln(c, d(3), y - 90, d(3), y + 70, RED, 4);
        cap(c, d(3), y + 96, "3 days", RED, { a: "middle", s: 14 });
        tx(part(g, "window.4"), d(3) + 20, y + 150, "not working? close it", { f: "serif", i: 1, s: 26, c: RED });
        return g;
      },
      // Double the timeframe; options lose value with time.
      double: () => {
        const g = scene("Double the timeframe: an average trade of about two weeks means options of at least thirty days; options lose value as time passes");
        const a = part(g, "double.0");
        rect(a, 60, 110, 220, 50, MID); cap(a, 296, 142, "your thesis timeframe", MID, { s: 13 });
        rect(a, 60, 180, 440, 50, RED); tx(a, 520, 218, "DOUBLE IT", { f: "serif", s: 34, c: RED });
        const b = part(g, "double.1");
        cap(b, 60, 100, "about two weeks", INK, { s: 13 });
        cap(b, 60, 260, "the shortest option: thirty days", INK, { s: 13 });
        const c = part(g, "double.2");
        ln(c, 520, 470, 900, 470, INK, 1.2); ln(c, 520, 300, 520, 470, INK, 1.2);
        path(c, "M520 310 C 680 316 800 360 890 462", { stroke: RED, "stroke-width": 4 });
        cap(c, 530, 296, "option value", RED, { s: 12 });
        cap(c, 900, 496, "time", MID, { a: "end", s: 12 });
        const d = part(g, "double.3");
        ln(d, 60, 380, 440, 380, INK, 4); cap(d, 60, 410, "a stock: no time decay", INK, { s: 12 });
        return g;
      },
      // Step 5: binary events inside the timeframe; too much risk, no trade.
      events: () => {
        const g = scene("Step 5, binary events inside the timeframe: earnings, news and social media, macro data, FOMC, options expiration, holidays");
        stepHead(g, 5, "binary events", "events");
        const y = 300;
        ln(part(g, "events.0"), 60, y, 900, y, INK, 2);
        [["earnings", 160, 1], ["news, social", 330, 2], ["macro data", 500, 3], ["FOMC · OPEX · holidays", 700, 4]].forEach(([w, x, n]) => {
          const p = part(g, "events." + n), last = n === 4;
          dot(p, x, y, 16, RED);
          cap(p, last ? x - 6 : x, last ? y + 44 : y - 34, w, INK, { a: last ? "end" : "middle", s: 12 });
        });
        const c = part(g, "events.5");
        path(c, `M700 ${y} C 760 ${y} 780 ${y - 80} 860 ${y - 90}`, { stroke: INK, "stroke-width": 2.4 });
        path(c, `M700 ${y} C 760 ${y} 780 ${y + 80} 860 ${y + 90}`, { stroke: INK, "stroke-width": 2.4 });
        tx(c, 886, y - 80, "?", { f: "serif", i: 1, s: 30, a: "middle" }); tx(c, 886, y + 100, "?", { f: "serif", i: 1, s: 30, a: "middle" });
        tx(c, 60, 430, "the outcome cannot be known; the risk can be measured", { f: "serif", i: 1, s: 24 });
        cap(part(g, "events.6"), 60, 490, "too much risk: no trade", RED, { s: 15 });
        return g;
      },
      // Step 6: in trend with the indexes, or a good reason.
      trend: () => {
        const g = scene("Step 6, index trends: long while SPY is strong is in trend; short while SPY rallies needs a good reason");
        stepHead(g, 6, "index trends", "trend");
        const a = part(g, "trend.1");
        s("polyline", { points: "60,420 160,400 260,390 360,350 460,340 560,300 660,280 760,240 900,200", fill: "none", stroke: MID, "stroke-width": 3, "stroke-linejoin": "round" }, a);
        cap(a, 900, 186, "spy", MID, { a: "end", s: 14 });
        const b = part(g, "trend.2");
        ln(b, 300, 470, 300, 220, INK, 8); s("polygon", { points: "282,226 300,192 318,226", fill: INK }, b);
        cap(b, 330, 230, "long", INK, { s: 14 });
        tx(part(g, "trend.3"), 330, 270, "in trend: great", { f: "serif", i: 1, s: 24 });
        const c = part(g, "trend.4");
        ln(c, 640, 180, 640, 420, RED, 8); s("polygon", { points: "622,414 640,448 658,414", fill: RED }, c);
        cap(c, 670, 400, "short", RED, { s: 14 });
        tx(part(g, "trend.5"), 670, 440, "a good reason?", { f: "serif", i: 1, s: 24, c: RED });
        cap(part(g, "trend.6"), 60, 500, "trade in trend with the indexes", INK, { s: 15 });
        return g;
      },
      // The thinking moves from wanting and knowing to data points.
      shift: () => {
        const g = scene("Your thinking moves away from what you want and what you just know will happen, to data points");
        cap(part(g, "shift.0"), 60, 90, "your thinking has moved", MID, { s: 14 });
        const a = part(g, "shift.1");
        ["what you want to happen", "what you think will happen", "what you “just know”"].forEach((w, k) => {
          tx(a, 60, 190 + k * 80, w, { f: "serif", i: 1, s: 30, c: MID });
          strike(g, 54, 66 + w.length * 12.2, 180 + k * 80, "shift.1", .6 + k * .3);
        });
        const b = part(g, "shift.1", 1.6);
        ln(b, 470, 270, 580, 270, INK, 3); s("polygon", { points: "576,260 596,270 576,280", fill: INK }, b);
        rect(b, 610, 180, 290, 180, INK);
        tx(b, 755, 282, "data points", { f: "serif", s: 40, c: BG, a: "middle" });
        return g;
      },
    };

    // ------------------------------------------------ Chapters 2 to 4 scenes
    // Same method as Chapter 1: one plate per idea of the script
    // (tools/content_scripts.py), parts timed to its sentences.
    const serif = (p, x, y, str, size, o = {}) => tx(p, x, y, str, { f: "serif", s: size, ...o });
    const box = (p, x, y, w, h, fill, label, o = {}) => {
      rect(p, x, y, w, h, fill, o.r ? { rx: o.r } : {});
      const ls = [].concat(label), lh = (o.s || 26) * 1.2, c = o.c || (fill === BAND || fill === "#fff" ? INK : fill === RED ? "#fff" : BG);
      ls.forEach((l, i) => serif(p, x + w / 2, y + h / 2 + (o.s || 26) * .34 + (i - (ls.length - 1) / 2) * lh, l, o.s || 26, { a: "middle", c, i: o.i }));
    };
    // Words struck through as the voice reaches them.
    const struck = (g, p, x, y, str, size, a, delay = .4, o = {}) => {
      serif(p, x, y, str, size, { c: MID, ...o });
      const w = str.length * size * .4, x0 = o.a === "middle" ? x - w / 2 : x;
      return strike(g, x0 - 4, x0 + w + 4, y - size * .25, a, delay);
    };
    const arrow = (p, x1, y1, x2, y2, c = INK, w = 3) => {
      ln(p, x1, y1, x2, y2, c, w);
      const a = Math.atan2(y2 - y1, x2 - x1), L = 14;
      s("polygon", { points: `${x2 + Math.cos(a) * 4},${y2 + Math.sin(a) * 4} ${x2 - L * Math.cos(a - .45)},${y2 - L * Math.sin(a - .45)} ${x2 - L * Math.cos(a + .45)},${y2 - L * Math.sin(a + .45)}`, fill: c }, p);
    };
    const poly = (p, pts, c = INK, w = 3, o = {}) => s("polyline", { points: pts.map(q => q.join(",")).join(" "), fill: "none", stroke: c, "stroke-width": w, "stroke-linejoin": "round", "stroke-linecap": "round", ...o }, p);
    // A candle: open, high, low, close in screen y (smaller is higher).
    const cdl = (p, x, o, hi, lo, c, w = 18, col) => {
      const [body, edge] = col ? [col, col] : c < o ? CANDLE.up : CANDLE.dn;
      ln(p, x, hi, x, lo, edge, 1.4);
      rect(p, x - w / 2, Math.min(o, c), w, Math.max(2, Math.abs(c - o)), body, { stroke: edge, "stroke-width": 1.4 });
    };
    // A run of candles from a list of closes; each opens at the last close.
    const run = (p, closes, x0, dx, o = {}) => closes.forEach((c, k) => {
      const op = k ? closes[k - 1] : c + 8, hi = Math.min(op, c) - (o.wick || 10) - (k * 7 % 9), lo = Math.max(op, c) + (o.wick || 10) + (k * 5 % 8);
      cdl(p, x0 + k * dx, op, hi, lo, c, o.w || dx * .6, o.col);
    });
    const die = (p, x, y, a, n, fill = RED) => {
      rect(p, x, y, a, a, fill, { rx: a * .16 });
      const P = { 1: [[.5, .5]], 3: [[.25, .25], [.5, .5], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.27, .22], [.27, .5], [.27, .78], [.73, .22], [.73, .5], [.73, .78]] }[n];
      P.forEach(([u, v]) => dot(p, x + u * a, y + v * a, a * .08, "#fff"));
    };

    const c2p1 = {
      // Five years of styles, each working only for a while.
      tried: () => {
        const g = scene("Early 1990s: training was one sentence; five years of styles that each worked only for a while");
        cap(part(g, "tried.0"), 60, 70, "early ’90s: the training", MID, { s: 14 });
        serif(part(g, "tried.1"), 60, 130, "“Get on the phone and print some money.”", 36, { i: 1 });
        cap(part(g, "tried.3"), 60, 178, "nobody taught me how to trade", RED, { s: 14 });
        cap(part(g, "tried.4"), 60, 250, "five years: everything", INK, { s: 14 });
        [["CANSLIM"], ["Dogs of", "the Dow"], ["Moving average", "crossovers"], ["Hot tips"], ["Newsletters"]].forEach((l, k) => {
          const x = 60 + k * 172, p = part(g, "tried." + (k + 5));
          box(p, x, 270, 156, 110, INK, l, { s: 22 });
          const q = part(g, "tried.10", .2 + k * .25);
          poly(q, [[x + 8, 450], [x + 50, 410], [x + 90, 400], [x + 120, 440], [x + 148, 470]], RED, 3);
        });
        serif(part(g, "tried.10", 1.6), 480, 518, "sometimes it worked, but only for a while", 24, { i: 1, a: "middle" });
        return g;
      },
      // A phone for every style that stopped working; the sixth would be the last.
      phones: () => {
        const g = scene("Every time a style stopped working, a smashed phone: up to number five; one more and fired");
        cap(part(g, "phones.0"), 60, 90, "every time a style stopped working", MID, { s: 14 });
        const phone = (p, x, dash) => {
          rect(p, x, 150, 110, 170, dash ? "none" : INK, { rx: 12, ...(dash ? { stroke: RED, "stroke-width": 3, "stroke-dasharray": "8 6" } : {}) });
          if (!dash) {
            rect(p, x + 14, 166, 82, 40, BG, { rx: 4 });
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) dot(p, x + 30 + c * 25, 236 + r * 24, 5, BG);
            poly(p, [[x + 20, 150], [x + 46, 200], [x + 34, 236], [x + 70, 280], [x + 62, 320]], RED, 3);
          }
        };
        for (let k = 0; k < 5; k++) {
          const p = part(g, "phones.0", .3 + k * .35);
          phone(p, 60 + k * 140, false);
          cap(part(g, "phones.1", k * .15), 115 + k * 140, 352, "#" + (k + 1), k === 4 ? RED : MID, { a: "middle", s: 15 });
        }
        const six = part(g, "phones.2");
        phone(six, 790, true);
        cap(six, 845, 352, "one more", RED, { a: "middle", s: 15 });
        serif(six, 845, 420, "and out", 30, { a: "middle", c: RED, i: 1 });
        serif(part(g, "phones.1"), 60, 440, "up to number five", 30, { i: 1 });
        return g;
      },
      // The mentor next door: options, price, and the one rule.
      mentor: () => {
        const g = scene("The mentor in the office next door taught options, reading price and the one rule: PROTECT CAPITAL; no coin, no play");
        const a = part(g, "mentor.0");
        rect(a, 60, 140, 150, 250, BAND); cap(a, 135, 420, "me", MID, { a: "middle", s: 14 });
        dot(a, 190, 270, 6, MID);
        const b = part(g, "mentor.1");
        rect(b, 230, 140, 150, 250, INK); dot(b, 360, 270, 6, BG);
        cap(b, 305, 420, "next door: my mentor", INK, { a: "middle", s: 14 });
        ["options", "reading price", "the one rule"].forEach((w, k) => serif(part(g, "mentor.2", k * .5), 470, 170 + k * 46, w, 30, { c: k === 2 ? RED : INK }));
        const c = part(g, "mentor.3");
        box(c, 470, 300, 430, 86, RED, "PROTECT CAPITAL", { s: 32 });
        cap(c, 470, 410, "my first job, every trade, however good it looks", INK, { s: 13 });
        const d = part(g, "mentor.4");
        s("circle", { cx: 494, cy: 470, r: 22, fill: "none", stroke: INK, "stroke-width": 3 }, d);
        serif(d, 494, 479, "$", 24, { a: "middle" });
        serif(d, 532, 480, "no coin, no play", 28, { i: 1 });
        return g;
      },
      // Five rules on one foundation; not tips.
      rules: () => {
        const g = scene("Five Core Trading Rules: what, how and when I trade; not tips, the foundation of every trade decision");
        cap(part(g, "rules.0"), 60, 100, "my core trading rules", INK, { s: 14 });
        for (let k = 0; k < 5; k++) box(part(g, "rules.1", k * .2), 60 + k * 172, 130, 156, 150, INK, String(k + 1), { s: 64 });
        serif(part(g, "rules.2"), 480, 336, "what I trade · how I trade · when I trade", 28, { a: "middle" });
        struck(g, part(g, "rules.3"), 760, 100, "tips", 34, "rules.3");
        const f = part(g, "rules.4");
        rect(f, 60, 380, 844, 90, RED);
        cap(f, 482, 418, "the foundation", "#fff", { a: "middle", s: 14 });
        serif(f, 482, 452, "of every single trade decision", 26, { a: "middle", c: "#fff" });
        return g;
      },
      // Guardrails: off the cliff, in the lane, and faster.
      guardrails: () => {
        const g = scene("Guardrails: they keep me from the cliff, in my lane, focused, calm and under control, and let me go faster");
        const a = part(g, "guardrails.0");
        rect(a, 60, 210, 840, 150, BAND);
        for (let x = 80; x < 900; x += 70) rect(a, x, 282, 36, 6, "#fff");
        [200, 370].forEach(y => { ln(a, 60, y, 900, y, INK, 6); for (let x = 90; x < 900; x += 90) rect(a, x - 4, y - 4, 8, 22, INK); });
        cap(a, 60, 180, "guardrails", INK, { s: 14 });
        const b = part(g, "guardrails.1");
        for (let x = 60; x < 900; x += 26) ln(b, x, 400, x + 22, 470, MID, 1.6);
        cap(b, 60, 500, "the cliff", MID, { s: 13 });
        const c = part(g, "guardrails.2");
        rect(c, 330, 252, 120, 64, RED, { rx: 14 });
        cap(c, 560, 180, "in my lane · focused · calm · under control", RED, { s: 13 });
        const d = part(g, "guardrails.3");
        [258, 284, 310].forEach((y, k) => ln(d, 190 + k * 14, y, 310, y, RED, 3));
        arrow(d, 470, 284, 700, 284, RED, 4);
        serif(d, 720, 296, "faster", 34, { c: RED, i: 1 });
        return g;
      },
      // Before the trade: the risk known, then every action through one question.
      before: () => {
        const g = scene("PROTECT CAPITAL starts before the trade: loss, target and timeframe known; entry, scaling and stops through one question");
        const h = part(g, "before.0");
        serif(h, 60, 92, "Rule #1", 44);
        cap(h, 230, 88, "protect capital", RED, { s: 15 });
        const a = part(g, "before.1");
        rect(a, 60, 150, 470, 190, BAND);
        ln(a, 60, 340, 900, 340, INK, 2);
        ln(a, 530, 130, 530, 360, RED, 3);
        cap(a, 540, 150, "entry", RED, { s: 13 });
        cap(a, 76, 176, "before the trade", INK, { s: 13 });
        serif(part(g, "before.2"), 76, 228, "you know what you are risking", 26, { i: 1 });
        ["loss", "target", "timeframe"].forEach((w, k) => box(part(g, "before.3", k * .3), 76 + k * 148, 260, 136, 56, INK, w, { s: 22 }));
        const d = part(g, "before.4");
        ["entry", "scaling", "stops"].forEach((w, k) => { serif(d, 580 + k * 112, 390, w, 24); arrow(d, 610 + k * 112, 402, 700, 452, MID, 2); });
        box(d, 560, 456, 300, 56, RED, "one question", { s: 24 });
        return g;
      },
      // The question, asked of every action.
      question: () => {
        const g = scene("Does this action PROTECT CAPITAL? Risk too high, no trade; size to the risk; respect the stop; scale for profits; stick to the plan");
        serif(part(g, "question.0"), 480, 100, "Does this action PROTECT CAPITAL?", 40, { a: "middle" });
        ["risk too high: I do not trade", "I size to the risk", "I respect my stop", "I scale for profits", "I stick to my plan"].forEach((w, k) => {
          const p = part(g, "question." + (k + 1)), y = 170 + k * 58;
          rect(p, 220, y, 30, 30, INK); tick(p, 234, y + 15, BG);
          serif(p, 270, y + 24, w, 28);
        });
        const c = part(g, "question.6");
        ln(c, 196, 168, 196, 432, RED, 4);
        cap(c, 220, 486, "every one: protecting capital", RED, { s: 15 });
        return g;
      },
      // Capital is the ticket; paper does not teach; thirty days, then two contracts, any account.
      ticket: () => {
        const g = scene("Capital is your ticket to the game; paper trading lessons do not stick; thirty days without trading, then two contracts, whatever the account");
        const a = part(g, "ticket.0");
        rect(a, 60, 110, 380, 170, RED);
        [195].forEach(y => { dot(a, 60, y, 22, BG); dot(a, 440, y, 22, BG); });
        ln(a, 110, 130, 110, 260, "#fff", 1.5, { "stroke-dasharray": "4 5" });
        tx(a, 270, 196, "CAPITAL", { s: 40, w: 700, c: "#fff", a: "middle" });
        cap(a, 270, 232, "your ticket to the game", "#fff", { a: "middle", s: 13 });
        const b = part(g, "ticket.1");
        rect(b, 500, 100, 150, 190, "#fff", { stroke: MID, "stroke-width": 1.5 });
        for (let k = 0; k < 6; k++) ln(b, 520, 140 + k * 24, 630, 140 + k * 24, BAND, 3);
        cap(b, 680, 130, "paper", MID, { s: 14 });
        const c = part(g, "ticket.2");
        ln(c, 490, 92, 660, 298, RED, 4); ln(c, 660, 92, 490, 298, RED, 4);
        cap(c, 680, 160, "the lessons don’t stick", RED, { s: 13 });
        const d = part(g, "ticket.3");
        rect(d, 60, 340, 300, 60, BAND); cap(d, 210, 376, "30 days: no trades", INK, { a: "middle", s: 13 });
        rect(d, 360, 340, 540, 60, INK); cap(d, 630, 376, "then two contracts", BG, { a: "middle", s: 13 });
        const e = part(g, "ticket.4");
        tx(e, 60, 470, "$20,000", { f: "mono", s: 26 });
        serif(e, 220, 470, "or hundreds of millions", 26, { i: 1 });
        cap(e, 900, 466, "same rule", RED, { a: "end", s: 15 });
        return g;
      },
      // Not preserving it: not trading, gambling.
      gamble: () => {
        const g = scene("If you are not actively working to preserve capital, you are not trading; you are gambling");
        const a = part(g, "gamble.0");
        cap(a, 60, 150, "not actively preserving it", MID, { s: 14 });
        struck(g, a, 60, 270, "trading", 84, "gamble.0", 1.4);
        const b = part(g, "gamble.1");
        die(b, 560, 160, 110, 5); die(b, 700, 220, 110, 3, INK);
        serif(b, 560, 440, "gambling", 84, { c: RED });
        return g;
      },
    };

    const c2p2 = {
      // Odds in your favor, or no trade.
      odds: () => {
        const g = scene("Put the odds in your favor or do not take the trade");
        const row = (y, label, frac, col, out, fill, d) => {
          const p = part(g, "odds.0", d);
          cap(p, 60, y - 16, label, MID, { s: 13 });
          rect(p, 60, y, 520, 64, BAND); rect(p, 60, y, 520 * frac, 64, col);
          arrow(p, 600, y + 32, 660, y + 32, INK, 3);
          box(p, 680, y, 220, 64, fill, out, { s: 24 });
        };
        row(150, "odds in your favor", .7, RED, "take the trade", INK, .3);
        row(330, "odds not in your favor", .35, MID, "do not take it", BAND, 1.6);
        return g;
      },
      // "High probability" is a gut feeling.
      gut: () => {
        const g = scene("Traders say high probability of success; in reality it is their own gut feeling");
        cap(part(g, "gut.0"), 60, 90, "I hear it all the time", MID, { s: 14 });
        const a = part(g, "gut.1");
        rect(a, 60, 120, 560, 110, BAND, { rx: 18 });
        s("polygon", { points: "140,230 170,230 120,268", fill: BAND }, a);
        serif(a, 340, 188, "“a high probability of success”", 32, { a: "middle", i: 1 });
        serif(part(g, "gut.2"), 680, 200, "No.", 84, { c: RED });
        const c = part(g, "gut.3");
        arrow(c, 340, 250, 340, 320, MID, 2);
        dot(c, 340, 392, 64, INK);
        serif(c, 340, 400, "gut", 30, { a: "middle", c: BG });
        cap(c, 430, 398, "their own gut feeling", INK, { s: 14 });
        serif(part(g, "gut.4"), 680, 410, "So dumb.", 40, { i: 1 });
        return g;
      },
      // Three questions, vague answers, guessing.
      three: () => {
        const g = scene("Three questions: target, stop, timeframe; vague answers; not a trader, someone guessing with real money");
        cap(part(g, "three.0"), 60, 76, "three questions", INK, { s: 14 });
        ["target?", "stop?", "timeframe?"].forEach((w, k) => box(part(g, "three." + (k + 1)), 60 + k * 292, 96, 260, 100, INK, w, { s: 32 }));
        cap(part(g, "three.4"), 60, 250, "the answers: vague", MID, { s: 14 });
        ["“own it forever”", "“it’s going up”", "“never sell”"].forEach((w, k) => serif(part(g, "three." + (k + 5)), 190 + k * 292, 300, w, 26, { a: "middle", i: 1, c: MID }));
        struck(g, part(g, "three.8"), 60, 440, "a trader", 56, "three.8");
        serif(part(g, "three.9"), 380, 440, "guessing with real money", 44, { c: RED });
        return g;
      },
      // The pros measure probability over time first, then total return.
      pros: () => {
        const g = scene("The pros measure the probability of success over a period of time first, then total return; probability, not opinion");
        cap(part(g, "pros.0"), 60, 80, "the pros on wall street", MID, { s: 14 });
        const a = part(g, "pros.1");
        serif(a, 60, 160, "probability", 52);
        struck(g, a, 400, 160, "opinion", 52, "pros.1", .8);
        const b = part(g, "pros.2");
        cap(b, 60, 240, "not first", MID, { s: 13 });
        struck(g, b, 60, 300, "absolute return", 36, "pros.2", .5);
        const c = part(g, "pros.3");
        cap(c, 500, 240, "first", RED, { s: 13 });
        box(c, 500, 260, 400, 90, INK, ["probability of success", "over a period of time"], { s: 24 });
        cap(c, 500, 386, "then", INK, { s: 13 });
        box(c, 500, 400, 400, 70, BAND, "total return", { s: 26 });
        return g;
      },
      // A .300 hitter; two of anything is variance; big samples only.
      hitter: () => {
        const g = scene("A .300 hitter fails seven times out of ten and is great; two losses or two wins are variance; trust big sample sizes only");
        cap(part(g, "hitter.0"), 60, 76, "not every trade right", MID, { s: 14 });
        const hits = [1, 4, 8];
        for (let k = 0; k < 10; k++) {
          const p = part(g, "hitter.1", k * .12), hit = hits.includes(k);
          dot(p, 90 + k * 64, 150, 24, hit ? RED : MID);
        }
        serif(part(g, "hitter.1", 1.3), 740, 162, ".300", 44);
        cap(part(g, "hitter.2"), 60, 214, "fails 7 of 10, and great", INK, { s: 13 });
        const a = part(g, "hitter.3");
        [0, 1].forEach(k => rect(a, 60 + k * 56, 270, 44, 44, MID));
        struck(g, a, 60, 362, "system broken", 26, "hitter.3", .6);
        const b = part(g, "hitter.4");
        [0, 1].forEach(k => rect(b, 320 + k * 56, 270, 44, 44, INK));
        struck(g, b, 320, 362, "genius", 26, "hitter.4", .6);
        serif(part(g, "hitter.5"), 60, 450, "That is variance.", 34, { i: 1 });
        const c = part(g, "hitter.6");
        for (let r = 0; r < 8; r++) for (let k = 0; k < 12; k++) rect(c, 580 + k * 26, 250 + r * 26, 20, 20, (r * 12 + k) % 10 < 3 ? RED : (r * 7 + k * 3) % 4 ? MID : INK);
        cap(c, 580, 480, "big samples only", RED, { s: 14 });
        return g;
      },
      // Tier 1: the math decides.
      tier1: () => {
        const g = scene("Two layers: Tier 1 is the math, price discovery levels, R-Value, absolute gain and loss; if the numbers fail, no trade");
        cap(part(g, "tier1.0"), 60, 80, "two layers", MID, { s: 14 });
        const a = part(g, "tier1.1");
        rect(a, 60, 340, 840, 150, INK);
        serif(a, 90, 400, "Tier 1: the math", 36, { c: BG });
        cap(part(g, "tier1.2"), 90, 450, "price discovery levels · R-Value · absolute gain and loss", BG, { s: 13 });
        const c = part(g, "tier1.3");
        box(c, 60, 140, 360, 100, BAND, "the numbers don’t work", { s: 26 });
        arrow(c, 440, 190, 520, 190, INK, 3);
        box(c, 540, 140, 360, 100, RED, "no trade, period", { s: 30 });
        return g;
      },
      // Tier 2: the weather report over the foundation.
      tier2: () => {
        const g = scene("Tier 2 is the weather report: seasonality, institutional buying, broader momentum; a headwind does not cancel the trip");
        const a = part(g, "tier2.0");
        rect(a, 60, 400, 840, 90, INK);
        serif(a, 90, 455, "Tier 1: the math decides", 28, { c: BG });
        cap(a, 60, 80, "tier 2: the weather report", INK, { s: 14 });
        ["seasonality", "institutional buying", "broader momentum"].forEach((w, k) => {
          const p = part(g, "tier2." + (k + 1));
          box(p, 60 + k * 290, 110, 260, 70, BAND, w, { s: 24, r: 35 });
          [0, 1].forEach(j => arrow(p, 150 + k * 290 + j * 60, 200, 120 + k * 290 + j * 60, 236, MID, 2));
        });
        const d = part(g, "tier2.4");
        arrow(d, 60, 320, 880, 320, RED, 5);
        cap(d, 60, 296, "the trip goes on", RED, { s: 13 });
        serif(d, 900, 372, "pack accordingly", 28, { i: 1, a: "end" });
        return g;
      },
    };

    const c2p3 = {
      // Enter after the train leaves the station, not before.
      train: () => {
        const g = scene("Catching momentum: enter after price confirms it is moving your way, not before; wait for the train to leave the station");
        const a = part(g, "train.0");
        cap(a, 60, 80, "rule #3: catching momentum", INK, { s: 14 });
        ln(a, 60, 380, 900, 380, INK, 3);
        rect(a, 60, 386, 260, 26, BAND); cap(a, 76, 440, "the station", MID, { s: 13 });
        const b = part(g, "train.1");
        [0, 1, 2].forEach(k => rect(b, 520 + k * 120, 290, 110, 80, RED, { rx: 8 }));
        arrow(b, 870, 250, 920, 250, RED, 4);
        cap(b, 520, 270, "confirmed: moving your way", RED, { s: 13 });
        const c = part(g, "train.2");
        [0, 1].forEach(k => rect(c, 80 + k * 120, 290, 110, 80, "none", { rx: 8, stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 5" }));
        struck(g, c, 80, 260, "before", 28, "train.2");
        serif(part(g, "train.3"), 480, 500, "wait for the train to actually leave the station", 28, { i: 1, a: "middle" });
        return g;
      },
      // Calling the bottom before it prints; no prizes.
      early: () => {
        const g = scene("Being early: calling the bottom before price has printed one; there is no contest with prizes");
        const a = part(g, "early.0");
        poly(a, [[60, 120], [140, 170], [210, 160], [290, 260], [360, 300], [430, 400], [500, 380], [570, 330], [640, 280], [720, 230], [800, 180]], INK, 3);
        cap(a, 60, 90, "passionate about being early", MID, { s: 14 });
        const b = part(g, "early.1");
        dot(b, 290, 260, 14, RED);
        arrow(b, 220, 330, 280, 272, RED, 3);
        cap(b, 80, 352, "“the bottom”", RED, { s: 14 });
        dot(b, 430, 400, 8, INK); cap(b, 444, 440, "the actual bottom", MID, { s: 12 });
        const c = part(g, "early.2");
        path(c, "M760 300 h100 v30 a50 50 0 0 1 -100 0 Z", { fill: BAND });
        rect(c, 800, 380, 20, 40, BAND); rect(c, 776, 420, 68, 14, BAND);
        ln(c, 740, 290, 880, 440, RED, 4);
        cap(c, 810, 470, "no prizes", RED, { a: "middle", s: 14 });
        return g;
      },
      // Momentum: price and volume; more buyers than sellers; the slot machine.
      buyers: () => {
        const g = scene("Momentum is price movement plus volume; more buyers than sellers moves price; traders who do not wait pull the slot machine handle");
        serif(part(g, "buyers.0"), 60, 110, "momentum  =  price movement  +  volume", 40);
        const a = part(g, "buyers.1");
        cap(a, 60, 180, "what makes price go up?", MID, { s: 14 });
        const b = part(g, "buyers.2");
        for (let k = 0; k < 14; k++) dot(b, 80 + (k % 7) * 36, 230 + Math.floor(k / 7) * 36, 13, INK);
        for (let k = 0; k < 6; k++) dot(b, 80 + (k % 7) * 36, 330 + Math.floor(k / 7) * 36, 13, MID);
        cap(b, 340, 238, "buyers", INK, { s: 13 }); cap(b, 300, 338, "sellers", MID, { s: 13 });
        arrow(b, 420, 330, 420, 230, GREEN, 5);
        cap(part(g, "buyers.3"), 60, 430, "wait for it to actually happen", INK, { s: 14 });
        const c = part(g, "buyers.4");
        rect(c, 600, 190, 220, 230, INK, { rx: 16 });
        [0, 1, 2].forEach(k => box(c, 622 + k * 66, 240, 50, 70, BG, ["7", "?", "7"][k], { s: 32, c: INK }));
        ln(c, 820, 260, 870, 200, INK, 6); dot(c, 874, 194, 14, RED);
        cap(c, 600, 460, "the slot machine handle", RED, { s: 14 });
        return g;
      },
      // An indicator shows momentum late.
      late: () => {
        const g = scene("Momentum indicators and moving averages show momentum only after it has been happening for a while: late");
        cap(part(g, "late.0"), 60, 80, "looking for momentum in an indicator", MID, { s: 14 });
        const pr = part(g, "late.0", .4);
        poly(pr, [[60, 380], [180, 390], [280, 370], [340, 320], [400, 280], [460, 230], [520, 200], [600, 160], [700, 140], [800, 120], [900, 110]], INK, 3.4);
        cap(pr, 820, 100, "price", INK, { s: 13 });
        const ma = part(g, "late.1");
        poly(ma, [[60, 400], [180, 400], [280, 398], [400, 390], [520, 360], [600, 310], [700, 250], [800, 200], [900, 170]], MID, 3, { "stroke-dasharray": "8 6" });
        cap(ma, 900, 238, "moving average", MID, { s: 13, a: "end" });
        const b = part(g, "late.3");
        ln(b, 330, 450, 600, 450, INK, 1.5); ln(b, 330, 440, 330, 460, INK, 1.5); ln(b, 600, 440, 600, 460, INK, 1.5);
        cap(b, 465, 482, "already happening", INK, { a: "middle", s: 13 });
        const c = part(g, "late.4");
        dot(c, 600, 310, 12, RED); serif(c, 620, 340, "late", 36, { c: RED, i: 1 });
        return g;
      },
      // Indicators are copies of price; use the original.
      copy: () => {
        const g = scene("Every indicator and moving average is made of price: a copy of old data; price is the best representation of all available data");
        cap(part(g, "copy.0"), 60, 80, "what is an indicator made of?", MID, { s: 14 });
        const a = part(g, "copy.1");
        box(a, 60, 140, 300, 200, INK, "price", { s: 54 });
        cap(a, 210, 370, "the original", INK, { a: "middle", s: 13 });
        const b = part(g, "copy.2");
        ["indicator", "moving average"].forEach((w, k) => { arrow(b, 380, 240, 500, 180 + k * 120, MID, 2); box(b, 520, 140 + k * 120, 280, 84, BAND, w, { s: 26, c: MID }); });
        cap(part(g, "copy.3"), 520, 400, "old data, and not pure", MID, { s: 13 });
        cap(part(g, "copy.4"), 820, 300, "the copy", MID, { s: 13 });
        const d = part(g, "copy.5");
        ln(d, 60, 352, 360, 352, RED, 5);
        serif(d, 60, 470, "the best representation of all available data", 30, { i: 1 });
        return g;
      },
      // How the mind works: from momentum to where the machines do business.
      chain: () => {
        const g = scene("Momentum is price and volume; more buyers than sellers; the volume comes from bots and algos, not retail; there is a way to know where they do business");
        cap(part(g, "chain.0"), 60, 70, "how my mind works", MID, { s: 14 });
        box(part(g, "chain.1"), 60, 96, 360, 70, INK, "momentum: price + volume", { s: 24 });
        const b = part(g, "chain.2");
        arrow(b, 430, 131, 490, 131, INK, 3);
        box(b, 500, 96, 400, 70, INK, "more buyers than sellers", { s: 24 });
        cap(part(g, "chain.3"), 60, 220, "where does most of the volume come from?", INK, { s: 14 });
        const r = part(g, "chain.4");
        dot(r, 110, 290, 18, MID); cap(r, 140, 296, "retail?", MID, { s: 14 });
        strike(g, 100, 220, 292, "chain.5");
        const m = part(g, "chain.6");
        box(m, 300, 240, 600, 110, INK, "bots and algos", { s: 40 });
        const w = part(g, "chain.7");
        cap(w, 60, 410, "where do they want to do business?", INK, { s: 14 });
        const y = part(g, "chain.8");
        serif(y, 60, 480, "Yup.", 48, { c: RED });
        serif(y, 190, 478, "where price discovery recently ended", 28, { i: 1 });
        return g;
      },
      // Price at rest, price in motion.
      newton: () => {
        const g = scene("Newton’s whatever law of financial motion: price at rest stays at rest, price in motion stays in motion; the moving one is more likely to move");
        serif(part(g, "newton.0"), 480, 92, "Newton’s whatever law of financial motion", 34, { i: 1, a: "middle" });
        const a = part(g, "newton.1");
        rect(a, 60, 150, 400, 260, BAND);
        poly(a, [[90, 300], [150, 296], [210, 304], [270, 298], [330, 302], [400, 299]], MID, 3);
        cap(a, 260, 444, "price at rest", MID, { a: "middle", s: 14 });
        const b = part(g, "newton.2");
        rect(b, 500, 150, 400, 260, BAND);
        poly(b, [[530, 370], [600, 340], [660, 300], [720, 270], [790, 220], [850, 190]], INK, 3.4);
        arrow(b, 850, 190, 880, 172, INK, 3.4);
        cap(b, 700, 444, "price in motion", INK, { a: "middle", s: 14 });
        serif(part(g, "newton.3"), 480, 296, "?", 60, { a: "middle", c: MID });
        const c = part(g, "newton.4");
        rect(c, 492, 142, 416, 276, "none", { stroke: RED, "stroke-width": 5 });
        cap(c, 700, 490, "the one already moving", RED, { a: "middle", s: 15 });
        return g;
      },
    };

    const c2p4 = {
      // Price discovery ends where the wicks end: data inside, none beyond.
      edge: () => {
        const g = scene("Price discovery ends at the line between price data and none: on a Daily Chart the high and low of the day, where the wicks end");
        cap(part(g, "edge.0"), 60, 70, "rule #4: price discovery", INK, { s: 14 });
        const a = part(g, "edge.2");
        rect(a, 60, 150, 840, 270, BAND);
        cap(a, 420, 290, "price data", INK, { s: 14 });
        cap(a, 420, 120, "no price data", MID, { s: 14 });
        cap(a, 420, 460, "no price data", MID, { s: 14 });
        const b = part(g, "edge.3");
        ln(b, 60, 150, 900, 150, INK, 1.6, { "stroke-dasharray": "6 5" }); ln(b, 60, 420, 900, 420, INK, 1.6, { "stroke-dasharray": "6 5" });
        cap(b, 900, 142, "high of the day", INK, { a: "end", s: 13 }); cap(b, 900, 444, "low of the day", INK, { a: "end", s: 13 });
        const c = part(g, "edge.2", .3);
        ln(c, 300, 150, 300, 420, CANDLE.up[1], 2); rect(c, 270, 220, 60, 130, CANDLE.up[0], { stroke: CANDLE.up[1], "stroke-width": 2 });
        const d = part(g, "edge.4");
        [150, 420].forEach(y => { dot(d, 300, y, 9, RED); });
        cap(d, 320, 196, "where the wicks end", RED, { s: 13 });
        return g;
      },
      // The machines' language: 1s where there is data, 0s beyond.
      binary: () => {
        const g = scene("Bots and algos do not do gray areas: 1s where price discovery has happened, 0s past it; attention goes to the edge");
        cap(part(g, "binary.1"), 60, 70, "bots and algos: no gray areas", MID, { s: 14 });
        serif(part(g, "binary.2"), 900, 76, "1s and 0s", 40, { a: "end" });
        const z = part(g, "binary.5"), o = part(g, "binary.3");
        for (let r = 0; r < 4; r++) for (let k = 0; k < 20; k++) tx(z, 80 + k * 42, 130 + r * 34, "0", { f: "mono", s: 22, c: MID });
        for (let r = 0; r < 5; r++) for (let k = 0; k < 20; k++) tx(o, 80 + k * 42, 320 + r * 34, "1", { f: "mono", s: 22, c: INK, w: 700 });
        cap(part(g, "binary.6"), 60, 108, "past it: no data", MID, { s: 12 });
        cap(part(g, "binary.4"), 60, 500, "price discovery: data", INK, { s: 12 });
        const e = part(g, "binary.7");
        ln(e, 60, 270, 900, 270, RED, 5);
        cap(e, 900, 260, "where the computers look", RED, { a: "end", s: 13 });
        return g;
      },
      // The final score of the day; the edges, not the middle.
      score: () => {
        const g = scene("A price discovery level is the final score of the game for that day; attention goes to the edges, not the middle");
        const a = part(g, "score.0");
        rect(a, 60, 110, 380, 300, INK, { rx: 10 });
        cap(a, 250, 160, "final score", BG, { a: "middle", s: 15 });
        [["high", 230], ["low", 350]].forEach(([w, y]) => { cap(a, 100, y + 5, w, MID, { s: 14 }); ln(a, 170, y, 400, y, BG, 2); });
        ln(a, 300, 230, 300, 350, BG, 3); rect(a, 284, 262, 32, 58, BG);
        cap(part(g, "score.1"), 500, 110, "where price discovery stopped, most recently", MID, { s: 13 });
        const b = part(g, "score.2");
        rect(b, 620, 150, 80, 300, BAND);
        rect(b, 620, 150, 80, 30, RED); rect(b, 620, 420, 80, 30, RED);
        cap(b, 720, 170, "edge", RED, { s: 14 }); cap(b, 720, 440, "edge", RED, { s: 14 });
        const c = part(g, "score.3");
        struck(g, c, 720, 306, "the middle", 26, "score.3");
        serif(part(g, "score.4"), 720, 520, "the edges", 30, { i: 1, c: RED });
        return g;
      },
      // Where price tried and failed: draw a line.
      draw: () => {
        const g = scene("On a Daily Chart, find where price tried to go higher and failed; draw a line at that level; the playing field levels");
        const a = part(g, "draw.0");
        cap(a, 60, 70, "a daily chart", MID, { s: 14 });
        [[420, 212, 430, 380], [380, 212, 390, 330], [330, 212, 340, 280], [280, 212, 300, 240], [240, 210, 300, 290], [290, 230, 330, 320], [320, 250, 350, 270],
         [270, 212, 290, 236], [236, 211, 320, 300], [300, 260, 340, 320], [320, 280, 360, 290], [290, 250, 320, 260]]
          .forEach(([o, hi, lo, c], k) => cdl(a, 110 + k * 64, o, hi, lo, c, 30));
        const b = part(g, "draw.1");
        [[350, 212], [622, 212]].forEach(([x, y]) => { arrow(b, x - 40, y - 80, x - 4, y - 8, RED, 2.5); });
        cap(b, 240, 120, "tried higher, failed", RED, { s: 13 });
        const c = part(g, "draw.2");
        ln(c, 60, 210, 900, 210, RED, 3);
        cap(c, 900, 200, "draw a line at this level", RED, { a: "end", s: 13 });
        const d = part(g, "draw.4");
        cap(d, 820, 150, "the other side:", MID, { a: "end", s: 13 });
        serif(d, 900, 150, "?", 40, { a: "end", c: MID });
        cap(part(g, "draw.5"), 60, 500, "the playing field, levelled", INK, { s: 14 });
        return g;
      },
      // Not support and resistance; not a promise; one more data point.
      notsr: () => {
        const g = scene("Not support and resistance; finding levels does not mean you never lose; one more data point in your favor, built on math");
        const a = part(g, "notsr.0");
        cap(a, 60, 90, "some people call them", MID, { s: 13 });
        struck(g, a, 60, 150, "support and resistance", 40, "notsr.1");
        const b = part(g, "notsr.2");
        struck(g, b, 60, 260, "you never lose", 40, "notsr.2", .8);
        cap(part(g, "notsr.3"), 60, 300, "don’t be stupid", RED, { s: 14 });
        const c = part(g, "notsr.4");
        for (let k = 0; k < 5; k++) rect(c, 600, 440 - k * 52, 260, 44, k === 4 ? RED : INK);
        cap(c, 730, 216, "one more, in your favor", RED, { a: "middle", s: 13 });
        serif(c, 60, 440, "math, not opinion", 36, { i: 1 });
        return g;
      },
      // A poke is not a break; the daily close is the confirmation.
      close: () => {
        const g = scene("A level is not broken by an intraday poke at eleven in the morning; a daily close beyond it is the only confirmation");
        cap(part(g, "close.0"), 60, 70, "the part most people skip", MID, { s: 14 });
        const L = 230, a = part(g, "close.1");
        ln(g, 60, L, 900, L, INK, 2.4);
        cap(g, 60, L - 12, "the level", INK, { s: 13 });
        cdl(a, 260, 360, 170, 390, 300, 50);
        cap(a, 300, 166, "eleven in the morning: a poke", MID, { s: 13 });
        struck(g, a, 190, 450, "broken", 30, "close.3", .6);
        const b = part(g, "close.2");
        cdl(b, 640, 300, 150, 320, 190, 50);
        cap(b, 680, 196, "daily close", INK, { s: 13 });
        const c = part(g, "close.3");
        tick(c, 640, 430, RED);
        serif(c, 670, 440, "confirmed", 30, { c: RED, i: 1 });
        return g;
      },
      // Pause and place (Av, 20 Oct): the draw board's candles with no line
      // yet, and the close board's two candles with no labels.
      drawPlace: () => {
        const g = scene("Place the level: a daily chart; drag the line to where price tried to go higher and failed");
        cap(g, 60, 70, "a daily chart", MID, { s: 14 });
        [[420, 212, 430, 380], [380, 212, 390, 330], [330, 212, 340, 280], [280, 212, 300, 240], [240, 210, 300, 290], [290, 230, 330, 320], [320, 250, 350, 270],
         [270, 212, 290, 236], [236, 211, 320, 300], [300, 260, 340, 320], [320, 280, 360, 290], [290, 250, 320, 260]]
          .forEach(([o, hi, lo, c], k) => cdl(g, 110 + k * 64, o, hi, lo, c, 30));
        return g;
      },
      closePlace: () => {
        const g = scene("Tap the candle that confirms the break of the level");
        ln(g, 60, 230, 900, 230, INK, 2.4);
        cap(g, 60, 218, "the level", INK, { s: 13 });
        cdl(g, 260, 360, 170, 390, 300, 50); cap(g, 260, 430, "A", INK, { a: "middle", s: 16 });
        cdl(g, 640, 300, 150, 320, 190, 50); cap(g, 640, 430, "B", INK, { a: "middle", s: 16 });
        return g;
      },
    };

    const c2p5 = {
      // Read from the newest candle back.
      backwards: () => {
        const g = scene("Rule #5: read charts backwards, from the newest candle to the left");
        cap(part(g, "backwards.0"), 60, 70, "rule #5", INK, { s: 14 });
        const a = part(g, "backwards.1");
        run(a, [380, 360, 370, 340, 320, 330, 300, 280, 300, 270, 250, 260, 230, 240, 210], 100, 52, { col: MID });
        cdl(a, 100 + 15 * 52, 210, 180, 230, 190, 30, RED);
        const b = part(g, "backwards.2");
        arrow(b, 860, 440, 120, 440, RED, 5);
        serif(b, 480, 500, "backwards", 34, { i: 1, a: "middle", c: RED });
        serif(part(g, "backwards.4"), 900, 110, "crazy? not for that reason", 22, { i: 1, a: "end", c: MID });
        return g;
      },
      // The whole chart: a pattern, extended, feels more probable than it is.
      whole: () => {
        const g = scene("Looking at the whole chart: the brain hunts a pattern and extends it, so the probability feels higher than it is");
        const a = part(g, "whole.0");
        const pts = []; for (let k = 0; k < 40; k++) pts.push([60 + k * 12, 430 - k * 6 + ((k * 37) % 23) - 11]);
        poly(a, pts, INK, 2.4);
        cap(a, 60, 80, "the whole thing", MID, { s: 14 });
        cap(part(g, "whole.1"), 60, 110, "mistake", RED, { s: 14 });
        const b = part(g, "whole.3");
        poly(b, [[540, 196], [900, 40]], MID, 2.4, { "stroke-dasharray": "6 6" });
        cap(b, 600, 236, "it’ll keep going up", MID, { s: 13 });
        cap(part(g, "whole.2"), 60, 470, "your brain hunts a pattern", INK, { s: 13 });
        cap(part(g, "whole.4"), 600, 262, "for as long as before", MID, { s: 13 });
        const c = part(g, "whole.5");
        rect(c, 700, 330, 70, 150, MID); rect(c, 800, 420, 70, 60, INK);
        cap(c, 735, 506, "feels", MID, { a: "middle", s: 13 }); cap(c, 835, 506, "is", INK, { a: "middle", s: 13 });
        cap(c, 700, 312, "probability", RED, { s: 13 });
        return g;
      },
      // A year ago does not beat the last 60 to 90 days.
      year: () => {
        const g = scene("What price did a year ago does not predict the next move better than the last 60 to 90 days");
        const a = part(g, "year.0");
        rect(a, 60, 150, 620, 240, BAND);
        poly(a, [[80, 360], [200, 320], [300, 280], [400, 240], [520, 220], [660, 200]], MID, 3);
        cap(a, 60, 130, "a year ago", MID, { s: 14 });
        const b = part(g, "year.1");
        rect(b, 700, 150, 200, 240, INK);
        poly(b, [[710, 260], [750, 290], [790, 250], [830, 280], [880, 230]], BG, 3);
        cap(b, 700, 130, "the last 60 to 90 days", INK, { s: 14 });
        const c = part(g, "year.2");
        ln(c, 60, 150, 680, 390, RED, 4);
        serif(c, 60, 470, "Absolutely not.", 44, { c: RED });
        return g;
      },
      // Two months at most, then the newest candle first.
      lookback: () => {
        const g = scene("Two months of lookback at most; if the chart opens too long, close it and reopen; eyes on the newest candle first");
        const a = part(g, "lookback.0");
        run(a, [330, 320, 340, 310, 300, 320, 290, 280, 300, 270], 476, 40);
        rect(a, 440, 150, 460, 280, "none", { stroke: INK, "stroke-width": 3 });
        cap(a, 440, 136, "two months, at most", INK, { s: 14 });
        const b = part(g, "lookback.1");
        rect(b, 60, 150, 840, 280, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "8 6" });
        cap(b, 60, 136, "too long", MID, { s: 14 });
        strike(g, 54, 150, 131, "lookback.1", .8);
        cap(b, 60, 460, "close it and reopen", MID, { s: 13 });
        const c = part(g, "lookback.2");
        s("circle", { cx: 836, cy: 274, r: 34, fill: "none", stroke: RED, "stroke-width": 4 }, c);
        cap(c, 900, 470, "newest candle first", RED, { a: "end", s: 13 });
        cap(part(g, "lookback.3"), 900, 500, "every time", INK, { a: "end", s: 14 });
        return g;
      },
      // 1Up, 2Up, 1Down, 2Down from the newest candle; then only as wide as needed.
      levels: () => {
        const g = scene("Find the 1Up, 2Up, 1Down and 2Down, set levels and alerts, then open the chart only as far back as needed");
        const a = part(g, "levels.0"), L = [["2Up", 120], ["1Up", 200], ["1Down", 360], ["2Down", 440]];
        [[300, 210, 330, 250], [250, 200, 290, 280], [280, 240, 362, 340], [340, 300, 360, 310], [310, 260, 330, 270]].forEach(([o, hi, lo, c], k) => cdl(a, 560 + k * 56, o, hi, lo, c, 28));
        cdl(a, 840, 270, 244, 300, 286, 28, RED);
        L.forEach(([w, y], k) => { ln(a, 120, y, 900, y, k % 3 ? INK : MID, 2); tx(a, 120, y - 8, w, { f: "mono", s: 16, c: k % 3 ? INK : MID }); });
        cap(a, 900, 520, "newest candle", RED, { a: "end", s: 13 });
        const b = part(g, "levels.1");
        L.forEach(([, y]) => path(b, `M884 ${y - 4} q0 -20 12 -20 q12 0 12 20 z`, { fill: RED }));
        cap(b, 60, 520, "levels and alerts set", RED, { s: 13 });
        const c = part(g, "levels.2");
        [[330, 300, 350, 320], [340, 130, 352, 150], [180, 120, 300, 300], [300, 250, 440, 400]].forEach(([o, hi, lo, c2], k) => cdl(c, 300 + k * 56, o, hi, lo, c2, 28, MID));
        arrow(c, 540, 480, 290, 480, MID, 2.5);
        cap(c, 300, 506, "only as far back as needed", MID, { s: 13 });
        return g;
      },
      // Old data: what you want to find, dressed up.
      old: () => {
        const g = scene("A small thing that is not small: it stops you finding what you want in data old enough to have stopped mattering");
        const a = part(g, "old.0");
        rect(a, 60, 140, 560, 280, BAND);
        poly(a, [[80, 380], [180, 300], [280, 330], [380, 240], [480, 280], [600, 200]], MID, 3);
        cap(a, 60, 100, "it seems like a small thing", MID, { s: 14 });
        const b = part(g, "old.1");
        rect(b, 640, 140, 260, 280, INK);
        poly(b, [[660, 300], [720, 260], [780, 290], [840, 250], [880, 270]], BG, 3);
        cap(b, 900, 100, "it isn’t", RED, { a: "end", s: 14 });
        const c = part(g, "old.2");
        struck(g, c, 80, 470, "what you want to find", 28, "old.2", .6);
        cap(c, 60, 510, "old enough to have stopped mattering", MID, { s: 13 });
        return g;
      },
    };

    // A row of pills, the HB's own list words, revealed one sentence at a time.
    const pills = (g, words, x, y, w, a0, n0, o = {}) => words.forEach((wd, k) =>
      box(part(g, a0 + "." + (n0 + k)), x + k * (w + 20), y, w, o.h || 64, o.fill || BAND, wd, { s: o.s || 24, r: (o.h || 64) / 2 }));
    // A simple clock face with the hand at a fraction of the turn.
    const clock = (p, cx, cy, r, f, c = INK) => {
      s("circle", { cx, cy, r, fill: "none", stroke: c, "stroke-width": 3 }, p);
      ln(p, cx, cy, cx, cy - r * .7, c, 3);
      ln(p, cx, cy, cx + Math.sin(f * 2 * Math.PI) * r * .8, cy - Math.cos(f * 2 * Math.PI) * r * .8, RED, 3);
    };

    const c3p1 = {
      // Every tool, rule and decision through one filter: probability.
      filter: () => {
        const g = scene("Every tool, rule and decision runs through one filter first, probability, the measuring unit for whether to risk capital");
        const a = part(g, "filter.0");
        ["every tool", "every rule", "every decision"].forEach((w, k) => { box(a, 60, 120 + k * 100, 220, 70, INK, w, { s: 24 }); arrow(a, 290, 155 + k * 100, 360, 250, MID, 2); });
        s("polygon", { points: "370,140 560,210 560,290 370,360", fill: RED }, a);
        serif(a, 470, 258, "probability", 28, { a: "middle", c: "#fff" });
        const b = part(g, "filter.1");
        arrow(b, 570, 250, 640, 250, INK, 3);
        box(b, 650, 200, 250, 100, BAND, "risk capital?", { s: 30 });
        cap(b, 650, 340, "or not", MID, { s: 14 });
        return g;
      },
      // Money on the line: the urges, and the rules in front of them.
      human: () => {
        const g = scene("Humans are terrible at analysis with their own money on the line: FOMO, YOLO, ignore rules, ignore losses; rules in front make something stupid unlikely");
        cap(part(g, "human.0"), 60, 70, "the honest reason", MID, { s: 14 });
        serif(part(g, "human.1"), 60, 122, "your own money on the line", 30, { i: 1 });
        ["FOMO", "YOLO", "ignore the rules", "ignore the losses"].forEach((w, k) => {
          const p = part(g, "human." + (k + 2)), y = 170 + k * 72;
          box(p, 60, y, 260, 54, RED, w, { s: 24, r: 27 });
          arrow(p, 330, y + 27, 548, y + 27, RED, 2.5);
        });
        serif(part(g, "human.6"), 60, 500, "I’m no different.", 28, { i: 1 });
        const w = part(g, "human.7");
        rect(w, 560, 150, 46, 300, INK);
        cap(w, 583, 480, "rules", INK, { a: "middle", s: 14 });
        serif(w, 640, 280, "something stupid:", 28);
        serif(w, 640, 322, "low probability", 32, { c: RED });
        return g;
      },
      // Small factors stacked in your favor.
      stack: () => {
        const g = scene("Every extra factor put in my favor: micro-data points, micro-decisions, stacked");
        cap(part(g, "stack.0"), 60, 80, "stack the small stuff", MID, { s: 14 });
        for (let k = 0; k < 12; k++) {
          const p = part(g, "stack.1", k * .22), r = Math.floor(k / 4), c = k % 4;
          rect(p, 520 + c * 96 + r * 18, 420 - r * 70, 84, 58, k === 11 ? RED : INK);
        }
        ln(g, 500, 480, 920, 480, INK, 2);
        cap(part(g, "stack.1", 2.8), 520, 510, "each one in my favor", INK, { s: 13 });
        serif(part(g, "stack.2"), 60, 260, "micro-data points", 40);
        serif(part(g, "stack.2", .5), 60, 316, "micro-decisions", 40, { c: RED });
        return g;
      },
      // Tier 1 decides, before any emotional stake.
      tier1: () => {
        const g = scene("Tier 1 decides: standard deviation, projected gain, projected loss and R run before any emotional stake; if they do not clear, no trade");
        cap(part(g, "tier1.0"), 60, 70, "two tiers", MID, { s: 14 });
        box(part(g, "tier1.1"), 60, 90, 840, 80, INK, "Tier 1 decides", { s: 36 });
        ["standard deviation", "projected gain", "projected loss", "R"].forEach((w, k) => box(part(g, "tier1." + (2 + k)), 60 + k * 215, 190, 195, 60, BAND, w, { s: 22 }));
        const t = part(g, "tier1.6");
        ln(t, 60, 330, 900, 330, INK, 2);
        rect(t, 60, 318, 420, 24, INK); cap(t, 60, 306, "the numbers run", INK, { s: 13 });
        dot(t, 700, 330, 12, MID); cap(t, 700, 306, "emotional stake", MID, { a: "middle", s: 13 });
        const n = part(g, "tier1.7");
        box(n, 60, 390, 300, 80, BAND, "they don’t clear", { s: 26 });
        arrow(n, 370, 430, 430, 430, INK, 3);
        box(n, 440, 390, 200, 80, RED, "no trade", { s: 30 });
        struck(g, n, 670, 440, "liking the setup", 26, "tier1.7", .8);
        return g;
      },
      // Tier 2: wind in the face or at the back; it never decides.
      tier2: () => {
        const g = scene("Tier 2 is softer: seasonality, institutional buying, broader momentum; it never decides, it says if the wind is in my face or at my back");
        cap(part(g, "tier2.0"), 60, 70, "tier 2: softer", MID, { s: 14 });
        pills(g, ["seasonality", "institutional buying", "broader momentum"], 60, 96, 266, "tier2", 1);
        const d = part(g, "tier2.4");
        struck(g, d, 60, 240, "decides", 34, "tier2.4", .5);
        cap(d, 220, 236, "never", RED, { s: 14 });
        const w = part(g, "tier2.5");
        const trader = (x, y, dir, label) => {
          dot(w, x, y, 18, INK); arrow(w, x, y, x + 90, y, INK, 3);
          [0, 1, 2].forEach(k => arrow(w, dir > 0 ? x - 150 : x + 260, y - 30 + k * 30, dir > 0 ? x - 40 : x + 140, y - 30 + k * 30, MID, 2));
          cap(w, x - 150, y + 70, label, INK, { s: 13 });
        };
        trader(240, 380, 1, "wind at my back");
        trader(560, 380, -1, "wind in my face");
        return g;
      },
    };

    const c3p2 = {
      // Pareidolia: a pattern drawn where there is none.
      pareidolia: () => {
        const g = scene("Pareidolia: the brain finds patterns everywhere, even where there are none");
        const a = part(g, "pareidolia.0"), P = [];
        for (let k = 0; k < 90; k++) { const x = 70 + ((k * 97) % 820), y = 90 + ((k * 61 + k * k * 7) % 330); P.push([x, y]); dot(a, x, y, 5, MID); }
        cap(part(g, "pareidolia.1"), 60, 70, "everywhere", INK, { s: 14 });
        const b = part(g, "pareidolia.2");
        const pick = [3, 17, 44, 8, 61, 29, 52].map(k => P[k]).sort((u, v) => u[0] - v[0]);
        poly(b, pick, RED, 3, { "stroke-dasharray": "8 6" });
        pick.forEach(([x, y]) => dot(b, x, y, 8, RED));
        cap(b, 900, 70, "even where there are none", RED, { a: "end", s: 14 });
        serif(part(g, "pareidolia.3"), 480, 500, "pareidolia", 56, { a: "middle" });
        return g;
      },
      // A dark street, a probability call; on a chart, a false sense of safety.
      street: () => {
        const g = scene("On a dark street a feeling makes you cross the road, a probability calculation; on a chart the same feeling is a false sense of safety");
        const a = part(g, "street.0");
        rect(a, 60, 90, 400, 380, INK);
        ln(a, 120, 440, 120, 170, MID, 4); path(a, "M120 170 q30 0 40 20", { stroke: MID, "stroke-width": 4 }); dot(a, 162, 196, 10, "#e9d9a6");
        rect(a, 60, 300, 400, 90, "#2a2826");
        const b = part(g, "street.1");
        dot(b, 240, 410, 12, BG); arrow(b, 240, 400, 300, 320, RED, 3); dot(b, 300, 286, 12, BG);
        cap(part(g, "street.2"), 60, 510, "a probability calculation", INK, { s: 13 });
        const c = part(g, "street.3");
        rect(c, 500, 90, 400, 380, BAND);
        poly(c, [[520, 360], [570, 300], [610, 330], [660, 220], [710, 320], [760, 290], [810, 340], [880, 250]], INK, 2.6);
        cap(c, 500, 70, "on a chart", INK, { s: 14 });
        poly(part(g, "street.4"), [[570, 300], [660, 220], [760, 290], [880, 180]], RED, 3, { "stroke-dasharray": "8 6" });
        cap(part(g, "street.4"), 520, 440, "feels natural, feels reliable", MID, { s: 13 });
        cap(part(g, "street.5"), 900, 510, "a false sense of safety", RED, { a: "end", s: 13 });
        return g;
      },
      // Anyone can pick direction; even the dogs can point out a gap.
      dogs: () => {
        const g = scene("Most anyone can pick the short-term direction; even a dog could point out a gap on a chart; if that were all, everyone would be rich");
        cap(part(g, "dogs.0"), 60, 80, "short-term direction: most anyone", MID, { s: 14 });
        const a = part(g, "dogs.1");
        [[400, 360, 410, 370], [370, 350, 380, 360], [360, 330, 372, 340], [270, 230, 280, 240], [240, 220, 262, 250], [250, 210, 270, 220]].forEach(([o, hi, lo, c], k) => cdl(a, 120 + k * 70, o, hi, lo, c, 36));
        rect(a, 276, 282, 68, 46, "none", { stroke: RED, "stroke-width": 2, "stroke-dasharray": "5 5" });
        cap(a, 290, 360, "a gap", RED, { s: 13 });
        const paw = (x, y) => { dot(a, x, y, 18, INK); [[-18, -26], [-6, -34], [8, -34], [20, -26]].forEach(([u, v]) => dot(a, x + u, y + v, 7, INK)); };
        paw(330, 450);
        serif(part(g, "dogs.2"), 640, 220, "Big deal.", 40, { i: 1 });
        struck(g, part(g, "dogs.3"), 620, 470, "everyone rich", 34, "dogs.3", .6);
        return g;
      },
      // The gift is wrapping the pattern in probability.
      wrap: () => {
        const g = scene("Seeing the pattern is not the gift; wrapping it in probability is: is the timing right, will it pay enough if it works");
        const a = part(g, "wrap.0");
        box(a, 160, 200, 220, 120, BAND, "the pattern", { s: 30 });
        struck(g, a, 60, 80, "the gift", 30, "wrap.0", 1);
        const b = part(g, "wrap.1");
        s("circle", { cx: 270, cy: 260, r: 150, fill: "none", stroke: RED, "stroke-width": 8 }, b);
        cap(b, 270, 450, "wrapped in probability", RED, { a: "middle", s: 14 });
        box(part(g, "wrap.2"), 520, 140, 380, 80, INK, "is the timing right?", { s: 28 });
        box(part(g, "wrap.3"), 520, 240, 380, 80, INK, "will it pay you enough?", { s: 28 });
        cap(part(g, "wrap.4"), 520, 370, "that is where probability comes in", RED, { s: 14 });
        return g;
      },
      // Many logic steps to the entry; not indicators, gurus or reports.
      steps: () => {
        const g = scene("By the entry, so many logic steps that every data point in my favor is there; not a flashy indicator, a guru or a research report");
        const a = part(g, "steps.0");
        for (let k = 0; k < 9; k++) {
          const p = part(g, "steps.0", .2 + k * .2), x = 60 + k * 50, y = 440 - k * 34;
          rect(p, x, y, 50, 480 - y, k === 8 ? RED : INK);
        }
        cap(a, 60, 510, "logic steps", INK, { s: 13 });
        cap(part(g, "steps.0", 2), 420, 120, "entry", RED, { s: 14 });
        ["a flashy indicator", "a guru", "a research report"].forEach((w, k) => struck(g, part(g, "steps." + (k + 1)), 580, 220 + k * 80, w, 32, "steps." + (k + 1), .5));
        cap(part(g, "steps.1"), 580, 160, "not", MID, { s: 14 });
        return g;
      },
    };

    const c3p3 = {
      // Everything right, and a loss; the system did not fail.
      rightloss: () => {
        const g = scene("You will do everything right and lose money, and think the system does not work; wrong");
        cap(part(g, "rightloss.0"), 60, 76, "what’s going to happen", MID, { s: 14 });
        const a = part(g, "rightloss.1");
        ["high-probability setup", "every rule followed", "everything right"].forEach((w, k) => {
          rect(a, 60, 110 + k * 64, 30, 30, INK); tick(a, 74, 125 + k * 64, BG);
          serif(a, 110, 134 + k * 64, w, 28);
        });
        box(part(g, "rightloss.1", 1.2), 60, 320, 240, 70, RED, "a loss", { s: 30 });
        struck(g, part(g, "rightloss.2"), 520, 220, "“the system doesn’t work”", 30, "rightloss.3", .1, { i: 1 });
        serif(part(g, "rightloss.3"), 520, 330, "Wrong.", 64, { c: RED });
        return g;
      },
      // The house edge: enough wins over enough volume.
      casino: () => {
        const g = scene("Variance is math doing what math does; the house does not win every hand, it wins enough over enough volume: a house edge, not a crystal ball");
        cap(part(g, "casino.0"), 60, 70, "variance: math doing what math does", MID, { s: 14 });
        const a = part(g, "casino.1");
        s("ellipse", { cx: 200, cy: 200, rx: 140, ry: 80, fill: GREEN }, a);
        cap(a, 200, 206, "the house", "#fff", { a: "middle", s: 14 });
        const b = part(g, "casino.2");
        for (let k = 0; k < 24; k++) rect(b, 400 + (k % 12) * 42, 130 + Math.floor(k / 12) * 42, 34, 34, (k * 5) % 11 < 6 ? INK : MID);
        cap(b, 400, 116, "hands: won and lost", INK, { s: 12 });
        const c = part(g, "casino.3");
        const pts = []; let y = 450;
        for (let k = 0; k < 30; k++) { y += (k * 5) % 11 < 6 ? -8 : 7; pts.push([400 + k * 17, y]); }
        poly(c, pts, INK, 3);
        cap(c, 400, 480, "enough, over enough volume", INK, { s: 12 });
        const d = part(g, "casino.4");
        dot(d, 200, 380, 56, BAND); ln(d, 140, 330, 260, 440, RED, 4);
        cap(d, 200, 470, "not a crystal ball", RED, { a: "middle", s: 13 });
        return g;
      },
      // Losing a trade versus abandoning the process.
      blowup: () => {
        const g = scene("Traders who blow up are not the ones who lose a trade; they abandon the whole process because of one loss");
        const a = part(g, "blowup.0");
        poly(a, [[60, 300], [200, 260], [300, 240], [360, 300]], INK, 3);
        dot(a, 360, 300, 10, RED); cap(a, 330, 340, "one loss", RED, { s: 13 });
        poly(a, [[360, 300], [480, 250], [600, 220], [720, 170], [880, 120]], INK, 3);
        cap(a, 880, 100, "process kept", INK, { a: "end", s: 13 });
        const b = part(g, "blowup.1");
        poly(b, [[360, 300], [450, 360], [520, 330], [600, 420], [680, 470]], RED, 3, { "stroke-dasharray": "8 6" });
        cap(b, 900, 500, "process abandoned: the blow-up", RED, { a: "end", s: 13 });
        return g;
      },
      // Expectancy: how often and how much, over a hundred trades.
      expectancy: () => {
        const g = scene("Probability alone is not enough: expectancy, how often and how much you win against how often and how much you lose, over a hundred trades");
        cap(part(g, "expectancy.0"), 60, 70, "probability alone: not enough", MID, { s: 14 });
        serif(part(g, "expectancy.1"), 60, 140, "expectancy", 56);
        const a = part(g, "expectancy.2");
        box(a, 60, 180, 380, 70, INK, "how often you win × how much", { s: 22 });
        serif(a, 250, 290, "against", 22, { a: "middle", i: 1, c: MID });
        box(a, 60, 310, 380, 70, RED, "how often you lose × how much", { s: 22 });
        const b = part(g, "expectancy.3");
        for (let k = 0; k < 100; k++) rect(b, 520 + (k % 10) * 30, 120 + Math.floor(k / 10) * 30, 24, 24, (k * 73 + 11) % 100 < 45 ? INK : BAND);
        cap(b, 520, 440, "one hundred times", INK, { s: 13 });
        serif(part(g, "expectancy.4"), 520, 500, "what happens to my capital?", 28, { i: 1, c: RED });
        return g;
      },
      // Two systems: a high win rate that lets losers run, a lower one with bigger winners.
      systems: () => {
        const g = scene("A system that wins 80% but lets losers run destroys capital; one that wins 45% with bigger winners compounds; illustrative");
        const curve = (p, steps, x0, y0, c) => { const pts = [[x0, y0]]; let y = y0; steps.forEach((d, k) => { y += d; pts.push([x0 + (k + 1) * 20, y]); }); poly(p, pts, c, 3); return y; };
        const a = part(g, "systems.0");
        cap(a, 60, 80, "wins 80%, lets losers run", INK, { s: 13 });
        curve(a, [-6, -6, -6, -6, 60, -6, -6, -6, -6, -6, -6, -6, 70, -6, -6, -6, -6, -6, 60], 60, 240, MID);
        ln(a, 60, 240, 440, 240, INK, 1, { "stroke-dasharray": "2 4" });
        const b = part(g, "systems.1");
        cap(b, 520, 80, "wins 45%, bigger winners", INK, { s: 13 });
        curve(b, [12, -40, 12, 12, -44, 12, 12, -40, 12, 12, 12, -46, 12, 12, -40, 12, 12, -44, 12], 520, 330, INK);
        ln(b, 520, 330, 900, 330, INK, 1, { "stroke-dasharray": "2 4" });
        cap(g, 900, 520, "illustrative, not results", MID, { a: "end", s: 11 });
        serif(part(g, "systems.2"), 480, 440, "Which would you rather have?", 32, { a: "middle", i: 1 });
        cap(part(g, "systems.3"), 60, 480, "the first one? start this chapter over", RED, { s: 13 });
        return g;
      },
      // R-Value: a dollar to make at least two; a loss run to three breaks the model.
      rmin: () => {
        const g = scene("R-Value: estimated gain over estimated loss, minimum 2.0, risk a dollar to make at least two; a loss run to three times the defined risk breaks the model");
        serif(part(g, "rmin.0"), 60, 100, "R-Value", 44);
        const base = 440, U = 90, a = part(g, "rmin.1");
        ln(a, 60, base, 560, base, INK, 1.5);
        rect(a, 100, base - U, 100, U, RED); rect(a, 240, base - 2 * U, 100, 2 * U, INK); ln(a, 240, base - U, 340, base - U, BG, 1.5);
        cap(a, 150, base + 26, "loss", INK, { a: "middle", s: 13 }); cap(a, 290, base + 26, "gain", INK, { a: "middle", s: 13 });
        cap(a, 60, 150, "minimum 2.0", RED, { s: 14 });
        serif(part(g, "rmin.2"), 60, 220, "risk 1 to make at least 2", 28, { i: 1 });
        const b = part(g, "rmin.3");
        rect(b, 620, base - 3 * U, 100, 3 * U, "none", { stroke: RED, "stroke-width": 3, "stroke-dasharray": "8 6" });
        rect(b, 620, base - U, 100, U, RED);
        cap(b, 670, base + 26, "a loss run to 3×", RED, { a: "middle", s: 13 });
        cap(b, 740, base - 3 * U + 14, "model broken", RED, { s: 13 });
        cap(part(g, "rmin.4"), 900, 100, "catch-up trading: how accounts die", RED, { a: "end", s: 13 });
        return g;
      },
      // Pause and place (Ch 3): the blow-up with no labels, A the loss and
      // B what came after; the R-Value bars with the loss left to drag.
      blowupPlace: () => {
        const g = scene("Tap where this account went wrong: A, the one loss, or B, what came after it");
        cap(g, 60, 70, "an account", MID, { s: 14 });
        poly(g, [[60, 300], [200, 260], [300, 240], [360, 300]], INK, 3);
        dot(g, 360, 300, 10, RED); cap(g, 360, 250, "A", INK, { a: "middle", s: 16 });
        poly(g, [[360, 300], [450, 360], [520, 330], [600, 420], [680, 470]], RED, 3, { "stroke-dasharray": "8 6" });
        cap(g, 600, 360, "B", INK, { a: "middle", s: 16 });
        return g;
      },
      rminPlace: () => {
        const g = scene("Drag the loss: the gain is set at 2; drag the line to the most the loss can reach before you are out");
        serif(g, 60, 100, "R-Value", 44);
        const base = 440, U = 90;
        ln(g, 60, base, 560, base, INK, 1.5);
        rect(g, 100, base - 3 * U, 100, 3 * U, "none", { stroke: MID, "stroke-width": 1.5, "stroke-dasharray": "4 6" });
        rect(g, 240, base - 2 * U, 100, 2 * U, INK);
        ln(g, 100, base - U, 200, base - U, RED, 2); cap(g, 150, base - U - 12, "your stop", RED, { a: "middle", s: 11 });
        cap(g, 150, base + 26, "loss", INK, { a: "middle", s: 13 }); cap(g, 290, base + 26, "gain: 2", INK, { a: "middle", s: 13 });
        return g;
      },
    };

    const c4p1 = {
      // Not without emotions: despite them.
      despite: () => {
        const g = scene("A section called How to Trade Without Emotions, thrown out as impossible; trade despite them");
        const a = part(g, "despite.0");
        rect(a, 60, 120, 420, 220, BAND);
        cap(a, 84, 160, "a section i used to teach", MID, { s: 12 });
        serif(a, 84, 220, "How to Trade", 36); serif(a, 84, 266, "Without Emotions", 36);
        const b = part(g, "despite.1");
        ln(b, 50, 110, 490, 350, RED, 5); ln(b, 490, 110, 50, 350, RED, 5);
        cap(part(g, "despite.2"), 60, 390, "impossible", RED, { s: 15 });
        const c = part(g, "despite.3");
        serif(c, 560, 260, "despite", 96);
        cap(c, 566, 310, "trade despite them", INK, { s: 14 });
        return g;
      },
      // Thirty years in: the feeling arrives; the switch takes about five seconds.
      five: () => {
        const g = scene("Thirty years in, a big winner excites and a loser stings; the brain switches to the analytical side in about five seconds");
        cap(part(g, "five.0"), 60, 70, "thirty years in: still all of it", MID, { s: 14 });
        const base = 300, a = part(g, "five.1"), b = part(g, "five.2");
        ln(g, 60, base, 900, base, INK, 1, { "stroke-dasharray": "3 5" });
        poly(a, [[60, base], [140, base], [180, 150], [220, base]], GREEN, 3); cap(a, 150, 136, "excited", GREEN, { s: 13 });
        poly(b, [[480, base], [520, 450], [560, base]], RED, 3); cap(b, 470, 480, "stings", RED, { s: 13 });
        const c = part(g, "five.3");
        [[220, 300], [560, 640]].forEach(([x0, x1]) => { rect(c, x0, base - 18, x1 - x0 + 70, 36, INK); cap(c, x0 + 10, base + 5, "analytical", BG, { s: 11 }); ln(c, x0, base + 40, x0 + 70, base + 40, RED, 2); cap(c, x0, base + 62, "~5 s", RED, { s: 12 }); });
        const d = part(g, "five.4");
        clock(d, 820, 160, 50, 5 / 60);
        cap(d, 820, 240, "counted", INK, { a: "middle", s: 13 });
        return g;
      },
      // Repetition until the analysis arrives before the emotion has finished.
      reps: () => {
        const g = scene("Repetition: a methodology repeated until the brain reaches for the analysis before the emotion has finished talking");
        serif(part(g, "reps.0"), 60, 110, "How?", 44);
        for (let k = 0; k < 12; k++) rect(part(g, "reps.1", k * .12), 60 + k * 32, 230 - k * 6, 22, 40 + k * 6, k === 11 ? RED : INK);
        cap(part(g, "reps.1", 1.5), 60, 300, "repetition", INK, { s: 13 });
        const c = part(g, "reps.2");
        rect(c, 60, 360, 640, 40, MID); cap(c, 70, 386, "the emotion, talking", "#fff", { s: 12 });
        rect(c, 400, 420, 500, 40, RED); cap(c, 410, 446, "the analysis", "#fff", { s: 12 });
        ln(c, 400, 350, 400, 470, INK, 1.5, { "stroke-dasharray": "3 4" });
        cap(c, 400, 500, "before the emotion has finished", INK, { s: 12 });
        return g;
      },
      // Fear of losing: the stop is the accepted loss, set before entry.
      fear: () => {
        const g = scene("Fear of losing: losing is part of the game; accept it before you enter; a stop sets the maximum loss you find acceptable");
        cap(part(g, "fear.0"), 60, 70, "fear of losing", MID, { s: 14 });
        serif(part(g, "fear.1"), 60, 130, "I don’t fear losing.", 36);
        cap(part(g, "fear.2"), 60, 170, "part of the game", INK, { s: 13 });
        const a = part(g, "fear.3");
        poly(a, [[460, 260], [540, 240], [600, 250]], INK, 3); dot(a, 600, 250, 10, INK);
        cap(a, 612, 240, "entry", INK, { s: 13 });
        cap(a, 460, 210, "accepted before you enter", MID, { s: 12 });
        const b = part(g, "fear.4");
        rect(b, 600, 250, 300, 120, RED, { opacity: .18 });
        ln(b, 460, 370, 900, 370, RED, 3);
        cap(b, 900, 400, "the stop: maximum acceptable loss", RED, { a: "end", s: 13 });
        return g;
      },
      // The Pursuit of Perfection: always one more thing, never ready.
      perfect: () => {
        const g = scene("The Pursuit of Perfection: always one more thing to study; at the button it does not feel right; an unknown future can be scary");
        const a = part(g, "perfect.0");
        for (let k = 0; k < 6; k++) rect(a, 60 + k * 60, 440 - (k + 1) * 44, 60, (k + 1) * 44, k % 2 ? INK : "#2a2826");
        rect(a, 440, 100, 130, 60, "none", { stroke: MID, "stroke-width": 2, "stroke-dasharray": "6 5" });
        cap(a, 505, 136, "ready", MID, { a: "middle", s: 13 });
        cap(a, 60, 80, "the pursuit of perfection", RED, { s: 14 });
        cap(part(g, "perfect.1"), 60, 480, "always one more thing to study", INK, { s: 13 });
        const b = part(g, "perfect.2");
        rect(b, 640, 340, 200, 70, INK, { rx: 35 }); cap(b, 740, 382, "enter", BG, { a: "middle", s: 14 });
        serif(b, 620, 290, "“It just doesn’t FEEL right.”", 26, { i: 1 });
        serif(part(g, "perfect.3"), 620, 470, "Of course it doesn’t.", 26, { c: RED });
        const c = part(g, "perfect.4");
        for (let k = 0; k < 5; k++) ln(c, 640 + k * 60, 120, 700 + k * 60, 220, MID, 1.5, { "stroke-dasharray": "3 6" });
        cap(c, 640, 100, "an unknown future", MID, { s: 13 });
        return g;
      },
      // The "F it" stage: stop, platform off, walk away.
      fit: () => {
        const g = scene("The F it stage: if you hear yourself say it, stop, turn off your platform and walk away; dead serious");
        serif(part(g, "fit.0"), 60, 250, "“F it”", 120, { c: RED });
        cap(part(g, "fit.1"), 60, 330, "stop", INK, { s: 18 });
        const b = part(g, "fit.2");
        rect(b, 560, 140, 260, 170, INK, { rx: 8 }); rect(b, 660, 310, 60, 30, INK); rect(b, 620, 340, 140, 10, INK);
        s("circle", { cx: 690, cy: 225, r: 34, fill: "none", stroke: RED, "stroke-width": 5 }, b); ln(b, 690, 180, 690, 225, RED, 5);
        arrow(b, 560, 440, 880, 440, INK, 3);
        cap(b, 560, 474, "platform off · walk away", INK, { s: 13 });
        serif(part(g, "fit.3"), 60, 470, "dead serious", 30, { i: 1 });
        return g;
      },
    };

    const c4p2 = {
      // Name them to interrupt them.
      names: () => {
        const g = scene("You cannot interrupt what you cannot identify while it is happening; learn them by name: FOMO, exuberance, regret, hope, greed");
        const a = part(g, "names.0");
        for (let k = 0; k < 5; k++) rect(a, 60 + k * 172, 200, 156, 100, MID, { rx: 50, opacity: .5 });
        cap(a, 60, 160, "can’t interrupt what you can’t identify", MID, { s: 14 });
        ["FOMO", "exuberance", "regret", "hope", "greed"].forEach((w, k) => box(part(g, "names.1", k * .25), 60 + k * 172, 200, 156, 100, RED, w, { s: 26, r: 50 }));
        cap(part(g, "names.1", 1.5), 60, 360, "learn them by name", RED, { s: 14 });
        return g;
      },
      // FOMO: from jealousy, risk pushed to the impossible, zero analysis.
      fomo: () => {
        const g = scene("FOMO comes from jealousy; it pushes risk to where you would need to be right impossibly often; zero analysis and 100% emotion");
        serif(part(g, "fomo.0"), 60, 120, "FOMO", 72, { c: RED });
        cap(part(g, "fomo.1"), 64, 156, "fear of missing out", MID, { s: 13 });
        const a = part(g, "fomo.2");
        arrow(a, 160, 260, 160, 180, MID, 2); cap(a, 100, 290, "from jealousy", INK, { s: 13 });
        const b = part(g, "fomo.3");
        rect(b, 420, 100, 60, 320, BAND); rect(b, 420, 120, 60, 300, RED);
        ln(b, 400, 140, 500, 140, INK, 2, { "stroke-dasharray": "4 4" });
        cap(b, 510, 146, "right so often it is statistically impossible", INK, { s: 12 });
        cap(b, 450, 446, "risk", INK, { a: "middle", s: 13 });
        const c = part(g, "fomo.4");
        rect(c, 600, 300, 300, 34, BAND); cap(c, 600, 290, "analysis: 0", MID, { s: 13 });
        rect(c, 600, 390, 300, 34, RED); cap(c, 600, 380, "emotion: 100%", RED, { s: 13 });
        return g;
      },
      // Exuberance: the Superman Effect; the only metric is the rules followed.
      superman: () => {
        const g = scene("Exuberance after a string of winners, the Superman Effect; you cannot fly; the only metric is whether you followed the trade rules");
        serif(part(g, "superman.0"), 60, 110, "Exuberance", 56);
        const a = part(g, "superman.1");
        for (let k = 0; k < 6; k++) rect(a, 60 + k * 50, 300 - k * 22, 36, 40 + k * 22, GREEN);
        cap(a, 60, 370, "a string of winners", INK, { s: 13 });
        cap(part(g, "superman.2"), 60, 420, "the superman effect", RED, { s: 14 });
        serif(part(g, "superman.3"), 60, 480, "You cannot fly.", 34, { i: 1, c: RED });
        const b = part(g, "superman.4");
        struck(g, b, 520, 200, "winning or losing", 32, "superman.4", .6);
        const c = part(g, "superman.5");
        rect(c, 520, 280, 40, 40, INK); tick(c, 540, 300, BG);
        serif(c, 580, 310, "did you follow", 30); serif(c, 580, 350, "the trade rules?", 30);
        cap(c, 520, 400, "the only metric", RED, { s: 13 });
        return g;
      },
      // Regret: fix what stopped you, five to ten minutes, eyes forward.
      regret: () => {
        const g = scene("Regret: no, you did not know; fix what stopped you; five to ten minutes on a loss, then eyes forward");
        serif(part(g, "regret.0"), 60, 110, "Regret", 56);
        struck(g, part(g, "regret.1"), 60, 200, "“I knew it was a winner”", 30, "regret.2", .2, { i: 1 });
        serif(part(g, "regret.2"), 60, 250, "No, you didn’t.", 28, { c: RED });
        cap(part(g, "regret.3"), 60, 320, "fix what stopped you", INK, { s: 14 });
        const a = part(g, "regret.4");
        clock(a, 600, 220, 70, 10 / 60);
        cap(a, 600, 330, "5 to 10 minutes on a loss", INK, { a: "middle", s: 13 });
        const b = part(g, "regret.5");
        arrow(b, 520, 440, 880, 440, RED, 5);
        cap(b, 900, 480, "eyes forward", RED, { a: "end", s: 15 });
        return g;
      },
      // Hope over the rules is the Slot Machine Effect.
      hope: () => {
        const g = scene("Hope is good until it overrides your rules; then it is the Slot Machine Effect; you may as well set the money on fire");
        serif(part(g, "hope.0"), 60, 110, "Hope", 56);
        const a = part(g, "hope.1");
        ln(a, 60, 260, 440, 260, INK, 4); cap(a, 60, 250, "your rules", INK, { s: 13 });
        rect(a, 180, 180, 40, 160, RED, { opacity: .85 });
        cap(a, 230, 330, "overrides", RED, { s: 13 });
        const b = part(g, "hope.2");
        rect(b, 540, 120, 200, 210, INK, { rx: 14 });
        [0, 1, 2].forEach(k => box(b, 560 + k * 60, 170, 46, 64, BG, "?", { s: 30, c: INK }));
        ln(b, 740, 190, 790, 130, INK, 6); dot(b, 794, 124, 14, RED);
        cap(b, 540, 360, "the slot machine effect", RED, { s: 13 });
        const c = part(g, "hope.3");
        path(c, "M180 500 c-50 -30 -30 -80 0 -110 c0 30 20 40 30 20 c20 30 30 60 -30 90 z", { fill: RED });
        serif(part(g, "hope.4"), 240, 480, "at least you’ll be warm", 26, { i: 1 });
        return g;
      },
      // Greed: flexing the rules in a winner; each flex adds risk.
      greed: () => {
        const g = scene("Wanting to make money is not greed; flexing your rules in a winning trade is: skipping the scale, adding money, adding time; greed adds risk");
        serif(part(g, "greed.0"), 60, 110, "Greed", 56);
        const a = part(g, "greed.1");
        rect(a, 60, 150, 30, 30, INK); tick(a, 74, 165, BG); serif(a, 110, 174, "wanting to make money: not greed", 26);
        cap(part(g, "greed.2"), 60, 240, "flexing your rules in a winning trade", RED, { s: 14 });
        ["skip the scale", "add money", "add time"].forEach((w, k) => {
          const p = part(g, "greed." + (k + 3));
          box(p, 60, 270 + k * 70, 300, 56, BAND, w, { s: 24 });
          rect(p, 600, 440 - (k + 1) * 80, 120, 76, RED, { opacity: .5 + k * .25 });
        });
        rect(g, 600, 440, 120, 40, INK);
        cap(g, 740, 470, "risk", INK, { s: 13 });
        cap(part(g, "greed.6"), 740, 210, "risk added", RED, { s: 15 });
        return g;
      },
      // Pause and place (Ch 4): a winner sized to plan; drag the risk you carry from here.
      greedPlace: () => {
        const g = scene("A winning trade, sized to your plan: drag the line to the risk you carry from here");
        serif(g, 60, 110, "A winning trade", 48);
        cap(g, 60, 160, "sized to your plan", MID, { s: 14 });
        rect(g, 600, 440, 120, 40, INK);
        cap(g, 740, 470, "risk: the plan", INK, { s: 13 });
        ln(g, 660, 420, 660, 150, MID, 1.5, { "stroke-dasharray": "3 5" });
        cap(g, 680, 160, "more risk", MID, { s: 12 });
        return g;
      },
    };

    const c4p3 = {
      // Impatience gets you into trades: restlessness, then rationalization.
      impatience: () => {
        const g = scene("Impatience gets you into trades you should never have taken: restlessness, then rationalization; close enough, good story; two hours feels like falling behind");
        cap(part(g, "impatience.0"), 60, 70, "impatience is different", MID, { s: 14 });
        const a = part(g, "impatience.1");
        rect(a, 520, 100, 380, 160, BAND); cap(a, 540, 130, "inside a trade: the others", MID, { s: 12 });
        const b = part(g, "impatience.2");
        arrow(b, 300, 180, 510, 180, RED, 4);
        cap(b, 60, 186, "impatience", RED, { s: 15 });
        cap(b, 540, 230, "a trade you should never have taken", RED, { s: 12 });
        const c = part(g, "impatience.3");
        serif(c, 60, 320, "restlessness", 30, { c: MID }); arrow(c, 250, 310, 320, 310, MID, 2); serif(c, 340, 320, "rationalization", 30);
        serif(part(g, "impatience.4"), 60, 400, "“close enough”", 26, { i: 1, c: MID });
        serif(part(g, "impatience.5"), 280, 400, "“good story”", 26, { i: 1, c: MID });
        const d = part(g, "impatience.6");
        clock(d, 760, 390, 56, 2 / 12);
        cap(d, 760, 476, "two hours of nothing", INK, { a: "middle", s: 12 });
        return g;
      },
      // The market rewards patience; sitting on your hands is discipline.
      patience: () => {
        const g = scene("The market does not reward activity, it rewards patience; sitting on your hands is not lazy, it is discipline; trading to be trading is impatience with a brokerage account");
        const a = part(g, "patience.0");
        for (let k = 0; k < 14; k++) rect(a, 60 + k * 26, 260 - (k * 37 % 5) * 14, 18, 60 + (k * 37 % 5) * 14, MID);
        cap(a, 60, 350, "activity", MID, { s: 13 });
        rect(a, 520, 160, 120, 160, INK); cap(a, 520, 350, "patience", INK, { s: 13 });
        cap(a, 660, 180, "rewarded", RED, { s: 13 });
        const b = part(g, "patience.1");
        serif(b, 60, 440, "$SOH", 48);
        cap(part(g, "patience.2"), 220, 434, "not lazy", MID, { s: 13 });
        cap(part(g, "patience.3"), 360, 434, "disciplined", INK, { s: 13 });
        serif(part(g, "patience.4"), 60, 510, "trading to be trading: impatience with a brokerage account", 24, { i: 1, c: RED });
        return g;
      },
      // One night of revenge trading.
      anger: () => {
        const g = scene("Anger costs the most: one night trading the ES after hours, over 50 revenge trades in 15 minutes, $30,000, stopped only by a family dinner");
        cap(part(g, "anger.0"), 60, 70, "anger costs the most", RED, { s: 14 });
        const a = part(g, "anger.1");
        rect(a, 60, 100, 840, 260, INK);
        dot(a, 850, 140, 18, BG); dot(a, 842, 134, 16, INK);
        cap(a, 84, 134, "after hours", MID, { s: 12 });
        const b = part(g, "anger.2");
        poly(b, [[100, 160], [200, 175], [300, 210]], RED, 3);
        const c = part(g, "anger.3");
        for (let k = 0; k < 52; k++) ln(c, 300 + k * 10.5, 300, 300 + k * 10.5, 330, BG, 1.5);
        cap(c, 300, 350, "50+ trades · 15 minutes", BG, { s: 12 });
        poly(c, [[300, 210], [420, 196], [520, 240], [620, 226], [740, 266], [860, 284]], RED, 3);
        tx(part(g, "anger.4"), 900, 420, "−$30,000", { f: "mono", s: 40, c: RED, a: "end" });
        const d = part(g, "anger.5");
        rect(d, 80, 420, 150, 46, MID, { rx: 12 }); dot(d, 110, 470, 14, INK); dot(d, 200, 470, 14, INK);
        cap(d, 250, 452, "family in the car, waiting for dinner", INK, { s: 12 });
        return g;
      },
      // Revenge trading: stop, screen off, four hours.
      walk: () => {
        const g = scene("You will know revenge trading when you see it; stop, turn off your screen and walk away for at least four hours");
        cap(part(g, "walk.0"), 60, 80, "revenge trading", RED, { s: 15 });
        serif(part(g, "walk.1"), 60, 200, "Stop.", 80);
        const b = part(g, "walk.2");
        rect(b, 420, 120, 220, 150, INK, { rx: 8 });
        cap(b, 530, 200, "off", MID, { a: "middle", s: 14 });
        for (let k = 0; k < 4; k++) box(part(g, "walk.2", .4 + k * .3), 420 + k * 120, 360, 110, 50, INK, (k + 1) + " h", { s: 22 });
        cap(b, 420, 440, "at least four hours away", INK, { s: 13 });
        return g;
      },
      // Pause and place (Ch 4): the hours with no caption; tap how long.
      walkPlace: () => {
        const g = scene("Revenge trading: tap how long you walk away from the screen");
        cap(g, 60, 80, "revenge trading", RED, { s: 15 });
        serif(g, 60, 200, "Stop.", 80);
        rect(g, 420, 120, 220, 150, INK, { rx: 8 });
        cap(g, 530, 200, "off", MID, { a: "middle", s: 14 });
        for (let k = 0; k < 4; k++) box(g, 420 + k * 120, 360, 110, 50, INK, (k + 1) + " h", { s: 22 });
        return g;
      },
      // Paper trading: no skin in the game, pretend trading.
      paper: () => {
        const g = scene("Don’t paper trade: zero skin in the game means more risk and less control; no one has ever gotten rich pretend trading");
        const a = part(g, "paper.0");
        rect(a, 60, 100, 200, 260, "#fff", { stroke: MID, "stroke-width": 1.5 });
        for (let k = 0; k < 8; k++) ln(a, 84, 140 + k * 26, 236, 140 + k * 26, BAND, 3);
        ln(a, 50, 90, 270, 370, RED, 4);
        cap(a, 60, 400, "paper trading", MID, { s: 13 });
        const b = part(g, "paper.1");
        [["skin in the game", 0, INK], ["risk", .8, RED], ["control", .3, MID]].forEach(([w, f, c], k) => {
          cap(b, 360, 150 + k * 80, w, INK, { s: 12 });
          rect(b, 360, 162 + k * 80, 400, 24, BAND); rect(b, 360, 162 + k * 80, 400 * f, 24, c);
        });
        cap(b, 770, 180, "zero", INK, { s: 12 });
        serif(part(g, "paper.2"), 360, 460, "pretend trading", 34, { i: 1 });
        return g;
      },
      // Start small: two contracts, thirty days, to feel it and find your kryptonite.
      small: () => {
        const g = scene("Start small: two contracts for at least thirty days, whatever the account; the goal is to feel the emotions with size that will not blow you up, and find your kryptonite");
        serif(part(g, "small.0"), 60, 110, "Start small.", 48);
        const a = part(g, "small.1");
        [0, 1].forEach(k => box(a, 60 + k * 110, 150, 96, 120, INK, "1", { s: 40 }));
        cap(a, 60, 300, "two contracts", INK, { s: 13 });
        for (let k = 0; k < 30; k++) rect(a, 300 + (k % 10) * 30, 150 + Math.floor(k / 10) * 30, 24, 24, BAND);
        cap(a, 300, 260, "at least thirty days", INK, { s: 13 });
        cap(a, 300, 286, "whatever the size of the account", MID, { s: 12 });
        struck(g, part(g, "small.2"), 60, 380, "make money yet", 30, "small.2", .5);
        cap(part(g, "small.2"), 60, 340, "the goal is not to", MID, { s: 12 });
        const c = part(g, "small.3");
        serif(c, 480, 380, "feel it, with size that won’t blow you up", 24, { i: 1 });
        s("polygon", { points: "720,430 760,410 800,430 780,490 740,490", fill: GREEN }, c);
        cap(c, 820, 470, "kryptonite", GREEN, { s: 13 });
        return g;
      },
    };

    // The drawing kit, for draft boards drawn outside this file (dev/options pages).
    const kit = { BG, INK, RED, MID, BAND, GREEN, FAM, s, tx, cap, ln, rect, dot, path, wrap, scene, part, at, strike, tick };
    return { kit, rvalueTerm, rvalueStep, soh, binary, discovery, bias, protect, doji, levels, speedbumps, battlezones, battlezoneRules, lcd: () => reversal(true), hcd: () => reversal(false), stickSave, absolute, timeStop, drawdown, scaling, blackout, backwards, momentum, entryLevel, physics, poc, extrapolation, dca, tiers, sizes, expiry, theta, sd, opex, indexTrends, thesis, switchPlate, recoveryPlate, stepsPlate, ecosystem, drillR, drillRecovery, drillDouble, drillLadder, drillBreakeven, confirm, planChart, planCalendar, replayChart, fiveRules, winRate, states, p1, p2, p3, p4, c2p1, c2p2, c2p3, c2p4, c2p5, c3p1, c3p2, c3p3, c4p1, c4p2, c4p3 };
  })();

  const D = {
    // Principle #1: each switch from emotion to the process. Tap a feeling to make the switch.
    switch: v => live(on => PA.switchPlate(v.rows, on), () => v.rows.map(() => false), (on, k) => { on[k] = !on[k]; }),

    // R-Value: estimated gain divided by estimated loss, minimum 2.0. Step the gain and watch the verdict.
    rvalue() {
      const box = el("div", "dgi dg-rvalue"), START = 1.5, MAX = 3.5;
      let R = START, g = PA.rvalueStep(R);
      const draw = () => { const n = PA.rvalueStep(R); g.replaceWith(n); g = n; };
      const ctl = el("div", "dg-ctl");
      const btn = (label, d) => { const b = el("button", "btn pick", label); b.setAttribute("aria-label", d > 0 ? "More gain" : "Less gain"); b.onclick = () => { R = Math.min(MAX, Math.max(.5, R + d)); draw(); }; return b; };
      ctl.append(btn("−", -.5), btn("+", .5), resetBtn(() => { R = START; draw(); }));
      box.append(g, ctl);
      return box;
    },

    // Workbook Appendix B, Loss Recovery. Tap a loss to see the gain it needs.
    recovery: v => live(shown => PA.recoveryPlate(v.table, shown), () => new Set(v.table.flatMap(([l], k) => l === 20 || l === 50 ? [k] : [])), (shown, k) => { shown.has(k) ? shown.delete(k) : shown.add(k); },
      shown => v.table.forEach((_, k) => shown.add(k)), "Show every row"),

    // ---------------------------------------------------------- key terms
    // Static, in style A (PA above).
    soh: () => PA.soh(),
    binary: () => PA.binary(),
    discovery: () => PA.discovery(),
    bias: () => PA.bias(),
    protect: () => PA.protect(),
    // Glossary terms, ready for the chapters that teach them.
    doji: () => PA.doji(),
    levels: () => PA.levels(),
    speedbumps: () => PA.speedbumps(),
    battlezones: () => PA.battlezones(),
    battlezoneRules: () => PA.battlezoneRules(),
    lcd: () => PA.lcd(),
    hcd: () => PA.hcd(),
    stickSave: () => PA.stickSave(),
    absolute: () => PA.absolute(),
    timeStop: () => PA.timeStop(),
    drawdown: () => PA.drawdown(),
    scaling: () => PA.scaling(),
    blackout: () => PA.blackout(),
    backwards: () => PA.backwards(),
    momentum: () => PA.momentum(),
    entryLevel: () => PA.entryLevel(),
    physics: () => PA.physics(),
    poc: () => PA.poc(),
    extrapolation: () => PA.extrapolation(),
    dca: () => PA.dca(),
    tiers: () => PA.tiers(),
    sizes: () => PA.sizes(),
    expiry: () => PA.expiry(),
    theta: () => PA.theta(),
    sd: () => PA.sd(),
    opex: () => PA.opex(),
    indexTrends: () => PA.indexTrends(),
    thesis: () => PA.thesis(),
  };
  // Where the course fits (Orientation): an ecosystem, not a path (owner,
  // 18 Oct). Four groups around the methodology, joined to it, not to each
  // other. The course is the one red box. No prices, no offers.
  D.ecosystem = v => PA.ecosystem(v.groups);
  // Where this course fits, as a connected map (Av, 20 Nov): course/assets/fitsmap.js.
  D.fitsmap = v => typeof FitsMap === "undefined" ? null : FitsMap.mount(document.createElement("div"), v.kind || "mind1");

  // The six logic steps (Handbook Ch 1, Principle #4), worked in order. Tap a
  // step to reach it: steps already passed stay marked, the current one is red.
  // Chapters 2 to 4: Learn diagrams.
  D.fiveRules = v => live(st => PA.fiveRules(v.rules, st.open), () => ({ open: -1 }), (st, k) => { st.open = st.open === k ? -1 : k; });
  D.winRate = () => PA.winRate();
  D.states = v => live(st => PA.states(v.states, st.open), () => ({ open: -1 }), (st, k) => { st.open = st.open === k ? -1 : k; });

  D.steps = () => live(st => PA.stepsPlate(st.cur), () => ({ cur: -1 }), (st, k) => { st.cur = k; });

  // R-Value key term: the gain counted in units of the loss, in style A.
  D.rvalueTerm = () => PA.rvalueTerm();

  // ------------------------------------------------------------ figures
  // A small silhouette in a suit, built from thick round-capped strokes.
  // Joints are in units of the figure's height, feet at (0, 0), y up is
  // negative. Style sample for the editorial look (owner reference
  // design/22.13.55).
  const POSE = {
    look:  { legs: [[-.035, -.48, -.04, -.24, -.05, 0], [.035, -.48, .04, -.24, .05, 0]], arms: [[-.1, -.78, -.13, -.6, -.12, -.44], [.1, -.78, .17, -.88, .04, -.95]] },
    hang:  { legs: [[-.03, -.48, -.03, -.24, -.025, 0], [.03, -.48, .035, -.24, .03, -.01]], arms: [[-.08, -.8, -.07, -1.0, -.04, -1.18], [.08, -.8, .07, -1.0, .04, -1.18]] },
    step:  { legs: [[-.03, -.48, -.07, -.24, -.1, 0], [.03, -.48, .17, -.38, .16, -.13]], arms: [[-.1, -.78, -.14, -.6, -.1, -.45], [.1, -.78, .15, -.62, .2, -.5]] },
    scope: { legs: [[-.035, -.48, -.05, -.24, -.06, 0], [.035, -.48, .05, -.24, .06, 0]], arms: [[-.09, -.79, .02, -.74, .1, -.88], [.09, -.79, .16, -.82, .17, -.92]], scope: [.06, -.92, .34, -1.02] },
  };
  const man = (p, x, y, h, pose, col = V("ink")) => {
    const P = POSE[pose], g = s("g", { fill: col, stroke: col, "stroke-linecap": "round", "stroke-linejoin": "round" }, p);
    const pt = (a, b) => `${x + a * h},${y + b * h}`;
    const limb = (j, w) => s("polyline", { points: [pt(j[0], j[1]), pt(j[2], j[3]), pt(j[4], j[5])].join(" "), fill: "none", "stroke-width": w * h }, g);
    P.legs.forEach(j => limb(j, .085));
    s("polygon", { points: [pt(-.11, -.81), pt(.11, -.81), pt(.075, -.46), pt(-.075, -.46)].join(" "), "stroke-width": .02 * h }, g);
    P.arms.forEach(j => limb(j, .06));
    s("circle", { cx: x, cy: y - .92 * h, r: .075 * h, stroke: "none" }, g);
    if (P.scope) s("line", { x1: x + P.scope[0] * h, y1: y + P.scope[1] * h, x2: x + P.scope[2] * h, y2: y + P.scope[3] * h, "stroke-width": .05 * h }, g);
    return g;
  };

  // A cartoon figure with a red tie: round white head, black body. Style
  // sample after the owner's references (design/00.54.07, 00.54.55).
  const INK = "#141414";
  const boss = (p, x, y, h, pose = "hips", o = {}) => {
    const g = s("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }, p);
    const u = h / 100, P = (a, b) => `${x + a * u},${y + b * u}`;
    const line = (pts, w, col = INK) => s("polyline", { points: pts.map(q => P(...q)).join(" "), fill: "none", stroke: col, "stroke-width": w * u }, g);
    const seated = pose === "soh";
    const hip = seated ? -30 : -40;
    // legs
    if (seated) { s("rect", { x: x - 40 * u, y: y + (hip + 2) * u, width: 80 * u, height: -hip * u - 2 * u, fill: o.seat || V("grey-3") }, g); line([[-7, hip], [-18, hip + 6], [-20, 0]], 9); line([[7, hip], [18, hip + 6], [20, 0]], 9); }
    else { line([[-6, hip], [-9, -20], [-12, 0]], 9); line([[6, hip], [9, -20], [12, 0]], 9); }
    // torso
    const sh = hip - 34;
    s("path", { d: `M${P(-15, sh)} L${P(15, sh)} L${P(10, hip + 2)} L${P(-10, hip + 2)} Z`, fill: INK, stroke: INK, "stroke-width": 3 * u }, g);
    // arms
    if (pose === "hips") { line([[-14, sh + 3], [-28, sh + 18], [-11, hip - 4]], 7); line([[14, sh + 3], [28, sh + 18], [11, hip - 4]], 7); }
    if (pose === "point") { line([[-14, sh + 3], [-22, sh + 20], [-18, hip]], 7); line([[14, sh + 3], [32, sh - 4], [48, sh - 12]], 7); s("circle", { cx: x + 50 * u, cy: y + (sh - 13) * u, r: 4 * u, fill: INK }, g); }
    if (seated) { line([[-14, sh + 3], [-20, sh + 18], [-16, hip + 2]], 7); line([[14, sh + 3], [20, sh + 18], [16, hip + 2]], 7); }
    // shirt and red tie
    s("path", { d: `M${P(-5, sh)} L${P(0, sh + 8)} L${P(5, sh)} Z`, fill: "#fff" }, g);
    s("path", { d: `M${P(-2.4, sh + 4)} L${P(2.4, sh + 4)} L${P(3.6, sh + 22)} L${P(0, sh + 27)} L${P(-3.6, sh + 22)} Z`, fill: V("red") }, g);
    // head
    const hy = sh - 17;
    s("circle", { cx: x, cy: y + hy * u, r: 17 * u, fill: "#fff", stroke: INK, "stroke-width": 2.4 * u }, g);
    if (o.shades) {
      s("path", { d: `M${P(-15, hy - 6)} L${P(15, hy - 6)} L${P(13, hy)} Q${P(8, hy + 3)} ${P(3, hy - 1)} L${P(-3, hy - 1)} Q${P(-8, hy + 3)} ${P(-13, hy)} Z`, fill: INK }, g);
      line([[-10, hy - 1], [-7, hy - 4.5]], 1.4, V("red")); line([[8, hy - 1], [11, hy - 4.5]], 1.4, V("red"));
    } else {
      line([[-8, hy - 7], [-3, hy - 8]], 2); line([[4, hy - 8], [9, hy - 6]], 2);
      s("ellipse", { cx: x - 5.5 * u, cy: y + (hy - 2) * u, rx: 1.8 * u, ry: 2.6 * u, fill: INK }, g);
      s("ellipse", { cx: x + 6 * u, cy: y + (hy - 2) * u, rx: 1.8 * u, ry: 2.6 * u, fill: INK }, g);
    }
    s("path", { d: `M${P(-7, hy + 7)} Q${P(0, hy + 12)} ${P(8, hy + 6)}`, fill: "none", stroke: INK, "stroke-width": 2 * u }, g);
    return g;
  };

  // Loss recovery as a climb (Handbook Ch 1, Principle #4: "If you lose 50%
  // on a trade, then you need 100%."). Each circle is the account, filled to
  // where it stands: down 50%, then after gains of 25%, 50% and 100% on what
  // is left. Arithmetic on the book's own numbers, nothing else.
  D.climb = () => {
    const g = svg(880, 500, "Lose 50% and you need 100% to get back to even");
    const r = 88, cy = 210, steps = [
      [.5, "look", "Down 50%", "half the account left"],
      [.625, "hang", "+25%", "still down 37.5%"],
      [.75, "step", "+50%", "still down 25%"],
      [1, "scope", "+100%", "back to even"]];
    steps.forEach(([f, pose, a, b], k) => {
      const cx = 110 + k * 220, id = "cl" + Math.random().toString(36).slice(2, 7) + k;
      const clip = s("clipPath", { id }, g); s("circle", { cx, cy, r }, clip);
      const top = cy + r - 2 * r * f;
      s("rect", { x: cx - r, y: top, width: 2 * r, height: 2 * r * f, fill: V("red"), "clip-path": `url(#${id})` }, g);
      s("circle", { cx, cy, r, fill: "none", stroke: V("red"), "stroke-width": 1.6 }, g);
      const H = 44;
      if (pose === "look") man(g, cx + 6, top, H, pose);
      if (pose === "hang") man(g, cx + 4, cy - r + 1.18 * H, H, pose);
      if (pose === "step") man(g, cx - 6, cy - r + 1, H, pose);
      if (pose === "scope") man(g, cx, cy - r, H, pose);
      s("circle", { cx: cx - 30, cy: 380, r: 9, fill: V("ink") }, g);
      t(g, cx - 30, 418, a, "hot big", "start").setAttribute("x", cx - 38);
      t(g, cx - 38, 444, b, "dim", "start");
    });
    s("line", { x1: 80, x2: 740, y1: 380, y2: 380, stroke: V("grey-3"), "stroke-width": 1 }, g);
    return g;
  };

  // Style sample: the red-tie figure in three poses.
  D.bossPoses = () => {
    const g = svg(880, 340, "Cartoon figure with a red tie in three poses");
    boss(g, 130, 300, 230, "hips", { shades: true });
    boss(g, 400, 300, 230, "point");
    s("rect", { x: 470, y: 60, width: 150, height: 90, fill: "#fff", stroke: INK, "stroke-width": 3, rx: 8 }, g);
    t(g, 545, 100, "PROTECT", "boss-card");
    t(g, 545, 132, "CAPITAL", "boss-card red-word");
    boss(g, 740, 300, 230, "soh");
    t(g, 740, 330, "$SOH: sit on hands", "dim");
    return g;
  };

  // Video scenes, named by principle: p1Gap, p1Killer, p2Basis and so on;
  // Chapters 2 to 4 by chapter and part: c2p1Tried, c3p2Street.
  ["p1", "p2", "p3", "p4", "c2p1", "c2p2", "c2p3", "c2p4", "c2p5", "c3p1", "c3p2", "c3p3", "c4p1", "c4p2", "c4p3"].forEach(v => Object.entries(PA[v]).forEach(([k, f]) => { D[v + k[0].toUpperCase() + k.slice(1)] = f; }));

  // Key terms are static: the glossary popover and Vocabulary use the term version.
  // Interactive Learn diagrams have a Reset under them.
  const TERM = { rvalue: "rvalueTerm" };
  // Drill figures, called by the trainer with the item's own numbers.
  const drill = { r: PA.drillR, recovery: PA.drillRecovery, double: PA.drillDouble, ladder: PA.drillLadder, breakeven: PA.drillBreakeven, confirm: PA.confirm, planChart: PA.planChart, planCalendar: PA.planCalendar, replay: PA.replayChart };
  // kit and add: draft boards register here (course/dev only).
  return { kit: PA.kit, add: (name, f) => { D[name] = f; }, drill, make: (name, v) => D[name] ? D[name](v) : null, term: name => D[TERM[name] || name] ? D[TERM[name] || name]() : null, has: name => !!D[name] };
})();

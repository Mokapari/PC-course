// Key terms, second round: the owner's chosen idea for each term, drawn in style A and style B.
// A editorial cream (solid red and black forms, hairlines, big serif).
// B architect's notation (hairline outlines, hatching, dimension lines, small caps, mono numbers).

const KT2 = (() => {
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;
  const S = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const FAM = { serif: '"EB Garamond", Garamond, Georgia, serif', sans: 'Montserrat, "Helvetica Neue", Arial, sans-serif', mono: '"JetBrains Mono", Menlo, monospace' };
  const T = (p, x, y, str, o = {}) => {
    const e = S("text", { x, y, "text-anchor": o.a || "start", "font-family": FAM[o.f || "sans"], "font-size": o.s || 13, "font-weight": o.w || 500, fill: o.c || "#000", "letter-spacing": o.ls || 0, "font-style": o.i ? "italic" : "normal" }, p);
    e.textContent = str; return e;
  };
  const cap = (p, x, y, str, c, o = {}) => T(p, x, y, str.toUpperCase(), { s: 10.5, w: 600, ls: "0.14em", c, ...o });
  const L = (p, x1, y1, x2, y2, c, w = 1, o = {}) => S("line", { x1, y1, x2, y2, stroke: c, "stroke-width": w, ...o }, p);
  const R = (p, x, y, w, h, fill, o = {}) => S("rect", { x, y, width: w, height: h, fill, ...o }, p);
  const C = (p, cx, cy, r, fill, o = {}) => S("circle", { cx, cy, r, fill, ...o }, p);
  const P = (p, d, o = {}) => S("path", { d, fill: "none", ...o }, p);
  const plate = (bg, label) => { const g = S("svg", { viewBox: "0 0 640 400", role: "img", "aria-label": label }); R(g, 0, 0, 640, 400, bg); return g; };
  const arrow = (p, x1, y1, x2, y2, c, w = 1) => {
    L(p, x1, y1, x2, y2, c, w);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    P(p, `M${x2} ${y2} L${x2 - h * Math.cos(a - .45)} ${y2 - h * Math.sin(a - .45)} M${x2} ${y2} L${x2 - h * Math.cos(a + .45)} ${y2 - h * Math.sin(a + .45)}`, { stroke: c, "stroke-width": w });
  };
  const hatch = (g, c) => {
    const id = "kt2h" + (++uid), defs = S("defs", {}, g);
    const pat = S("pattern", { id, width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    L(pat, 0, 0, 0, 7, c, .8);
    return `url(#${id})`;
  };
  // A dimension line with end ticks.
  const dimV = (p, x, y1, y2, c) => { L(p, x, y1, x, y2, c, .8); L(p, x - 5, y1, x + 5, y1, c, .8); L(p, x - 5, y2, x + 5, y2, c, .8); };
  const dimH = (p, x1, x2, y, c) => { L(p, x1, y, x2, y, c, .8); L(p, x1, y - 5, x1, y + 5, c, .8); L(p, x2, y - 5, x2, y + 5, c, .8); };

  const A = { bg: "#ebe6dd", ink: "#151413", red: "#c72026", mid: "#8f8a82", band: "#e0d9cc" };
  const B = { bg: "#f3f0ea", ink: "#1f1e1c", red: "#c72026", mid: "#8a857d", soft: "#c9c2b6", redSoft: "#e2a3a5" };

  const SOURCES = ["research reports", "Twitter", "YouTube", "“experts”", "indicators", "lines on charts"];
  const STEPS = ["Protect Capital", "The stop", "The target", "The timeframe", "Binary events", "Index trends"];
  const EVENTS = "earnings · news and social media · macro data · FOMC · OPEX · holidays";
  const ECHO = "“Trading inside an echo chamber always leads to failure.”";
  const CANDLES = [[2, 3.2, 3.6, 1.6], [3.2, 4.6, 5, 2.8], [4.5, 5.8, 6.4, 4.1], [5.8, 7.2, 7.6, 5.5], [7.2, 6.6, 8.4, 6.2], [6.6, 5.9, 7, 5.4], [5.9, 6.7, 7.3, 5.6], [6.7, 6.1, 7.1, 5.8]];
  const cy = v => 340 - v * 28, HIGH = cy(8.4), LOW = cy(1.6);
  const candles = (g, x0, step, w, up, downFill, wick) => CANDLES.forEach(([o, c, h, l], i) => {
    const x = x0 + i * step, top = cy(Math.max(o, c)), ht = Math.abs(cy(o) - cy(c));
    L(g, x, cy(h), x, cy(l), wick, 1.2);
    if (c >= o) R(g, x - w / 2, top, w, ht, up);
    else R(g, x - w / 2, top, w, ht, downFill, { stroke: wick, "stroke-width": 1.2 });
  });
  // Binary events: the week as five frames.
  const fx = i => 60 + i * 106, EX = fx(3) + 48, EY = 212, FTOP = 130, FBOT = 290;
  const PRICE = `70,222 120,210 170,224 230,206 290,216 340,204 395,214 ${EX},${EY}`;
  // Price for confirmation bias: a line of its own, nothing flows into it.
  const zig = (x0, y0, w) => [[0, 8], [.1, -4], [.2, 10], [.32, 2], [.44, 16], [.56, 6], [.68, 22], [.8, 12], [.9, 26], [1, 20]].map(([f, d]) => `${x0 + f * w},${y0 + d}`).join(" ");
  // Protect capital: rings and the label rows.
  const RINGS = [85, 110, 135, 160, 185];

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // The lesson diagram: step the gain beside a fixed loss.
  const stepper = (paint, start = 1.5) => {
    const box = el("div"), ctl = el("div", "kt-ctl");
    let r = start;
    const go = d => { r = d == null ? start : Math.min(3.5, Math.max(.5, r + d)); box.firstChild.replaceWith(paint(r)); };
    const btn = (t, d, lab) => { const b = el("button", "btn", t); b.setAttribute("aria-label", lab); b.onclick = () => go(d); return b; };
    box.append(paint(r));
    ctl.append(btn("−", -.5, "Less gain"), btn("+", .5, "More gain"), btn("Reset", null, "Reset"));
    return [box, ctl];
  };

  const draw = {
    rvalue: {
      A() {
        const g = plate(A.bg, "R-Value, style A");
        T(g, 40, 64, "R-Value", { f: "serif", s: 30, c: A.ink });
        cap(g, 40, 88, "estimated gain ÷ estimated loss", A.mid);
        T(g, 32, 258, "2.0", { f: "serif", s: 150, c: A.ink });
        cap(g, 42, 290, "minimum", A.red);
        T(g, 42, 318, "average is closer to 2.5", { f: "serif", i: 1, s: 17, c: A.ink });
        const base = 340, u = 90;
        L(g, 340, base, 610, base, A.ink, 1);
        R(g, 380, base - u, 80, u, A.red);
        R(g, 490, base - 2 * u, 80, 2 * u, A.ink);
        L(g, 490, base - u, 570, base - u, A.bg, 1.5);
        L(g, 350, base - 2 * u, 610, base - 2 * u, A.ink, 1, { "stroke-dasharray": "2 4" });
        cap(g, 610, base - 2 * u - 10, "two times the loss", A.mid, { a: "end" });
        cap(g, 420, base + 24, "loss", A.ink, { a: "middle" });
        cap(g, 530, base + 24, "gain", A.ink, { a: "middle" });
        return g;
      },
      B() {
        const g = plate(B.bg, "R-Value, style B"), base = 330, u = 86;
        T(g, 40, 46, "R-VALUE", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 70, "estimated gain ÷ estimated loss", { f: "serif", i: 1, s: 15, c: B.ink });
        T(g, 32, 250, "2.0", { f: "serif", s: 130, c: B.ink });
        cap(g, 42, 282, "minimum", B.red);
        T(g, 42, 308, "average is closer to 2.5", { f: "serif", i: 1, s: 16, c: B.ink });
        L(g, 340, base, 620, base, B.ink, .8);
        R(g, 390, base - u, 76, u, hatch(g, B.redSoft), { stroke: B.red, "stroke-width": 1.2 });
        R(g, 496, base - 2 * u, 76, 2 * u, hatch(g, B.soft), { stroke: B.ink, "stroke-width": 1.2 });
        L(g, 496, base - u, 572, base - u, B.ink, .8);
        dimV(g, 372, base, base - u, B.ink);
        T(g, 362, base - u / 2 + 4, "1", { f: "mono", s: 11, c: B.ink, a: "end" });
        dimV(g, 590, base, base - u, B.ink); dimV(g, 590, base - u, base - 2 * u, B.ink);
        T(g, 600, base - u / 2 + 4, "1", { f: "mono", s: 11, c: B.ink });
        T(g, 600, base - 1.5 * u + 4, "2", { f: "mono", s: 11, c: B.ink });
        L(g, 380, base - 2 * u, 620, base - 2 * u, B.red, 1, { "stroke-dasharray": "4 3" });
        cap(g, 620, base - 2 * u - 10, "minimum 2.0", B.red, { a: "end" });
        cap(g, 428, base + 22, "loss", B.ink, { a: "middle" });
        cap(g, 534, base + 22, "gain", B.ink, { a: "middle" });
        return g;
      }
    },

    // The lesson version: the student steps the gain; the loss stays one unit.
    rvalueLesson: {
      A() {
        return stepper(r => {
          const g = plate(A.bg, "R-Value: step the gain"), base = 330, U = 62, ok = r >= 2, gx = 300;
          T(g, 40, 58, "R-Value", { f: "serif", s: 30, c: A.ink });
          cap(g, 40, 82, "step the gain, the loss stays one unit", A.mid);
          T(g, 36, 250, r.toFixed(1), { f: "serif", s: 110, c: ok ? A.ink : A.mid });
          T(g, 42, 290, ok ? "Qualifies." : "Below 2.0: no trade.", { f: "serif", i: 1, s: 20, c: A.ink });
          L(g, 280, base, 540, base, A.ink, 1);
          for (let k = 0; k < Math.ceil(r); k++) {
            const h = Math.min(1, r - k) * U;
            R(g, gx, base - k * U - h, 80, h - 2, ok ? A.ink : A.mid);
          }
          R(g, 420, base - U, 80, U, A.red);
          L(g, 280, base - 2 * U, 620, base - 2 * U, A.red, 1.2, { "stroke-dasharray": "4 4" });
          cap(g, 620, base - 2 * U - 10, "minimum 2.0", A.red, { a: "end" });
          cap(g, gx + 40, base + 24, "gain", A.ink, { a: "middle" });
          cap(g, 460, base + 24, "loss", A.ink, { a: "middle" });
          return g;
        });
      },
      B() {
        return stepper(r => {
          const g = plate(B.bg, "R-Value: step the gain"), base = 330, U = 62, ok = r >= 2, rx = 262, gx = 300;
          T(g, 40, 46, "R-VALUE", { s: 12, w: 700, ls: "0.18em", c: B.ink });
          T(g, 40, 70, "step the gain, the loss stays one unit", { f: "serif", i: 1, s: 15, c: B.ink });
          T(g, 40, 200, "R " + r.toFixed(1), { f: "mono", s: 40, c: ok ? B.ink : B.mid });
          cap(g, 42, 232, ok ? "qualifies" : "below 2.0: no trade", ok ? B.ink : B.mid);
          L(g, rx, base, rx, base - 3.5 * U, B.ink, .8);
          for (let k = 0; k <= 7; k++) {
            const y = base - k * U / 2, major = k % 2 === 0;
            L(g, rx - (major ? 8 : 4), y, rx, y, B.ink, .8);
            if (major) T(g, rx - 12, y + 4, (k / 2).toFixed(1), { f: "mono", s: 10, c: B.mid, a: "end" });
          }
          L(g, rx, base, 620, base, B.ink, .8);
          R(g, gx, base - r * U, 80, r * U, hatch(g, ok ? B.soft : "#dcd6cc"), { stroke: ok ? B.ink : B.mid, "stroke-width": 1.2 });
          for (let k = 1; k < r; k++) L(g, gx, base - k * U, gx + 80, base - k * U, ok ? B.ink : B.mid, .8);
          R(g, 430, base - U, 80, U, hatch(g, B.redSoft), { stroke: B.red, "stroke-width": 1.2 });
          L(g, rx, base - 2 * U, 620, base - 2 * U, B.red, 1.2);
          cap(g, 620, base - 2 * U - 10, "minimum 2.0", B.red, { a: "end" });
          cap(g, gx + 40, base + 22, "gain", B.ink, { a: "middle" });
          cap(g, 470, base + 22, "loss", B.ink, { a: "middle" });
          return g;
        });
      }
    },

    // $SOH: each day is a decision; most are $SOH, the few that qualify are trades.
    soh: {
      A() {
        const g = plate(A.bg, "$SOH, style A"), x0 = 330, y0 = 92, a = 44, gap = 12, reds = ["0,3", "2,1"];
        T(g, 40, 92, "$SOH", { f: "serif", s: 72, c: A.ink });
        T(g, 42, 124, "Sit On Hands.", { f: "serif", i: 1, s: 20, c: A.ink });
        T(g, 42, 286, "Not a failure.", { f: "serif", s: 20, c: A.ink });
        T(g, 42, 312, "It is PROTECTING CAPITAL.", { f: "serif", s: 20, c: A.ink });
        cap(g, 42, 352, "one month, illustrative", A.mid);
        ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, x0 + c * (a + gap) + a / 2, y0 - 14, d, A.mid, { a: "middle" }));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = x0 + c * (a + gap), y = y0 + r * (a + gap), red = reds.includes(r + "," + c);
          if (red) C(g, x + a / 2, y + a / 2, a / 2, A.red); else R(g, x, y, a, a, A.ink);
          cap(g, x + a / 2, y + a / 2 + 3.5, red ? "trade" : "$soh", red ? "#fff" : A.bg, { a: "middle", s: 8.5, ls: "0.08em" });
        }
        return g;
      },
      B() {
        const g = plate(B.bg, "$SOH, style B"), x0 = 330, y0 = 96, a = 44, gap = 12, reds = ["0,3", "2,1"];
        T(g, 40, 46, "$SOH · SIT ON HANDS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 70, "Deliberate inaction when no qualifying setup exists.", { f: "serif", i: 1, s: 15, c: B.ink });
        T(g, 40, 250, "Not a failure.", { f: "serif", s: 20, c: B.ink });
        T(g, 40, 276, "It is PROTECTING CAPITAL.", { f: "serif", s: 20, c: B.ink });
        cap(g, 40, 316, "one month, illustrative", B.mid);
        ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, x0 + c * (a + gap) + a / 2, y0 - 12, d, B.mid, { a: "middle" }));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = x0 + c * (a + gap), y = y0 + r * (a + gap), red = reds.includes(r + "," + c);
          if (red) { C(g, x + a / 2, y + a / 2, a / 2 - 1, B.red); cap(g, x + a / 2, y + a / 2 + 3.5, "trade", "#fff", { a: "middle", s: 8.5, ls: "0.08em" }); }
          else { R(g, x, y, a, a, "none", { stroke: B.ink, "stroke-width": 1 }); T(g, x + a / 2, y + a / 2 + 4, "$SOH", { f: "mono", s: 10, c: B.ink, a: "middle" }); }
        }
        const by = y0 + 4 * (a + gap) + 6;
        dimH(g, x0, x0 + 5 * a + 4 * gap, by, B.ink);
        T(g, x0 + (5 * a + 4 * gap) / 2, by + 20, "one week", { f: "serif", i: 1, s: 13, c: B.ink, a: "middle" });
        return g;
      }
    },

    // Binary events: an event inside the timeframe splits the outcome, and it cannot be predicted.
    binary: {
      A() {
        const g = plate(A.bg, "Binary events, style A");
        T(g, 40, 50, "Binary Events", { f: "serif", s: 30, c: A.ink });
        T(g, 40, 76, "inside the trade thesis timeframe", { f: "serif", i: 1, s: 16, c: A.ink });
        L(g, fx(0), 108, fx(4) + 96, 108, A.ink, .8); L(g, fx(0), 108, fx(0), 116, A.ink, .8); L(g, fx(4) + 96, 108, fx(4) + 96, 116, A.ink, .8);
        cap(g, 320, 100, "your trade thesis timeframe", A.mid, { a: "middle" });
        ["mon", "tue", "wed", "thu", "fri"].forEach((d, i) => {
          R(g, fx(i), FTOP, 96, FBOT - FTOP, A.band);
          cap(g, fx(i) + 48, FBOT + 18, d, i === 3 ? A.red : A.mid, { a: "middle" });
        });
        S("polyline", { points: PRICE, fill: "none", stroke: A.ink, "stroke-width": 4, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
        P(g, `M${EX} ${EY} C490 ${EY} 500 152 572 148`, { stroke: A.ink, "stroke-width": 2.4 });
        P(g, `M${EX} ${EY} C490 ${EY} 500 272 572 276`, { stroke: A.ink, "stroke-width": 2.4 });
        C(g, 574, 148, 4, A.ink); C(g, 574, 276, 4, A.ink);
        T(g, 606, 160, "?", { f: "serif", i: 1, s: 30, c: A.ink, a: "middle" });
        T(g, 606, 288, "?", { f: "serif", i: 1, s: 30, c: A.ink, a: "middle" });
        C(g, EX, EY, 16, A.red);
        cap(g, EX, 172, "the event", A.red, { a: "middle" });
        T(g, EX, 334, "its outcome cannot be predicted", { f: "serif", i: 1, s: 15, c: A.ink, a: "middle" });
        T(g, 40, 380, EVENTS, { f: "serif", s: 15, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Binary events, style B");
        T(g, 40, 44, "BINARY EVENTS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 66, "inside the trade thesis timeframe", { f: "serif", i: 1, s: 15, c: B.ink });
        arrow(g, 320, 108, fx(0) + 1, 108, B.ink, .8); arrow(g, 320, 108, fx(4) + 95, 108, B.ink, .8);
        R(g, 212, 100, 216, 16, B.bg);
        cap(g, 320, 112, "trade thesis timeframe", B.ink, { a: "middle" });
        ["mon", "tue", "wed", "thu", "fri"].forEach((d, i) => {
          R(g, fx(i), FTOP, 96, FBOT - FTOP, "none", { stroke: B.ink, "stroke-width": .9 });
          cap(g, fx(i) + 48, FBOT + 18, d, i === 3 ? B.red : B.mid, { a: "middle" });
        });
        L(g, EX, FTOP, EX, FBOT, B.red, .8, { "stroke-dasharray": "2 3" });
        cap(g, EX, FTOP + 18, "event", B.red, { a: "middle" });
        S("polyline", { points: PRICE, fill: "none", stroke: B.ink, "stroke-width": 1.2 }, g);
        P(g, `M${EX} ${EY} C490 ${EY} 500 152 572 148`, { stroke: B.ink, "stroke-width": 1.6 });
        P(g, `M${EX} ${EY} C490 ${EY} 500 272 572 276`, { stroke: B.ink, "stroke-width": 1.6 });
        C(g, 572, 148, 3.5, B.bg, { stroke: B.ink, "stroke-width": 1.2 }); C(g, 572, 276, 3.5, B.bg, { stroke: B.ink, "stroke-width": 1.2 });
        T(g, 606, 156, "?", { f: "serif", i: 1, s: 24, c: B.ink, a: "middle" });
        T(g, 606, 284, "?", { f: "serif", i: 1, s: 24, c: B.ink, a: "middle" });
        C(g, EX, EY, 6, B.red);
        L(g, EX, FBOT + 26, EX, FBOT + 34, B.ink, .8);
        T(g, EX, 342, "its outcome cannot be predicted", { f: "serif", i: 1, s: 14, c: B.ink, a: "middle" });
        T(g, 40, 382, EVENTS, { f: "serif", s: 14, c: B.ink });
        return g;
      }
    },

    // Price discovery: a level with data on one side and none on the other.
    discovery: {
      A() {
        const g = plate(A.bg, "Price discovery, style A");
        T(g, 40, 44, "Price Discovery", { f: "serif", s: 28, c: A.ink });
        R(g, 40, HIGH, 570, LOW - HIGH, A.band);
        L(g, 40, HIGH, 610, HIGH, A.red, 1.2);
        L(g, 40, LOW, 610, LOW, A.red, 1.2);
        cap(g, 40, HIGH - 8, "high, including the wick", A.ink);
        cap(g, 40, LOW + 18, "low, including the wick", A.ink);
        T(g, 606, HIGH - 24, "no data", { f: "serif", i: 1, s: 20, c: A.ink, a: "end" });
        T(g, 606, LOW + 40, "no data", { f: "serif", i: 1, s: 20, c: A.ink, a: "end" });
        T(g, 600, 212, "data", { f: "serif", i: 1, s: 20, c: A.ink, a: "end" });
        candles(g, 240, 40, 18, A.ink, A.band, A.ink);
        C(g, 240 + 4 * 40, HIGH, 4, A.red); C(g, 240, LOW, 4, A.red);
        T(g, 40, 382, "Where price previously stopped going up or down on the Daily Chart.", { f: "serif", i: 1, s: 14, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Price discovery, style B");
        T(g, 40, 40, "PRICE DISCOVERY", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        R(g, 40, HIGH, 570, LOW - HIGH, hatch(g, B.soft));
        L(g, 40, HIGH, 610, HIGH, B.ink, 1, { "stroke-dasharray": "5 4" });
        L(g, 40, LOW, 610, LOW, B.ink, 1, { "stroke-dasharray": "5 4" });
        cap(g, 40, HIGH - 8, "high, including the wick", B.ink);
        cap(g, 40, LOW + 18, "low, including the wick", B.ink);
        cap(g, 610, HIGH - 30, "no data", B.mid, { a: "end" });
        cap(g, 610, LOW + 34, "no data", B.mid, { a: "end" });
        R(g, 560, 196, 50, 16, B.bg);
        cap(g, 606, 208, "data", B.ink, { a: "end" });
        candles(g, 240, 40, 18, B.ink, B.bg, B.ink);
        C(g, 240 + 4 * 40, HIGH, 4, B.red); C(g, 240, LOW, 4, B.red);
        T(g, 40, 382, "Where price previously stopped going up or down on the Daily Chart.", { f: "serif", i: 1, s: 14, c: B.ink });
        return g;
      }
    },

    // Confirmation bias: every source flows into what you want it to mean; out comes the thesis. Price never enters.
    bias: {
      A() {
        const g = plate(A.bg, "Confirmation bias, style A"), cx = 360, cyy = 180;
        T(g, 40, 52, "Confirmation Bias", { f: "serif", s: 30, c: A.ink });
        SOURCES.forEach((s, i) => {
          const y = 98 + i * 34, ty = cyy + (i - 2.5) * 6;
          T(g, 40, y + 5, s, { f: "serif", s: 15, c: A.ink });
          P(g, `M168 ${y} C250 ${y} 260 ${ty} ${cx - 50} ${ty}`, { stroke: A.ink, "stroke-width": 1.6 });
        });
        C(g, cx, cyy, 46, A.red);
        T(g, cx, cyy - 4, "what I want", { s: 11.5, w: 600, c: "#fff", a: "middle" });
        T(g, cx, cyy + 13, "it to mean", { s: 11.5, w: 600, c: "#fff", a: "middle" });
        L(g, cx + 46, cyy, 486, cyy, A.ink, 4);
        S("polygon", { points: `484,${cyy - 9} 500,${cyy} 484,${cyy + 9}`, fill: A.ink }, g);
        T(g, 510, cyy - 4, "confirms", { f: "serif", s: 19, c: A.ink });
        T(g, 510, cyy + 18, "my thesis", { f: "serif", s: 19, c: A.ink });
        S("polyline", { points: zig(330, 296, 270), fill: "none", stroke: A.ink, "stroke-width": 1.2, "stroke-linejoin": "round" }, g);
        cap(g, 318, 312, "price", A.ink, { a: "end" });
        T(g, 318, 330, "never an input", { f: "serif", i: 1, s: 14, c: A.mid, a: "end" });
        T(g, 40, 384, ECHO, { f: "serif", i: 1, s: 16, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Confirmation bias, style B"), cx = 360, cyy = 180, r0 = 34;
        T(g, 40, 40, "CONFIRMATION BIAS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 62, "filtering incoming information through the lens of what they want it to mean", { f: "serif", i: 1, s: 13.5, c: B.ink });
        SOURCES.forEach((s, i) => {
          const y = 98 + i * 34, x = 176, a = Math.atan2(cyy - y, cx - x);
          C(g, x, y, 4.5, B.bg, { stroke: B.ink, "stroke-width": 1.1 });
          T(g, x - 12, y + 4, s, { f: "serif", s: 14, c: B.ink, a: "end" });
          arrow(g, x + 7 * Math.cos(a), y + 7 * Math.sin(a), cx - (r0 + 6) * Math.cos(a), cyy - (r0 + 6) * Math.sin(a), B.ink, .9);
        });
        C(g, cx, cyy, r0, B.red);
        cap(g, cx, cyy - 2, "what i want", "#fff", { a: "middle", s: 8, ls: "0.06em" });
        cap(g, cx, cyy + 10, "it to mean", "#fff", { a: "middle", s: 8, ls: "0.06em" });
        arrow(g, cx + r0 + 4, cyy, 474, cyy, B.ink, 1);
        R(g, 480, cyy - 20, 128, 40, "none", { stroke: B.ink, "stroke-width": 1 });
        cap(g, 544, cyy + 4, "my thesis", B.ink, { a: "middle" });
        R(g, 300, 270, 310, 74, "none", { stroke: B.mid, "stroke-width": .9, "stroke-dasharray": "3 3" });
        cap(g, 312, 288, "price", B.ink);
        S("polyline", { points: zig(380, 290, 210), fill: "none", stroke: B.ink, "stroke-width": 1.1 }, g);
        cap(g, 610, 262, "no arrow in", B.mid, { a: "end" });
        T(g, 40, 384, ECHO, { f: "serif", i: 1, s: 15, c: B.ink });
        return g;
      }
    },

    // Rule 1 PROTECT CAPITAL: every decision passes through one question at the centre.
    protect: {
      A() {
        const g = plate(A.bg, "Protect capital, style A"), cx = 440, cyy = 210;
        RINGS.forEach(r => C(g, cx, cyy, r, "none", { stroke: A.ink, "stroke-width": 1 }));
        C(g, cx, cyy, 60, A.red);
        T(g, cx, cyy - 3, "PROTECT", { s: 12, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
        T(g, cx, cyy + 14, "CAPITAL", { s: 12, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
        RINGS.forEach((r, i) => {
          const y = cyy + 52 - i * 26, x = cx - Math.sqrt(r * r - (y - cyy) ** 2);
          C(g, x, y, 3.2, A.ink);
          L(g, 212, y, x - 6, y, A.mid, .7);
          T(g, 204, y + 5, (i + 2) + "  " + STEPS[i + 1].toLowerCase(), { f: "serif", s: 15, c: A.ink, a: "end" });
        });
        T(g, 40, 56, "Does this action", { f: "serif", s: 24, c: A.ink });
        T(g, 40, 84, "PROTECT CAPITAL?", { f: "serif", s: 24, c: A.ink });
        T(g, 40, 378, "If the answer is no, you do not proceed.", { f: "serif", i: 1, s: 16, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Protect capital, style B"), cx = 440, cyy = 210;
        RINGS.forEach((r, i) => C(g, cx, cyy, r, "none", { stroke: B.ink, "stroke-width": .8, "stroke-dasharray": i % 2 ? "1 4" : "none" }));
        C(g, cx, cyy, 60, "none", { stroke: B.red, "stroke-width": 1 });
        C(g, cx, cyy, 40, B.red);
        cap(g, cx, cyy - 2, "protect", "#fff", { a: "middle", s: 9, ls: "0.08em" });
        cap(g, cx, cyy + 11, "capital", "#fff", { a: "middle", s: 9, ls: "0.08em" });
        RINGS.forEach((r, i) => {
          const y = cyy + 52 - i * 26, x = cx - Math.sqrt(r * r - (y - cyy) ** 2);
          C(g, x, y, 3.5, B.bg, { stroke: B.ink, "stroke-width": 1.1 });
          L(g, 212, y, x - 5, y, B.ink, .7);
          cap(g, 204, y + 4, STEPS[i + 1], B.ink, { a: "end" });
          T(g, 222, y - 4, String(i + 2), { f: "mono", s: 10, c: B.mid });
        });
        T(g, 40, 40, "RULE 1 PROTECT CAPITAL", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 62, "every step of the process is", { f: "serif", i: 1, s: 15, c: B.ink });
        T(g, 40, 80, "filtered through one question", { f: "serif", i: 1, s: 15, c: B.ink });
        T(g, 40, 380, "If the answer is no, you do not proceed.", { f: "serif", i: 1, s: 15, c: B.ink });
        return g;
      }
    }
  };

  const STYLES = [
    ["A", "Editorial, cream", "Solid red and black forms, hairlines, a big serif."],
    ["B", "Architect’s notation", "Hairline outlines, hatching, dimension lines, small caps, mono numbers."]
  ];
  const TERMS = [
    ["rvalue", "R-Value", "The gain, counted in units of the loss, must reach 2.0.", "Owner: A for the key term; the lesson diagram is the current idea (gain beside loss, step the gain)."],
    ["soh", "SOH", "Most days are $SOH. The few that qualify are trades.", "Owner: the tile grid from E, in A’s look, with $SOH and trade on each day. The first sheet’s B (timeline) is the backup."],
    ["binary", "Binary Events", "An event inside your timeframe splits the outcome, and it cannot be predicted.", "Owner: B, with D’s stronger split through Friday and its note on the event."],
    ["discovery", "Price Discovery", "A level with data on one side and none on the other.", "Owner: B."],
    ["bias", "Confirmation Bias", "Every source flows into what you want it to mean, and out comes your thesis. Price never enters.", "Owner: A with an output and a disconnect from price. The first sheet’s B (ring) is the backup."],
    ["protect", "Rule 1 PROTECT CAPITAL", "Every decision passes through one question at the centre.", "Owner: C’s idea (rings, PROTECT CAPITAL at the centre) in A’s look."]
  ];

  const find = (o, term) => {
    if (Array.isArray(o)) { for (const v of o) { const r = find(v, term); if (r) return r; } }
    else if (o && typeof o === "object") { if (o.term === term) return o; for (const v of Object.values(o)) { const r = find(v, term); if (r) return r; } }
    return null;
  };
  const pair = (sec, id) => {
    const grid = el("div", "kt-grid");
    STYLES.forEach(([k, name]) => {
      const f = el("figure", "kt-fig"), p = el("div", "kt-plate"), out = draw[id][k]();
      if (Array.isArray(out)) { p.append(out[0]); f.append(p, out[1]); } else { p.append(out); f.append(p); }
      f.append(el("figcaption", null, `<b>${k}</b>${name}`));
      grid.append(f);
    });
    sec.append(grid);
  };

  const build = async () => {
    const gl = await (await fetch("../content/glossary.json")).json();
    const key = document.getElementById("key"), nav = document.getElementById("nav"), out = document.getElementById("out");
    STYLES.forEach(([k, name, note]) => key.append(el("li", null, `<b>${k}</b>${name}<br><span>${note}</span>`)));
    TERMS.forEach(([id, term, concept, pick]) => {
      const g = find(gl, term) || {};
      nav.append(el("a", null, g.term || term)); nav.lastChild.href = "#" + id;
      const sec = el("section", "kt-term"); sec.id = id;
      sec.append(el("h2", null, g.term || term));
      if (g.def) sec.append(el("p", "kt-def", g.def.length > 420 ? g.def.slice(0, g.def.indexOf(".", 300) + 1) + " …" : g.def));
      if (g.source) sec.append(el("p", "kt-src", g.source));
      sec.append(el("p", "kt-concept", `<em>CONCEPT</em>${concept}`));
      sec.append(el("p", "kt-src", pick));
      pair(sec, id);
      if (id === "rvalue") {
        sec.append(el("h3", "kt-sub", "In the lesson: step the gain"));
        pair(sec, "rvalueLesson");
      }
      out.append(sec);
    });
  };
  return { build };
})();
KT2.build();

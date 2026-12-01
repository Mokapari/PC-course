// Key-term style comparison: the current diagram plus five redraws (A to E) per term.
// A editorial cream, B architect's notation, C concept on black,
// D replica of the cream infographics, E replica of the dark infographics.

const KT = (() => {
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
  const poly = (p, pts, fill, o = {}) => S("polygon", { points: pts.map(q => q.join(",")).join(" "), fill, ...o }, p);
  const plate = (bg, label) => { const g = S("svg", { viewBox: "0 0 640 400", role: "img", "aria-label": label }); R(g, 0, 0, 640, 400, bg); return g; };
  const arrow = (p, x1, y1, x2, y2, c, w = 1) => {
    L(p, x1, y1, x2, y2, c, w);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    P(p, `M${x2} ${y2} L${x2 - h * Math.cos(a - .45)} ${y2 - h * Math.sin(a - .45)} M${x2} ${y2} L${x2 - h * Math.cos(a + .45)} ${y2 - h * Math.sin(a + .45)}`, { stroke: c, "stroke-width": w });
  };
  const hatch = (g, c) => {
    const id = "kth" + (++uid), defs = S("defs", {}, g);
    const pat = S("pattern", { id, width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    L(pat, 0, 0, 0, 7, c, .7);
    return `url(#${id})`;
  };
  // A smooth curve through points (Catmull-Rom as cubic Beziers), so marks sit exactly on the path.
  const smooth = pts => {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
    }
    return d;
  };
  // Isometric prism; (x, y) is the front bottom corner.
  const iso = (p, x, y, a, h, c) => {
    const dx = .866 * a, dy = .5 * a, F = [x, y], Rt = [x + dx, y - dy], Lt = [x - dx, y - dy], Bk = [x, y - a], up = q => [q[0], q[1] - h];
    poly(p, [Lt, F, up(F), up(Lt)], c.left);
    poly(p, [F, Rt, up(Rt), up(F)], c.right);
    poly(p, [up(Lt), up(F), up(Rt), up(Bk)], c.top);
  };
  const sector = (cx, cy, r0, r1, a0, a1) => {
    const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
    return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3} Z`;
  };

  const A = { bg: "#ebe6dd", ink: "#151413", red: "#c72026", mid: "#8f8a82" };
  const B = { bg: "#f3f0ea", ink: "#1f1e1c", red: "#c72026", mid: "#8a857d", soft: "#cfc9be" };
  const K = { bg: "#050505", ink: "#ece7de", red: "#c72026", mid: "#77736c", soft: "#2a2927" };
  const D = { bg: "#f0ece4", ink: "#1b1b1b", red: "#c72026", path: "#86a09b", body: "#5a5a5a", prism: { top: "#d8453e", left: "#c72026", right: "#6b1013" } };
  const E = { bg: "#232323", tiles: ["#f2f2f2", "#d9d9d9", "#bfbfbf", "#a6a6a6"], red: "#d8262e", panel: "#333333", text: "#ffffff", dim: "#8c8c8c", dark: "#262626" };

  const num = (p, x, y, n, title, lines, o = {}) => {
    T(p, x, y, n, { s: 22, w: 800, c: D.ink });
    T(p, x + 36, y - 4, title, { s: 13.5, w: 700, c: D.ink });
    (lines || []).forEach((l, i) => T(p, x + 36, y + 14 + i * 15, l, { s: 11, w: 500, c: D.body }));
  };
  const SOURCES = ["research reports", "Twitter", "YouTube", "“experts”", "indicators", "lines on charts"];
  const STEPS = ["Protect Capital", "The stop", "The target", "The timeframe", "Binary events", "Index trends"];
  const EVENTS = "earnings · news and social media · macro data · FOMC · OPEX · holidays";
  // Candles for price discovery: [open, close, high, low], units only.
  const CANDLES = [[2, 3.2, 3.6, 1.6], [3.2, 4.6, 5, 2.8], [4.5, 5.8, 6.4, 4.1], [5.8, 7.2, 7.6, 5.5], [7.2, 6.6, 8.4, 6.2], [6.6, 5.9, 7, 5.4], [5.9, 6.7, 7.3, 5.6], [6.7, 6.1, 7.1, 5.8]];
  const cy = v => 340 - v * 28, HIGH = cy(8.4), LOW = cy(1.6);
  const candles = (g, x0, step, w, up, down, wick) => CANDLES.forEach(([o, c, h, l], i) => {
    const x = x0 + i * step;
    L(g, x, cy(h), x, cy(l), wick, 1.2);
    const top = cy(Math.max(o, c)), ht = Math.abs(cy(o) - cy(c));
    if (c >= o) R(g, x - w / 2, top, w, ht, up);
    else R(g, x - w / 2, top, w, ht, down.fill, { stroke: down.stroke, "stroke-width": 1.2 });
  });

  const draw = {
    // R-Value: estimated gain divided by estimated loss, minimum 2.0, average closer to 2.5.
    rvalue: {
      A() {
        const g = plate(A.bg, "R-Value, editorial");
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
        const g = plate(B.bg, "R-Value, notation"), x0 = 110, u = 140;
        T(g, 40, 46, "R-VALUE", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 70, "estimated gain ÷ estimated loss, measured in units of the loss", { f: "serif", i: 1, s: 15, c: B.ink });
        const yl = 112;
        R(g, x0, yl - 7, u, 14, "none", { stroke: B.ink, "stroke-width": 1 });
        cap(g, x0 - 14, yl + 4, "loss", B.ink, { a: "end" });
        L(g, x0, yl + 20, x0 + u, yl + 20, B.ink, .8); L(g, x0, yl + 15, x0, yl + 25, B.ink, .8); L(g, x0 + u, yl + 15, x0 + u, yl + 25, B.ink, .8);
        T(g, x0 + u / 2, yl + 38, "1 unit", { f: "serif", i: 1, s: 13, c: B.ink, a: "middle" });
        const yr = 186;
        L(g, x0, yr, x0 + 3 * u, yr, B.ink, 1);
        for (let i = 0; i <= 30; i++) L(g, x0 + i * u / 10, yr, x0 + i * u / 10, yr - (i % 5 ? 4 : 9), B.ink, .7);
        [0, 1, 2, 3].forEach(k => T(g, x0 + k * u, yr + 18, k.toFixed(1), { f: "mono", s: 11, c: B.mid, a: "middle" }));
        cap(g, x0 - 14, yr + 4, "gain", B.ink, { a: "end" });
        L(g, x0 + 2 * u, yr - 26, x0 + 2 * u, yr, B.red, 1.2); L(g, x0 + 2 * u, yr + 24, x0 + 2 * u, 350, B.red, 1.2);
        cap(g, x0 + 2 * u, yr - 32, "minimum 2.0", B.red, { a: "middle" });
        L(g, x0 + 2.5 * u, yr - 14, x0 + 2.5 * u, yr, B.ink, .8, { "stroke-dasharray": "3 4" }); L(g, x0 + 2.5 * u, yr + 24, x0 + 2.5 * u, 350, B.ink, .8, { "stroke-dasharray": "3 4" });
        cap(g, x0 + 2.5 * u + 6, yr - 18, "average 2.5", B.mid);
        [[2.5, "qualifies"], [2.0, "qualifies"], [1.4, "no trade"]].forEach(([r, lab], k) => {
          const y = 240 + k * 44, ok = r >= 2, c = ok ? B.ink : B.mid;
          L(g, x0, y, x0 + r * u, y, c, 2.5);
          C(g, x0 + r * u, y, 5, ok ? B.red : B.bg, { stroke: ok ? B.red : B.mid, "stroke-width": 1.2 });
          T(g, x0 - 14, y + 4, "R " + r.toFixed(1), { f: "mono", s: 12, c, a: "end" });
          cap(g, x0 + 3 * u + 14, y + 4, lab, ok ? B.ink : B.mid);
        });
        return g;
      },
      C() {
        const g = plate(K.bg, "R-Value, on black"), base = 330, a = 70;
        T(g, 40, 58, "R-Value", { f: "serif", s: 30, c: K.ink });
        cap(g, 40, 82, "the gain, counted in units of the loss", K.mid);
        L(g, 90, 200 - 0, 610, 200, K.red, 1, { "stroke-dasharray": "3 4" });
        cap(g, 610, 190, "minimum 2.0", K.red, { a: "end" });
        L(g, 90, base, 610, base, K.mid, .8);
        const pair = (x, gain, ok) => {
          R(g, x, base - a, a, a, K.red);
          const gx = x + a + 16;
          for (let k = 0; k < Math.ceil(gain); k++) {
            const h = Math.min(1, gain - k) * a;
            R(g, gx, base - k * a - h + 1, a, h - 2, ok ? K.ink : K.mid);
          }
          cap(g, x + a / 2, base + 22, "loss", K.mid, { a: "middle" });
          cap(g, gx + a / 2, base + 22, "gain", K.mid, { a: "middle" });
          T(g, x + a + 8, base + 54, "R " + gain.toFixed(1), { f: "mono", s: 16, c: ok ? K.ink : K.mid, a: "middle" });
        };
        pair(130, 2.0, true);
        pair(400, 1.4, false);
        return g;
      },
      D() {
        const g = plate(D.bg, "R-Value, cream infographic");
        T(g, 40, 50, "R-Value", { s: 22, w: 700, c: D.ink });
        T(g, 40, 70, "ESTIMATED GAIN ÷ ESTIMATED LOSS", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        iso(g, 250, 340, 70, 52, D.prism);
        iso(g, 420, 340, 70, 52, D.prism);
        iso(g, 420, 288, 70, 52, D.prism);
        S("polyline", { points: "359.4,253 420,288 480.6,253", fill: "none", stroke: D.bg, "stroke-width": 1.5 }, g);
        const grey = "#8a8a8a";
        P(g, "M52 240 V318 H186", { stroke: grey, "stroke-width": 1 });
        P(g, "M500 184 V214 H486", { stroke: grey, "stroke-width": 1 });
        P(g, "M486 296 H496", { stroke: grey, "stroke-width": 1 });
        num(g, 40, 200, "01", "The loss", ["Estimated loss on the option", "if the stop is triggered."]);
        num(g, 470, 150, "02", "The gain", ["Estimated gain", "at the target."]);
        num(g, 500, 300, "03", "Divide", ["Gain ÷ loss = R.", "Minimum 2.0."]);
        return g;
      },
      E() {
        const g = plate(E.bg, "R-Value, dark infographic");
        T(g, 320, 52, "R-Value", { s: 26, w: 400, c: E.text, a: "middle" });
        T(g, 320, 76, "loss on the left, gain on the right", { s: 12, c: E.dim, a: "middle" });
        [[2.5, "average", E.tiles[0]], [2.0, "minimum", E.red], [1.4, "no trade", E.tiles[3]]].forEach(([r, lab, col], k) => {
          const y = 112 + k * 56, red = col === E.red, tx = red ? E.text : E.dark;
          R(g, 270, y, 100, 38, E.panel, { rx: 6 });
          T(g, 320, y + 24, lab, { s: 13, w: 600, c: red ? E.red : E.text, a: "middle" });
          R(g, 156, y, 100, 38, col, { rx: 6 });
          T(g, 168, y + 24, "loss 1", { s: 13, w: 500, c: tx });
          R(g, 384, y, r * 92, 38, col, { rx: 6 });
          T(g, 384 + r * 92 - 12, y + 24, "gain " + r.toFixed(1), { s: 13, w: 500, c: tx, a: "end" });
        });
        C(g, 320, 330, 36, "#3a3a3a");
        T(g, 320, 341, "÷", { s: 32, w: 400, c: E.text, a: "middle" });
        T(g, 270, 326, "Estimated loss", { s: 15, w: 500, c: E.text, a: "end" });
        T(g, 270, 344, "on the option", { s: 11, c: E.dim, a: "end" });
        T(g, 370, 326, "Estimated gain", { s: 15, w: 500, c: E.text });
        T(g, 370, 344, "on the option", { s: 11, c: E.dim });
        return g;
      }
    },

    // $SOH: deliberate inaction when no qualifying setup exists.
    soh: {
      A() {
        const g = plate(A.bg, "$SOH, editorial");
        T(g, 40, 92, "$SOH", { f: "serif", s: 72, c: A.ink });
        T(g, 42, 124, "Sit On Hands.", { f: "serif", i: 1, s: 20, c: A.ink });
        T(g, 42, 286, "Not a failure.", { f: "serif", s: 20, c: A.ink });
        T(g, 42, 312, "It is PROTECTING CAPITAL.", { f: "serif", s: 20, c: A.ink });
        cap(g, 42, 352, "one month, illustrative", A.mid);
        const x0 = 330, y0 = 92, a = 44, gap = 12, reds = ["0,3", "2,1"];
        ["M", "T", "W", "T", "F"].forEach((d, c) => cap(g, x0 + c * (a + gap) + a / 2, y0 - 14, d, A.mid, { a: "middle" }));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = x0 + c * (a + gap), y = y0 + r * (a + gap);
          if (reds.includes(r + "," + c)) C(g, x + a / 2, y + a / 2, a / 2, A.red); else R(g, x, y, a, a, A.ink);
        }
        return g;
      },
      B() {
        const g = plate(B.bg, "$SOH, notation"), y = 200, dx = 26, x0 = 74, reds = [7, 16];
        T(g, 40, 46, "$SOH · SIT ON HANDS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 70, "Deliberate inaction when no qualifying setup exists.", { f: "serif", i: 1, s: 15, c: B.ink });
        L(g, 50, y, 590, y, B.ink, .8);
        for (let w = 0; w <= 4; w++) L(g, x0 - dx / 2 + w * 5 * dx, y - 10, x0 - dx / 2 + w * 5 * dx, y + 10, B.ink, .8);
        for (let w = 0; w < 4; w++) cap(g, x0 + 2 * dx + w * 5 * dx, y + 30, "week " + (w + 1), B.mid, { a: "middle" });
        for (let i = 0; i < 20; i++) {
          const x = x0 + i * dx;
          if (reds.includes(i)) { C(g, x, y, 7, B.red); L(g, x, y - 9, x, 136, B.red, .8); cap(g, x, 126, "setup qualifies", B.red, { a: "middle" }); }
          else C(g, x, y, 4.5, B.bg, { stroke: B.ink, "stroke-width": 1 });
        }
        const by = 268;
        L(g, x0, by, x0 + 19 * dx, by, B.ink, .8); L(g, x0, by - 6, x0, by + 6, B.ink, .8); L(g, x0 + 19 * dx, by - 6, x0 + 19 * dx, by + 6, B.ink, .8);
        T(g, 320, by + 30, "all the other days: sit on hands", { f: "serif", i: 1, s: 17, c: B.ink, a: "middle" });
        cap(g, 320, by + 56, "not a failure. it is PROTECTING CAPITAL.", B.ink, { a: "middle" });
        cap(g, 600, 380, "one month, illustrative", B.mid, { a: "end" });
        return g;
      },
      C() {
        const g = plate(K.bg, "$SOH, on black"), floor = 320;
        L(g, 40, floor, 600, floor, K.mid, .8);
        for (let i = 0; i < 6; i++) {
          const x = 80 + i * 96, lit = i === 3;
          L(g, x, 0, x, 136, K.ink, .8);
          if (lit) {
            poly(g, [[x - 9, 152], [x + 9, 152], [x + 46, floor], [x - 46, floor]], K.red);
            S("ellipse", { cx: x, cy: floor, rx: 46, ry: 6, fill: "#8f1418" }, g);
          }
          P(g, `M${x - 14} 150 A14 14 0 0 1 ${x + 14} 150 Z`, { fill: K.ink });
          C(g, x, 152, 3, lit ? "#fff" : K.mid);
          cap(g, x, floor + 30, lit ? "setup qualifies" : "$SOH", lit ? K.red : K.mid, { a: "middle" });
        }
        T(g, 320, 384, "Most days nothing qualifies. Sitting is PROTECTING CAPITAL.", { f: "serif", i: 1, s: 16, c: K.ink, a: "middle" });
        return g;
      },
      D() {
        const g = plate(D.bg, "$SOH, cream infographic");
        T(g, 40, 50, "Sit On Hands", { s: 22, w: 700, c: D.ink });
        T(g, 40, 70, "$SOH · ONE MONTH, ILLUSTRATIVE", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        P(g, "M20 120 H545 A70 70 0 0 1 545 260 H20", { stroke: D.path, "stroke-width": 3 });
        const days = [];
        for (let i = 0; i < 10; i++) days.push([75 + i * 50, 120]);
        for (let i = 0; i < 10; i++) days.push([525 - i * 50, 260]);
        days.forEach(([x, y], i) => {
          if (i === 4 || i === 16) C(g, x, y, 30, D.red);
          else C(g, x, y, 9, D.bg, { stroke: D.path, "stroke-width": 2.5 });
        });
        num(g, 40, 320, "01", "Most days", ["No qualifying setup.", "Sit on hands."]);
        num(g, 340, 320, "02", "A setup qualifies", ["Not a failure to wait.", "It is PROTECTING CAPITAL."]);
        return g;
      },
      E() {
        const g = plate(E.bg, "$SOH, dark infographic"), reds = ["0,3", "2,1"];
        T(g, 40, 110, "Sit On", { s: 34, w: 400, c: E.text });
        T(g, 40, 150, "Hands", { s: 34, w: 400, c: E.text });
        T(g, 40, 192, "Deliberate inaction when no", { s: 12, c: E.dim });
        T(g, 40, 210, "qualifying setup exists.", { s: 12, c: E.dim });
        T(g, 40, 246, "Not a failure. It is", { s: 13, w: 600, c: E.text });
        T(g, 40, 264, "PROTECTING CAPITAL.", { s: 13, w: 600, c: E.text });
        const x0 = 300, y0 = 80, a = 56, gap = 8;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = x0 + c * (a + gap), y = y0 + r * (a + gap), red = reds.includes(r + "," + c);
          R(g, x, y, a, a, red ? E.red : E.tiles[r], { rx: 8 });
          T(g, x + a / 2, y + a / 2 + 4, red ? "trade" : "$SOH", { s: 10.5, w: 600, c: red ? E.text : "#6b6b6b", a: "middle" });
        }
        T(g, x0, 362, "one month, illustrative", { s: 11, c: E.dim });
        return g;
      }
    },

    // Binary events: known events inside the trade thesis timeframe whose outcomes cannot be predicted.
    binary: {
      A() {
        const g = plate(A.bg, "Binary events, editorial");
        T(g, 40, 60, "Binary Events", { f: "serif", s: 30, c: A.ink });
        T(g, 40, 86, "whose outcomes cannot be predicted", { f: "serif", i: 1, s: 16, c: A.ink });
        L(g, 60, 140, 590, 140, A.ink, .8); L(g, 60, 140, 60, 150, A.ink, .8); L(g, 590, 140, 590, 150, A.ink, .8);
        cap(g, 325, 130, "your trade thesis timeframe", A.mid, { a: "middle" });
        P(g, "M60 232 H358", { stroke: A.ink, "stroke-width": 6, "stroke-linecap": "round" });
        C(g, 382, 232, 22, A.red);
        P(g, "M404 232 C470 232 500 170 580 168", { stroke: A.ink, "stroke-width": 1.2 });
        P(g, "M404 232 C470 232 500 294 580 296", { stroke: A.ink, "stroke-width": 1.2 });
        C(g, 584, 168, 4, A.bg, { stroke: A.ink, "stroke-width": 1.2 }); C(g, 584, 296, 4, A.bg, { stroke: A.ink, "stroke-width": 1.2 });
        T(g, 540, 250, "?", { f: "serif", i: 1, s: 54, c: A.ink, a: "middle" });
        cap(g, 382, 278, "the event", A.red, { a: "middle" });
        T(g, 40, 362, EVENTS, { f: "serif", s: 15, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Binary events, notation"), fx = i => 60 + i * 106, top = 128, bot = 300;
        T(g, 40, 44, "BINARY EVENTS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 66, "inside the trade thesis timeframe", { f: "serif", i: 1, s: 15, c: B.ink });
        arrow(g, 320, 108, 61, 108, B.ink, .8); arrow(g, 320, 108, 579, 108, B.ink, .8);
        R(g, 212, 100, 216, 16, B.bg);
        cap(g, 320, 112, "trade thesis timeframe", B.ink, { a: "middle" });
        ["mon", "tue", "wed", "thu", "fri"].forEach((d, i) => {
          R(g, fx(i), top, 96, bot - top, "none", { stroke: B.ink, "stroke-width": .9 });
          cap(g, fx(i) + 48, bot + 22, d, i === 3 ? B.red : B.mid, { a: "middle" });
        });
        const ex = fx(3) + 48, ey = 214;
        L(g, ex, top, ex, bot, B.red, .8, { "stroke-dasharray": "2 3" });
        cap(g, ex, top + 18, "event", B.red, { a: "middle" });
        S("polyline", { points: `70,222 120,210 170,224 230,206 290,216 340,204 395,214 ${ex},${ey}`, fill: "none", stroke: B.ink, "stroke-width": 1.2 }, g);
        P(g, `M${ex} ${ey} Q500 ${ey} 570 150`, { stroke: B.ink, "stroke-width": 1, "stroke-dasharray": "2 3" });
        P(g, `M${ex} ${ey} Q500 ${ey} 570 280`, { stroke: B.ink, "stroke-width": 1, "stroke-dasharray": "2 3" });
        C(g, ex, ey, 6, B.red);
        T(g, 40, 372, EVENTS, { f: "serif", s: 14, c: B.ink });
        return g;
      },
      C() {
        const g = plate(K.bg, "Binary events, on black");
        T(g, 40, 58, "Inside the timeframe?", { f: "serif", s: 28, c: K.ink });
        const bar = (y, label) => {
          R(g, 60, y, 400, 44, "none", { rx: 22, stroke: K.ink, "stroke-width": 1.2 });
          cap(g, 84, y + 27, label, K.mid);
        };
        bar(130, "trade thesis timeframe");
        C(g, 420, 152, 10, K.red);
        cap(g, 484, 148, "measure the risk", K.red);
        T(g, 484, 172, "too much: no trade", { f: "serif", i: 1, s: 15, c: K.ink });
        bar(240, "trade thesis timeframe");
        C(g, 548, 262, 10, K.mid);
        cap(g, 548, 302, "outside it", K.mid, { a: "middle" });
        T(g, 40, 368, EVENTS, { f: "serif", s: 15, c: K.mid });
        return g;
      },
      D() {
        const g = plate(D.bg, "Binary events, cream infographic"), y = 200;
        T(g, 40, 50, "Binary Events", { s: 22, w: 700, c: D.ink });
        T(g, 40, 70, "INSIDE THE TRADE THESIS TIMEFRAME", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        P(g, `M20 ${y} H300`, { stroke: D.path, "stroke-width": 3 });
        P(g, `M330 ${y} C380 ${y} 400 120 460 120 H620`, { stroke: D.path, "stroke-width": 3 });
        P(g, `M330 ${y} C380 ${y} 400 280 460 280 H620`, { stroke: D.path, "stroke-width": 3 });
        ["01", "02", "03"].forEach((n, i) => {
          const x = 70 + i * 75;
          C(g, x, y, 11, D.bg, { stroke: D.path, "stroke-width": 2.5 });
          T(g, x, y - 24, n, { s: 14, w: 800, c: D.ink, a: "middle" });
        });
        C(g, 300, y, 32, D.red);
        T(g, 520, 106, "?", { s: 20, w: 800, c: D.ink, a: "middle" });
        T(g, 520, 304, "?", { s: 20, w: 800, c: D.ink, a: "middle" });
        num(g, 222, 268, "04", "The event", ["Its outcome cannot", "be predicted."]);
        T(g, 40, 372, EVENTS, { s: 11, w: 500, c: D.body });
        return g;
      },
      E() {
        const g = plate(E.bg, "Binary events, dark infographic"), y = 170, h = 70, w = 112;
        T(g, 320, 52, "Binary Events", { s: 26, w: 400, c: E.text, a: "middle" });
        T(g, 320, 76, "an event inside your trade thesis timeframe", { s: 12, c: E.dim, a: "middle" });
        ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, i) => {
          const x = 40 + i * (w + 2), red = i === 3, inset = i === 0 ? 0 : 20;
          poly(g, [[x, y], [x + w - 20, y], [x + w, y + h / 2], [x + w - 20, y + h], [x, y + h], [x + inset, y + h / 2]], red ? E.red : E.tiles[i % 4], { "stroke-linejoin": "round", stroke: red ? E.red : E.tiles[i % 4], "stroke-width": 4 });
          T(g, x + w / 2 + 2, y + h / 2 + 5, d, { s: 14, w: 600, c: red ? E.text : E.dark, a: "middle" });
        });
        T(g, 40 + 3 * (w + 2) + w / 2, y - 18, "the event", { s: 13, w: 600, c: E.red, a: "middle" });
        T(g, 320, 290, "Outcome cannot be predicted.", { s: 15, w: 500, c: E.text, a: "middle" });
        T(g, 320, 330, EVENTS, { s: 11, c: E.dim, a: "middle" });
        return g;
      }
    },

    // Price discovery: where price previously stopped going up or down; data on one side, none on the other.
    discovery: {
      A() {
        const g = plate(A.bg, "Price discovery, editorial");
        T(g, 40, 58, "Price Discovery", { f: "serif", s: 30, c: A.ink });
        T(g, 600, 82, "no data", { f: "serif", i: 1, s: 24, c: A.ink, a: "end" });
        L(g, 40, HIGH, 610, HIGH, A.red, 1.2);
        cap(g, 40, HIGH - 8, "the high, including the wick", A.red);
        candles(g, 330, 36, 18, A.ink, { fill: A.bg, stroke: A.ink }, A.ink);
        T(g, 290, 250, "data", { f: "serif", i: 1, s: 24, c: A.ink, a: "end" });
        T(g, 40, 330, "Where there is data on one side", { f: "serif", s: 16, c: A.ink });
        T(g, 40, 352, "and none on the other.", { f: "serif", s: 16, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Price discovery, notation");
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
        candles(g, 240, 40, 18, B.ink, { fill: B.bg, stroke: B.ink }, B.ink);
        C(g, 240 + 4 * 40, HIGH, 4, B.red); C(g, 240, LOW, 4, B.red);
        T(g, 40, 382, "Where price previously stopped going up or down on the Daily Chart.", { f: "serif", i: 1, s: 14, c: B.ink });
        return g;
      },
      C() {
        const g = plate(K.bg, "Price discovery, on black");
        cap(g, 40, 40, "price discovery", K.mid);
        T(g, 600, 80, "none above", { f: "serif", i: 1, s: 20, c: K.mid, a: "end" });
        T(g, 600, 334, "none below", { f: "serif", i: 1, s: 20, c: K.mid, a: "end" });
        L(g, 40, HIGH, 610, HIGH, K.red, 1.2);
        L(g, 40, LOW, 610, LOW, K.red, 1.2);
        candles(g, 250, 40, 18, K.ink, { fill: K.bg, stroke: K.ink }, K.ink);
        T(g, 40, 376, "The high and low of the candle, including wicks.", { f: "serif", s: 15, c: K.ink });
        return g;
      },
      D() {
        const g = plate(D.bg, "Price discovery, cream infographic");
        T(g, 40, 50, "Price Discovery", { s: 22, w: 700, c: D.ink });
        T(g, 40, 70, "DATA ON ONE SIDE, NONE ON THE OTHER", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        P(g, `M300 ${HIGH} H615`, { stroke: D.path, "stroke-width": 3, "stroke-linecap": "round" });
        CANDLES.forEach(([o, c, h, l], i) => {
          const x = 320 + i * 38, top = cy(Math.max(o, c)), ht = Math.max(10, Math.abs(cy(o) - cy(c)));
          L(g, x, cy(h), x, cy(l), D.ink, 1.5);
          R(g, x - 11, top, 22, ht, c >= o ? D.red : "#6b1013", { rx: 6 });
        });
        num(g, 40, 140, "01", "The high", ["Where price stopped going up,", "including the wick."]);
        num(g, 40, 230, "02", "Data below", ["Price has traded here."]);
        num(g, 40, 300, "03", "None above", ["No data, no price history."]);
        return g;
      },
      E() {
        const g = plate(E.bg, "Price discovery, dark infographic");
        T(g, 40, 110, "Price", { s: 34, w: 400, c: E.text });
        T(g, 40, 150, "Discovery", { s: 34, w: 400, c: E.text });
        ["Where price previously stopped", "going up or down on the", "Daily Chart."].forEach((l, i) => T(g, 40, 192 + i * 18, l, { s: 12, c: E.dim }));
        R(g, 290, 50, 320, HIGH - 50, E.panel, { rx: 8 });
        T(g, 450, 84, "NO DATA ABOVE", { s: 11, w: 600, ls: "0.14em", c: E.dim, a: "middle" });
        L(g, 290, HIGH, 610, HIGH, E.red, 1.5, { "stroke-dasharray": "4 4" });
        const hi = Math.max(...CANDLES.map(c => c[2]));
        CANDLES.forEach(([, , h], i) => {
          const x = 304 + i * 38, top = cy(h);
          R(g, x, top, 28, 340 - top, h === hi ? E.red : E.tiles[i % 4], { rx: 5 });
        });
        T(g, 304, 362, "highs of each candle", { s: 11, c: E.dim });
        return g;
      }
    },

    // Confirmation bias: filtering information through what you want it to mean; an echo chamber.
    bias: {
      A() {
        const g = plate(A.bg, "Confirmation bias, editorial"), cx = 500, cyy = 206;
        T(g, 40, 58, "Confirmation Bias", { f: "serif", s: 30, c: A.ink });
        SOURCES.forEach((s, i) => {
          const y = 116 + i * 36, ty = cyy + (i - 2.5) * 6;
          T(g, 40, y + 5, s, { f: "serif", s: 15, c: A.ink });
          P(g, `M170 ${y} C290 ${y} 300 ${ty} 410 ${ty} H${cx - 40}`, { stroke: A.ink, "stroke-width": 1.6 });
        });
        C(g, cx, cyy, 52, A.red);
        T(g, cx, cyy - 4, "what I want", { s: 12, w: 600, c: "#fff", a: "middle" });
        T(g, cx, cyy + 14, "it to mean", { s: 12, w: 600, c: "#fff", a: "middle" });
        C(g, 548, 318, 5, A.ink);
        cap(g, 560, 322, "price", A.ink);
        T(g, 40, 382, "“Trading inside an echo chamber always leads to failure.”", { f: "serif", i: 1, s: 16, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Confirmation bias, notation"), cx = 320, cyy = 215, rr = 145;
        T(g, 40, 40, "CONFIRMATION BIAS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        C(g, cx, cyy, rr, "none", { stroke: B.mid, "stroke-width": 1, "stroke-dasharray": "1 4" });
        cap(g, cx, cyy - rr - 10, "echo chamber", B.mid, { a: "middle" });
        SOURCES.forEach((s, i) => {
          const a = i * Math.PI / 3, x = cx + rr * Math.cos(a), y = cyy + rr * Math.sin(a), right = Math.cos(a) > .1, left = Math.cos(a) < -.1;
          C(g, x, y, 5.5, B.bg, { stroke: B.ink, "stroke-width": 1.1 });
          arrow(g, cx + (rr - 12) * Math.cos(a), cyy + (rr - 12) * Math.sin(a), cx + 44 * Math.cos(a), cyy + 44 * Math.sin(a), B.ink, .9);
          T(g, x + (right ? 14 : left ? -14 : 0), y + (Math.sin(a) > .5 ? 22 : Math.sin(a) < -.5 ? -12 : 4), s, { f: "serif", s: 14, c: B.ink, a: right ? "start" : left ? "end" : "middle" });
        });
        C(g, cx, cyy, 36, B.red);
        cap(g, cx, cyy + 4, "my thesis", "#fff", { a: "middle", s: 9.5 });
        C(g, 580, 92, 5, B.bg, { stroke: B.ink, "stroke-width": 1.1 });
        cap(g, 580, 116, "price", B.ink, { a: "middle" });
        T(g, 580, 134, "not consulted", { f: "serif", i: 1, s: 13, c: B.mid, a: "middle" });
        return g;
      },
      C() {
        const g = plate(K.bg, "Confirmation bias, on black"), cx = 430, cyy = 210;
        [190, 150, 110, 72].forEach((r, i) => C(g, cx, cyy, r, "none", { stroke: K.ink, "stroke-width": 1, opacity: [.18, .3, .48, .7][i] }));
        C(g, cx, cyy, 42, K.red);
        T(g, cx, cyy - 4, "what I want", { s: 11, w: 600, c: "#fff", a: "middle" });
        T(g, cx, cyy + 12, "it to mean", { s: 11, w: 600, c: "#fff", a: "middle" });
        T(g, 40, 58, "An echo chamber,", { f: "serif", s: 26, c: K.ink });
        T(g, 40, 88, "not a probability", { f: "serif", i: 1, s: 22, c: K.mid });
        SOURCES.forEach((s, i) => T(g, 40, 150 + i * 30, s, { f: "serif", s: 15, c: K.ink }));
        return g;
      },
      D() {
        const g = plate(D.bg, "Confirmation bias, cream infographic"), home = [130, 210];
        T(g, 40, 50, "Confirmation Bias", { s: 22, w: 700, c: D.ink });
        T(g, 40, 70, "AN ECHO CHAMBER, NOT A PROBABILITY", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        const st = [[290, 130], [420, 96], [530, 145], [545, 265], [420, 330], [280, 318]];
        P(g, smooth([[180, 210], ...st, [168, 244]]), { stroke: D.path, "stroke-width": 3 });
        const lab = [[302, 158, "start"], [420, 60, "middle"], [548, 128, "start"], [563, 262, "start"], [420, 360, "middle"], [280, 348, "middle"]];
        st.forEach(([x, y], i) => {
          C(g, x, y, 11, D.bg, { stroke: D.path, "stroke-width": 2.5 });
          const [lx, ly, an] = lab[i];
          T(g, lx, ly, "0" + (i + 1), { s: 12, w: 800, c: D.ink, a: an });
          T(g, lx, ly + 14, SOURCES[i], { s: 11, w: 500, c: D.body, a: an });
        });
        C(g, home[0], home[1], 50, D.red);
        T(g, home[0], home[1] + 4, "MY THESIS", { s: 11, w: 700, ls: "0.08em", c: "#fff", a: "middle" });
        return g;
      },
      E() {
        const g = plate(E.bg, "Confirmation bias, dark infographic"), cx = 440, cyy = 210, gap = .07;
        T(g, 40, 110, "Confirmation", { s: 30, w: 400, c: E.text });
        T(g, 40, 148, "Bias", { s: 30, w: 400, c: E.text });
        ["Filtering incoming information", "through the lens of what", "they want it to mean."].forEach((l, i) => T(g, 40, 190 + i * 18, l, { s: 12, c: E.dim }));
        SOURCES.forEach((s, i) => {
          const a0 = -Math.PI / 2 + i * Math.PI / 3 + gap, a1 = a0 + Math.PI / 3 - 2 * gap, am = (a0 + a1) / 2;
          P(g, sector(cx, cyy, 52, 158, a0, a1), { fill: "#4a4a4a", stroke: "#4a4a4a", "stroke-width": 10, "stroke-linejoin": "round" });
          P(g, sector(cx, cyy, 52, 124, a0 + .02, a1 - .02), { fill: E.tiles[i % 4], stroke: E.tiles[i % 4], "stroke-width": 8, "stroke-linejoin": "round" });
          const lines = s.length > 10 && s.includes(" ") ? [s.slice(0, s.lastIndexOf(" ")), s.slice(s.lastIndexOf(" ") + 1)] : [s];
          lines.forEach((l, k) => T(g, cx + 92 * Math.cos(am), cyy + 92 * Math.sin(am) + 4 + (k - (lines.length - 1) / 2) * 13, l, { s: 10.5, w: 600, c: E.dark, a: "middle" }));
        });
        C(g, cx, cyy, 44, E.red);
        T(g, cx, cyy - 3, "confirms", { s: 11, w: 600, c: E.text, a: "middle" });
        T(g, cx, cyy + 13, "my thesis", { s: 11, w: 600, c: E.text, a: "middle" });
        return g;
      }
    },

    // Rule 1 PROTECT CAPITAL: every step is filtered through one question; each step tries to kick the trade out.
    protect: {
      A() {
        const g = plate(A.bg, "Protect capital, editorial"), cxm = 300, widths = [250, 200, 156, 116, 80, 48], counts = [7, 5, 4, 3, 2, 1];
        T(g, 40, 54, "Does this action PROTECT CAPITAL?", { f: "serif", s: 26, c: A.ink });
        for (let k = 0; k < 9; k++) C(g, 196 + k * 26, 92, 4.5, A.ink);
        widths.forEach((w, i) => {
          const y = 116 + i * 40, prev = i ? counts[i - 1] : 9;
          L(g, 140, y, cxm - w / 2, y, A.ink, 1.4); L(g, cxm + w / 2, y, 460, y, A.ink, 1.4);
          for (let k = 0; k < prev - counts[i]; k++) C(g, 128 - k * 12, y - 6, 3.5, A.mid);
          const n = counts[i], last = i === 5;
          for (let k = 0; k < n; k++) C(g, cxm + (k - (n - 1) / 2) * 22, y + 20, last ? 7 : 4.5, last ? A.red : A.ink);
          T(g, 480, y + 5, (i + 1) + "  " + STEPS[i].toLowerCase(), { f: "serif", s: 15, c: i ? A.ink : A.red });
        });
        T(g, 40, 384, "every step of my methodology is meant to “kick me out of a trade.”", { f: "serif", i: 1, s: 15, c: A.ink });
        return g;
      },
      B() {
        const g = plate(B.bg, "Protect capital, notation"), counts = [10, 7, 5, 4, 3, 2, 1], ys = k => 108 + k * 22;
        T(g, 40, 40, "THE SIX LOGIC STEPS", { s: 12, w: 700, ls: "0.18em", c: B.ink });
        T(g, 40, 62, "each step can kick the trade out", { f: "serif", i: 1, s: 15, c: B.ink });
        counts.forEach((n, c) => {
          const x = 92 + c * 75, last = c === 6;
          for (let k = 0; k < 10; k++) {
            const keep = k >= (10 - n) / 2 && k < (10 - n) / 2 + n;
            if (keep) C(g, x, ys(k), last ? 6 : 4.5, last ? B.red : B.ink);
            else C(g, x, ys(k), 1.6, B.soft);
          }
          if (c < 6) {
            const gx = x + 37;
            L(g, gx, 92, gx, 324, B.ink, .9);
            T(g, gx, 84, String(c + 1), { f: "mono", s: 12, c: c ? B.ink : B.red, a: "middle" });
          }
        });
        cap(g, 92, 344, "ideas", B.mid, { a: "middle" });
        cap(g, 92 + 6 * 75, 344, "trade", B.red, { a: "middle" });
        T(g, 40, 380, "1 protect capital · 2 stop · 3 target · 4 timeframe · 5 binary events · 6 index trends", { f: "serif", s: 14, c: B.ink });
        return g;
      },
      C() {
        const g = plate(K.bg, "Protect capital, on black"), cx = 440, cyy = 210, rs = [85, 110, 135, 160, 185];
        rs.forEach(r => C(g, cx, cyy, r, "none", { stroke: K.ink, "stroke-width": 1, opacity: .55 }));
        C(g, cx, cyy, 60, K.red);
        T(g, cx, cyy - 3, "PROTECT", { s: 12, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
        T(g, cx, cyy + 14, "CAPITAL", { s: 12, w: 700, ls: "0.06em", c: "#fff", a: "middle" });
        rs.forEach((r, i) => {
          const y = cyy + 52 - i * 26, x = cx - Math.sqrt(r * r - (y - cyy) ** 2);
          C(g, x, y, 3, K.ink);
          L(g, 212, y, x - 6, y, K.mid, .7);
          T(g, 204, y + 5, (i + 2) + "  " + STEPS[i + 1].toLowerCase(), { f: "serif", s: 15, c: K.ink, a: "end" });
        });
        T(g, 40, 56, "Every decision passes", { f: "serif", s: 22, c: K.ink });
        T(g, 40, 82, "through the centre.", { f: "serif", s: 22, c: K.ink });
        T(g, 40, 376, "If the answer is no, you do not proceed.", { f: "serif", i: 1, s: 16, c: K.mid });
        return g;
      },
      D() {
        const g = plate(D.bg, "Protect capital, cream infographic"), y = 170, xs = [90, 200, 290, 380, 470, 560], rs = [46, 30, 30, 30, 30, 30];
        let d = `M20 ${y}`;
        xs.forEach((x, i) => { const R2 = rs[i] + 7; d += ` L${x - R2} ${y} A${R2} ${R2} 0 0 ${i % 2 ? 0 : 1} ${x + R2} ${y}`; });
        P(g, d + " L620 " + y, { stroke: D.path, "stroke-width": 3 });
        xs.forEach((x, i) => {
          C(g, x, y, rs[i], D.red);
          const below = i % 2 === 0, ly = below ? y + rs[i] + 34 : y - rs[i] - 34;
          T(g, x, ly, "0" + (i + 1), { s: 15, w: 800, c: D.ink, a: "middle" });
          T(g, x, ly + 16, STEPS[i], { s: 11, w: 600, c: D.body, a: "middle" });
        });
        T(g, 40, 340, "The Six Logic Steps", { s: 20, w: 700, c: D.ink });
        T(g, 40, 360, "DOES THIS ACTION PROTECT CAPITAL?", { s: 11.5, w: 500, ls: "0.04em", c: D.ink });
        return g;
      },
      E() {
        const g = plate(E.bg, "Protect capital, dark infographic"), base = 340, w = 86;
        T(g, 320, 50, "The Six Logic Steps", { s: 24, w: 400, c: E.text, a: "middle" });
        T(g, 320, 74, "Every trade. Every day.", { s: 12, c: E.dim, a: "middle" });
        STEPS.forEach((s, i) => {
          const x = 36 + i * (w + 8), h = i ? 160 : 230, red = !i, tx = red ? E.text : E.dark, words = s.split(" ");
          R(g, x, base - h, w, h, red ? E.red : E.tiles[(i - 1) % 4], { rx: 10 });
          T(g, x + 12, base - h + 38, String(i + 1), { s: 30, w: 300, c: tx });
          words.forEach((wd, k) => T(g, x + 12, base - 30 + k * 15 - (words.length - 1) * 15 + 12, wd, { s: 12, w: 600, c: tx }));
        });
        return g;
      }
    }
  };

  const STYLES = [
    ["A", "Editorial, cream", "One solid red form, black, hairlines, a big serif. For concept pictures and the videos."],
    ["B", "Architect’s notation", "Hairline line work, dimension lines, hatching, small caps outside. For diagrams students work with."],
    ["C", "Concept on black", "The same language reversed: red and cream hairlines on black."],
    ["D", "Replica: cream infographics", "After 22.13.40, 22.14.30, 20.00.55: rounded paths, big circles, isometric blocks, numbered 01."],
    ["E", "Replica: dark infographics", "After 20.11.20, 20.05.09, 20.03.46: rounded tiles, a grey ramp with one red."]
  ];
  const TERMS = [
    ["rvalue", "R-Value", "The gain, counted in units of the loss, must reach 2.0."],
    ["soh", "SOH", "Most days nothing qualifies. Not trading is protecting capital."],
    ["binary", "Binary Events", "An event inside your timeframe whose outcome cannot be predicted."],
    ["discovery", "Price Discovery", "A level with data on one side and none on the other."],
    ["bias", "Confirmation Bias", "Every source feeds what you already want to believe. Price is left out."],
    ["protect", "Rule 1 PROTECT CAPITAL", "Each step tries to kick the trade out. Only when enough pass is the trade taken."]
  ];

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const find = (o, term) => {
    if (Array.isArray(o)) { for (const v of o) { const r = find(v, term); if (r) return r; } }
    else if (o && typeof o === "object") { if (o.term === term) return o; for (const v of Object.values(o)) { const r = find(v, term); if (r) return r; } }
    return null;
  };

  const build = async () => {
    const gl = await (await fetch("../content/glossary.json")).json();
    const key = document.getElementById("key"), nav = document.getElementById("nav"), out = document.getElementById("out");
    STYLES.forEach(([k, name, note]) => key.append(el("li", null, `<b>${k}</b>${name}<br><span>${note}</span>`)));
    TERMS.forEach(([id, term, concept]) => {
      const g = find(gl, term) || {};
      nav.append(el("a", null, g.term || term)); nav.lastChild.href = "#" + id;
      const sec = el("section", "kt-term"); sec.id = id;
      sec.append(el("h2", null, g.term || term));
      if (g.def) sec.append(el("p", "kt-def", g.def.length > 420 ? g.def.slice(0, g.def.indexOf(".", 300) + 1) + " …" : g.def));
      if (g.source) sec.append(el("p", "kt-src", g.source));
      sec.append(el("p", "kt-concept", `<em>CONCEPT</em>${concept}`));
      const grid = el("div", "kt-grid");
      const cur = el("figure", "kt-fig"), cp = el("div", "kt-plate cur");
      const d = Diagrams.term(id); if (d) cp.append(d);
      cur.append(cp, el("figcaption", null, "<b>Now</b>the current diagram"));
      grid.append(cur);
      STYLES.forEach(([k, name]) => {
        const f = el("figure", "kt-fig"), p = el("div", "kt-plate");
        p.append(draw[id][k]());
        f.append(p, el("figcaption", null, `<b>${k}</b>${name}`));
        grid.append(f);
      });
      sec.append(grid);
      out.append(sec);
    });
  };
  return { build };
})();
KT.build();

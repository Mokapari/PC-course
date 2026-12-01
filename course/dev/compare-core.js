// Diagram comparison (Av, 20 Oct): every diagram not on an earlier
// comparison PDF, shown as it is now beside four style A options. The
// registry and the shared drawing helpers live here; each section file
// adds its items with CMP.add. A picked option moves into diagrams.js (or
// lesson.js for the exercises); the rest are deleted.
const CMP = (() => {
  const K = Diagrams.kit;
  const { BG, INK, RED, MID, BAND, GREEN, s, tx, cap, ln, rect, dot, path, wrap } = K;
  const LINE = "#cfc8bb";
  const items = [];
  const add = it => items.push(it);

  // A style A plate at any size; glossary plates are 640 x 400.
  const plate = (label, w = 640, h = 400) => { const g = s("svg", { viewBox: `0 0 ${w} ${h}`, class: "pa", role: "img", "aria-label": label }); rect(g, 0, 0, w, h, BG); return g; };
  const head = (g, title, sub) => { tx(g, 40, 58, title, { f: "serif", s: 32 }); if (sub) cap(g, 40, 84, sub, MID); };
  const foot = (g, line, h = 400) => tx(g, 40, h - 18, line, { f: "serif", i: 1, s: 15 });
  const serif = (p, x, y, str, size, o = {}) => tx(p, x, y, str, { f: "serif", s: size, ...o });
  const mono = (p, x, y, str, o = {}) => tx(p, x, y, str, { f: "mono", s: 14, w: 600, ...o });
  const arrow = (p, x1, y1, x2, y2, c = INK, w = 2.2) => {
    ln(p, x1, y1, x2, y2, c, w);
    const a = Math.atan2(y2 - y1, x2 - x1), hd = 7 + w * 2;
    s("polygon", { points: `${x2},${y2} ${x2 - hd * Math.cos(a - .45)},${y2 - hd * Math.sin(a - .45)} ${x2 - hd * Math.cos(a + .45)},${y2 - hd * Math.sin(a + .45)}`, fill: c }, p);
  };
  const outline = (p, x, y, w, h, c = INK, o = {}) => rect(p, x, y, w, h, "none", { stroke: c, "stroke-width": 1.6, ...o });
  const dashed = (p, x1, y1, x2, y2, c = MID, w = 1.4) => ln(p, x1, y1, x2, y2, c, w, { "stroke-dasharray": "5 5" });
  const pill = (p, x, y, w, h, fill, label, o = {}) => { rect(p, x, y, w, h, fill, { rx: h / 2 }); tx(p, x + w / 2, y + h / 2 + (o.s || 14) * .36, label, { a: "middle", s: 14, w: 600, c: o.c || "#fff", ...o }); };
  const strike = (p, x1, x2, y, c = RED) => ln(p, x1, y, x2, y, c, 2.4);
  const tick = (p, x, y, c = INK, sz = 10) => s("polyline", { points: `${x - sz},${y} ${x - sz * .3},${y + sz * .7} ${x + sz},${y - sz * .8}`, fill: "none", stroke: c, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, p);
  const cross = (p, x, y, r = 9, c = RED) => { ln(p, x - r, y - r, x + r, y + r, c, 3); ln(p, x + r, y - r, x - r, y + r, c, 3); };

  // Candles on cream. scheme: "gr" green up, red down (the book charts);
  // "ink" black up, red down; "hollow" outlined up, filled down, all ink with
  // red for the one that matters. Returns the scales so a caller can annotate.
  const candles = (g, ohlc, box, o = {}) => {
    const { x0, x1, y0, y1 } = box, n = ohlc.length;
    const all = ohlc.flat().concat(o.extra || []);
    const lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all), pad = (hi - lo) * (o.pad ?? .06);
    const y = v => y0 + (hi + pad - v) / (hi - lo + 2 * pad) * (y1 - y0), sx = (x1 - x0) / n, x = i => x0 + sx * (i + .5);
    const cw = Math.max(2, sx * (o.body || .62));
    ohlc.forEach(([op, h, l, c], i) => {
      const up = c >= op, hot = o.hot && o.hot.includes(i);
      let col = up ? GREEN : RED, fill = col, stroke = col;
      if (o.scheme === "ink") { col = up ? INK : RED; fill = col; stroke = col; }
      if (o.scheme === "hollow") { stroke = hot ? RED : INK; fill = up ? BG : stroke; }
      if (o.scheme === "mute") { col = up ? "#7c9a86" : "#c98b8d"; fill = col; stroke = col; if (hot) { fill = up ? GREEN : RED; stroke = fill; } }
      ln(g, x(i), y(h), x(i), y(l), stroke, o.wick || 1.2);
      rect(g, x(i) - cw / 2, y(Math.max(op, c)), cw, Math.max(1.5, Math.abs(y(op) - y(c))), fill, o.scheme === "hollow" ? { stroke, "stroke-width": 1 } : {});
    });
    return { x, y, sx, lo, hi };
  };
  // Price labels on the right, in mono, every `step`.
  const axis = (g, sc, box, step, o = {}) => {
    const first = Math.ceil((sc.lo) / step) * step;
    for (let p = first; p <= sc.hi + 1e-9; p += step) {
      if (o.grid) ln(g, box.x0, sc.y(p), box.x1, sc.y(p), LINE, .8);
      tx(g, box.x1 + 10, sc.y(p) + 4, p.toFixed(o.dp ?? 2), { f: "mono", s: o.s || 11, w: 500, c: MID });
    }
  };

  return { items, add, K, LINE, plate, head, foot, serif, mono, arrow, outline, dashed, pill, strike, tick, cross, candles, axis };
})();

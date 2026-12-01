// Book-style chart renderer: draws a chart (from chartgen.js or a measured
// book chart) with the Handbook's annotation grammar, in one of four styles.
//
// The grammar, read from the 43 HB and 59 WB charts (review, 1 Nov):
//   level    dashed line from the candle's end to the price axis, a small
//            arrowhead at the candle, the price in a tag on the axis
//   callout  lowercase label, a black leader that runs flat then angles to
//            the candle, an arrowhead at the point
//   zone     dashed rounded box around a Battlezone
//   inset    a dashed circle around a few candles, drawn again enlarged in
//            a band above the chart, joined by dashed lines
//   measure  a vertical double arrow between two prices, with its percent
//   timebox  a dashed box around the date axis (timeframe lessons)
//   vline    a dashed vertical line (the session start, the 45 minutes)
//   line     a plotted series: moving averages, channel lines
// Panels: volume, MACD histogram, volume profile with the POC.

const PCBook = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };

  // Four styles, all from the HB look. Colours sampled from the book images.
  const STYLES = {
    // 1. The Handbook as printed
    handbook: { bg: "#f4f0f0", frame: "#2c2828", up: "#c4d48c", upEdge: "#8a9c55", dn: "#d85454", dnEdge: "#a83a3a", wickUp: "#8a9c55", wickDn: "#a83a3a",
      level: "#f39a4c", tag: "#f8a458", tagInk: "#2c2828", ink: "#000", text: "#2c2828", axis: "#2c2828", zoom: "#e0393b",
      font: "Montserrat, Inter, sans-serif", num: "Montserrat, Inter, sans-serif", lblSize: 19, lblWeight: 500, axSize: 14, lead: 1.4, dash: "7 5", lw: 2,
      volUp: "#c4d48c", volDn: "#d85454", volOp: 1, caption: "handbook" },
    // 2. The Workbook as printed: lighter candles, volume, thin light labels
    workbook: { bg: "#f4f0f0", frame: "#2c2828", up: "#c8d8a4", upEdge: "#7d8a63", dn: "#d8706c", dnEdge: "#9c4c49", wickUp: "#7d8a63", wickDn: "#9c4c49",
      level: "#f39a4c", tag: null, tagInk: "#2c2828", ink: "#2c2828", text: "#2c2828", axis: "#2c2828", zoom: "#e0393b",
      font: "Montserrat, Inter, sans-serif", num: "Montserrat, Inter, sans-serif", lblSize: 15, lblWeight: 400, axSize: 14, lead: 1, dash: "5 4", lw: 1.4,
      volUp: "#c8d8a4", volDn: "#d8706c", volOp: 1, caption: "workbook" },
    // 3. The HB grammar on the course plate: cream, Inter, D-DIN numbers, an ink rule
    plate: { bg: "#f1eee8", frame: null, up: "#bccd84", upEdge: "#7f914a", dn: "#d4504f", dnEdge: "#a33535", wickUp: "#7f914a", wickDn: "#a33535",
      level: "#ee8f3e", tag: "#f39a4c", tagInk: "#1a1a1a", ink: "#111", text: "#1a1a1a", axis: "#3a3833", zoom: "#c72026",
      font: "Inter, sans-serif", num: "'D-DIN', Inter, sans-serif", lblSize: 18, lblWeight: 600, axSize: 15, lead: 1.5, dash: "7 5", lw: 2,
      volUp: "#bccd84", volDn: "#d4504f", volOp: .55, caption: "plate" },
    // 4. Swiss mono: ink candles, red for the one thing that matters
    mono: { bg: "#f1eee8", frame: null, up: "#f1eee8", upEdge: "#1a1a1a", dn: "#1a1a1a", dnEdge: "#1a1a1a", wickUp: "#1a1a1a", wickDn: "#1a1a1a",
      level: "#c72026", tag: "#c72026", tagInk: "#fff", ink: "#111", text: "#1a1a1a", axis: "#3a3833", zoom: "#c72026",
      font: "Inter, sans-serif", num: "'D-DIN', Inter, sans-serif", lblSize: 18, lblWeight: 600, axSize: 15, lead: 1.5, dash: "6 5", lw: 2,
      volUp: "#bdb8ae", volDn: "#6f6b64", volOp: 1, caption: "plate" },
  };

  function draw(host, d, o = {}) {
    const S = typeof o.style === "string" ? STYLES[o.style] : (o.style || STYLES.plate);
    const ann = o.ann || [], n = d.ohlc.length;
    const W = o.width || 860, padR = 74, X0 = 10, X1 = W - padR - (o.profile ? 70 : 0);
    const inset = ann.find(a => a.t === "inset");
    const insetH = inset ? (inset.h || 300) : 0;
    const volH = o.volume ? 110 : 0, macdH = o.macd ? 120 : 0, axisH = 32;
    const mainH = o.height || 430;
    const capH = S.caption === "workbook" ? 34 : S.caption ? 40 : 0;
    const top = insetH + 12, Y1 = top + mainH;
    const H = Y1 + (volH ? volH + 8 : 0) + (macdH ? macdH + 10 : 0) + axisH + capH;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "pcb", role: "img", "aria-label": o.label || "Illustrative chart, not market data", style: `background:${S.bg};font-family:${S.font};display:block;width:100%;height:auto` });
    host.appendChild(svg);
    const uid = Math.random().toString(36).slice(2, 7);
    const defs = el("defs", {}, svg);
    const marker = (id, col, size = 7) => { const m = el("marker", { id: id + uid, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: size, markerHeight: size, orient: "auto-start-reverse" }, defs); el("path", { d: "M0 0 L10 5 L0 10 z", fill: col }, m); return `url(#${id + uid})`; };
    const AH = marker("ink", S.ink), AL = marker("lvl", S.level, 4.5);

    // price scale
    const lo0 = Math.min(...d.ohlc.map(q => q[2]), ...(o.extra || [])), hi0 = Math.max(...d.ohlc.map(q => q[1]), ...(o.extra || []));
    const pad = (hi0 - lo0) * (o.headroom ?? .12);
    const step = d.priceStep || 1;
    const pmin = o.min ?? Math.floor((lo0 - pad) / step) * step, pmax = o.max ?? Math.ceil((hi0 + pad) / step) * step;
    const sx = (X1 - X0) / (n + (o.gutter || 0)), x = i => X0 + sx * (i + .5), y = p => top + (pmax - p) / (pmax - pmin) * mainH;
    const dec = step >= 1 && pmax > 99 ? 0 : 2, fmt = p => p.toFixed(dec);

    // axis prices, no grid (the book has none)
    const axG = el("g", {}, svg), axisTexts = [];
    for (let p = Math.ceil(pmin / step) * step; p <= pmax + 1e-9; p += step) {
      const t = el("text", { x: W - 12, y: y(p) + 5, "text-anchor": "end", "font-size": S.axSize, fill: S.axis, "font-family": S.num }, axG, fmt(p));
      axisTexts.push([p, t]);
    }
    const dateY = Y1 + (volH ? volH + 8 : 0) + (macdH ? macdH + 10 : 0) + 22;
    (d.dateLabels || []).forEach(([t, i]) => el("text", { x: x(i), y: dateY, "text-anchor": "middle", "font-size": S.axSize, fill: S.axis, "font-family": S.num, "font-weight": /[A-Z]|^\d{4}$/.test(t) ? 600 : 400 }, axG, t));

    // volume panel
    if (volH) {
      const vmax = Math.max(...d.volume), vb = Y1 + 8 + volH;
      d.volume.forEach((v, i) => { const up = d.ohlc[i][3] >= d.ohlc[i][0]; el("rect", { x: x(i) - sx * .46, y: vb - v / vmax * volH, width: sx * .92, height: v / vmax * volH, fill: up ? S.volUp : S.volDn, opacity: S.volOp }, svg); });
    }
    // MACD histogram: darker while it grows, lighter while it shrinks (as in the book)
    if (macdH && d.marks && d.marks.hist) {
      const h = d.marks.hist, m = Math.max(...h.map(Math.abs)), base = Y1 + (volH ? volH + 8 : 0) + 10, mid = base + macdH / 2;
      el("line", { x1: X0, x2: X1, y1: base - 4, y2: base - 4, stroke: S.text, "stroke-width": 1.2 }, svg);
      h.forEach((v, i) => { const grow = i && Math.abs(v) >= Math.abs(h[i - 1]); const hh = Math.abs(v) / m * (macdH / 2 - 4);
        el("rect", { x: x(i) - sx * .45, y: v >= 0 ? mid - hh : mid, width: sx * .9, height: hh, fill: v >= 0 ? S.volUp : S.volDn, opacity: grow ? 1 : .5 }, svg); });
    }
    // volume profile at the right edge, the POC row in red
    if (o.profile && d.marks && d.marks.prof) {
      const P = d.marks.prof, m = Math.max(...P.rows), px1 = W - padR - 4;
      P.rows.forEach((r, b) => { const p0 = P.lo + b * P.w; el("rect", { x: px1 - r / m * 64, y: y(p0 + P.w), width: r / m * 64, height: Math.max(1, y(p0) - y(p0 + P.w) - .6), fill: r === m ? S.zoom : S.volUp, opacity: r === m ? .9 : .7 }, svg); });
    }

    // candles
    const cg = el("g", { class: "candles" }, svg);
    const candle = (i, X, YY, w, parent) => {
      const [op, hi, lo, cl] = d.ohlc[i], up = cl >= op;
      el("line", { x1: X, x2: X, y1: YY(hi), y2: YY(lo), stroke: up ? S.wickUp : S.wickDn, "stroke-width": 1 }, parent);
      el("rect", { x: X - w / 2, y: YY(Math.max(op, cl)), width: w, height: Math.max(1.5, Math.abs(YY(op) - YY(cl))), fill: up ? S.up : S.dn, stroke: up ? S.upEdge : S.dnEdge, "stroke-width": 1, opacity: o.ghost && !o.ghost.includes(i) ? .28 : 1 }, parent);
    };
    for (let i = 0; i < n; i++) candle(i, x(i), y, Math.max(2, sx * (o.body ?? .62)), cg);

    // annotations
    const A = el("g", {}, svg), label = (tx, ty, text, anchor = "start", o2 = {}) => {
      const lines = String(text).split("\n");
      lines.forEach((ln, k) => el("text", { x: tx, y: ty + k * (S.lblSize + 5), "text-anchor": anchor, "font-size": o2.size || S.lblSize, "font-weight": o2.weight || S.lblWeight, fill: o2.fill || S.text, "paint-order": "stroke", stroke: S.bg, "stroke-width": 5, "stroke-linejoin": "round" }, A, ln));
    };
    const tag = (p, text) => {
      if (!S.tag) { el("line", { x1: X1 + 4, x2: X1 + 14, y1: y(p), y2: y(p), stroke: S.text, "stroke-width": 1 }, A); return; }
      el("rect", { x: X1 + 6, y: y(p) - 12, width: padR - 12, height: 24, fill: S.tag }, A);
      el("text", { x: X1 + padR / 2, y: y(p) + 5.5, "text-anchor": "middle", "font-size": S.axSize, "font-weight": 700, fill: S.tagInk, "font-family": S.num }, A, text);
      axisTexts.forEach(([q, t]) => { if (Math.abs(y(q) - y(p)) < 20) t.setAttribute("visibility", "hidden"); });
    };
    const placed = []; let crowded = false;
    const lead = (parent, px, py, a) => {
      const lines = String(a.text).split("\n"), lh = S.lblSize + 5, w = Math.max(...lines.map(l => l.length)) * S.lblSize * .56;
      // Place the label: inside the plot (flip sides at an edge, step in from
      // the top and bottom), then off the candles and earlier labels. Tries
      // the asked spot first, then further out, then the other side.
      const place = (dx, dy) => {
        let tx = px + dx, ty = py + dy, left = dx < 0;
        if (parent !== A) return { tx, ty, left, box: null };
        if (!left && tx + w > X1 - 14) { tx = px - Math.abs(dx); left = true; }
        else if (left && tx - w < X0 + 14) { tx = px + Math.abs(dx); left = false; }
        let first = ty - (a.up ? (lines.length - 1) * lh : 0);
        const lo = top + S.lblSize + 8, hi = Y1 - 14 - (lines.length - 1) * lh;
        if (first < lo) { ty += lo - first; first = lo; } else if (first > hi) { ty -= first - hi; first = hi; }
        const box = { x0: left ? tx - w : tx, x1: left ? tx : tx + w, y0: first - S.lblSize, y1: first + (lines.length - 1) * lh + 4 };
        return { tx, ty, left, box };
      };
      const hits = b => d.ohlc.some((q, k) => x(k) + sx * .4 > b.x0 && x(k) - sx * .4 < b.x1 && y(q[2]) > b.y0 && y(q[1]) < b.y1) || placed.some(o => o.x1 > b.x0 && o.x0 < b.x1 && o.y1 > b.y0 && o.y0 < b.y1);
      let pick = place(a.dx, a.dy);
      if (parent === A && !a.fixed && hits(pick.box)) {
        search: for (const m of [1, 1.4, 1.9, 2.5, 3.2]) for (const sdx of [1, -1]) { if (m === 1 && sdx === 1) continue; const c = place(a.dx * sdx * (sdx < 0 ? 1.3 : 1), a.dy * m); if (!hits(c.box)) { pick = c; break search; } }
      }
      if (parent === A && !a.fixed && hits(pick.box)) crowded = true;
      if (parent === A) placed.push(pick.box);
      let { tx, ty, left } = pick;
      const ly = ty - S.lblSize * .35, x0 = left ? tx + 8 : tx - 8, kx = x0 + (left ? 1 : -1) * Math.min(34, Math.abs(a.dx) * .35);
      el("path", { d: `M${x0} ${ly} L${kx} ${ly} L${px} ${py}`, fill: "none", stroke: S.ink, "stroke-width": S.lead, "marker-end": AH }, parent);
      lines.forEach((ln, k) => el("text", { x: tx, y: ty + (k - (a.up ? lines.length - 1 : 0)) * lh, "text-anchor": left ? "end" : "start", "font-size": S.lblSize, "font-weight": S.lblWeight, fill: S.text, "paint-order": "stroke", stroke: S.bg, "stroke-width": 5, "stroke-linejoin": "round" }, parent, ln));
    };
    const DO = {
      level(a) {
        const yy = y(a.p), xa = a.from != null ? x(a.from) + 3 : X0, xb = a.to != null ? x(a.to) : X1, room = xb - xa > 18;   // the tip stops just off the wick; no room, no arrow
        el("line", { x1: xb, x2: xa + 3, y1: yy, y2: yy, stroke: a.color || S.level, "stroke-width": a.thin ? 1.2 : S.lw, "stroke-dasharray": S.dash, "marker-end": a.from != null && room ? AL : null }, A);
        if (a.tag !== false) tag(a.p, a.tagText || fmt(a.p));
        if (a.label) label(a.lx != null ? x(a.lx) : xa + 10, yy + (a.below ? S.lblSize + 8 : -10), a.label, a.anchor || "start");
      },
      callout(a) { lead(A, x(a.i) + (a.edge || 0) * sx * .32, y(a.p) + (a.gap ?? (a.below ? 6 : -6)), a); },
      zone(a) {
        const x0 = x(a.i0) - sx * .6, x1 = x(a.i1) + sx * .6, y0 = y(a.p1) - 4, y1 = y(a.p0) + 4;
        el("rect", { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 14, fill: "none", stroke: S.text, "stroke-width": 1.4, "stroke-dasharray": "6 5" }, A);
        if (a.label) DO.callout({ i: a.i0, p: a.p1, edge: -2, gap: -2, text: a.label, dx: a.dx ?? -150, dy: a.dy ?? -30 });
      },
      measure(a) {
        const xx = x(a.i) + (a.off || 0) * sx;
        el("line", { x1: xx, x2: xx, y1: y(a.p1) + 3, y2: y(a.p0) - 3, stroke: S.ink, "stroke-width": 1.4, "marker-start": AH, "marker-end": AH, "stroke-dasharray": "4 4" }, A);
        label(xx + 10, (y(a.p0) + y(a.p1)) / 2 + 6, a.text, "start", { size: S.lblSize - 1 });
      },
      vline(a) { el("line", { x1: x(a.i) - sx / 2, x2: x(a.i) - sx / 2, y1: top, y2: dateY - 18, stroke: S.text, "stroke-width": 1.3, "stroke-dasharray": "6 5" }, A); if (a.label) label(x(a.i) - sx / 2 + 8, top + 20, a.label, "start", { size: S.lblSize - 2 }); },
      timebox(a) { el("rect", { x: X0, y: dateY - 19, width: X1 - X0, height: 26, rx: 8, fill: "none", stroke: S.zoom, "stroke-width": 1.6, "stroke-dasharray": "6 5" }, A); if (a.label) label(X0 + (X1 - X0) * .45, dateY - 40, a.label, "middle"); },
      line(a) { const pts = a.pts.map((p, i) => p == null ? null : `${x(i)},${y(p)}`).filter(Boolean); el("polyline", { points: pts.join(" "), fill: "none", stroke: a.color || S.text, "stroke-width": a.w || 2 }, A); if (a.label) { const k = a.at ?? n - 1; label(x(k) + 8, y(a.pts[k]) + (a.at != null ? -10 : 6), a.label, "start", { fill: a.color }); } },
      text(a) { label(a.x ?? (X0 + X1) / 2, a.y ?? top + 22, a.text, a.anchor || "start", { size: a.size }); },
      inset(a) {
        // the small circle around the candles, the enlarged copy above
        const lo = Math.min(...d.ohlc.slice(a.i0, a.i1 + 1).map(q => q[2])), hi = Math.max(...d.ohlc.slice(a.i0, a.i1 + 1).map(q => q[1]));
        const cx = (x(a.i0) + x(a.i1)) / 2, cy = (y(hi) + y(lo)) / 2, r = Math.max((x(a.i1) - x(a.i0)) / 2 + sx * 1.4, (y(lo) - y(hi)) / 2 + 14);
        const R = (insetH - 24) / 2, CX = a.cx ?? (X0 + X1) / 2 - R * .4, CY = 12 + R;
        // connectors from the small circle to the big one (outer tangents, near enough)
        [-1, 1].forEach(s => el("line", { x1: cx + s * r, y1: cy, x2: CX + s * R, y2: CY, stroke: S.zoom, "stroke-width": 1.3, "stroke-dasharray": "6 5" }, A));
        el("circle", { cx, cy, r, fill: "none", stroke: S.zoom, "stroke-width": 1.6, "stroke-dasharray": "6 5" }, A);
        el("circle", { cx: CX, cy: CY, r: R, fill: S.bg, stroke: S.zoom, "stroke-width": 1.8, "stroke-dasharray": "7 5" }, A);
        el("line", { x1: X0 - 10, x2: W, y1: insetH + 6, y2: insetH + 6, stroke: S.frame || S.text, "stroke-width": 1.2 }, svg).parentNode.insertBefore(svg.lastChild, svg.firstChild.nextSibling);
        const k = a.i1 - a.i0 + 1, span = R * 1.25, isx = span / k, ipad = (hi - lo) * .12;
        const IY = p => CY - R * .62 + (hi + ipad - p) / (hi - lo + 2 * ipad) * R * 1.24, IX = j => CX - span / 2 + isx * (j - a.i0 + .5);
        const g = el("g", {}, A);
        for (let j = a.i0; j <= a.i1; j++) candle(j, IX(j), IY, isx * .6, g);
        (a.marks || []).forEach(m => {
          if (m.t === "level") el("line", { x1: IX(m.from ?? a.i0) - isx * .5, x2: CX + R * .82, y1: IY(m.p), y2: IY(m.p), stroke: S.level, "stroke-width": S.lw + .5, "stroke-dasharray": S.dash }, g);
          if (m.t === "callout") lead(g, IX(m.i), IY(m.p) + (m.below ? 6 : -6), m);
        });
      },
    };
    ann.forEach(a => DO[a.t] && DO[a.t](a));

    // frame and caption
    const cy0 = H - capH;
    if (S.frame) el("rect", { x: 1, y: 1 + (inset ? insetH + 6 : 0), width: W - 2, height: cy0 - 2 - (inset ? insetH + 6 : 0), fill: "none", stroke: S.frame, "stroke-width": 1.5 }, svg);
    const cap = o.caption || {};
    if (S.caption === "handbook") {
      el("rect", { x: 0, y: cy0, width: W, height: capH, fill: S.bg }, svg);
      el("text", { x: 4, y: cy0 + 28, "font-size": 21, "font-weight": 300, fill: "#555" }, svg, cap.left || "XYZ");
      el("text", { x: W - 4, y: cy0 + 28, "text-anchor": "end", "font-size": 21, "font-weight": 300, fill: "#555" }, svg, cap.right || "");
    } else if (S.caption === "workbook") {
      el("rect", { x: 0, y: cy0, width: W, height: capH, fill: "#fcfcfc" }, svg);
      el("text", { x: 4, y: cy0 + 23, "font-size": 15, "font-weight": 300, fill: "#444" }, svg, cap.wb || cap.right || "Chart A");
    } else if (S.caption === "plate") {
      el("line", { x1: 0, x2: W, y1: cy0 + 2, y2: cy0 + 2, stroke: "#111", "stroke-width": 2 }, svg);
      el("text", { x: 12, y: cy0 + 28, "font-size": 14, "font-weight": 700, "letter-spacing": "1.8", fill: "#111" }, svg, (cap.left || "STOCK XYZ").toUpperCase());
      el("text", { x: W - 12, y: cy0 + 28, "text-anchor": "end", "font-size": 14, "font-weight": 500, "letter-spacing": ".6", fill: "#555" }, svg, cap.note || "Illustrative chart, not market data");
    }
    return { svg, x, y, sx, n, W, H, R: padR, Y1, crowded, p: Y => pmax - (Y - top) / mainH * (pmax - pmin) };
  }

  // ---------------------------------------------------------------- drills
  // Drill charts (Av, 6 Nov): a fresh PCGen chart each question, on the plate,
  // sized for a phone. Needs chartgen.js on the page.
  const SIZE = { width: 560, height: 236, gutter: 1.5 };   // the HB charts run about 1.76 to 1 (Av, 6 Nov)
  const r2 = v => Math.round(v * 100) / 100;
  const pickOf = a => a[Math.floor(Math.random() * a.length)];
  const stepFor = ohlc => {
    const lo = Math.min(...ohlc.map(q => q[2])), hi = Math.max(...ohlc.map(q => q[1])), raw = (hi - lo) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map(m => m * mag).find(v => v >= raw);
  };
  // The last n candles up to end. off turns a full chart index into a view
  // index. A date label with a 13 is dropped: no 13 anywhere (owner, 17 Oct).
  function tail(d, n, end = d.ohlc.length) {
    const off = Math.max(0, end - n), ohlc = d.ohlc.slice(off, end);
    return Object.assign({}, d, { ohlc, volume: d.volume ? d.volume.slice(off, end) : null, off, priceStep: stepFor(ohlc),
      dateLabels: (d.dateLabels || []).filter(([t, i]) => i >= off && i < end && !/13/.test(t)).map(([t, i]) => [t, i - off]) });
  }
  // The same chart upside down: a long case becomes the short case. flip
  // turns a price on the first into the same price on the second.
  function mirror(d) {
    const K = Math.min(...d.ohlc.map(q => q[2])) + Math.max(...d.ohlc.map(q => q[1])), flip = p => r2(K - p);
    return Object.assign({}, d, { ohlc: d.ohlc.map(([o, h, l, c]) => [flip(o), flip(l), flip(h), flip(c)]), flip });
  }
  const fresh = (kinds, n) => tail(PCGen.build(pickOf(kinds), Math.random()), n);
  // Level tags carry the cents, so they match the price in the answer text.
  const plate = (host, d, ann = [], o = {}) => draw(host, d, Object.assign({ style: "plate", ann: ann.map(a => a.t === "level" ? Object.assign({ tagText: a.p.toFixed(2) }, a) : a), caption: { left: "Stock XYZ · Daily" } }, SIZE, o));
  // True when no drawing of this chart shows a 13 or a label on a candle.
  const clean = (d, ...anns) => [[], ...anns].every(ann => { const box = document.createElement("div"), c = plate(box, d, ann); return !c.crowded && !/13/.test(box.textContent); });
  // A label with a leader to one candle, pointing in from the open side.
  // tight: the arrow tip lands on the wick's end, not 6px off it (Av, 7 Nov:
  // the "here" arrow read as pointing at the level's arrow, not the candle).
  const mark = (d, i, p, text, below, tight) => ({ t: "callout", i, p, text, below, dx: i > d.ohlc.length / 2 ? -64 : 64, dy: below ? 36 : -36, ...(tight ? { gap: below ? 1 : -1 } : {}) });

  return { draw, STYLES, tail, mirror, fresh, plate, clean, mark };
})();
if (typeof module !== "undefined") module.exports = PCBook;

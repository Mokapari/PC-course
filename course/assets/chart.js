// Candle chart renderer for measured book charts (option B).
// Draws candles (and volume) as SVG in the course colours, then lets a lesson
// add annotations that draw on in sequence: levels, trend lines, callouts,
// highlighted spans. Data comes from course/data/*.json.

const PCChart = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    // A colour token (var(--x)) goes in style, so it resolves where the
    // chart sits: a chart built before it is attached still themes right.
    for (const k in attrs) {
      const v = attrs[k];
      if (typeof v === "string" && v.startsWith("var(")) e.style.setProperty(k, v);
      else if (k === "style") e.setAttribute("style", (e.getAttribute("style") || "") + ";" + v);
      else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
  };

  function create(host, data, opt = {}) {
    const W = opt.width || 1000, H = opt.height || (data.volume ? 600 : 520);
    const padR = 64, padB = 34, X0 = 8, X1 = W - padR;
    const volH = data.volume ? 110 : 0, gap = data.volume ? 14 : 0;
    const Y0 = 14, Y1 = H - padB - volH - gap;
    const n = data.ohlc.length;
    const lo = Math.min(...data.ohlc.map(c => c[2])), hi = Math.max(...data.ohlc.map(c => c[1]));
    const step = data.priceStep || 1;
    const pmin = opt.min ?? Math.floor((lo - step * .3) / step) * step;
    const pmax = opt.max ?? Math.ceil((hi + step * .3) / step) * step;
    const sx = (X1 - X0) / n;
    const x = i => X0 + sx * (i + .5);
    const y = p => Y0 + (pmax - p) / (pmax - pmin) * (Y1 - Y0);
    const vmax = data.volume ? Math.max(...data.volume) : 1;
    const vy = v => H - padB - v / vmax * volH;

    const book = opt.theme === "book";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "pc-chart" + (book ? " book" : "") + (opt.compact ? " compact" : ""), role: "img", "aria-label": opt.label || "Price chart" });
    host.appendChild(svg);
    // "book" matches the printed Workbook charts: light ground, outlined candles, black annotations.
    const C = book
      ? { gain: "#bccd84", loss: "#d4504f", gainEdge: "#7f914a", lossEdge: "#a33535", grid: "#e2dfe0", dim: "#444", ink: "#1a1a1a", red: "#1a1a1a" }
      : { gain: "#bccd84", loss: "#d4504f", gainEdge: "#7f914a", lossEdge: "#a33535", grid: "var(--edge)", dim: "var(--dim)", ink: "var(--ink)", red: "var(--red)" };
    if (book) {
      const defs = el("defs", {}, svg);
      const m = el("marker", { id: "ah" + Math.random().toString(36).slice(2, 7), viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0 0 L10 5 L0 10 z", fill: C.ink }, m);
      C.marker = `url(#${m.id})`;
    }

    // grid and price axis
    const grid = el("g", {}, svg);
    const decimals = step < 1 ? 2 : 2;
    for (let p = pmin; p <= pmax + 1e-9; p += step) {
      el("line", { x1: X0, x2: X1, y1: y(p), y2: y(p), stroke: C.grid, "stroke-width": 1 }, grid);
      el("text", { x: W - 6, y: y(p) + 4, "text-anchor": "end", class: "ax", "data-p": p }, grid).textContent = p.toFixed(decimals);
    }
    (data.dateLabels || []).forEach(([t, i]) => {
      el("text", { x: X0 + sx * (i + .5), y: H - 10, "text-anchor": "middle", class: "ax" + (/[A-Z]|^\d{4}$/.test(t) ? " strong" : "") }, grid).textContent = t;
    });

    // volume and candles
    const vol = el("g", { class: "vol" }, svg);
    const cg = el("g", { class: "candles" }, svg);
    const candles = [], bars = [];
    data.ohlc.forEach(([o, h, l, c], i) => {
      const up = c >= o, col = up ? C.gain : C.loss, edge = up ? C.gainEdge : C.lossEdge;   // wick and outline one darker colour (Av, 6 Nov)
      const g = el("g", { class: "cdl", style: `--d:${i * (opt.buildMs || 14)}ms` }, cg);
      el("line", { x1: x(i), x2: x(i), y1: y(h), y2: y(l), stroke: edge, "stroke-width": 1 }, g);
      el("rect", { x: x(i) - sx * .33, y: y(Math.max(o, c)), width: sx * .66, height: Math.max(1.5, Math.abs(y(o) - y(c))), fill: col, stroke: edge, "stroke-width": 1 }, g);
      candles.push(g);
      if (data.volume) {
        bars.push(el("rect", { x: x(i) - sx * .45, y: vy(data.volume[i]), width: sx * .9, height: H - padB - vy(data.volume[i]), fill: col, class: "vbar", style: `--d:${i * (opt.buildMs || 14)}ms` }, vol));
      }
    });

    const ann = el("g", { class: "ann" }, svg);
    const api = {
      svg, x, y, n, data,
      build() { svg.classList.add("built"); return api; },
      shown() { svg.classList.add("built", "instant"); return api; },
      // horizontal level across the chart
      level(p, label, o = {}) {
        const g = el("g", { class: "a" }, ann);
        const lx0 = o.from != null ? x(o.from) - sx / 2 : X0;
        el("line", { x1: lx0, x2: X1, y1: y(p), y2: y(p), stroke: o.color || C.red, "stroke-width": o.width || (book ? 1.6 : 2), "stroke-dasharray": book ? "6 4" : null, class: "draw", style: `--len:${X1 - lx0}` }, g);
        // a level that starts part-way across is labelled to its left, so the label never runs off the chart
        if (label) el("text", o.from != null ? { x: lx0 - 10, y: y(p) + 6, "text-anchor": "end", class: "lbl", fill: o.color || C.ink } : { x: o.at != null ? x(o.at) : X0 + 6, y: y(p) - 7, class: "lbl", fill: o.color || C.ink }, g).textContent = label;
        return g;
      },
      // straight line between two candle points
      trend(a, b, label, o = {}) {
        const g = el("g", { class: "a" }, ann);
        const [x1, y1, x2, y2] = [x(a[0]), y(a[1]), x(b[0]), y(b[1])];
        const len = Math.hypot(x2 - x1, y2 - y1);
        el("line", { x1, y1, x2, y2, stroke: o.color || C.red, "stroke-width": book ? 1.8 : 2.5, "stroke-dasharray": o.dash ? "6 6" : null, class: o.dash ? "fade" : "draw", style: `--len:${len}` }, g);
        [[x1, y1], [x2, y2]].forEach(([cx, cy]) => el("circle", { cx, cy, r: 5, fill: o.color || C.red, class: "fade" }, g));
        const mx = (x1 + x2) / 2, anchor = mx > W * .62 ? "end" : mx < W * .38 ? "start" : "middle";
        if (label) el("text", { x: anchor === "end" ? Math.max(x1, x2) : anchor === "start" ? Math.min(x1, x2) : mx, y: (y1 + y2) / 2 + (o.below ? 30 : -14), "text-anchor": anchor, class: "lbl", fill: C.ink }, g).textContent = label;
        return g;
      },
      // An arrow pointing at one candle's high or low, the label centred on
      // the arrow's line. No circle: the candle stays fully visible.
      point(i, which, label, o = {}) {
        const g = el("g", { class: "a" }, ann);
        const p = which === "high" ? data.ohlc[i][1] : which === "low" ? data.ohlc[i][2] : data.ohlc[i][3];
        const col = o.color || C.red, px = x(i), py = y(p), down = which !== "low", dx = o.dx || 0;
        const tip = py + (down ? -6 : 6), tail = py + (down ? -52 : 52), tx = px + dx;
        const len = Math.hypot(dx, tail - tip), ux = (px - tx) / len, uy = (tip - tail) / len;
        el("path", { d: `M${tx} ${tail} L${px - ux * 9} ${tip - uy * 9}`, stroke: col, "stroke-width": 2, fill: "none", class: "draw", style: `--len:${len}` }, g);
        el("path", { d: `M${px} ${tip} L${px - ux * 11 - uy * 6} ${tip - uy * 11 + ux * 6} L${px - ux * 11 + uy * 6} ${tip - uy * 11 - ux * 6} Z`, fill: col, class: "fade" }, g);
        // centred on the arrow; only near the chart's edges is it nudged inside
        const half = (o.anchor && o.anchor !== "middle") ? 0 : label ? label.length * 6 + 4 : 0;
        if (label) el("text", { x: Math.min(X1 - half, Math.max(X0 + half, tx)), y: tail + (down ? -8 : 18), "text-anchor": o.anchor || "middle", class: "lbl", fill: o.labelColor || C.ink }, g).textContent = label;
        return g;
      },
      // The book's callout: the label sits above and left, its line runs right
      // then drops to the closing price, and a dashed line carries that price
      // to its tag on the axis.
      callout(i, p, label, o = {}) {
        const g = el("g", { class: "a" }, ann);
        const col = o.color || C.red, ex = x(i) + sx * .45, yc = y(p), ly = Math.max(Y0 + 22, yc - (o.rise || 64)), tip = yc - 3;
        const lx = ex - 26, len = (ex - lx) + (tip - ly);
        el("path", { d: `M${lx} ${ly} L${ex} ${ly} L${ex} ${tip - 9}`, stroke: col, "stroke-width": 2, fill: "none", class: "draw", style: `--len:${len}` }, g);
        el("path", { d: `M${ex} ${tip} L${ex - 5} ${tip - 11} L${ex + 5} ${tip - 11} Z`, fill: col, class: "fade" }, g);
        el("line", { x1: ex, x2: X1, y1: yc, y2: yc, stroke: col, "stroke-width": 1.5, "stroke-dasharray": "4 4", class: "fade" }, g);
        if (label) el("text", { x: lx - 10, y: ly + 6, "text-anchor": "end", class: "lbl", fill: o.labelColor || C.ink }, g).textContent = label;
        el("rect", { x: X1 + 2, y: yc - 11, width: padR - 4, height: 22, rx: 3, fill: col, class: "fade" }, g);
        el("text", { x: X1 + padR / 2, y: yc + 5, "text-anchor": "middle", class: "lbl tagtxt fade" }, g).textContent = o.tag || p.toFixed(2);
        // the axis price the tag would sit on top of steps aside
        svg.querySelectorAll("text.ax[data-p]").forEach(t => { if (Math.abs(y(+t.dataset.p) - yc) < 20) t.style.visibility = "hidden"; });
        return g;
      },
      // shaded span of candles, optionally including the volume panel
      span(i0, i1, label, o = {}) {
        const g = el("g", { class: "a" }, ann);
        el("rect", { x: x(i0) - sx / 2, y: Y0, width: x(i1) - x(i0) + sx, height: (o.volume && data.volume ? H - padB : Y1) - Y0, fill: o.color || C.red, "fill-opacity": .1, class: "fade" }, g);
        if (label) el("text", { x: (x(i0) + x(i1)) / 2, y: Y0 + 16, "text-anchor": "middle", class: "lbl", fill: C.ink }, g).textContent = label;
        return g;
      },
      // emphasise chosen volume bars, dim the rest
      volumeFocus(idx, label) {
        const g = el("g", { class: "a" }, ann);
        bars.forEach((b, i) => b.classList.toggle("dimmed", !idx.includes(i)));
        idx.forEach(i => el("rect", { x: x(i) - sx * .45 - 2, y: vy(data.volume[i]) - 2, width: sx * .9 + 4, height: H - padB - vy(data.volume[i]) + 4, fill: "none", stroke: C.ink, "stroke-width": 1.5, class: "fade" }, g));
        if (label) el("text", { x: x(idx[0]), y: vy(Math.max(...idx.map(i => data.volume[i]))) - 10, class: "lbl", fill: C.ink }, g).textContent = label;
        g._restore = () => bars.forEach(b => b.classList.remove("dimmed"));
        return g;
      },
      // value tag on the price axis
      tag(p, text) {
        const g = el("g", { class: "a" }, ann);
        el("rect", { x: X1 + 2, y: y(p) - 11, width: padR - 4, height: 22, rx: 3, fill: C.red, class: "fade" }, g);
        el("text", { x: X1 + padR / 2, y: y(p) + 5, "text-anchor": "middle", class: "lbl tagtxt fade" }, g).textContent = text;
        return g;
      },
      rangeLow(n) { const k = data.ohlc.length; let lo = Infinity, at = k - 1; for (let i = k - n; i < k; i++) if (data.ohlc[i][2] < lo) { lo = data.ohlc[i][2]; at = i; } return { price: lo, i: at }; },
      // Keep labels inside the plot and off each other: clamp each one
      // between the chart edges, then step it down (or up) past any label
      // already placed.
      tidy(g) {
        const live = [...ann.querySelectorAll(".a.on text.lbl, .a.pending text.lbl")].filter(t => !t.classList.contains("tagtxt"));
        const placed = [];
        const hit = (a, b) => a.x < b.x + b.width + 6 && b.x < a.x + a.width + 6 && a.y < b.y + b.height + 2 && b.y < a.y + a.height + 2;
        live.forEach(t => {
          let bb = t.getBBox();
          if (!bb.width) return;
          const dx = Math.max(X0 + 4 - bb.x, Math.min(0, X1 - 4 - (bb.x + bb.width)));
          if (dx) t.setAttribute("x", +t.getAttribute("x") + dx);
          const lim = data.volume ? H - padB - 4 : Y1;
          // try the smallest move first, up or down, until the label is clear
          const y0 = +t.getAttribute("y"), b0 = t.getBBox();
          for (let k = 0; k <= 40; k++) {
            const d = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 6;
            const bb = { x: b0.x, y: b0.y + d, width: b0.width, height: b0.height };
            if (bb.y < Y0 || bb.y + bb.height > lim) continue;
            if (!placed.some(o => hit(bb, o))) { t.setAttribute("y", y0 + d); break; }
          }
          placed.push(t.getBBox());
        });
        return g;
      },
      show(g) { g.classList.add("pending"); api.tidy(g); requestAnimationFrame(() => { g.classList.remove("pending"); g.classList.add("on"); }); return g; },
      hide(g) { g.classList.remove("on"); g._restore && g._restore(); return g; },
      clear() { ann.querySelectorAll(".a").forEach(g => api.hide(g)); return api; },
    };
    return api;
  }
  return { create, load: src => fetch(src).then(r => r.json()) };
})();

// Click any chart to see it full screen. The enlarged copy keeps whatever
// annotations are showing at that moment.
(() => {
  let box = null;
  const close = () => { if (box) { box.remove(); box = null; document.body.style.overflow = ""; } };
  const open = node => {
    close();
    box = document.createElement("div");
    box.className = "zoom";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Enlarged chart");
    const inner = document.createElement("div");
    inner.className = "zoom-inner";
    const copy = node.cloneNode(true);
    if (copy.classList.contains("pc-chart")) copy.classList.add("built", "instant");
    copy.removeAttribute("loading");
    inner.append(copy);
    const btn = document.createElement("button");
    btn.className = "btn zoom-close";
    btn.textContent = "Close";
    box.append(btn, inner);
    document.body.append(box);
    document.body.style.overflow = "hidden";
    btn.focus();
  };
  document.addEventListener("click", e => {
    if (box) { if (e.target.closest(".zoom-close") || !e.target.closest(".zoom-inner > *")) close(); return; }
    if (e.target.closest(".tappable")) return;
    const t = e.target.closest(".pc-chart, figure.chart img, .zoomable");
    if (t && !e.target.closest(".term, button")) open(t);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

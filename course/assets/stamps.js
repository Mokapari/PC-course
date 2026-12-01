// Stamps: a white disc with red lettering. Used only for things that get
// stamped: a chapter graded, the Trader Commitment signed, a module
// complete, a trainer module mastered.
const Stamps = (() => {
  const NS = "http://www.w3.org/2000/svg";
  let n = 0;
  const s = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const t = (p, x, y, str, a) => { const e = s("text", Object.assign({ x, y, "text-anchor": "middle", fill: "var(--red)", "font-family": "Montserrat, sans-serif", "font-weight": 800 }, a), p); e.textContent = str; return e; };

  // o: { top, bottom, small, center } or { top, bottom, small, pair: [a, b], num }
  function make(o) {
    const id = "st" + (n++), cx = 250, cy = 250;
    const svg = s("svg", { viewBox: "0 0 500 500", class: "stamp" + (o.animate === false ? "" : " thump"), role: "img", "aria-label": `${o.top}, ${o.bottom}` });
    const defs = s("defs", {}, svg);
    s("path", { id: id + "t", d: `M${cx - 168} ${cy} A168 168 0 0 1 ${cx + 168} ${cy}` }, defs);
    s("path", { id: id + "b", d: `M${cx - 188} ${cy} A188 188 0 0 0 ${cx + 188} ${cy}` }, defs);
    const g = s("g", { transform: `rotate(${o.tilt ?? -6} ${cx} ${cy})` }, svg);
    s("circle", { cx, cy, r: 240, fill: "var(--white)" }, g);
    s("circle", { cx, cy, r: 224, fill: "none", stroke: "var(--red)", "stroke-width": 7 }, g);
    s("circle", { cx, cy, r: 208, fill: "none", stroke: "var(--red)", "stroke-width": 2.5 }, g);
    const t1 = s("text", { "font-size": 34, "font-weight": 800, "letter-spacing": 8, fill: "var(--red)", "font-family": "Montserrat, sans-serif" }, g);
    s("textPath", { href: `#${id}t`, startOffset: "50%", "text-anchor": "middle" }, t1).textContent = o.top;
    const t2 = s("text", { "font-size": 22, "font-weight": 700, "letter-spacing": 5, fill: "var(--red)", "font-family": "Montserrat, sans-serif" }, g);
    s("textPath", { href: `#${id}b`, startOffset: "50%", "text-anchor": "middle" }, t2).textContent = o.bottom;
    if (o.small) t(g, cx, cy - 78, o.small, { "font-size": 18, "font-weight": 700, "letter-spacing": 4 });
    if (o.center) t(g, cx, cy + 46, o.center, { "font-size": o.center.length > 2 ? 72 : 128 });
    if (o.pair) {
      s("line", { x1: cx - 100, y1: cy - 100, x2: cx + 100, y2: cy + 100, stroke: "var(--red)", "stroke-width": 3 }, g);
      s("line", { x1: cx + 100, y1: cy - 100, x2: cx - 100, y2: cy + 100, stroke: "var(--red)", "stroke-width": 3 }, g);
      t(g, cx - 86, cy + 25, o.pair[0], { "font-size": 72 });
      t(g, cx + 86, cy + 25, o.pair[1], { "font-size": 72 });
    }
    if (o.num) t(g, cx, cy + 108, o.num, { "font-size": 34 });
    return svg;
  }
  return { make };
})();

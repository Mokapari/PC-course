// Where this course fits (Orientation; review page /course/dev/cards.html).
// Av, 20 Nov: an interconnected map, not a static list; the links between
// pieces light up when a name is hovered or selected. Mind map 1 is the one in
// Orientation. Mind map 2, Orbit 1 and Orbit 2 are the review versions.
// One data set, one way of lighting; under 640px wide every version becomes a
// stacked list with the links as arcs down the left.
//   FitsMap.mount(element, "mind1" | "mind2" | "orbit1" | "orbit2")
const FitsMap = (() => {
  // id, name, main group, about (HB Ch 22 unless marked Av), second group, this course
  const N = [
    ["hb", "The Handbook", "learn", "The methodology, in his words."],
    ["course", "This course", "learn", "You are here. It teaches every Handbook section, a step at a time.", null, true],
    ["mentor", "FightClub Mentoring", "learn", "A curriculum that teaches every lesson in the Handbook, one to one."],
    ["live", "Morning Live Trading Sessions", "learn", "Watch how he enters trades, or decides not to.", "community"],
    ["ideas", "Daily Trade Ideas", "learn", "Trade ideas every morning. They live in Discord (Av)."],
    ["sub", "Substack", "learn", "Daily Short Lessons and weekly articles. More learning than community (Av)."],
    ["yt", "YouTube", "learn", "End of day and end of week market analysis (Av)."],
    ["wb", "The Workbook", "practice", "Exercises that test what the Handbook teaches."],
    ["app", "The Drills app", "practice", "Charts, math and risk checks to repeat.", "learn"],
    ["fc", "The Fight Club Platform", "tools", "A private site with tools for analysing the markets, finding trade ideas and keeping up with news."],
    ["bot", "The Trading Bot", "tools", "Scans the market each day for his setups and ranks them."],
    ["discord", "Discord", "community", "The one true community, and where the trade ideas live (Av)."],
    ["x", "X", "community", "Posts through the day: market-moving events and the stocks he is watching."],
  ];
  const E = [
    ["hb", "course", "The course teaches every Handbook section in fresh words, with page pointers back to the book."],
    ["hb", "wb", "The Workbook tests what the Handbook teaches."],
    ["course", "app", "The Drills app comes with the course: the same drills, to repeat."],
    ["hb", "mentor", "Mentoring teaches every lesson in the Handbook, one to one."],
    ["mentor", "live", "Mentoring members join the Morning Live Trading Sessions."],
    ["mentor", "ideas", "Mentoring members get the Daily Trade Ideas."],
    ["mentor", "fc", "Mentoring members have the Fight Club Platform."],
    ["fc", "bot", "The Trading Bot is part of the Platform."],
    ["discord", "ideas", "The trade ideas live in Discord."],
    ["discord", "live", "Paid Discord members trade live with him once a week."],
    ["discord", "mentor", "Mentoring members have a smaller Discord channel where trade ideas are shared, analysed and scored."],
  ];
  // The "(Av)" marks are for review; the lesson drops them.
  const G = { learn: "Learn", practice: "Practice", tools: "Trading Tools", community: "Community" };
  const AS = { learn: "learning", practice: "practice", tools: "a trading tool", community: "community" };
  const ORDER = ["learn", "practice", "tools", "community"];
  const byId = Object.fromEntries(N.map(n => [n[0], n]));
  const NS = "http://www.w3.org/2000/svg";
  const mk = (p, t, a = {}, txt) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.append(e); return e; };
  const rad = a => a * Math.PI / 180;
  const bow = (a, b, c, k) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; return `M${a.x},${a.y} Q${mx + (c.x - mx) * k},${my + (c.y - my) * k} ${b.x},${b.y}`; };
  const branch = (L, a, b, w, g, dash) => { const k = (b.x - a.x) * .55; mk(L, "path", { class: "fm-deco fm-g", "data-g": g, d: `M${a.x},${a.y} C${a.x + k},${a.y} ${b.x - k},${b.y} ${b.x},${b.y}`, "stroke-width": w, "stroke-dasharray": dash ? "4 5" : null }); };
  const hubDisc = (L, x, y, r) => { mk(L, "circle", { class: "fm-hub", cx: x, cy: y, r }); mk(L, "text", { class: "fm-hubt", x, y: y - 3, "text-anchor": "middle" }, "Protect"); mk(L, "text", { class: "fm-hubt", x, y: y + 15, "text-anchor": "middle" }, "Capital"); };

  // Each layout: viewBox, a dot and words per name, group labels, what is
  // drawn underneath, how a link is drawn. Links stay hidden until lit.
  const V = {
    // Mind map 1: the rule in the middle, a branch to each group, the names at the ends.
    mind1: {
      W: 990, X0: -20, H: 530, boxes: true, tags: false,
      g: { learn: [360, 165], practice: [640, 165], tools: [360, 440], community: [640, 440] },
      pos: { live: [250, 40, "end"], mentor: [250, 80, "end"], ideas: [250, 120, "end"], hb: [250, 160, "end"], course: [250, 200, "end"], sub: [250, 240, "end"], yt: [250, 280, "end"],
             wb: [750, 140, "start"], app: [750, 190, "start"], fc: [250, 415, "end"], bot: [250, 465, "end"], discord: [750, 415, "start"], x: [750, 465, "start"] },
      deco(L, P) { const C = { x: 500, y: 300 };
        Object.entries(this.g).forEach(([g, [x, y]]) => { const left = x < C.x, edge = { x: left ? x - 52 : x + 52, y };
          branch(L, { x: C.x + (left ? -48 : 48), y: C.y + (y < C.y ? -34 : 34) }, { x: left ? x + 52 : x - 52, y }, 5, g);
          N.filter(n => n[2] === g).forEach(n => branch(L, edge, P[n[0]], 1.6, g));
          N.filter(n => n[4] === g).forEach(n => branch(L, edge, P[n[0]], 1.2, g, true)); });
        hubDisc(L, C.x, C.y, 62); },
      groups: { learn: [360, 170, "middle"], practice: [640, 170, "middle"], tools: [360, 445, "middle"], community: [640, 445, "middle"] },
      path: (a, b) => { const C = { x: 500, y: 300 }; if ((a.x < C.x) === (b.x < C.x)) { const o = a.x < C.x ? 60 : -60; return `M${a.x},${a.y} C${a.x + o},${a.y} ${b.x + o},${b.y} ${b.x},${b.y}`; } return bow(a, b, C, .5); },
    },
    // Mind map 2: left to right, the rule as the root, groups, then every name in one column.
    mind2: {
      W: 960, X0: -40, H: 0, boxes: true,
      init() { const P = {}, gy = {}; let y = 40;
        ORDER.forEach(g => { const ids = N.filter(n => n[2] === g).map(n => n[0]); const y0 = y; ids.forEach(id => { P[id] = [560, y, "start"]; y += 38; }); gy[g] = (y0 + y - 38) / 2; y += 26; });
        this.pos = P; this.gy = gy; this.H = y + 4; this.root = { x: 70, y: (this.H) / 2 };
        this.groups = Object.fromEntries(ORDER.map(g => [g, [330, gy[g] + 4, "middle"]])); },
      deco(L, P) { const r = this.root;
        ORDER.forEach(g => { const gp = { x: 330, y: this.gy[g] };
          branch(L, { x: r.x + 80, y: r.y }, { x: gp.x - 70, y: gp.y }, 5, g);
          N.filter(n => n[2] === g).forEach(n => branch(L, { x: gp.x + 70, y: gp.y }, P[n[0]], 1.6, g));
          N.filter(n => n[4] === g).forEach(n => branch(L, { x: gp.x + 70, y: gp.y }, P[n[0]], 1.2, g, true)); });
        mk(L, "rect", { class: "fm-hub", x: r.x - 90, y: r.y - 34, width: 180, height: 68, rx: 34 }); mk(L, "text", { class: "fm-hubt", x: r.x, y: r.y - 3, "text-anchor": "middle" }, "Protect"); mk(L, "text", { class: "fm-hubt", x: r.x, y: r.y + 15, "text-anchor": "middle" }, "Capital"); },
      path: (a, b) => { const cx = Math.min(a.x, b.x) - 14 - Math.min(70, Math.abs(a.y - b.y) * .16); return `M${a.x},${a.y} C${cx},${a.y} ${cx},${b.y} ${b.x},${b.y}`; },
    },
    // Orbit 1: every name on one ring round the rule, each group an arc of it.
    orbit1: {
      W: 1000, X0: -100, H: 640, ring: 205, c: { x: 500, y: 320 },
      order: [["mentor", 165], ["live", 185], ["ideas", 205], ["sub", 225], ["yt", 245], ["hb", 265], ["course", 285], ["wb", 330], ["app", 350], ["discord", 30], ["x", 50], ["bot", 95], ["fc", 115]],
      span: { learn: [158, 292], practice: [323, 357], community: [23, 57], tools: [88, 122] },
      init() { const { x: cx, y: cy } = this.c, P = {}; this.order.forEach(([id, a]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a));
          P[id] = [cx + this.ring * c, cy + this.ring * s, c > .25 ? "start" : c < -.25 ? "end" : s < 0 ? "above" : "below"]; }); this.pos = P;
        const at = (a, r, an) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a)) + 4, an];
        this.groups = { learn: at(225, 150, "start"), practice: at(340, 172, "end"), community: at(40, 172, "end"), tools: at(105, 165, "middle") }; },
      deco(L) { const { x: cx, y: cy } = this.c, R = this.ring;
        mk(L, "circle", { class: "fm-deco fm-ring", cx, cy, r: R });
        Object.entries(this.span).forEach(([g, [a0, a1]]) => { const p = a => [cx + R * Math.cos(rad(a)), cy + R * Math.sin(rad(a))]; const [x0, y0] = p(a0), [x1, y1] = p(a1);
          mk(L, "path", { class: "fm-deco fm-g", "data-g": g, d: `M${x0},${y0} A${R},${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`, "stroke-width": 7 }); });
        hubDisc(L, cx, cy, 58); },
      path(a, b) { return bow(a, b, this.c, .7); },
    },
    // Orbit 2: two rings. The groups on the inner ring, every name on the outer,
    // each joined to its group by a short spoke.
    orbit2: {
      W: 1000, X0: -150, H: 760, c: { x: 500, y: 380 }, inner: 140, outer: 272,
      sector: { learn: [150, 282], practice: [300, 358], community: [10, 68], tools: [82, 140] },
      init() { const { x: cx, y: cy } = this.c, P = {}, A = {};
        const ids = { learn: ["mentor", "live", "ideas", "sub", "yt", "hb", "course"], practice: ["wb", "app"], community: ["discord", "x"], tools: ["bot", "fc"] };
        Object.entries(ids).forEach(([g, list]) => { const [a0, a1] = this.sector[g]; list.forEach((id, i) => { const a = list.length === 1 ? (a0 + a1) / 2 : a0 + 10 + i * (a1 - a0 - 20) / (list.length - 1); A[id] = a;
          const c = Math.cos(rad(a)), s = Math.sin(rad(a)); P[id] = [cx + this.outer * c, cy + this.outer * s, c > .25 ? "start" : c < -.25 ? "end" : s < 0 ? "above" : "below"]; }); });
        this.pos = P; this.ang = A; this.groups = {}; },
      deco(L, P, labels) { const { x: cx, y: cy } = this.c, Ri = this.inner, Ro = this.outer;
        const p = (a, r) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
        mk(L, "circle", { class: "fm-deco fm-ring", cx, cy, r: Ro, "stroke-dasharray": "2 6" });
        Object.entries(this.sector).forEach(([g, [a0, a1]]) => { const [x0, y0] = p(a0, Ri), [x1, y1] = p(a1, Ri);
          mk(L, "path", { class: "fm-deco fm-g", "data-g": g, d: `M${x0},${y0} A${Ri},${Ri} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`, "stroke-width": 9 });
          N.filter(n => n[2] === g || n[4] === g).forEach(n => { const a = this.ang[n[0]], a2 = Math.max(a0 + 2, Math.min(a1 - 2, a)); const [sx, sy] = p(a2, Ri + 6), [ex, ey] = p(a, Ro - 8);
            mk(L, "path", { class: "fm-deco fm-g", "data-g": g, d: `M${sx},${sy} L${ex},${ey}`, "stroke-width": 1.4, "stroke-dasharray": n[4] === g ? "4 5" : null }); });
          // the group's name curved along the inside of its arc, upright top and bottom
          const mid = (a0 + a1) / 2, low = Math.sin(rad(mid)) > .2, r = low ? Ri - 10 : Ri - 20, id = "fm-arc-" + g + "-" + Math.random().toString(36).slice(2, 7);
          const [s0x, s0y] = p(low ? a1 : a0, r), [s1x, s1y] = p(low ? a0 : a1, r);
          mk(L, "path", { id, d: `M${s0x},${s0y} A${r},${r} 0 0 ${low ? 0 : 1} ${s1x},${s1y}`, fill: "none", stroke: "none" });
          (this.arcs = this.arcs || {})[g] = id; });
        hubDisc(L, cx, cy, 56); },
      label(labels, g) { const t = mk(labels, "text", { class: "fm-gk", tabindex: 0, role: "button", "aria-label": G[g] + " group" }); mk(t, "textPath", { href: "#" + this.arcs[g], startOffset: "50%", "text-anchor": "middle" }, G[g]); return t; },
      path(a, b) { return bow(a, b, this.c, .45); },
    },
    // Phone: groups stacked, links as arcs down the left.
    stack: {
      W: 300, X0: -46, tags: false,
      init() { const P = {}, G2 = {}, rules = []; let y = 14;
        ORDER.forEach((g, gi) => { G2[g] = [24, y + 12, "start"]; y += 30;
          N.filter(n => n[2] === g).forEach(n => { P[n[0]] = [24, y, "start"]; y += 34; }); rules.push([g, y + 2]); y += gi === 1 ? 70 : 18; if (gi === 1) this.band = y - 52; });
        this.pos = P; this.groups = G2; this.H = y; this.rules = rules; },
      deco(L) { this.rules.forEach(([g, y]) => mk(L, "line", { class: "fm-deco fm-g", "data-g": g, x1: 4, x2: 296, y1: y, y2: y, "stroke-width": 1.5 }));
        mk(L, "rect", { class: "fm-hub", x: 4, y: this.band, width: 292, height: 36 }); mk(L, "text", { class: "fm-hubt", x: 150, y: this.band + 23, "text-anchor": "middle" }, "Protect Capital"); },
      path: (a, b) => { const cx = Math.min(a.x, b.x) - 10 - Math.min(34, Math.abs(a.y - b.y) * .1); return `M${a.x},${a.y} C${cx},${a.y} ${cx},${b.y} ${b.x},${b.y}`; },
    },
  };

  function mount(host, kind = "mind1", opt = {}) {
    const v = V[kind]; if (!v) return host;
    const clean = t => opt.review ? t : t.replace(/ ?\(Av\)/g, "");
    host.classList.add("fm");
    const svg = mk(host, "svg", { role: "img", "aria-label": "Where this course fits: the PROTECT CAPITAL pieces and how they connect. Each name is a button." });
    const cap = document.createElement("div"); cap.className = "fm-cap"; cap.setAttribute("aria-live", "polite"); host.append(cap);
    const HINT = `<span class="fm-hint">Hover over or tap a name, or a group, to see how it connects.</span>`;
    let wideNow = null, pinned = null;
    function draw() {
      const w = host.clientWidth; if (!w) return;
      const wide = w >= 640;
      if (wide === wideNow && svg.childNodes.length) return; wideNow = wide;
      const L = wide ? v : V.stack; if (L.init) L.init();
      svg.replaceChildren(); pinned = null; cap.innerHTML = HINT;
      svg.setAttribute("viewBox", `${L.X0 || 0} 0 ${L.W - (L.X0 || 0)} ${L.H}`);
      const P = Object.fromEntries(Object.entries(L.pos).map(([id, q]) => [id, { x: q[0], y: q[1] }]));
      const deco = mk(svg, "g"), edges = mk(svg, "g"), nodes = mk(svg, "g"), labels = mk(svg, "g");
      L.deco.call(L, deco, P);
      const EL = E.map(([a, b, text]) => ({ v: mk(edges, "path", { class: "fm-edge", d: L.path.call(L, P[a], P[b]) }), ends: [a, b], text }));
      const B = {};
      N.forEach(([id, name, g, about, also, here]) => {
        const [x, y, an] = L.pos[id];
        const gn = mk(nodes, "g", { class: "fm-node" + (here ? " here" : ""), tabindex: 0, role: "button", "aria-label": name + ". " + clean(about) });
        const hb = mk(gn, "rect", { class: "fm-hitbox" });
        mk(gn, "circle", { class: "fm-dot", cx: x, cy: y, r: 5.5 });
        const ta = an === "above" || an === "below" ? "middle" : an;
        const t = mk(gn, "text", { x: ta === "start" ? x + 12 : ta === "end" ? x - 12 : x, y: an === "above" ? y - 14 : an === "below" ? y + 24 : y + 5, "text-anchor": ta }, name);
        if (also && L.tags !== false) mk(t, "tspan", { class: "fm-also", dx: 7 }, "+ " + G[also]);
        const bb = t.getBBox(), x0 = Math.min(bb.x, x - 8), x1 = Math.max(bb.x + bb.width, x + 8), y0 = Math.min(bb.y, y - 8), y1 = Math.max(bb.y + bb.height, y + 8);
        hb.setAttribute("x", x0 - 4); hb.setAttribute("y", y0 - 4); hb.setAttribute("width", x1 - x0 + 8); hb.setAttribute("height", y1 - y0 + 8);
        B[id] = gn; });
      const GL = {};
      if (L.label) ORDER.forEach(g => { GL[g] = L.label(labels, g); });
      Object.entries(L.groups).forEach(([g, q]) => { const t = mk(labels, "text", { class: "fm-gk", x: q[0], y: q[1], "text-anchor": q[2], tabindex: 0, role: "button", "aria-label": G[g] + " group" }, G[g]);
        if (wide && v.boxes) { const bb = t.getBBox(); labels.insertBefore(mk(labels, "rect", { class: "fm-gbox", x: bb.x - 10, y: bb.y - 7, width: bb.width + 20, height: bb.height + 14 }), t); }
        GL[g] = t; });
      const name = id => byId[id][1];
      const alsoLine = n => n[4] ? ` <i>${AS[n[2]][0].toUpperCase() + AS[n[2]].slice(1)} and ${AS[n[4]]}${opt.review ? " (Av)" : ""}.</i>` : "";
      function show(s) {
        svg.classList.toggle("on", !!s);
        EL.forEach(e => e.v.classList.remove("lit")); Object.values(B).forEach(g => g.classList.remove("lit", "sel")); Object.values(GL).forEach(t => t.classList.remove("lit"));
        svg.querySelectorAll(".fm-g").forEach(d => d.classList.remove("lit"));
        if (!s) { cap.innerHTML = HINT; return; }
        if (s.group) { const ids = N.filter(n => n[2] === s.group || n[4] === s.group).map(n => n[0]);
          ids.forEach(id => B[id].classList.add("lit")); GL[s.group].classList.add("lit"); svg.querySelectorAll(`.fm-g[data-g="${s.group}"]`).forEach(d => d.classList.add("lit"));
          cap.innerHTML = `<b>${G[s.group]}</b>: ${ids.map(name).join(", ")}.`; return; }
        const n = byId[s.node]; B[s.node].classList.add("lit", "sel");
        const links = []; EL.forEach(e => { if (!e.ends.includes(s.node)) return; e.v.classList.add("lit"); e.ends.forEach(o => B[o].classList.add("lit")); links.push(e.text); });
        cap.innerHTML = `<b>${n[1]}</b>: ${clean(n[3])}${alsoLine(n)}` + (links.length ? `<ul>${links.map(t => `<li>${t}</li>`).join("")}</ul>` : "");
      }
      const pin = s => { pinned = pinned && pinned.node === s.node && pinned.group === s.group ? null : s; show(pinned); };
      const wire = (el, s) => {
        el.addEventListener("mouseenter", () => { if (!pinned) show(s); }); el.addEventListener("mouseleave", () => { if (!pinned) show(null); });
        el.addEventListener("focus", () => show(s)); el.addEventListener("blur", () => { if (!pinned) show(null); });
        el.addEventListener("click", ev => { ev.stopPropagation(); pin(s); });
        el.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pin(s); } }); };
      Object.entries(B).forEach(([id, g]) => wire(g, { node: id }));
      Object.entries(GL).forEach(([g, t]) => wire(t, { group: g }));
      svg.onclick = () => { pinned = null; show(null); };
    }
    draw();
    new ResizeObserver(() => draw()).observe(host);
    document.fonts && document.fonts.ready.then(() => { wideNow = null; draw(); });
    return host;
  }
  return { mount, N, E, G, kinds: ["mind1", "mind2", "orbit1", "orbit2"] };
})();

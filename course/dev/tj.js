// The trade journal pages (Av, 9 Nov): shared parts for every draft page.
// TJ.init(name) sets the trim from ?size=, fills [data-evening] slots, runs the fit check
// and wires the notes box to edits/<name>.json.
const WS = n => `  <div class="ws">
    <div class="wh" style="row-gap:2pt"><span class="t">Candidate ${n} of 2</span><span class="sym"><span class="lbl">Symbol</span><span class="fl"></span></span><span><span class="cb"></span>Long <span class="cb" style="margin-left:4pt"></span>Short</span><span class="checks" style="gap:3pt 8pt"><span><span class="cb"></span>LCD</span><span><span class="cb"></span>HCD</span><span><span class="cb"></span>Breakout</span><span><span class="cb"></span>Gap</span><span><span class="cb"></span>Dirty</span></span></div>
    <div class="lv"><div><span>Trigger candle</span></div><div><span>Confirmation close</span></div><div><span>Break Level</span></div><div><span>Entry Level<br>1Up / 1Down</span></div><div><span>Target<br>2Up / 2Down</span></div></div>
    <div class="road"><span>% to target <span class="fl"></span> <b class="red">under 4%: no trade</b></span><span>Speedbumps clear within 4% <span class="cb"></span></span><span>Liquidity: <span class="cb"></span>1M shares <span class="cb"></span>OI 100 <span class="cb"></span>50 to 100 a day <span class="cb"></span>spread</span></div>
    <table class="gt" style="margin-top:4pt"><tr><th></th><th>Gate</th><th>Working</th><th style="text-align:right">Result</th><th class="red">Stop if</th></tr>
      <tr><td class="g">1</td><td class="w">Close beyond the level</td><td class="r"><span class="cb"></span>yes</td><td></td><td class="s">no close</td></tr>
      <tr><td class="g">2</td><td class="w">Gain at the 1SD target</td><td class="r"><span class="sub">1SD $</span></td><td style="text-align:right">%</td><td class="s">under 40%</td></tr>
      <tr><td class="g">3</td><td class="w">Loss at the stop <span class="sub"><span class="cb"></span>1st <span class="cb"></span>2nd <span class="cb"></span>3rd</span></td><td class="r"><span class="sub">stop $</span></td><td style="text-align:right">%</td><td class="s">over 25%<br>or a move over 3%</td></tr>
      <tr><td class="g">4</td><td class="w">R <span class="sub">gain ÷ loss</span></td><td class="r"></td><td></td><td class="s">under 2.0</td></tr>
    </table>
    <div class="size"><span class="k">Size</span>4% − <span class="fl"></span><small>stop</small> − <span class="fl"></span><small>loss 20 to 25%</small> − <span class="fl"></span><small>R under 2.5</small> − <span class="fl"></span><small>dirty</small> + <span class="fl"></span><small>loss under 20%</small> = <span class="fl"></span>%</div>
    <div class="order"><span>$ <span class="fl" style="width:.6in"></span></span><span>Contracts <span class="fl" style="width:.35in"></span></span><span>Contract code <span class="fl" style="width:1.1in"></span></span><span>Max price <span class="fl" style="width:.6in"></span></span><span>Rank <span class="fl" style="width:.35in"></span></span></div>
  </div>
`;
const EVENING = o => `<section class="pg ${o.side}" id="${o.id}">
  <div class="hd"><h1>${o.title}</h1><div class="meta">${o.meta}<br>Minutes <span class="fl" style="width:.4in"></span> / 60</div></div>
  <div class="kick"><span>The analysis · 60 minutes, then the platform goes off</span><span>HB Ch 19 · 20</span></div>

  <div class="sec"><div class="h"><h2>In this order</h2><span class="src">HB Ch 20</span></div>
    <div class="tasks">
      <div><span class="cb"></span>Chart triggered alerts: close beyond?</div>
      <div><span class="cb"></span>Worksheets for valid candidates</div>
      <div><span class="cb"></span>Update stops on active trades</div>
      <div><span class="cb"></span>Tomorrow's entries: code, max price</div>
      <div><span class="cb"></span>Tomorrow's stop trades</div>
      <div><span class="cb"></span>2Up, 2Down on 3 new charts</div>
    </div>
    <div class="counts" style="margin-top:3pt"><span>Alerts triggered <span class="fl"></span></span><span>Worksheets run <span class="fl"></span></span><span>Cleared every gate <span class="fl"></span></span></div>
  </div>

  <div class="sec"><div class="h"><h2>Trailing stops</h2><span class="src">HB Ch 14</span></div>
    <table><tr><th style="width:14%">Trade ID</th><th style="width:14%">Symbol</th><th style="width:20%">Day held</th><th style="width:17%">Old stop</th><th style="width:17%">New stop</th><th>Alert reset</th></tr>
    <tr><td></td><td></td><td><span class="ds"><i>D1</i><i>D2</i><i>D3</i></span></td><td></td><td></td><td><span class="cb"></span></td></tr>
    <tr><td></td><td></td><td><span class="ds"><i>D1</i><i>D2</i><i>D3</i></span></td><td></td><td></td><td><span class="cb"></span></td></tr>
    <tr><td></td><td></td><td><span class="ds"><i>D1</i><i>D2</i><i>D3</i></span></td><td></td><td></td><td><span class="cb"></span></td></tr></table>
    <p class="rule">$0.01 beyond the previous day's low (long) or high (short), after every close. Only the daily close triggers it. <span class="red">Never widen a stop.</span></p>
  </div>

  ${WS(1)}${WS(2)}
  <p class="rule">1SD = price × IV × √(days ÷ 365). Stops: long down to .09, short up to .01; the 3rd still a 1% to 3% move. Contracts: round up, never past 5%. +1% only after a step down, never above 4%. <span class="red">One miss and you stop.</span></p>

  <div style="flex:1"></div>

  <div class="ft"><span><b>Tasks done: platform off.</b></span><span>HB Ch 8 · 12 · 14 · 15 · 19 · 20 · WB App B</span></div>
</section>`;
function FITCHECK() {
  const out = [];
  document.querySelectorAll(".pg").forEach(pg => {
    const r = pg.getBoundingClientRect(), pad = parseFloat(getComputedStyle(pg).paddingBottom);
    const ft = pg.querySelector(".ft").getBoundingClientRect();
    if (ft.bottom > r.bottom - pad + 1) out.push(pg.id + " over by " + Math.round(ft.bottom - (r.bottom - pad)) + "px");
    pg.querySelectorAll(".grow").forEach(g => { if (g.scrollHeight > g.clientHeight + 1) out.push(pg.id + " section squeezed"); });
  });
  const f = document.getElementById("fit");
  f.textContent = out.length ? "Does not fit: " + out.join("; ") : "Every page fits at " + TJ.size + ".";
  f.className = "fit" + (out.length ? " over" : "");
  return out;
}
const TJ = {
  before: [],
  // add rows to a table until its .grow section is full; returns the count added
  fill(tbl, make, start = 1, max = 200) {
    const grow = tbl.closest(".grow"); let n = 0;
    while (n < max) { tbl.insertAdjacentHTML("beforeend", make(start + n));
      if (grow.scrollHeight > grow.clientHeight + 1) { tbl.deleteRow(-1); break; } n++; }
    return n;
  },
  // Book type (Av, 11 Nov): the journal set as the HB and WB.
  // Every label set in capitals becomes Garamond small capitals, as the WB's running heads and subheads,
  // and every size snaps to one the books use: 8 pt (labels, notes), 10 pt (text, rules), 11 pt (headings);
  // titles above 12 pt keep their size. ?floor=0 shows a page before. Replaces the 7 pt floor of 10 Nov:
  // nothing on a page is set under 8 pt.
  book() {
    if (new URLSearchParams(location.search).get("floor") === "0") return;
    const pt = 96 / 72;
    const els = [...document.querySelectorAll(".pg *")].filter(e => !e.closest(".rh, .ft") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    // read every style before changing any: computed styles are live, and a parent's change reaches its children
    const cs = els.map(e => { const c = getComputedStyle(e); return { size: parseFloat(c.fontSize), tt: c.textTransform, w: +c.fontWeight }; });
    const snap = p => p >= 12 ? p : p >= 10.5 ? 11 : p >= 8.4 ? 10 : 8;
    els.forEach((e, i) => {
      const c = cs[i];
      e.style.fontSize = snap(c.size / pt) + "pt";
      if (c.tt === "uppercase") { e.style.textTransform = "lowercase"; e.style.fontVariantCaps = "all-small-caps"; e.style.letterSpacing = ".05em"; if (c.w < 700) e.style.fontWeight = "400"; }
    });
  },
  // Running head and foot as the WB (Av, 11 Nov): small capitals at the top, left pages the book, right pages
  // the section (data-head on the page, else on <body>, else the last page title above it); the foot holds the
  // page number alone at the outer edge. A page whose footer carried a quote keeps it, with its source, at the
  // inner side; chapter lists go (each section keeps its own HB tag).
  heads() {
    let last = "";
    document.querySelectorAll(".pg").forEach(pg => {
      const h1 = pg.querySelector("h1"), t = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "";
      if (t) last = t;
      const ft = pg.querySelector(".ft");
      if (!ft || !ft.textContent.trim()) return;  // the half-title and title page carry neither
      const fo = ft.querySelector(".folio"), num = fo ? fo.textContent.trim() : "";
      const verso = pg.classList.contains("verso");
      let quote = "";
      ft.querySelectorAll(":scope > span").forEach(s => {
        if (s.classList.contains("folio")) return;
        const x = s.textContent.replace(/\s+/g, " ").trim().replace(/^PROTECT CAPITAL · Trade Journal( · [^·]+)?$/, "");
        if (!x || /^(HB|WB)\b/.test(x)) return;
        quote = x;
      });
      const folio = `<span class="folio">${num}</span>`, qt = quote ? `<span class="qt">${quote}</span>` : "<span></span>";
      ft.classList.add("run");
      ft.innerHTML = verso ? folio + qt : qt + folio;
      if (!pg.querySelector(":scope > .rh")) {
        const rh = document.createElement("div"); rh.className = "rh";
        rh.textContent = verso ? "PROTECT CAPITAL the trade journal" : (pg.dataset.head || document.body.dataset.head || last);
        pg.prepend(rh);
      }
    });
  },
  floor() { TJ.book(); },  // old name, kept for any caller
  footers() { TJ.heads(); },
  size: new URLSearchParams(location.search).get("size") === "7x10" ? "7x10" : "8.5x11",
  init(name) {
    if (TJ.size === "7x10") { document.body.classList.add("s7x10"); document.getElementById("pagesize").textContent = "@page { size: 7in 10in; margin: 0; }"; }
    document.getElementById(TJ.size === "7x10" ? "b7" : "b85").classList.add("on");
    document.querySelectorAll("[data-evening]").forEach(el => {
      const d = el.dataset, t = document.createElement("template");
      t.innerHTML = EVENING({ id: el.id, side: d.side || "recto", title: d.title || "Evening", meta: d.meta || "Same day · after the close" });
      el.replaceWith(t.content);
    });
    // ?nofolio: page numbers left blank, for the Affinity masters (Affinity numbers the pages; Av, 10 Nov)
    // the footer text moves in from the outer corner to leave room for Affinity's page number
    if (new URLSearchParams(location.search).has("nofolio")) document.body.classList.add("nofolio");
    document.fonts.ready.then(() => { TJ.book(); TJ.heads(); TJ.before.forEach(f => f()); FITCHECK(); });
    let DB = {};
    fetch("edits/" + name + ".json").then(r => r.ok ? r.json() : null).catch(() => null).then(d => {
      DB = d || {}; const t = document.getElementById("note"); t.value = DB.note || ""; let tm;
      t.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => { DB.note = t.value; DB.saved = new Date().toISOString();
        fetch("/dev-save/" + name, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(DB) })
          .then(r => { document.getElementById("saved").textContent = r.ok ? "Saved" : "Not saved"; }); }, 500); });
    });
  },
};

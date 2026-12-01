// Visual glossary. Key terms anywhere in a lesson get a dotted underline;
// hover or tap shows the book's definition with its key-term diagram
// (diagrams.js).
// Definitions come from the lesson JSON (verbatim from Appendix A or the
// Handbook). Diagrams are schematic: no prices, no tickers.

const Glossary = (() => {
  let terms = {}, pop = null;
  function close() { pop && pop.remove(); pop = null; }
  function open(el) {
    close();
    const d = terms[el.dataset.term];
    if (!d) return;
    pop = document.createElement("div");
    pop.className = "gloss";
    pop.dataset.for = el.dataset.term;
    pop.setAttribute("role", "dialog");
    const h = document.createElement("h5"); h.textContent = d.term;
    pop.append(h);
    if (d.diagram && Diagrams.has(d.diagram)) pop.append(Diagrams.term(d.diagram));
    const p = document.createElement("p"); p.textContent = d.def; pop.append(p);
    // A plain line under the HB wording where it reads unclear (Av, 8 Nov).
    if (d.plain) { const q = document.createElement("p"); q.className = "plain"; q.textContent = d.plain; pop.append(q); }
    const src = document.createElement("div"); src.className = "src"; src.textContent = "Definition: " + d.source; pop.append(src);
    (d.refs || []).forEach(r => { const e = document.createElement("div"); e.className = "ref"; e.textContent = r; pop.append(e); });
    document.body.append(pop);
    // Never over the term itself: a popup that covered it took the pointer,
    // the term saw mouseout, closed it, and it flickered open and shut
    // (audit, 22 Oct). Below if it fits, else above if it fits, else the
    // roomier side, held to that space (the diagram shrinks, then scrolls).
    const r = el.getBoundingClientRect(), below = innerHeight - r.bottom - 16, above = r.top - 16;
    let pr = pop.getBoundingClientRect();
    const side = pr.height <= below ? "below" : pr.height <= above ? "above" : below >= above ? "below" : "above";
    const room = side === "below" ? below : above;
    if (pr.height > room) {
      // The words stay whole; the diagram takes what is left, or steps aside.
      const fig = pop.querySelector("svg") || pop.querySelector(".dgi"), figH = fig ? fig.getBoundingClientRect().height : 0, left = room - (pr.height - figH);
      pop.classList.add("tight");
      if (fig) { if (left >= 90) fig.style.maxHeight = left + "px"; else fig.remove(); }
      // A long definition loses sentences from the end, marked, until it fits.
      const words = pop.querySelector("p"), parts = words.textContent.match(/[^.!?]+[.!?]+["”]?\s*/g) || [];
      while (pop.scrollHeight > room && parts.length > 1) { parts.pop(); words.textContent = parts.join("").trim() + " …"; }
      pop.style.maxHeight = room + "px"; pr = pop.getBoundingClientRect();
    }
    pop.style.top = (side === "below" ? r.bottom + 8 : r.top - 8 - pr.height) + "px";
    pop.style.left = Math.min(innerWidth - pr.width - 16, Math.max(16, r.left)) + "px";
  }

  // Wrap the first occurrence of each term inside root. Not in headings,
  // captions or source lines: the term is linked where it is read.
  function link(root) {
    const done = new Set();
    const keys = Object.keys(terms);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(".term, textarea, button, .answer, svg, .gloss, h1, h2, h3, h4, h5, figcaption, .label, .src, .hb-point") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    // A text node can hold several terms: the rest of a split node goes back
    // in the queue so later terms in the same sentence still get linked.
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      // The leftmost match wins, then the longest: "price discovery levels"
      // is one term, not "price discovery" plus a word.
      let best = null;
      for (const k of keys) {
        if (done.has(k)) continue;
        const m = node.nodeValue.match(new RegExp(terms[k].pattern, terms[k].flags || ""));
        if (m && (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length))) best = { k, m };
      }
      if (!best) continue;
      const { k, m } = best;
      const after = node.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[0].length);
      const span = document.createElement("span");
      span.className = "term"; span.dataset.term = k; span.tabIndex = 0; span.textContent = m[0];
      node.parentNode.insertBefore(span, after);
      done.add(k);
      nodes.splice(i + 1, 0, after);
    }
  }

  // Hover opens and closes on a mouse; a tap opens, a second tap on the same
  // term closes, a tap on another term moves the popup there.
  const hover = () => matchMedia("(hover: hover)").matches;
  document.addEventListener("mouseover", e => { const el = e.target.closest?.(".term"); if (el && hover()) open(el); });
  document.addEventListener("mouseout", e => { if (e.target.closest?.(".term") && hover()) close(); });
  document.addEventListener("click", e => {
    const el = e.target.closest?.(".term");
    if (el) { e.preventDefault(); if (hover()) return; pop && pop.dataset.for === el.dataset.term ? close() : open(el); }
    else if (!e.target.closest?.(".gloss")) close();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); if (e.key === "Enter" && e.target.classList?.contains("term")) open(e.target); });
  document.addEventListener("focusin", e => { if (e.target.classList?.contains("term")) open(e.target); });
  addEventListener("scroll", close, { passive: true });

  // Every Appendix A term with a pattern, site-wide; the chapter's own
  // glossary (fuller references) takes precedence for its terms.
  const site = fetch("content/glossary.json").then(r => r.json()).then(G => {
    const out = {};
    G.entries.filter(e => e.pattern).forEach(e => { out["g:" + e.term] = { term: e.term.replace(/^SOH$/, "$SOH"), def: e.def, plain: e.plain, source: e.source, diagram: e.diagram, pattern: e.pattern,
      refs: e.hbTitle ? ["Handbook" + (e.hbCh ? ", Chapter " + e.hbCh : "") + ", " + e.hbTitle + (e.hbPage ? " \u00b7 p. " + e.hbPage : "")] : [] }; });
    return out;
  }).catch(() => ({}));
  async function set(g) {
    const own = g || {}, all = await site;
    // A chapter's own entry still takes the site's plain line for its term.
    const plainOf = Object.fromEntries(Object.values(all).filter(t => t.plain).map(t => [t.term.replace(/^\$/, "").toUpperCase(), t.plain]));
    Object.values(own).forEach(t => { const pl = plainOf[t.term.replace(/^\$/, "").toUpperCase()]; if (pl && !t.plain) t.plain = pl; });
    const covered = new Set(Object.values(own).map(t => t.term.replace(/^\$/, "").toUpperCase()));
    terms = Object.assign({}, ...Object.entries(all).filter(([, t]) => !covered.has(t.term.replace(/^\$/, "").toUpperCase())).map(([k, t]) => ({ [k]: t })), own);
  }
  return { set, link, ready: () => site };
})();

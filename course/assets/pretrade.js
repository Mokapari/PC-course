// The pre-trade page (Av, 20 Oct): one page to keep open when trading for
// real. The six logic steps to tick, then the student's own rule and
// if-then from each chapter's Commitment (the rules card). Used at the end
// of Module 1 and on pretrade.html. p: the rulescard part of m01-end.json.
const PreTrade = (() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const sheet = p => {
    const card = el("div", "rules-card pretrade");
    card.append(el("div", "label", "My pre-trade page · " + p.module));
    const steps = el("ol", "pt-steps");
    p.steps.forEach(s => { const li = el("li"), box = el("span", "pt-box"); li.append(box, document.createTextNode(s)); steps.append(li); });
    card.append(el("h4", "", "Before every trade: the six logic steps"), steps, el("p", "src label", p.stepsSource));
    card.append(el("h4", "", "My rules, and when they will be tested"));
    let any = false;
    p.lessons.forEach((id, k) => {
      const r = Store.get("rules-card", id, null), row = el("div", "rc-row");
      row.append(el("div", "label", p.titles[k]));
      if (r) { row.append(el("p", "rc-rule", r.rule)); if (r.ifx) row.append(el("p", "intro", `If ${r.ifx}, then ${r.then}.`)); any = true; }
      else row.append(el("p", "intro", "No Commitment yet: make one at the end of the chapter."));
      card.append(row);
    });
    return { card, any };
  };
  return { sheet };
})();

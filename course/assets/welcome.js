// PC The Drills: first run (Av, 31 Oct; reworked from Av's review, 6 Nov).
// Someone who knows nothing about PROTECT CAPITAL or MrNotAdvice is walked in:
// the cover, the #1 rule, who he is, the Handbook and what options trading is,
// what is in the app, your days, then Module 1 and where else to find him. The
// finish opens Module 1 or the list (app.js). Shown once; ?welcome shows
// it again. Quoted lines are verbatim from the Handbook; the rest is draft
// copy for Av. First person, his voice (7 Nov notes, for Av's yes).

const Welcome = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const quote = (text, src) => h("figure", { class: "wl-quote" }, h("blockquote", { text }), h("figcaption", { text: src }));

  const FAMILY = [
    ["The PROTECT CAPITAL Handbook", "The method, in his words. Every rule in this app comes from it."],
    ["The PROTECT CAPITAL Workbook", "Exercises on paper, chapter by chapter, with the trading math in Appendix B."],
    ["The PROTECT CAPITAL Course", "Six modules with worked charts and narrated walk-throughs. Module 1 is free."],
    ["The Drills", "This app. The same six modules, and practice you can repeat."],
    ["FightClub Mentoring", "One-on-one sessions with MrNotAdvice, the course, both books and the community."],
  ];
  // From the Handbook, MrNotAdvice Ecosystem; market analysis on both (Av, 6 Nov).
  const LINKS = [
    ["YouTube", "End of Day and Weekend Update market commentary.", "https://youtube.com/@MrNotAdvice", "youtube.com/@MrNotAdvice"],
    ["Substack", "Market analysis, short daily lessons and longer weekly articles.", "https://protectcapital.substack.com", "protectcapital.substack.com"],
    ["Discord", "The community. There is a free tier and a paid one.", "https://mrnotadvice.com/discord/", "mrnotadvice.com/discord"],
    ["One-on-one mentoring", "FightClub Mentoring, with weekly sessions to start.", "https://mrnotadvice.com", "mrnotadvice.com"],
  ];

  const family = () => h("div", { class: "wl-family" }, FAMILY.map(([t, d]) => h("div", { class: "wl-item" }, h("h3", { text: t }), h("p", { text: d }))));
  const links = () => h("div", { class: "wl-family" }, LINKS.map(([t, d, u, show]) => h("div", { class: "wl-item" }, h("h3", { text: t }), h("p", { text: d }), h("a", { href: u, target: "_blank", rel: "noopener", text: show }))));

  const STEPS = [
    // the cover
    () => h("div", { class: "wl-cover" },
      h("div", { class: "wl-title" }, h("b", { text: "PROTECT" }), h("b", { text: "CAPITAL" }), h("span", { text: "The Drills" })),
      h("p", { class: "wl-sub", text: "A system developed over 30 years of options trading" }),
      h("img", { src: "media/brand/suit-mark.png", alt: "The MrNotAdvice suit mark" }),
      h("div", { class: "wl-name", text: "MrNotAdvice" })),
    // the rule
    () => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "The rule" }),
      h("h1", { text: "The #1 rule of trading" }),
      quote("My #1 rule of trading is PROTECT CAPITAL.", "MrNotAdvice, The PROTECT CAPITAL Handbook, Preface"),
      quote("Simply put, if you do not have capital, then you cannot be “in the game.”", "The PROTECT CAPITAL Handbook, Preface"),
      h("p", { text: "My method puts risk first: know what you could lose before you think about what you could make, and take only the trades where the math is in your favor." })),
    // who he is, in his own words (Av, 7 Nov notes: first person, "I teach
    // people to fish"). Every sentence on this step is verbatim from the Handbook.
    () => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "Who" }),
      h("h1", { text: "MrNotAdvice" }),
      h("p", { text: "I spent thirty years as a professional money manager. I started as a stockbroker, moved into investment banking, and then launched a quant fund." }),
      h("p", { text: "My anonymity allows me to speak with complete candor and protect my personal life at the same time." }),
      h("p", { text: "In April 2023, I launched a Discord community with one goal: to teach people like you how to trade." }),
      quote("I am teaching you how to fish; I am not fishing for you.", "The PROTECT CAPITAL Handbook, MrNotAdvice Ecosystem"),
      h("p", { class: "wl-fine", text: "From the Handbook: the Preface and MrNotAdvice Ecosystem." })),
    // the Handbook first, then what an option is, from HB Chapter 6 (Av, 7 Nov:
    // the explanation was off). The definition and the four features are verbatim.
    () => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "The Handbook" }),
      h("h1", { text: "It starts with the book" }),
      h("p", { text: "The PROTECT CAPITAL Handbook is my whole method: how I read a chart, size a trade, set a stop and get out. Every rule in this app comes from it." }),
      h("p", { text: "You can use the app without the book. When you want the reason behind a drill, that's where it is." }),
      h("h2", { class: "wl-h2", text: "What is an option?" }),
      h("p", { text: "An option is an intangible contract that controls 100 shares of a specific stock or other security and expires on a fixed date in the future. Every option has four defining features:" }),
      h("ol", { class: "wl-list" }, h("li", { text: "It is tied to a specific stock or other security, called the underlying." }), h("li", { text: "It gives the right to buy 100 shares (a call) or sell 100 shares (a put)." }), h("li", { text: "It has a fixed strike price, which is the price at which those shares can be bought or sold." }), h("li", { text: "It has a fixed expiration date. After that date, the contract either expires worthless or is exercised." })),
      h("p", { text: "When you trade an option, you own nothing. The contract is all you hold, and it runs out." }),
      quote("Leverage amplifies discipline. It also amplifies stupidity.", "The PROTECT CAPITAL Handbook, Chapter 6, Option Basics"),
      h("p", { class: "wl-fine", text: "Educational only. Not financial advice. Trading options involves substantial risk of loss and is not suitable for all investors." })),
    // what is in the app
    () => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "The app" }),
      h("h1", { text: "What's in here" }),
      h("ul", { class: "wl-list" },
        h("li", {}, h("b", { text: "Trading drills. " }), "Six modules, the same six as the course. Each one drills the calls from that part of the book."),
        h("li", {}, h("b", { text: "Training. " }), "Chart reading and trading math you can repeat as often as you like. The questions don't run out."),
        h("li", {}, h("b", { text: "Today. " }), "One button and ten questions. It takes a few minutes."),
        h("li", {}, h("b", { text: "Review. " }), "What you miss comes back after 3, 7 and 28 days."),
        h("li", {}, h("b", { text: "Progress. " }), "Your rounds, best times and stamps.")),
      h("p", { text: "Taking PROTECT CAPITAL: The Course, the companion to the Handbook? The drills follow it module by module. If you're not, they work on their own." }),
      h("p", { text: "You're graded on the decision. Profit doesn't come into it." })),
    // your practice days (Av, 4 Nov): the same plan Orientation sets.
    Object.assign((next, onChange) => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "Your days" }),
      h("h1", { text: "When will you practice?" }),
      h("p", { text: "Pick your days and the time of day. Then decide the least you'll do on a bad day. That's your minimum, and it counts." }),
      Plan.form(next, { external: true, onChange })), { plan: true }),
    // start
    () => h("div", { class: "wl-page" },
      h("div", { class: "label", text: "Start" }),
      h("h1", { text: "Module 1 is free" }),
      h("p", { text: "Module 1 covers the rules, the odds and what a loss really costs. The other five open with the paid drills." }),
      h("h2", { class: "wl-h2", text: "More from MrNotAdvice" }),
      links()),
  ];

  function show(onDone) {
    const box = h("div", { class: "wl" }), dots = h("div", { class: "wl-dots" });
    let k = 0;
    const finish = start => { Store.set("app", "seen", true); box.remove(); document.body.classList.remove("welcoming"); onDone(start); };
    const render = () => {
      box.innerHTML = "";
      const last = k === STEPS.length - 1;
      dots.innerHTML = ""; STEPS.forEach((s, i) => dots.append(h("i", { class: i === k ? "on" : "" })));
      const go = () => { k++; render(); box.scrollTop = 0; };
      const back = () => h("button", { class: "btn wl-skip", text: "Back", onclick: () => { k--; render(); box.scrollTop = 0; } });
      // The plan step: Save and continue once the plan is complete, Not now
      // to move on without one.
      if (STEPS[k].plan) {
        const save = h("button", { class: "btn primary big", text: "Save and continue" });
        const form = STEPS[k](go, ok => { save.disabled = !ok; });
        const f = form.querySelector(".pl-form"); save.addEventListener("click", () => f.commit());
        save.disabled = !f.ok();
        box.append(h("div", { class: "wl-body" }, form), h("div", { class: "wl-foot" }, dots, save, h("div", { class: "wl-nav" }, back(), h("button", { class: "btn wl-skip", text: "Not now", onclick: go }))));
        return;
      }
      box.append(h("div", { class: "wl-body" }, STEPS[k]()),
        h("div", { class: "wl-foot" }, dots,
          last ? h("button", { class: "btn primary big", text: "Start Module 1", onclick: () => finish("m1") })
               : h("button", { class: "btn primary big", text: k === 0 ? "Begin" : "Next", onclick: go }),
          h("div", { class: "wl-nav" }, k > 0 ? back() : "",
            last ? h("button", { class: "btn wl-skip", text: "See all the drills", onclick: () => finish(null) })
                 : h("button", { class: "btn wl-skip", text: "Skip", onclick: () => finish(null) }))));
    };
    document.body.classList.add("welcoming");
    document.body.append(box);
    render();
  }

  // "seen", not the older "welcomed": the review page used to set that one,
  // which took the title page away from the installed app (Av, 6 Nov).
  const due = () => { const q = new URLSearchParams(location.search); return q.has("welcome") || (!q.has("skip") && !Store.get("app", "seen", false)); };

  // Your practice days on the More tab: the line, and Change.
  const planBox = () => {
    const box = h("div", { class: "wl-plan" });
    const paint = open => {
      box.innerHTML = ""; const line = Plan.line();
      if (line && !open) box.append(line, h("button", { class: "btn", text: "Change your practice days", onclick: () => paint(true) }));
      else box.append(Plan.form(() => paint(false)));
    };
    paint(false); return box;
  };
  // The More tab: the PC family, and the welcome again.
  const more = (view, again) => {
    view.innerHTML = "";
    view.append(h("div", { class: "wl-more" },
      h("h1", { class: "app-modtitle", text: "The PROTECT CAPITAL family" }), family(),
      h("h2", { class: "tr-cat", text: "More from MrNotAdvice" }), links(),
      h("button", { class: "btn", text: "See the welcome again", onclick: again }),
      h("h2", { class: "tr-cat", text: "Your practice days" }), planBox(),
      h("p", { class: "wl-fine", text: "Educational only. Not financial advice." })));
  };

  return { show, due, more };
})();

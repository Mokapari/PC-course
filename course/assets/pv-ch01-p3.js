/* Prototype video: Ch 1, Principle #3, Story vs. Price (Av, 2 Nov).
   Script: the companion draft (tools/scripts_ch01_draft.py, NEW p3).
   Every picture change is tied to a sentence of the voice (beat times
   from tools/proto_voice.py) or to a phrase inside it. Signalling: the
   picture draws the thing the voice is saying, when it says it.
   The chart is the Handbook's $EOSE chart as the course already redraws
   it (data/hb-img1.json, measured from the book image, not market data). */
// root: the path from the page to course/ ("" from a lesson, "../../" from dev/proto).
// extra (lesson): asks, the authored questions keyed by the scene they
// lead into (tools/content_asks.py), and store, the lesson's answers.
async function buildP3(host, root = "", extra = {}) {
  const m = root + "media/pv/ch01-p3-";
  const [S, T, D] = await Promise.all([
    fetch(m + "script.json", { cache: "no-store" }).then(r => r.json()),
    fetch(m + "times.json", { cache: "no-store" }).then(r => r.json()),
    fetch(root + "data/hb-img1.json").then(r => r.json()),
  ]);
  return makeP3(host, S, T, D, Object.assign({ audio: m + "mix.m4a" }, extra));
}
// The same video built from data already in hand (the MP4 render passes
// it in; bare: the picture only, no controls, no audio).
function makeP3(host, S, T, D, opts = {}) {
  const beats = T.beats;
  const B = (c, b) => beats[c][b].t;
  const E = (c, b) => beats[c][b].t + beats[c][b].d;
  // A phrase inside a beat: its share of the sentence's characters.
  const P = (c, b, phrase) => {
    const s = S.cues[c].beats[b], i = s.indexOf(phrase);
    if (i < 0) throw new Error("phrase not in beat: " + phrase);
    return B(c, b) + beats[c][b].d * i / s.length;
  };
  const captions = [];
  S.cues.forEach((c, ci) => c.beats.forEach((txt, bi) => captions.push({ t: B(ci, bi), d: beats[ci][bi].d, text: txt })));

  // Questions: the old player's scene numbers (Video.scenes) to this
  // video's cues (5 the sieve, 9 the machines). The video stops on the
  // finished board just before the next scene's transition starts.
  const sceneCue = { 5: 4, 9: 9 };
  const take = opts.take || "ch01-p3";
  const asks = (opts.asks || []).filter(a => sceneCue[a.before] != null).map(a => Object.assign({}, a, { t: B(sceneCue[a.before], 0) - .62, key: "ask/" + take + "/" + a.before }));

  return PV.player(host, {
    title: "Story vs. Price, Chapter 1, Principle #3", audio: opts.audio, length: T.length, captions, bare: opts.bare,
    asks, store: opts.store,
    build(root, A) {
      const { k, show, hide, dimTo, draw, wipeIn, words, g, text, kicker, rect, line, path, el, wipe, sfx, C, F, W, H } = A;
      const M = 160;  // the left margin of the grid
      // A cream plate that wipes in from the left and out to the right.
      // One transition language (pacing pass): the plate wipes in behind a
      // red edge and out the same way; inside, a slow push keeps it alive.
      const plate = (t0, t1) => {
        const w = wipe(root, 80, 80, W - 160, H - 160, "x");
        rect(w, 80, 80, W - 160, H - 160, C.plate);
        k(w, "wipe", [t0, 0], [t0 + .8, 1, "io"], [t1, 1], [t1 + .7, 0, "io"]);
        const edge = g(root, 80, 80);
        rect(edge, -12, 0, 12, H - 160, C.red);
        k(edge, "x", [t0, 0], [t0 + .8, W - 160, "io"], [t1, W - 160], [t1 + .7, 0, "io"]);
        k(edge, "o", [t0 - .01, 0], [t0, 1, "lin"], [t0 + .7, 1], [t0 + .85, 0, "lin"], [t1 - .01, 0], [t1, 1, "lin"], [t1 + .5, 1], [t1 + .68, 0, "lin"]);
        sfx(t0, "whoosh"); sfx(t1, "whoosh", .7);
        const push = g(w, W / 2, H / 2);
        k(push, "s", [t0, 1], [t1 + .7, 1.018, "lin"]);
        return g(push, -W / 2, -H / 2);
      };
      const stamp = (parent, x, y, label, w, t) => {
        const s = g(parent, x, y);
        rect(s, -w / 2, -56, w, 112, "none", { stroke: C.red, "stroke-width": 6 });
        text(s, 0, 20, label, { size: 58, weight: 800, fill: C.red, anchor: "middle", ls: "0.06em" });
        k(s, "r", [t - .12, -14], [t + .33, -4, "back"]);
        show(s, t, { d: .35, dy: 0, s0: 1.5 });
        sfx(t + .2, "thud", .8);
        return s;
      };

      // ------------------------------------------------ 0. title, the secret
      const s0 = g(root);
      const t0 = g(s0);
      kicker(t0, M, 420, "Chapter 1 · Principle #3", { fill: C.red });
      const rule0 = line(t0, M, 462, M + 260, 462, C.red, 6);
      words(t0, M, 610, "Story vs. Price", .45, 1.2, { size: 168, weight: 800, fill: C.cream, ls: "-0.02em" });
      show(t0, .15, { d: .5, dy: 0 });
      draw(rule0, .25, .6);
      k(t0, "y", [B(0, 1) + .05, 0], [B(0, 1) + .75, -80, "io"]);
      hide(t0, B(0, 1) + .05, .5);
      const sec = g(s0);
      kicker(sec, M, 330, "What insiders know", { fill: C.dim });
      text(sec, M, 420, "Used on retail traders, every single day.", { size: 60, weight: 500, fill: C.dim });
      show(sec, B(0, 1) + .35);
      words(s0, M, 640, "The story", B(0, 2) - .05, B(0, 2) + .45, { size: 190, weight: 800, fill: C.cream, ls: "-0.02em" });
      words(s0, M, 830, "does not matter.", B(0, 2) + .5, E(0, 2) + .1, { size: 190, weight: 800, fill: C.red, ls: "-0.02em" });
      hide(s0, B(1, 0) - .4, .4);

      // ------------------------------------------------ 1 and 2 on one plate
      const p12 = plate(B(1, 0) - .45, B(3, 0) - .45);
      // 1a. what you are here for
      const want = g(p12);
      kicker(want, M + 40, 200, "What you are here for", { size: 30, fill: C.red });
      show(want.lastChild, B(1, 0) - .1, { dy: 10 });
      [["Most money", "most money", 980, C.ink], ["Least time", "least time", 300, C.ink], ["Least risk", "least risk", 220, C.red]].forEach(([lab, ph, w, col], i) => {
        const y = 330 + i * 150, t = P(1, 0, ph);
        const row = g(want, 0, 0);
        kicker(row, M + 40, y + 12, lab, { size: 36, fill: col });
        const bar = rect(row, 620, y - 30, 0, 56, col);
        show(row, t - .1, { dy: 0, d: .3 });
        k(bar, "w", [t, 0], [t + .7, w, "expo"]);
      });
      hide(want, B(1, 1) + .25, .4);
      // 1b. the trade is short, the story is long
      const tl = g(p12);
      const ax = line(tl, M + 40, 640, 1760, 640, C.ink, 4);
      draw(ax, B(1, 1) + .3, .9);
      [["Days", M + 60], ["Months", 820], ["Years", 1560]].forEach(([s, x], i) => { const lb = kicker(tl, x, 700, s, { size: 30, fill: C.dim }); show(lb, B(1, 1) + .6 + i * .15, { dy: 12 }); });
      const yt = g(tl);
      rect(yt, M + 40, 560, 170, 56, C.red);
      kicker(yt, M + 40, 530, "Your trade", { size: 34, fill: C.red });
      const tY = P(1, 1, "never in a trade");
      k(yt.firstChild, "w", [tY, 0], [tY + .6, 170, "expo"]);
      show(yt, tY - .05, { dy: 0, d: .25 });
      const story = wipe(tl, M + 40, 740, 1640, 140, "x");
      line(story, M + 40, 800, 1700, 800, C.ink, 6, { "stroke-dasharray": "4 18", "stroke-linecap": "round" });
      path(story, "M1680 780 L1720 800 L1680 820", C.ink, 6);
      kicker(story, 1720, 862, "The story, if it comes true", { size: 32, anchor: "end" });
      kicker(story, M + 40, 862, "The story", { size: 32 });
      wipeIn(story, P(1, 1, "the story") - .1, 1.8, "io");
      dimTo(tl, P(1, 2, "because") - .15, 0, .4);
      const feel = g(p12);
      words(feel, M + 40, 420, "Stories go straight to", P(1, 2, "because"), P(1, 2, "your feelings"), { size: 96, weight: 700 });
      words(feel, M + 40, 560, "your feelings.", P(1, 2, "your feelings"), P(1, 2, "and emotions"), { size: 128, weight: 800, fill: C.red });
      hide(feel, B(2, 0) - .05, .4);
      
      // 2. a story is a hypothesized path
      const s2 = g(p12);
      const today = g(s2, 280, 800);
      el("circle", { r: 16, fill: C.ink }, today);
      kicker(today, -20, 70, "Today", { size: 30 });
      show(today, B(2, 0) + .35, { dy: 0, s0: .2 });
      const data = g(s2, 210, 600);
      for (let i = 0; i < 6; i++) { const d = rect(data, 0, -i * 24, 150, 12, i % 2 ? C.faint : "#c9c2b6"); show(d, B(2, 0) + .45 + i * .12, { dy: -20, d: .3 }); }
      kicker(s2, 200, 450, "However much data", { size: 28, fill: C.dim });
      show(s2.lastChild, B(2, 0) + .45, { dy: 10 });
      const pathA = wipe(s2, 280, 180, 1300, 640, "x");
      path(pathA, "M280 800 C 760 800 900 330 1480 300", C.ink, 10, { "stroke-dasharray": "1 22" });
      text(pathA, 760, 560, "a hypothesized path", { size: 46, italic: true, weight: 500 });
      wipeIn(pathA, P(2, 0, "a story") - .2, 2.0, "io");
      const goal = g(s2, 1500, 300);
      el("circle", { r: 46, fill: "none", stroke: C.red, "stroke-width": 8 }, goal);
      el("circle", { r: 14, fill: C.red }, goal);
      kicker(goal, -70, -80, "The result somebody wants", { size: 30, fill: C.red, anchor: "end" });
      show(goal, P(2, 0, "a result"), { dy: 0, s0: .3, d: .45 });
      sfx(P(2, 0, "a result") + .1, "tick", .6);
      stamp(s2, 1480, 600, "NO MATH", 380, B(2, 1));
      stamp(s2, 1480, 750, "NO PROBABILITY", 560, B(2, 2));
      const nu = g(s2, 980, 470);
      rect(nu, -170, -42, 340, 72, C.ink);
      kicker(nu, 0, 6, "New information", { size: 28, fill: C.plate, anchor: "middle" });
      k(nu, "y", [B(2, 3) - .1, -160], [B(2, 3) + .4, 0, "back"]);
      show(nu, B(2, 3), { dy: 0, d: .25 });
      sfx(B(2, 3) + .3, "tick", .7);
      dimTo(pathA, P(2, 3, "changes"), .15); dimTo(goal, P(2, 3, "changes"), .15);
      const pathB = wipe(s2, 280, 380, 1400, 460, "x");
      path(pathB, "M280 800 C 640 800 720 560 900 600 S 1020 880 1100 900", C.red, 10, { "stroke-dasharray": "1 22" });
      el("circle", { cx: 1100, cy: 900, r: 16, fill: C.red }, pathB);
      wipeIn(pathB, P(2, 3, "changes"), 1.4, "io");

      // ------------------------------------------------ 3. the battery company: in the Handbook
      const s3 = g(root);
      const card = g(s3, M, 230);
      rect(card, 0, 0, 720, 620, C.plate);
      kicker(card, 48, 90, "Open your Handbook", { fill: C.red, size: 32 });
      line(card, 48, 120, 300, 120, C.red, 5);
      text(card, 48, 210, "Chapter 1", { size: 50, weight: 600 });
      text(card, 48, 290, "Principle #3:", { size: 62, weight: 800 });
      text(card, 48, 365, "Story vs. Price", { size: 62, weight: 800 });
      line(card, 48, 420, 672, 420, C.ink, 4);
      kicker(card, 48, 490, "The battery company", { size: 32 });
      text(card, 48, 580, "p. 35", { size: 76, weight: 700, font: F.num });
      k(card, "x", [B(3, 0) - .3, -120], [B(3, 0) + .4, 0, "out"]);
      show(card, B(3, 0) - .3, { dy: 0, d: .5 });
      const know = g(s3);
      text(know, 1020, 330, "You’ll know it.", { size: 64, weight: 600, fill: C.cream });
      text(know, 1020, 430, "Maybe you’ve owned it.", { size: 64, weight: 600, fill: C.dim });
      show(know.children[0], B(3, 1)); show(know.children[1], B(3, 2));
      hide(know, B(3, 3) + .1, .3);
      const yrs = g(s3);
      const bought = line(yrs, 1020, 560, 1760, 560, C.dim, 3, { "stroke-dasharray": "10 10" });
      kicker(yrs, 1020, 530, "Where you bought it", { size: 26, fill: C.dim });
      show(yrs.lastChild, B(3, 3));
      draw(bought, B(3, 3), .6);
      const wander = path(yrs, "M1020 560 C 1100 420 1160 450 1220 520 S 1330 700 1400 640 S 1520 470 1580 520 S 1700 620 1760 560", C.cream, 6);
      draw(wander, P(3, 3, "Three years"), beats[3][3].d * .9, "lin");
      const yc = g(yrs, 1020, 820);
      kicker(yc, 0, -70, "Years", { size: 28, fill: C.dim });
      const yn = text(yc, 0, 40, "0", { size: 120, weight: 700, font: F.big, fill: C.cream });
      k(yn, "count", [P(3, 3, "Three years"), 0], [P(3, 3, "nothing shipped"), 3, "lin"]);
      show(yc, P(3, 3, "Three years") - .1, { dy: 0, d: .3 });
      const sh = g(yrs, 1400, 820);
      kicker(sh, 0, -70, "Products shipped", { size: 28, fill: C.dim });
      text(sh, 0, 40, "0", { size: 120, weight: 700, font: F.big, fill: C.red });
      show(sh, P(3, 3, "nothing shipped"), { dy: 0, s0: .5 });
      sfx(P(3, 3, "nothing shipped") + .1, "tick", .7);
      dimTo(yrs, B(3, 4) - .1, .15);
      words(s3, 1020, 380, "How did that", B(3, 4), B(3, 4) + .5, { size: 100, weight: 800, fill: C.cream });
      words(s3, 1020, 500, "story work out?", B(3, 4) + .45, E(3, 4), { size: 100, weight: 800, fill: C.cream, red: [0] });
      show(s3, B(3, 0) - .2, { dy: 0, d: .3, early: 0 });
      hide(s3, B(4, 0) - .3, .4);
      sfx(B(3, 0) - .25, "whoosh", .6);

      // ------------------------------------------------ 4. a methodology that filters the story
      const p4 = plate(B(4, 0) - .35, B(5, 0) - .45);
      const fund = g(p4, M + 40, 300);
      rect(fund, 0, -60, 460, 84, "none", { stroke: C.ink, "stroke-width": 4 });
      kicker(fund, 30, -6, "Fundamentals", { size: 34 });
      text(fund, 0, 100, "have their place.", { size: 46, weight: 500, fill: "#57534d" });
      show(fund, B(4, 0) + .3);
      const filt = g(p4);
      for (let i = 0; i < 7; i++) rect(filt, 760 + i * 140, 640, 110, 18, C.red);
      kicker(filt, 760, 710, "Methodology: math and probability", { size: 30, fill: C.red });
      show(filt, P(4, 1, "a methodology"), { dy: 0, d: .4 });
      const chips = [["a great CEO", 820], ["the next big thing", 1020], ["my group agrees", 1300], ["new technology", 1520]];
      chips.forEach(([s, x], i) => {
        const c = g(p4, x, 0), t = P(4, 1, "a methodology") + .3 + i * .18, w = s.length * 21 + 50;
        rect(c, -w / 2, -36, w, 64, C.plate, { stroke: C.ink, "stroke-width": 3 });
        text(c, 0, 8, s, { size: 32, italic: true, anchor: "middle" });
        k(c, "y", [t, 160], [t + .7, 594 - (i % 2) * 70, "out"]);
        show(c, t, { dy: 0, d: .2 });
      });
      const pr = g(p4, 1180, 0), tp = P(4, 1, "filter the story") + .1;
      rect(pr, -80, -36, 160, 64, C.ink);
      kicker(pr, 0, 10, "Price", { size: 32, fill: C.plate, anchor: "middle" });
      k(pr, "y", [tp, 160], [tp + 1.1, 880, "io"]);
      sfx(tp + .75, "tick", .6);
      show(pr, tp, { dy: 0, d: .2 });
      const q4 = g(p4);
      kicker(q4, M + 40, 300, "Handbook, Chapter 1, Principle #3", { size: 28, fill: C.dim });
      words(q4, M + 40, 430, "If the stock is going down,", B(4, 2), P(4, 2, "there is"), { size: 84, weight: 800 });
      words(q4, M + 40, 540, "there is probably a good reason for it.", P(4, 2, "there is"), E(4, 2), { size: 84, weight: 800, fill: C.red });
      [fund, filt, ...[...p4.children].slice(-6, -1)].forEach(e => dimTo(e, B(4, 2) + .1, 0, .35));
      show(q4, B(4, 2) + .25, { dy: 0, d: .2 });

      // ------------------------------------------------ 5. hundreds of pitches, all great
      const s5 = g(root);
      kicker(s5, M, 190, "Hundreds of due diligence meetings", { fill: C.dim });
      show(s5.lastChild, B(5, 0));
      const grid = g(s5);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) {
        const x = M + c * 136, y = 250 + r * 112, i = r * 12 + c;
        const d = g(grid, x, y);
        rect(d, 0, 0, 116, 88, C.cream);
        const up = path(d, "M16 70 L46 54 L70 60 L100 22", C.red, 5);
        show(d, B(5, 0) + .2 + i * (beats[5][0].d * .85 / 72), { dy: 0, d: .2 });
        draw(up, B(5, 1) + i * (beats[5][1].d * .8 / 72), .35, "out");
      }
      dimTo(grid, B(5, 2) - .1, .25);
      const biased = g(s5, W / 2, 620);
      text(biased, 0, 80, "BIASED.", { size: 300, weight: 900, fill: C.red, anchor: "middle", ls: "-0.02em" });
      k(biased, "r", [B(5, 2), -14], [B(5, 2) + .4, -5, "back"]);
      show(biased, B(5, 2), { dy: 0, s0: 1.6, d: .35 });
      sfx(B(5, 2) + .2, "thud", 1);
      show(s5, B(5, 0) - .1, { dy: 0, d: .3, early: 0 });
      hide(s5, B(6, 0) - .4, .4);

      // ------------------------------------------------ 6 to 8. price data: $EOSE
      const p6 = plate(B(6, 0) - .35, B(9, 0) - .45);
      const cam = g(p6);
      const X0 = M + 40, X1 = 1380, Y0 = 330, Y1 = 900, lo = 5, hi = 12.6, n = D.ohlc.length, slot = (X1 - X0) / n;
      const py = p => Y1 - (p - lo) / (hi - lo) * (Y1 - Y0), px = i => X0 + slot * (i + .5);
      const axisX = 1600;
      const gridG = g(cam);
      for (let p = 6; p <= 12; p++) {
        const gl = line(gridG, X0, py(p), 1560, py(p), C.faint, 2);
        const lb = text(gridG, axisX + 10, py(p) + 11, p.toFixed(2), { size: 32, font: F.num, fill: "#57534d" });
        draw(gl, B(6, 0) + .1 + (p - 6) * .06, .6); show(lb, B(6, 0) + .2 + (p - 6) * .06, { dy: 0, d: .3 });
      }
      D.dateLabels.filter(d => /[A-Z]/.test(d[0])).forEach(([s, idx]) => { const t = text(gridG, X0 + slot * idx, 950, s, { size: 28, font: F.num, fill: "#57534d", ls: "0.1em" }); show(t, B(6, 0) + .5, { dy: 0 }); });
      const past = g(cam), lastG = g(cam);
      const tBuild0 = B(6, 0) + .5, tBuild1 = E(6, 1) - .2;
      D.ohlc.forEach(([o, h, l, c], i) => {
        const up = c >= o, cg = i === n - 1 ? lastG : past, x = px(i), cd = g(cg);
        line(cd, x, py(h), x, py(l), up ? C.wickUp : C.wickDn, 3, { "stroke-linecap": "butt" });
        const top = py(Math.max(o, c)), bh = Math.max(3, Math.abs(py(o) - py(c)));
        rect(cd, x - slot * .32, top, slot * .64, bh, up ? C.up : C.dn, { stroke: up ? C.upEdge : C.dnEdge, "stroke-width": 2 });
        const t = tBuild0 + (tBuild1 - tBuild0) * i / n;
        show(cd, t, { dy: 18, d: .3 });
      });
      const head = g(p6);
      kicker(head, X0, 180, "Price data", { fill: C.red });
      text(head, X0, 262, "$EOSE", { size: 80, weight: 700, font: F.num });
      kicker(head, X0 + 270, 258, "Daily", { size: 30, fill: C.dim });
      show(head.children[0], B(6, 0) + .1);
      show(head.children[1], B(6, 1)); show(head.children[2], B(6, 1) + .15);
      const src = text(p6, X0, 990 - 8, "Redrawn from the Handbook chart, Chapter 1. Prices measured from the book image, not market data.", { size: 24, fill: "#57534d" });
      show(src, B(6, 1), { dy: 0 });
      // 7a. where it is headed: opinions
      const lx = px(n - 1), ly = py(D.ohlc[n - 1][3]);
      const fan = wipe(cam, lx, 200, 260, 760, "x");
      [12.3, 11.8, 10.4, 9.5].forEach((p, i) => { path(fan, `M${lx} ${ly} L1550 ${py(p)}`, C.dim, 4, { "stroke-dasharray": "8 10" }); text(fan, 1556, py(p) + 14, "?", { size: 44, weight: 800, fill: C.dim }); });
      wipeIn(fan, P(7, 0, "where it"), .9);
      hide(fan, B(7, 1) - .1, .3);
      // 7b. where it closed: the level and the tag (Handbook grammar)
      const tc = P(7, 1, "closed at");
      dimTo(past, tc - .1, .3);
      const hl = rect(lastG, lx - slot * .5, py(D.ohlc[n - 1][1]) - 10, slot, py(D.ohlc[n - 1][2]) - py(D.ohlc[n - 1][1]) + 20, "none", { stroke: C.red, "stroke-width": 4 });
      show(hl, tc, { dy: 0, d: .3 });
      const close = D.bookLevels.close, cy = py(close);
      const lvl = wipe(cam, lx, cy - 20, axisX - lx + 10, 40, "x");
      line(lvl, lx + 12, cy, axisX - 6, cy, C.level, 4, { "stroke-dasharray": "14 10", "stroke-linecap": "butt" });
      path(lvl, `M${lx + 26} ${cy - 9} L${lx + 10} ${cy} L${lx + 26} ${cy + 9}`, C.level, 4);
      wipeIn(lvl, tc + .1, .6);
      const tag = g(cam, axisX, cy);
      rect(tag, 0, -26, 128, 52, C.tag);
      text(tag, 64, 12, close.toFixed(2), { size: 36, weight: 700, font: F.num, anchor: "middle" });
      show(tag, P(7, 1, "11.17") - .1, { dy: 0, s0: .4, d: .4 });
      sfx(P(7, 1, "11.17") + .05, "pop", .9);
      const callY = py(12.25), callX = 980;
      const call = g(cam);
      text(call, callX - 20, callY + 12, "$EOSE closed at $11.17, Sept. 29, 2025", { size: 34, weight: 600, anchor: "end" });
      const leader = path(call, `M${callX} ${callY} L${lx - 70} ${callY} L${lx - 6} ${py(D.ohlc[n - 1][1]) - 14}`, C.ink, 3);
      const tS = P(7, 1, "September");
      show(call.firstChild, tS, { dy: 0 }); draw(leader, tS, .6);
      // 8. everyone sees the same number
      const camT = B(8, 0) - .3, sZ = 1.5, lxS = 1240, fx = lx - (lxS - W / 2) / sZ;
      k(cam, "s", [camT, 1], [camT + 1.3, sZ, "io"], [B(8, 3) + .3, sZ], [B(8, 3) + 1.6, 1, "io"]);
      k(cam, "x", [camT, 0], [camT + 1.3, W / 2 - fx * sZ, "io"], [B(8, 3) + .3, W / 2 - fx * sZ], [B(8, 3) + 1.6, 0, "io"]);
      k(cam, "y", [camT, 0], [camT + 1.3, H / 2 - cy * sZ, "io"], [B(8, 3) + .3, H / 2 - cy * sZ], [B(8, 3) + 1.6, 0, "io"]);
      dimTo(call, camT, 0, .3); dimTo(head, camT, 0, .3); dimTo(past, camT + .4, .12, .6); k(past, "o", [B(8, 3) + .3, .12], [B(8, 3) + 1.3, .3, "io"]);
      const tagScreen = { x: W / 2 + (axisX + 64 - fx) * sZ, y: H / 2 };
      const pairs = g(p6);
      [["Professional", "Retail"], ["Korea", "Canada"], ["One share", "A million shares"]].forEach(([a, b], i) => {
        const y = 300 + i * 150, t = B(8, i);
        const row = g(pairs);
        rect(row, M - 20, y - 54, 900, 84, C.ink);
        kicker(row, M + 10, y + 2, a, { size: 34, fill: C.plate });
        kicker(row, M + 440, y + 2, b, { size: 34, fill: C.plate });
        text(row, M + 400, y + 4, "/", { size: 40, weight: 300, fill: C.dim, anchor: "middle" });
        const ld = path(row, `M${M + 880} ${y - 12} L${tagScreen.x - 105} ${tagScreen.y}`, C.ink, 3);
        show(row, t, { dy: 0, d: .3 }); k(row, "x", [t, -60], [t + .45, 0, "out"]);
        draw(ld, t + .2, .5);
      });
      hide(pairs, B(8, 3) + .25, .4);
      const uni = g(p6);
      text(uni, M + 40, 200, "It is what it is.", { size: 56, weight: 600, fill: "#57534d" });
      show(uni.lastChild, B(8, 3) + 1.2);
      words(uni, M + 40, 290, "It is THE universal data point.", B(8, 4), E(8, 4), { size: 72, weight: 800, red: [2, 3, 4, 5] });
      const ttX = W / 2 - 40;
      const bm = g(p6, 1400, 130);
      rect(bm, 0, 0, 400, 70, C.red);
      kicker(bm, 24, 46, "$EOSE · case study", { size: 26, fill: "#fff" });
      show(bm, B(8, 5), { dy: -20 });
      sfx(B(8, 5) + .1, "tick", .7);
      hide(uni, B(9, 0) - .45, .3);

      // ------------------------------------------------ 9 and 10. bots and algos trade price
      const s9 = g(root);
      const fld = g(s9), sq = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 14; c++) {
        const x = 980 + c * 58, y = 300 + r * 64, i = r * 14 + c;
        const dot = el("circle", { cx: x, cy: y, r: 11, fill: C.cream }, fld);
        const s = rect(fld, x - 13, y - 13, 26, 26, C.cream);
        show(dot, B(9, 0) + .2 + i * (beats[9][0].d * .8 / 112), { dy: 0, d: .2 });
        const tq = B(9, 1) + (c / 14) * .7;
        k(s, "o", [tq, 0], [tq + .25, 1]); hide(dot, tq, .25);
        sq.push([s, c]);
      }
      kicker(s9, 980, 220, "Every day’s price action", { fill: C.dim });
      show(s9.lastChild, B(9, 0) + .2);
      const ba = kicker(s9, 980, 860, "Bots and algos", { fill: C.cream, size: 40 });
      show(ba, B(9, 1));
      const inS = g(s9), inP = g(s9);
      text(inS, M, 430, "Stories", { size: 80, weight: 800, fill: C.cream });
      const lS = line(inS, 520, 405, 940, 470, C.dim, 4, { "stroke-dasharray": "10 10" });
      text(inP, M, 690, "Price", { size: 80, weight: 800, fill: C.cream });
      const lP = line(inP, 440, 665, 940, 600, C.dim, 4);
      show(inS.firstChild, P(9, 2, "stories")); show(inP.firstChild, P(9, 2, "price"));
      k(lS, "o", [P(9, 2, "stories"), 0], [P(9, 2, "stories") + .4, 1]);
      draw(lP, P(9, 2, "price"), .5);
      const q = text(s9, 700, 560, "?", { size: 160, weight: 800, fill: C.dim, anchor: "middle" });
      show(q, E(9, 2) - .3, { dy: 0, s0: .5 });
      // 10. you just said price
      hide(q, B(10, 1) - .1, .2);
      dimTo(inS, P(10, 0, "your story"), .25);
      const tp10 = B(10, 1) + .1;
      k(inP.firstChild, "fill", [tp10, C.cream], [tp10 + .3, C.red]);
      k(lP, "stroke", [tp10, C.dim], [tp10 + .3, C.red]);
      sq.forEach(([s, c]) => { const t = tp10 + .15 + c * .05; k(s, "fill", [t, C.cream], [t + .25, C.red]); });
      sfx(tp10 + .1, "pop", 1);
      hide(s9, B(10, 2) - .2, .35);
      const yt10 = kicker(root, M, 560, "Your turn", { size: 72, fill: C.cream });
      show(yt10, B(10, 2), { dy: 0, d: .25 }); hide(yt10, P(10, 2, "a great story") - .2, .2);
      sfx(B(10, 2), "tick", .7);
      // 10c. your turn
      const turn = g(root);
      const left = g(turn), right = g(turn);
      rect(left, 80, 80, 860, 920, "#1c1c1c");
      kicker(left, M, 220, "A great story", { fill: C.cream, size: 40 });
      text(left, M, 330, "This is the year", { size: 56, italic: true, fill: C.dim });
      text(left, M, 400, "it all turns around.", { size: 56, italic: true, fill: C.dim });
      rect(right, 980, 80, 860, 920, C.plate);
      kicker(right, 1060, 220, "The closes", { fill: C.ink, size: 40 });
      const closes = [700, 720, 690, 740, 770, 760, 800, 830];
      closes.forEach((y, i) => { const d = el("circle", { cx: 1100 + i * 90, cy: y, r: 12, fill: C.ink }, right); show(d, B(10, 2) + .9 + i * .08, { dy: 0, s0: .2, d: .25 }); });
      const cl = path(right, "M" + closes.map((y, i) => `${1100 + i * 90} ${y}`).join(" L"), C.ink, 4);
      draw(cl, B(10, 2) + .9, .8);
      kicker(right, 1060, 940, "Next: Try it", { fill: C.red, size: 32 });
      show(left, P(10, 2, "a great story") - .1, { dy: 0 }); k(left, "x", [P(10, 2, "a great story") - .1, -80], [P(10, 2, "a great story") + .5, 0, "out"]);
      show(right, P(10, 2, "the closes") - .1, { dy: 0 }); k(right, "x", [P(10, 2, "the closes") - .1, 80], [P(10, 2, "the closes") + .5, 0, "out"]);
      hide(turn, B(11, 0) - .35, .4);

      // ------------------------------------------------ 11. end
      const s11 = g(root);
      words(s11, M, 480, "The ability to read price pays you.", B(11, 0), E(11, 0), { size: 92, weight: 800, fill: C.cream, red: [4] });
      words(s11, M, 640, "Stories do not.", B(11, 1), E(11, 1), { size: 92, weight: 800, fill: C.dim });
      const strike = line(s11, M - 10, 612, M + 345, 612, C.red, 10);
      draw(strike, E(11, 1) + .05, .4, "out");
      sfx(E(11, 1) + .1, "whoosh", .5);
      const endk = g(s11);
      line(endk, M, 860, 1760, 860, C.cream, 2);
      kicker(endk, M, 920, "Chapter 1 · Principle #3 · Story vs. Price", { fill: C.dim, size: 28 });
      kicker(endk, 1760, 920, "Handbook, Chapter 1", { fill: C.dim, size: 28, anchor: "end" });
      show(endk, E(11, 1) + .3, { dy: 0 });
    },
  });
}

/* Video: Ch 1, Principle #1, Replace Emotion With Methodology (Av, 3 Nov).
   Script: the companion rewrite (course/dev/scripts-ch01.json, new p1).
   Voice: Av's take, reference/voice/P1.mp3, a stand-in until the boss
   records. Sentence times are estimated from the take's pauses
   (media/pv/ch01-p1-times.json); every picture change is tied to one of
   them, or to a phrase inside it. Same grammar as P3 (pv-ch01-p3.js).
   No prices: the trade pictures are labelled, not priced. */
// extra (lesson): asks, the authored questions keyed by the scene they
// lead into (tools/content_asks.py), and store, the lesson's answers.
async function buildP1(host, root = "", extra = {}) {
  const m = root + "media/pv/ch01-p1-";
  const [S, T] = await Promise.all([
    fetch(m + "script.json", { cache: "no-store" }).then(r => r.json()),
    fetch(m + "times.json", { cache: "no-store" }).then(r => r.json()),
  ]);
  return makeP1(host, S, T, Object.assign({ audio: m + "mix.m4a" }, extra));
}
function makeP1(host, S, T, opts = {}) {
  const beats = T.beats;
  const B = (c, b) => beats[c][b].t;
  const E = (c, b) => beats[c][b].t + beats[c][b].d;
  // A phrase inside a sentence: its share of the characters, counted over
  // speaking time only (the pauses in the take are skipped), then moved to
  // the end of a real pause when the phrase follows a comma or colon.
  const P = (c, b, phrase) => {
    const s = S.cues[c].beats[b], i = s.indexOf(phrase), bt = beats[c][b], q = bt.q || [];
    if (i < 0) throw new Error("phrase not in beat: " + phrase);
    const talk = bt.d - q.reduce((n, [a, z]) => n + z - a, 0);
    let want = talk * i / s.length, at = 0;
    for (const [a, z] of q) { if (a - at >= want) break; want -= a - at; at = z; }
    let x = at + want;
    if (/[,:;?]\s*$/.test(s.slice(0, i))) {
      const near = q.filter(([a, z]) => z - a >= .06 && Math.abs(z - x) < .45).sort((u, v) => Math.abs(u[1] - x) - Math.abs(v[1] - x))[0];
      if (near) x = near[1];
    }
    return bt.t + x;
  };
  const captions = [];
  S.cues.forEach((c, ci) => c.beats.forEach((txt, bi) => captions.push({ t: B(ci, bi), d: beats[ci][bi].d, text: txt })));
  // Scenes for the track and the step buttons: [cue, sentence], a touch
  // before the voice so the step lands on the new picture.
  const scenes = [[0, 0, "Title"], [0, 1, "The gap"], [1, 0, "The #1 killer"], [2, 0, "Emotion"], [3, 0, "The checklist"], [4, 0, "Sample size"],
    [5, 0, "The switch"], [6, 0, "Euphoria"], [7, 0, "FOMO"], [8, 0, "Repetition"], [9, 0, "$SOH"], [10, 0, "Your turn"], [11, 0, "The end"]]
    .map(([c, b, name]) => ({ t: Math.max(0, B(c, b) - (c || b ? .5 : 1)), name }));
  // Questions: the old player's scene numbers (Video.scenes) to this
  // video's cues. The video stops on the finished board just before the
  // next scene's transition starts.
  const sceneCue = [0, 1, 2, 3, 4, 5, 8, 9, 10];
  const take = opts.take || "ch01-p1";
  const asks = (opts.asks || []).filter(a => sceneCue[a.before] != null).map(a => Object.assign({}, a, { t: B(sceneCue[a.before], 0) - .62, key: "ask/" + take + "/" + a.before }));

  return PV.player(host, {
    title: "Replace Emotion With Methodology, Chapter 1, Principle #1", audio: opts.audio, length: T.length, captions, bare: opts.bare,
    scenes, asks, store: opts.store,
    build(root, A) {
      const { k, show, hide, dimTo, draw, wipeIn, words, g, text, kicker, rect, line, path, el, wipe, sfx, C, F, W, H } = A;
      const M = 160, SUB = "#57534d";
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
      const stamp = (parent, x, y, label, w, t, col = C.red) => {
        const s = g(parent, x, y);
        rect(s, -w / 2, -56, w, 112, "none", { stroke: col, "stroke-width": 6 });
        text(s, 0, 20, label, { size: 58, weight: 800, fill: col, anchor: "middle", ls: "0.06em" });
        k(s, "r", [t - .12, -14], [t + .33, -4, "back"]);
        show(s, t, { d: .35, dy: 0, s0: 1.5 });
        sfx(t + .2, "thud", .8);
        return s;
      };
      // A labelled level in the Handbook grammar: orange dashed, tag at the right.
      const level = (parent, x0, x1, y, label, t) => {
        const lv = wipe(parent, x0, y - 30, x1 - x0 + 220, 60, "x");
        line(lv, x0, y, x1, y, C.level, 4, { "stroke-dasharray": "14 10", "stroke-linecap": "butt" });
        rect(lv, x1 + 8, y - 26, 200, 52, C.tag);
        kicker(lv, x1 + 108, y + 11, label, { size: 26, anchor: "middle", fill: C.ink });
        wipeIn(lv, t, .6);
        return lv;
      };

      // ------------------------------------------------ 0a. title
      const s0 = g(root);
      kicker(s0, M, 400, "Chapter 1 · Principle #1", { fill: C.red });
      const r0 = line(s0, M, 442, M + 260, 442, C.red, 6);
      words(s0, M, 590, "Replace Emotion", .3, 1.4, { size: 150, weight: 800, fill: C.cream, ls: "-0.02em" });
      words(s0, M, 750, "With Methodology", 1.4, 2.6, { size: 150, weight: 800, fill: C.cream, ls: "-0.02em", red: [1] });
      show(s0.firstChild, .1, { dy: 0 }); draw(r0, .2, .6);
      hide(s0, B(0, 1) - .5, .4);

      // ------------------------------------------------ 0b. the gap: knowing what, knowing how
      const p0 = plate(B(0, 1) - .45, B(1, 0) - .45);
      kicker(p0, M + 40, 220, "Most traders get it", { fill: C.dim });
      show(p0.lastChild, B(0, 1));
      const what = g(p0, M + 40, 420);
      rect(what, 0, 0, 640, 300, C.ink);
      kicker(what, 40, 80, "Knowing", { size: 30, fill: C.dim });
      text(what, 40, 180, "what to do", { size: 80, weight: 800, fill: C.plate });
      show(what, B(0, 1) + .4, { dy: 20 });
      const how = g(p0, 1120, 420);
      rect(how, 0, 0, 640, 300, "none", { stroke: C.ink, "stroke-width": 4, "stroke-dasharray": "14 10" });
      kicker(how, 40, 80, "Knowing", { size: 30, fill: C.dim });
      text(how, 40, 180, "how to do it", { size: 80, weight: 800, fill: C.ink });
      show(how, P(0, 2, "knowing how"), { dy: 20 });
      const gap = g(p0);
      kicker(gap, 960, 690, "The gap", { size: 34, fill: C.red, anchor: "middle" });
      const gl = line(gap, 830, 640, 1090, 640, C.red, 6, { "stroke-dasharray": "2 16", "stroke-linecap": "round" });
      show(gap.firstChild, P(0, 2, "between"), { dy: 0 }); draw(gl, P(0, 2, "between"), .6);
      // the lesson is the bridge
      const br = g(p0);
      const arc = path(br, "M800 500 C 860 400 1060 400 1120 500", C.red, 10);
      kicker(br, 960, 380, "This lesson", { size: 34, fill: C.red, anchor: "middle" });
      draw(arc, B(0, 3) + .1, .7); show(br.lastChild, B(0, 3) + .3, { dy: 0 });
      sfx(B(0, 3) + .6, "tick", .6);

      // ------------------------------------------------ 1. THE #1 killer
      const s1 = g(root);
      words(s1, M, 300, "Emotions are THE #1 killer", B(1, 0), P(1, 0, "of successful"), { size: 96, weight: 800, fill: C.cream, red: [2, 3, 4] });
      words(s1, M, 400, "of successful, repeatable trading.", P(1, 0, "of successful"), E(1, 0), { size: 64, weight: 600, fill: C.dim });
      show(s1, B(1, 0) - .3, { dy: 0, d: .3, early: 0 });
      // a. sizing up at the wrong time: the size bar balloons
      const sz = g(s1, M, 560);
      kicker(sz, 0, 0, "Sizing up at the wrong time", { size: 32, fill: C.cream });
      const base = rect(sz, 0, 40, 180, 64, C.cream);
      const over = rect(sz, 180, 40, 0, 64, C.red);
      show(sz, B(1, 1) - .05, { dy: 12 });
      k(over, "w", [P(1, 1, "wrong time"), 0], [P(1, 1, "wrong time") + .8, 520, "back"]);
      kicker(sz, 0, 150, "Your size", { size: 24, fill: C.dim });
      kicker(sz, 720, 150, "+ emotion", { size: 24, fill: C.red, anchor: "end" });
      // b. riding a loss past the stop
      const rl = g(s1, 1020, 470);
      kicker(rl, 0, 40, "Riding a loss past your stop", { size: 32, fill: C.cream });
      show(rl.lastChild, B(1, 2) - .05, { dy: 12 });
      const stopY = 220;
      const sl = wipe(rl, 0, stopY - 30, 760, 60, "x");
      line(sl, 0, stopY, 560, stopY, C.level, 4, { "stroke-dasharray": "14 10", "stroke-linecap": "butt" });
      rect(sl, 568, stopY - 24, 150, 48, C.tag);
      kicker(sl, 643, stopY + 10, "Stop", { size: 24, anchor: "middle", fill: C.ink });
      wipeIn(sl, B(1, 2) + .2, .5);
      const fall = path(rl, "M0 110 L80 140 L140 125 L220 190 L280 175 L340 250 L420 300 L480 290 L560 380", C.cream, 6);
      draw(fall, P(1, 2, "past your stop"), 1.8, "lin");
      const ex = kicker(rl, 560, 430, "One you explain at home", { size: 26, fill: C.red, anchor: "end" });
      show(ex, P(1, 2, "explain"), { dy: 0 });
      hide(s1, B(2, 0) - .45, .4);

      // ------------------------------------------------ 2. never away; redirect it
      const p2 = plate(B(2, 0) - .4, B(3, 0) - .45);
      kicker(p2, M + 40, 200, "Emotion", { fill: C.red });
      show(p2.lastChild, B(2, 0) - .1);
      const wave = path(p2, "M200 520 C 260 470 320 570 380 520 S 500 470 560 520 S 680 570 740 520 S 860 470 920 520", C.ink, 6);
      draw(wave, B(2, 0) + .1, 1.6, "lin");
      const yr = g(p2, M + 40, 820);
      kicker(yr, 0, -70, "Years trading", { size: 28, fill: SUB });
      const yn = text(yr, 0, 40, "0", { size: 120, weight: 700, font: F.big, fill: C.ink });
      k(yn, "count", [B(2, 1), 0], [E(2, 1) - .2, 30, "out"]);
      show(yr, B(2, 1) - .1, { dy: 0, d: .3 });
      const still = kicker(p2, M + 300, 860, "Still there", { size: 30, fill: C.red });
      show(still, P(2, 1, "not ever"), { dy: 0 });
      // the first jolt
      const tj = P(2, 2, "first jolt");
      const jolt = path(p2, "M920 520 L960 520 L990 330 L1020 700 L1050 520 L1080 520", C.red, 8);
      draw(jolt, tj, .45, "out");
      kicker(p2, 990, 300, "The first jolt", { size: 30, fill: C.red, anchor: "middle" });
      show(p2.lastChild, tj, { dy: 0 });
      sfx(tj + .2, "pop", .8);
      // redirect: the line turns into the process
      const tr = P(2, 3, "redirect");
      const turnL = path(p2, "M1080 520 C 1180 520 1200 380 1320 380", C.ink, 8);
      draw(turnL, tr, .6);
      const proc = g(p2, 1320, 300);
      rect(proc, 0, 0, 420, 160, C.ink);
      kicker(proc, 32, 70, "A structured", { size: 28, fill: C.dim });
      text(proc, 32, 130, "analytical process", { size: 44, weight: 800, fill: C.plate });
      show(proc, P(2, 3, "structured") - .1, { dy: 0, s0: .9 });
      const wild = path(p2, "M1080 520 C 1180 520 1200 700 1320 720", C.dim, 5, { "stroke-dasharray": "8 10" });
      kicker(p2, 1340, 740, "Not this way", { size: 26, fill: C.dim });
      k(wild, "o", [tr - .2, 0], [tr, .6]); show(p2.lastChild, tr, { dy: 0, to: .7 });

      // ------------------------------------------------ 3. the checklist, the anchor, the question
      const s3 = g(root);
      const card = g(s3, M, 200);
      rect(card, 0, 0, 760, 560, C.plate);
      kicker(card, 48, 80, "Predefined methodology", { size: 28, fill: C.red });
      text(card, 48, 160, "Your mental checklist", { size: 54, weight: 800 });
      line(card, 48, 200, 712, 200, C.ink, 4);
      // HB 332: no defined stop, no defined target, no defined timeframe.
      ["Stop defined", "Target defined", "Timeframe defined"].forEach((s, i) => {
        const r = g(card, 48, 280 + i * 100);
        rect(r, 0, -36, 48, 48, "none", { stroke: C.ink, "stroke-width": 4 });
        const tick = path(r, "M8 -12 L22 2 L44 -28", C.red, 7);
        text(r, 80, 2, s, { size: 44, weight: 600 });
        const t = B(3, 0) + 1.2 + i * .45;
        show(r, t, { dy: 10 }); draw(tick, t + .3, .3, "out");
      });
      k(card, "x", [B(3, 0) - .3, -120], [B(3, 0) + .4, 0, "out"]);
      show(card, B(3, 0) - .3, { dy: 0, d: .5 });
      sfx(B(3, 0) - .25, "whoosh", .6);
      // loud market: jagged lines on the right, the card holds still
      const loud = g(s3);
      for (let i = 0; i < 5; i++) {
        let d = `M1000 ${260 + i * 110}`;
        for (let x = 1040; x <= 1760; x += 40) d += ` L${x} ${260 + i * 110 + (((x / 40 + i * 3) % 5) - 2) * 26}`;
        const ln = path(loud, d, C.dim, 4);
        draw(ln, B(3, 1) + i * .12, .7, "lin");
      }
      const anc = kicker(s3, M, 820, "Your anchor", { size: 40, fill: C.red });
      show(anc, P(3, 1, "anchor"), { dy: 0 });
      sfx(P(3, 1, "anchor") + .1, "tick", .6);
      dimTo(loud, B(3, 2) - .1, 0, .4); dimTo(card, B(3, 2) - .1, 0, .4); dimTo(anc, B(3, 2) - .1, 0, .4);
      const q3 = g(s3);
      kicker(q3, M, 330, "It starts with", { fill: C.dim });
      show(q3.lastChild, B(3, 2) + .1);
      const one = text(q3, M, 560, "One question.", { size: 150, weight: 800, fill: C.cream, ls: "-0.02em" });
      show(one, P(3, 2, "one question"), { dy: 0, s0: .9 });
      sfx(P(3, 2, "one question") + .1, "tick", .6);
      hide(one, B(3, 3) - .15, .25);
      words(q3, M, 500, "Am I reacting to", B(3, 3), P(3, 3, "new stimulus"), { size: 100, weight: 800, fill: C.cream });
      words(q3, M, 640, "new stimulus", P(3, 3, "new stimulus"), P(3, 3, "or to"), { size: 100, weight: 800, fill: C.dim });
      words(q3, M, 780, "or to new data?", P(3, 3, "or to"), E(3, 3), { size: 100, weight: 800, fill: C.cream, red: [2, 3] });
      show(s3, B(3, 0) - .3, { dy: 0, d: .3, early: 0 });
      hide(s3, B(4, 0) - .4, .4);

      // ------------------------------------------------ 4. a sample size of one
      const s4 = g(root);
      const n1 = g(s4, M, 0);
      words(n1, 0, 300, "Your feelings?", B(4, 0), E(4, 0), { size: 96, weight: 800, fill: C.cream });
      kicker(n1, 0, 380, "The sample size", { fill: C.dim });
      show(n1.lastChild, B(4, 1));
      text(n1, 0, 600, "n = 1", { size: 260, weight: 700, font: F.big, fill: C.cream });
      show(n1.lastChild, P(4, 1, "one"), { dy: 0, s0: .6 });
      kicker(n1, 0, 700, "You", { size: 44, fill: C.red });
      show(n1.lastChild, P(4, 1, "you"), { dy: 0 });
      const crowd = g(s4);
      let you = null;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) {
        const x = 980 + c * 66, y = 260 + r * 70, i = r * 12 + c, me = r === 3 && c === 2;
        const d = el("circle", { cx: x, cy: y, r: 14, fill: me ? C.red : C.dim }, crowd);
        if (me) you = d;
        show(d, B(4, 2) + i * (beats[4][2].d * .5 / 84), { dy: 0, d: .2 });
      }
      kicker(s4, 980, 200, "Everyone else in the market", { size: 28, fill: C.dim });
      show(s4.lastChild, B(4, 2));
      const noc = stamp(s4, 1390, 800, "NO ONE CARES", 520, P(4, 2, "no one cares"));
      // bots and algos: the machines have none
      const tb = B(4, 3);
      dimTo(crowd, tb, .25);
      const bots = g(s4);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) {
        if (r === 3 && c === 2) continue;
        const x = 980 + c * 66, y = 260 + r * 70, t = tb + .2 + c * .05;
        const s = rect(bots, x - 15, y - 15, 30, 30, C.cream);
        k(s, "o", [t, 0], [t + .25, 1]);
      }
      hide(noc, tb, .3);
      const fz = g(s4, 980, 800);
      kicker(fz, 0, 0, "Bots and algos · feelings:", { size: 32, fill: C.cream });
      text(fz, 700, 20, "0", { size: 96, weight: 700, font: F.big, fill: C.red });
      show(fz, P(4, 3, "don’t have"), { dy: 0 });
      sfx(P(4, 3, "don’t have") + .1, "tick", .7);
      show(s4, B(4, 0) - .2, { dy: 0, d: .3, early: 0 });
      hide(s4, B(5, 0) - .45, .4);

      // ------------------------------------------------ 5. the switch, in real time
      const p5 = plate(B(5, 0) - .4, B(6, 0) - .45);
      kicker(p5, M + 40, 190, "The switch, in real time", { fill: C.red });
      show(p5.lastChild, B(5, 0));
      const ch = g(p5);
      const entryY = 400, stY = 640;
      level(ch, M + 40, 1100, entryY, "Entry", B(5, 0) + .4);
      level(ch, M + 40, 1100, stY, "Stop", B(5, 0) + .8);
      const dn = path(ch, "M200 400 L300 420 L360 400 L450 470 L520 455 L600 530 L660 515", C.dn, 7);
      draw(dn, B(5, 1) + .5, 1.6, "lin");
      const fear = g(p5, 700, 520);
      text(fear, 0, 0, "FEAR", { size: 90, weight: 900, fill: C.red, ls: "0.04em" });
      show(fear, P(5, 1, "fear"), { dy: 0, s0: 1.4, d: .35 });
      sfx(P(5, 1, "fear") + .15, "thud", .7);
      // untrained: out in a panic, above the stop
      const un = g(p5);
      const exitX = el("g", {}, un);
      line(exitX, 640, 495, 690, 545, C.red, 8); line(exitX, 690, 495, 640, 545, C.red, 8);
      kicker(un, 1420, 470, "Untrained", { size: 32, fill: C.red });
      text(un, 1420, 540, "Panic sale,", { size: 44, weight: 700 });
      text(un, 1420, 600, "before the stop", { size: 44, weight: 700 });
      show(un, B(5, 2), { dy: 0 });
      hide(fear, B(5, 2), .3);
      sfx(P(5, 2, "panic") + .1, "pop", .6);
      dimTo(un, B(5, 3) - .05, .2);
      // trained: review stop and size, let the stop do its job
      const tn = g(p5);
      kicker(tn, 1420, 700, "Trained", { size: 32, fill: C.ink });
      const r1 = text(tn, 1420, 770, "✓ Review the stop", { size: 40, weight: 600 });
      const r2 = text(tn, 1420, 830, "✓ Review the size", { size: 40, weight: 600 });
      show(tn.firstChild, B(5, 3), { dy: 0 });
      show(r1, P(5, 3, "your stop"), { dy: 10 }); show(r2, P(5, 3, "your size"), { dy: 10 });
      // HB 242: wait for the stop to be triggered or not. Both futures, both fine.
      const tl = P(5, 3, "let the stop");
      const fut = g(ch);
      const up = path(fut, "M660 515 C 720 500 760 450 860 430", C.upEdge, 6, { "stroke-dasharray": "2 14" });
      const dnP = path(fut, "M660 515 C 720 560 780 600 860 640", C.dnEdge, 6, { "stroke-dasharray": "2 14" });
      draw(up, tl, .8); draw(dnP, tl + .15, .8);
      const hitC = el("circle", { cx: 860, cy: 640, r: 16, fill: C.ink }, fut);
      show(hitC, tl + .8, { dy: 0, s0: .3, d: .3 });
      kicker(fut, 880, 475, "Not hit: it carries on", { size: 24, fill: C.ink });
      kicker(fut, 880, 615, "Hit: out, as planned", { size: 24, fill: C.ink });
      show(fut.children[3], P(5, 3, "its job") - .1, { dy: 0 }); show(fut.children[4], P(5, 3, "its job") + .1, { dy: 0 });
      sfx(P(5, 3, "its job") + .2, "tick", .7);

      // ------------------------------------------------ 6. euphoria
      const s6 = g(root);
      kicker(s6, M, 200, "A big win", { fill: C.dim });
      show(s6.lastChild, B(6, 0));
      const win = rect(s6, M, 240, 0, 90, C.up);
      k(win, "w", [B(6, 0) + .2, 0], [B(6, 0) + .9, 640, "expo"]);
      const eu = text(s6, M + 680, 315, "Euphoria", { size: 80, weight: 800, fill: C.cream });
      show(eu, P(6, 0, "euphoria"), { dy: 0, s0: .7 });
      // no swinging for the fence: the next size tries to grow, the rule holds it
      const nx = g(s6, M, 450);
      kicker(nx, 0, 0, "Next trade size", { size: 30, fill: C.cream });
      const nb = rect(nx, 0, 30, 180, 72, C.cream);
      const swing = rect(nx, 180, 30, 0, 72, C.red);
      show(nx, B(6, 1) - .05, { dy: 0 });
      k(swing, "w", [B(6, 1) + .1, 0], [B(6, 1) + .7, 900, "out"], [B(6, 2) - .1, 900], [B(6, 2) + .5, 0, "io"]);
      const fence = kicker(nx, 1120, 80, "Swing for the fence?", { size: 30, fill: C.red });
      show(fence, B(6, 1) + .4, { dy: 0 }); hide(fence, B(6, 2) - .1, .3);
      const rule = kicker(nx, 220, 80, "Back to your sizing rules", { size: 30, fill: C.cream });
      show(rule, B(6, 2) + .3, { dy: 0 });
      words(s6, M, 740, "The #1 rule of trading:", P(6, 2, "the #1 rule"), P(6, 2, "PROTECT"), { size: 72, weight: 700, fill: C.cream });
      words(s6, M, 860, "PROTECT CAPITAL", P(6, 2, "PROTECT"), E(6, 2), { size: 110, weight: 900, fill: C.red, ls: "0.02em" });
      sfx(P(6, 2, "PROTECT") + .3, "thud", .7);
      show(s6, B(6, 0) - .2, { dy: 0, d: .3, early: 0 });
      hide(s6, B(7, 0) - .45, .4);

      // ------------------------------------------------ 7. a stock spikes, you are not in it
      const p7 = plate(B(7, 0) - .4, B(8, 0) - .45);
      const sp = g(p7);
      kicker(sp, M + 40, 200, "A stock spikes", { fill: C.red });
      show(sp.lastChild, B(7, 0));
      const spike = path(sp, "M200 760 L300 740 L380 750 L460 720 L520 730 L600 520 L640 360 L680 260", C.up, 8);
      draw(spike, B(7, 0) - .1, 1.4, "io");
      kicker(sp, 720, 280, "You’re not in it", { size: 32, fill: SUB });
      show(sp.lastChild, P(7, 0, "not in it"), { dy: 0 });
      const fomo = g(sp, 720, 330);
      rect(fomo, 0, -34, 150, 50, C.red);
      kicker(fomo, 75, 2, "FOMO", { size: 28, fill: "#fff", anchor: "middle" });
      show(fomo, P(7, 0, "not in it") + .3, { dy: 0, s0: .6 });
      const gate = g(p7, 980, 380);
      rect(gate, 0, 0, 640, 140, C.ink);
      text(gate, 40, 88, "Meets your criteria?", { size: 52, weight: 800, fill: C.plate });
      show(gate, B(7, 1) - .05, { dy: 0, s0: .9 });
      const no7 = stamp(p7, 1300, 640, "NO", 220, B(7, 2));
      const mv = kicker(p7, 1300, 800, "Move on", { size: 48, fill: C.ink, anchor: "middle" });
      show(mv, B(7, 3), { dy: 0 });
      dimTo(sp, B(7, 3), .2);
      // there are always other trades
      const others = g(p7);
      for (let i = 0; i < 6; i++) {
        const x = 200 + i * 260, y = 780;
        const card = g(others, x, y);
        rect(card, 0, 0, 220, 90, C.cream, { stroke: C.faint, "stroke-width": 2 });
        path(card, ["M20 70 L70 50 L110 58 L200 24", "M20 30 L80 52 L130 44 L200 70", "M20 60 L80 40 L140 50 L200 30"][i % 3], C.ink, 4);
        show(card, B(7, 4) + i * .12, { dy: 20, d: .3 });
      }
      hide(gate, B(7, 4) - .1, .3); hide(mv, B(7, 4) - .1, .3); hide(no7, B(7, 4) - .1, .3);
      words(p7, 980, 470, "There are always", B(7, 4), P(7, 4, "other"), { size: 72, weight: 800 });
      words(p7, 980, 570, "other trades.", P(7, 4, "other"), E(7, 4), { size: 72, weight: 800, fill: C.red });

      // ------------------------------------------------ 8. every choice trains the brain
      const s8 = g(root);
      kicker(s8, M, 200, "Process over feeling", { fill: C.dim });
      show(s8.lastChild, B(8, 0));
      const reps = g(s8);
      for (let i = 0; i < 24; i++) {
        const x = M + (i % 12) * 130, y = 250 + Math.floor(i / 12) * 130;
        const sq = rect(reps, x, y, 100, 100, "none", { stroke: C.cream, "stroke-width": 4 });
        const tk = path(reps, `M${x + 22} ${y + 52} L${x + 44} ${y + 74} L${x + 80} ${y + 30}`, C.red, 7);
        const t = B(8, 0) + .3 + i * (beats[8][0].d * .85 / 24);
        show(sq, t, { dy: 0, d: .15 }); draw(tk, t + .05, .2, "out");
      }
      kicker(s8, M, 550, "Each one trains your brain", { size: 32, fill: C.cream });
      show(s8.lastChild, P(8, 0, "training"), { dy: 0 });
      words(s8, M, 710, "Structure over instinct.", B(8, 1), E(8, 1), { size: 100, weight: 800, fill: C.cream, red: [0] });
      words(s8, M, 830, "Math over hope.", B(8, 2), E(8, 2) + .2, { size: 100, weight: 800, fill: C.cream, red: [0] });
      show(s8, B(8, 0) - .2, { dy: 0, d: .3, early: 0 });
      hide(s8, B(9, 0) - .45, .4);

      // ------------------------------------------------ 9. $SOH, and the Handbook
      const s9 = g(root);
      const soh = g(s9);
      words(soh, M, 300, "When nothing meets your rules?", B(9, 0), E(9, 0), { size: 80, weight: 800, fill: C.cream });
      text(soh, M, 560, "$SOH", { size: 240, weight: 700, font: F.num, fill: C.cream });
      show(soh.lastChild, B(9, 1), { dy: 0, s0: .7 });
      sfx(B(9, 1) + .15, "pop", .8);
      kicker(soh, M + 10, 640, "Sit on your hands", { size: 36, fill: C.red });
      show(soh.lastChild, P(9, 1, "sit"), { dy: 0 });
      words(soh, M, 780, "Do nothing. Wait.", B(9, 2), E(9, 2), { size: 80, weight: 800, fill: C.dim });
      hide(soh, E(9, 2) - .02, .25);
      const hb = g(s9, M, 200);
      rect(hb, 0, 0, 720, 620, C.plate);
      kicker(hb, 48, 90, "Open your Handbook", { fill: C.red, size: 32 });
      line(hb, 48, 120, 300, 120, C.red, 5);
      text(hb, 48, 210, "Chapter 1", { size: 50, weight: 600 });
      text(hb, 48, 290, "Methodology", { size: 62, weight: 800 });
      text(hb, 48, 365, "Builds Repetition", { size: 62, weight: 800 });
      line(hb, 48, 420, 672, 420, C.ink, 4);
      kicker(hb, 48, 490, "Five weeks without a trade", { size: 32 });
      text(hb, 48, 580, "p. 30", { size: 76, weight: 700, font: F.num });
      k(hb, "x", [B(9, 3) - .05, -120], [B(9, 3) + .6, 0, "out"]);
      show(hb, B(9, 3) - .05, { dy: 0, d: .5, early: 0 });
      sfx(B(9, 3) - .05, "whoosh", .6);
      const wk = g(s9, 1020, 360);
      kicker(wk, 0, -40, "Trades", { size: 28, fill: C.dim });
      show(wk.lastChild, P(9, 3, "five weeks") - .1, { dy: 0 });
      for (let i = 0; i < 5; i++) {
        const col = g(wk, i * 150, 0);
        rect(col, 0, 0, 120, 260, "none", { stroke: C.dim, "stroke-width": 3 });
        text(col, 60, 160, "0", { size: 80, weight: 700, font: F.big, fill: C.cream, anchor: "middle" });
        kicker(col, 60, 310, "Wk " + (i + 1), { size: 24, fill: C.dim, anchor: "middle" });
        show(col, P(9, 3, "five weeks") + i * .15, { dy: 16, d: .3 });
      }
      words(s9, 1020, 760, "Truth be told, I hate it.", B(9, 4), E(9, 4), { size: 64, weight: 700, fill: C.cream });
      words(s9, 1020, 850, "It’s still the job.", B(9, 5), E(9, 5) + .2, { size: 64, weight: 800, fill: C.red });
      show(s9, B(9, 0) - .2, { dy: 0, d: .3, early: 0 });
      hide(s9, B(10, 0) - .4, .4);

      // ------------------------------------------------ 10. your turn: two traders, the same trades
      const yt = kicker(root, M, 560, "Your turn", { size: 72, fill: C.cream });
      show(yt, B(10, 0), { dy: 0, d: .25 }); hide(yt, B(10, 1) - .1, .2);
      sfx(B(10, 0), "tick", .7);
      const turn = g(root);
      const left = g(turn), right = g(turn);
      rect(left, 80, 80, 860, 920, "#1c1c1c");
      kicker(left, M, 220, "Trader one", { fill: C.cream, size: 40 });
      text(left, M, 310, "Goes with the feeling", { size: 50, italic: true, fill: C.dim });
      rect(right, 980, 80, 860, 920, C.plate);
      kicker(right, 1060, 220, "Trader two", { fill: C.ink, size: 40 });
      text(right, 1060, 310, "You make the calls", { size: 50, weight: 700, fill: C.red });
      // twenty trades, the same sequence on both sides (illustrative, not a result)
      const seq = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
      [[left, M, C.dim], [right, 1060, C.ink]].forEach(([side, x0, col]) => seq.forEach((w, i) => {
        const x = x0 + (i % 5) * 140, y = 420 + Math.floor(i / 5) * 120;
        const sq = rect(side, x, y, 100, 80, w ? C.up : C.dn, { stroke: w ? C.upEdge : C.dnEdge, "stroke-width": 2 });
        show(sq, B(10, 1) + .3 + i * .05, { dy: 0, d: .2 });
      }));
      kicker(turn, 960, 56, "20 trades · the same wins and losses", { size: 28, fill: C.dim, anchor: "middle" });
      show(turn.lastChild, P(10, 1, "the same"), { dy: 0 });
      show(left, B(10, 1) - .1, { dy: 0 }); k(left, "x", [B(10, 1) - .1, -80], [B(10, 1) + .5, 0, "out"]);
      show(right, B(10, 1) - .1, { dy: 0 }); k(right, "x", [B(10, 1) - .1, 80], [B(10, 1) + .5, 0, "out"]);
      dimTo(left, B(10, 3), .5);
      const nxt = kicker(right, 1760, 940, "Next: Try it", { fill: C.red, size: 32, anchor: "end" });
      show(nxt, B(10, 3) + .3, { dy: 0 });
      hide(turn, B(11, 0) - .35, .4);

      // ------------------------------------------------ 11. end
      const s11 = g(root);
      words(s11, M, 400, "Trading is not about doing something every day.", B(11, 0), E(11, 0), { size: 64, weight: 700, fill: C.dim });
      words(s11, M, 490, "That’s your day job.", B(11, 1), E(11, 1), { size: 64, weight: 700, fill: C.dim });
      words(s11, M, 650, "Trading is when I know conditions", B(11, 2), P(11, 2, "are suitable"), { size: 92, weight: 800, fill: C.cream });
      words(s11, M, 770, "are suitable for success.", P(11, 2, "are suitable"), E(11, 2), { size: 92, weight: 800, fill: C.cream, red: [1, 2, 3] });
      const endk = g(s11);
      line(endk, M, 880, 1760, 880, C.cream, 2);
      kicker(endk, M, 940, "Chapter 1 · Principle #1", { fill: C.dim, size: 28 });
      kicker(endk, 1760, 940, "Handbook, Chapter 1", { fill: C.dim, size: 28, anchor: "end" });
      show(endk, E(11, 2) + .3, { dy: 0 });
      sfx(E(11, 2) + .2, "whoosh", .5);
    },
  });
}

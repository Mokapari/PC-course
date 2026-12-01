// Section 4: the one-off exercises (built 20 Oct). Already cream; options
// show other ways to draw the same exercise, each at its finished state.
(() => {
  const { K, plate, head, foot, serif, mono, arrow, outline, dashed, tick, cross } = CMP;
  const { BG, INK, RED, MID, BAND, s, tx, cap, ln, rect, dot, wrap } = K;
  const ex = (D, ch, kind) => D.find(D[ch], o => o.kind === kind);
  const asis = key => D => { const d = document.createElement("div"); d.innerHTML = (D.asis && D.asis[key]) || "<p>Not captured</p>"; return d.firstElementChild || d; };
  const real = l => Math.round(l / (100 - l) * 100);
  // A stand-in for a student's drawing, for the options only: close to the
  // loss itself, as most first guesses are.
  const guess = l => l * 1.1;

  // ------------------------------------------------------------ draw the recovery
  CMP.add({
    id: "drawRec", group: "Exercises", title: "Draw the recovery",
    where: "Ch 1 Principle #4, under the video: the student draws, then the Appendix B curve draws over it",
    idea: "Most people guess the gain to get back is close to the loss; the real curve pulls away fast (WB Appendix B)",
    now: "cream, the student's line in ink, the real curve in red; shown here after Skip the drawing",
    asis: asis("drawRec"),
    opts: [
      ["The gap made visible: your line and the real curve, the space between them shaded, the gap read off at 50% and 75%", D => {
        const x = ex(D, "ch01", "recovery"), g = plate("Your line, the real curve, and the gap between", 640, 380);
        const X0 = 70, X1 = 610, Y0 = 330, Y1 = 30, lx = l => X0 + l / 75 * (X1 - X0), gy = v => Y0 - Math.min(v, 300) / 300 * (Y0 - Y1);
        [0, 100, 200, 300].forEach(v => { ln(g, X0, gy(v), X1, gy(v), "#cfc8bb", .8); tx(g, X0 - 8, gy(v) + 4, v + "%", { f: "mono", s: 11, c: MID, a: "end" }); });
        const R = [], G = []; for (let l = 0; l <= 75; l++) { R.push([lx(l), gy(l / (100 - l) * 100)]); G.push([lx(l), gy(guess(l))]); }
        s("polygon", { points: R.concat(G.slice().reverse()).map(p => p.join(",")).join(" "), fill: RED, opacity: .12 }, g);
        s("polyline", { points: G.map(p => p.join(",")).join(" "), fill: "none", stroke: INK, "stroke-width": 3, "stroke-dasharray": "6 5" }, g);
        s("polyline", { points: R.map(p => p.join(",")).join(" "), fill: "none", stroke: RED, "stroke-width": 3 }, g);
        [50, 75].forEach(l => { ln(g, lx(l), gy(guess(l)), lx(l), gy(real(l)), INK, 1); tx(g, lx(l) - 8, (gy(guess(l)) + gy(real(l))) / 2, `you ${Math.round(guess(l))}%, it takes ${real(l)}%`, { f: "serif", i: 1, s: 15, a: "end" }); });
        cap(g, X0, 20, "gain needed to get back", MID, { s: 10 }); cap(g, X1, Y0 + 40, "loss taken", MID, { a: "end", s: 10 });
        return g;
      }],
      ["Three bars to set, not a line to draw: drag the gain for a 20%, 50% and 75% loss; the true bar fills in beside yours", D => {
        const g = plate("Three guesses as bars, the true bar beside each", 640, 380);
        const base = 320, sc = v => v * .85;
        [20, 50, 75].forEach((l, k) => {
          const x = 90 + k * 180;
          rect(g, x, base - sc(guess(l)), 50, sc(guess(l)), "none", { stroke: INK, "stroke-width": 2, "stroke-dasharray": "5 4" });
          rect(g, x + 60, base - sc(real(l)), 50, sc(real(l)), RED);
          tx(g, x + 25, base - sc(guess(l)) - 8, Math.round(guess(l)) + "%", { f: "mono", s: 13, w: 600, a: "middle" });
          tx(g, x + 85, base - sc(real(l)) - 8, real(l) + "%", { f: "mono", s: 13, w: 600, c: RED, a: "middle" });
          cap(g, x + 55, base + 24, `lose ${l}%`, INK, { a: "middle", s: 11 });
        });
        ln(g, 60, base, 600, base, INK, 1);
        cap(g, 60, 40, "yours", INK, { s: 11 }); rect(g, 110, 31, 14, 10, RED); cap(g, 130, 40, "it takes", RED, { s: 11 });
        return g;
      }],
      ["Three rulers: for each loss, your mark and the real mark on the same ruler, the distance between them in red", D => {
        const g = plate("Your mark and the real mark on a ruler for three losses", 640, 380);
        tx(g, 40, 56, "How much to get back?", { f: "serif", s: 28 });
        [20, 50, 75].forEach((l, k) => {
          const y = 130 + k * 84, rx = v => 150 + v / 300 * 440;
          tx(g, 40, y + 6, `lose ${l}%`, { s: 15, w: 700, c: RED });
          ln(g, 150, y, 590, y, INK, 1.4);
          [0, 100, 200, 300].forEach(v => { ln(g, rx(v), y - 6, rx(v), y + 6, INK, 1); tx(g, rx(v), y + 24, v + "%", { f: "mono", s: 10, c: MID, a: "middle" }); });
          ln(g, rx(guess(l)), y, rx(real(l)), y, RED, 5);
          s("polygon", { points: `${rx(guess(l))},${y - 8} ${rx(guess(l)) - 7},${y - 20} ${rx(guess(l)) + 7},${y - 20}`, fill: INK }, g);
          s("polygon", { points: `${rx(real(l))},${y - 8} ${rx(real(l)) - 7},${y - 20} ${rx(real(l)) + 7},${y - 20}`, fill: RED }, g);
        });
        cap(g, 40, 360, "black: your mark · red: the real one", MID, { s: 11 });
        return g;
      }],
      ["Drawn on an account: fall by the loss, then drag the climb back to even; the climb is measured from the lower floor", D => {
        const g = plate("An account falls by half and must climb back", 640, 380);
        const y = v => 330 - v * 2.6;
        ln(g, 60, y(100), 600, y(100), MID, 1, { "stroke-dasharray": "3 4" }); cap(g, 600, y(100) - 8, "even: 100", MID, { a: "end", s: 11 });
        s("polyline", { points: `60,${y(100)} 200,${y(100)} 260,${y(50)} 360,${y(50)}`, fill: "none", stroke: RED, "stroke-width": 3 }, g);
        tx(g, 236, y(75), "−50%", { f: "mono", s: 16, w: 700, c: RED, a: "end" });
        s("polyline", { points: `360,${y(50)} 520,${y(100)}`, fill: "none", stroke: INK, "stroke-width": 3, "stroke-dasharray": "6 5" }, g);
        tx(g, 456, y(70), "+100%", { f: "mono", s: 16, w: 700 });
        ln(g, 360, y(50), 600, y(50), MID, 1, { "stroke-dasharray": "3 4" }); cap(g, 600, y(50) + 18, "the new floor: 50", MID, { a: "end", s: 11 });
        foot(g, "Keeping losses small is not caution, it is arithmetic.", 380);
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ two traders
  // The paths as lesson.js draws them; trader two takes the rules' call each time.
  const ttPaths = x => {
    const path = feel => {
      let e = x.start, boost = null; const out = [e];
      x.seq.forEach((w, i) => {
        const d = x.decisions.findIndex(q => q.at === i), kind = d >= 0 && feel[d] ? x.decisions[d].kind : null;
        if (kind === "size" || kind === "revenge") boost = kind;
        const r = boost ? x.risk * x.sizeUp : x.risk;
        e += w ? r * x.r : -(kind === "stop" ? r * x.past : r);
        if ((boost === "size" && !w) || (boost === "revenge" && w)) boost = null;
        out.push(e);
      });
      return out;
    };
    return { A: path(x.decisions.map(() => true)), B: path(x.decisions.map(() => false)) };
  };
  const fall = q => { let pk = q[0], m = 0; q.forEach(v => { pk = Math.max(pk, v); m = Math.max(m, pk - v); }); return Math.round(m); };
  const MARK = { size: "sized up", stop: "stop ignored", revenge: "sized up to win it back" };
  CMP.add({
    id: "twoTraders", group: "Exercises", title: "Two traders, same trades",
    where: "Ch 1 Principle #1, under the video: the student makes trader two's three calls",
    idea: "Same trades, same wins and losses; only the calls differ, and the feeling's calls cost the most (illustrative units)",
    now: "cream, trader one dashed red, trader two ink, W and L along the bottom; shown after the rules' calls",
    asis: asis("twoTraders"),
    opts: [
      ["The same lines with the three moments marked where they split: sized up, stop ignored, sized up to win it back", D => {
        const x = ex(D, "ch01", "twoTraders"), { A, B } = ttPaths(x), n = x.seq.length, g = plate("Two paths with the three moments marked", 640, 320);
        const all = A.concat(B), lo = Math.min(...all) - 4, hi = Math.max(...all) + 4, ly = v => 270 - (v - lo) / (hi - lo) * 210, lx = i => 50 + i / n * 550;
        ln(g, 50, ly(x.start), 600, ly(x.start), MID, 1, { "stroke-dasharray": "2 4" });
        s("polyline", { points: A.map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: RED, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
        s("polyline", { points: B.map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: INK, "stroke-width": 3 }, g);
        x.decisions.forEach((d, k) => { const i = d.at; dot(g, lx(i), ly(A[i]), 11, RED); tx(g, lx(i), ly(A[i]) + 4, String(k + 1), { a: "middle", s: 11, w: 700, c: "#fff" }); tx(g, lx(i) + 14, ly(A[i]) - 12 - k * 2, MARK[d.kind], { f: "serif", i: 1, s: 13, c: RED }); });
        cap(g, 50, 28, "trader one: the feeling", RED, { s: 11 }); cap(g, 260, 28, "trader two: the rules", INK, { s: 11 });
        tx(g, 50, 306, x.label, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
      ["Two lanes of the same tiles: every trade a W or L tile, the tile's height the size; trader one's tiles grow at the three moments", D => {
        const x = ex(D, "ch01", "twoTraders"), n = x.seq.length, g = plate("Two lanes of the same trades, tile height the size", 640, 320);
        const sizes = feel => { let boost = null; return x.seq.map((w, i) => { const d = x.decisions.findIndex(q => q.at === i), kind = d >= 0 && feel ? x.decisions[d].kind : null; if (kind === "size" || kind === "revenge") boost = kind; const sz = boost ? x.sizeUp : 1; const stop = kind === "stop"; if ((boost === "size" && !w) || (boost === "revenge" && w)) boost = null; return { w, sz, stop }; }); };
        [[true, "trader one: the feeling", RED, 130], [false, "trader two: the rules", INK, 260]].forEach(([feel, name, c, base]) => {
          cap(g, 40, base - 82, name, c, { s: 11 });
          sizes(feel).forEach((t, i) => { const h = 18 * t.sz, xx = 40 + i * 28; rect(g, xx, base - h, 22, h, t.w ? INK : RED, t.stop ? { stroke: RED, "stroke-width": 2 } : {}); tx(g, xx + 11, base + 14, t.w ? "W" : "L", { a: "middle", s: 9, w: 600, c: t.w ? INK : RED }); });
        });
        tx(g, 620, 306, "Same trades. Only the size changed.", { f: "serif", i: 1, s: 15, a: "end" });
        return g;
      }],
      ["The two endings: each trader's deepest fall in large type, the thin paths behind", D => {
        const x = ex(D, "ch01", "twoTraders"), { A, B } = ttPaths(x), n = x.seq.length, g = plate("Each trader's deepest fall and finish", 640, 320);
        const all = A.concat(B), lo = Math.min(...all) - 4, hi = Math.max(...all) + 4, ly = v => 290 - (v - lo) / (hi - lo) * 250, lx = i => 330 + i / n * 280;
        s("polyline", { points: A.map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: RED, "stroke-width": 1.5, opacity: .6 }, g);
        s("polyline", { points: B.map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: INK, "stroke-width": 1.5, opacity: .6 }, g);
        [[A, "Trader one", RED, 80], [B, "Trader two", INK, 200]].forEach(([q, nm, c, y]) => {
          cap(g, 40, y - 30, nm, c, { s: 11 });
          serif(g, 40, y + 12, fall(q) + " units", 38, { c }); tx(g, 40, y + 34, "deepest fall", { f: "serif", i: 1, s: 15, c: MID });
        });
        tx(g, 40, 306, x.label, { f: "serif", i: 1, s: 13, c: MID });
        return g;
      }],
      ["Split screen: each trader's path on its own panel, the three calls listed under it, ticked or crossed", D => {
        const x = ex(D, "ch01", "twoTraders"), { A, B } = ttPaths(x), n = x.seq.length, g = plate("Two panels, each with its path and calls", 640, 320);
        const all = A.concat(B), lo = Math.min(...all) - 4, hi = Math.max(...all) + 4;
        [[A, "Trader one: the feeling", RED, 20, true], [B, "Trader two: the rules", INK, 330, false]].forEach(([q, nm, c, x0, feel]) => {
          const ly = v => 170 - (v - lo) / (hi - lo) * 120, lx = i => x0 + 10 + i / n * 270;
          rect(g, x0, 20, 290, 280, BG, { stroke: "#d9d2c5" });
          cap(g, x0 + 12, 42, nm, c, { s: 11 });
          ln(g, x0 + 10, ly(x.start), x0 + 280, ly(x.start), MID, 1, { "stroke-dasharray": "2 4" });
          s("polyline", { points: q.map((v, i) => `${lx(i)},${ly(v)}`).join(" "), fill: "none", stroke: c, "stroke-width": 2.5 }, g);
          x.decisions.forEach((d, k) => { const y = 214 + k * 28; if (feel) cross(g, x0 + 22, y - 5, 6); else tick(g, x0 + 22, y - 4, INK, 7); tx(g, x0 + 40, y, feel ? d.opts[1] : d.opts[0], { f: "serif", s: 14 }); });
        });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ one hundred trades
  // The simulation as lesson.js runs it (seed 11), at the content's win rate and risk.
  const sim = x => {
    let sd = 11; const rnd = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
    const p = x.win / 100, seqs = Array.from({ length: 20 }, () => Array.from({ length: 100 }, () => rnd() < p));
    const paths = rk => seqs.map(q => { let e = 100; const o = [e]; q.forEach(w => { e *= w ? 1 + x.r * rk : 1 - rk; o.push(e); }); return o; });
    const pick = ps => { const f = ps.map(q => q[100]), so = [...f].sort((a, b) => a - b); return { all: ps, worst: ps[f.indexOf(so[0])], typ: ps[f.indexOf(so[10])], best: ps[f.indexOf(so[19])] }; };
    return { lo: pick(paths(.01)), hi: pick(paths(x.risk / 100)) };
  };
  const dd = q => { let pk = q[0], m = 0; q.forEach(v => { pk = Math.max(pk, v); m = Math.max(m, 1 - v / pk); }); return m; };
  const logY = (lo, hi, y0, y1) => v => y1 - (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * (y1 - y0);
  CMP.add({
    id: "hundred", group: "Exercises", title: "One hundred trades (worst run first)",
    where: "Ch 3 Practice: twenty runs of the same hundred trades at 1% and at a higher risk; commit to a guess first",
    idea: "The same trades at a bigger size make the worst run fall much further; size, not the trades, decides the fall (illustrative simulation)",
    now: "cream, two panels, twenty grey runs, the typical run black, the worst run red, deepest fall under each",
    asis: asis("hundred"),
    opts: [
      ["The spread as a band: the range of the twenty runs shaded for each size, the typical run black, the worst red", D => {
        const x = ex(D, "ch03", "sampler"), S = sim(x), g = plate("Twenty runs as a shaded band at two sizes", 640, 330);
        [[S.lo, 30, "risk 1%"], [S.hi, 340, `risk ${x.risk}%`]].forEach(([set, x0, t]) => {
          const all = set.all.flat(), y = logY(Math.min(...all, 50), Math.max(...all, 150), 60, 280), lx = i => x0 + i / 100 * 270;
          const top = [], bot = []; for (let i = 0; i <= 100; i++) { const col = set.all.map(q => q[i]); top.push([lx(i), y(Math.max(...col))]); bot.push([lx(i), y(Math.min(...col))]); }
          s("polygon", { points: top.concat(bot.reverse()).map(p => p.join(",")).join(" "), fill: BAND }, g);
          ln(g, x0, y(100), x0 + 270, y(100), MID, 1, { "stroke-dasharray": "2 4" });
          s("polyline", { points: set.typ.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: INK, "stroke-width": 2 }, g);
          s("polyline", { points: set.worst.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: RED, "stroke-width": 2.4 }, g);
          cap(g, x0, 44, "same trades · " + t, INK, { s: 11 });
          tx(g, x0, 310, `worst run: deepest fall ${Math.round(dd(set.worst) * 100)}%`, { f: "mono", s: 12, c: RED });
        });
        return g;
      }],
      ["The deepest fall of every run as a bar: twenty bars at 1%, twenty at the bigger size, the worst one red", D => {
        const x = ex(D, "ch03", "sampler"), S = sim(x), g = plate("Each run's deepest fall at two sizes", 640, 330);
        [[S.lo, 40, "risk 1%"], [S.hi, 340, `risk ${x.risk}%`]].forEach(([set, x0, t]) => {
          const f = set.all.map(dd).sort((a, b) => a - b);
          cap(g, x0, 44, "same trades · " + t, INK, { s: 11 });
          f.forEach((v, i) => rect(g, x0 + i * 13, 70, 10, v * 220, i === 19 ? RED : INK));
          tx(g, x0, 70 + f[19] * 220 + 20, `worst ${Math.round(f[19] * 100)}%`, { f: "mono", s: 12, c: RED });
          ln(g, x0 - 4, 70, x0 + 264, 70, INK, 1);
        });
        cap(g, 40, 318, "each bar: one run's deepest fall from its high, hanging down", MID, { s: 10 });
        return g;
      }],
      ["One panel, both sizes: the 1% runs in grey, the bigger size in pale red, each worst run drawn strong", D => {
        const x = ex(D, "ch03", "sampler"), S = sim(x), g = plate("Both sizes on one chart", 640, 330);
        const all = S.lo.all.flat().concat(S.hi.all.flat()), y = logY(Math.min(...all, 50), Math.max(...all, 150), 50, 290), lx = i => 40 + i / 100 * 560;
        ln(g, 40, y(100), 600, y(100), MID, 1, { "stroke-dasharray": "2 4" });
        S.hi.all.forEach(q => s("polyline", { points: q.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: "#e2a9ab", "stroke-width": 1 }, g));
        S.lo.all.forEach(q => s("polyline", { points: q.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: "#cfc8bb", "stroke-width": 1 }, g));
        s("polyline", { points: S.hi.worst.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: RED, "stroke-width": 2.6 }, g);
        s("polyline", { points: S.lo.worst.map((v, i) => `${lx(i)},${y(v)}`).join(" "), fill: "none", stroke: INK, "stroke-width": 2.6 }, g);
        cap(g, 40, 30, `worst run at risk 1% (black) and at ${x.risk}% (red), same trades`, INK, { s: 11 });
        return g;
      }],
      ["Under water: the worst run at each size drawn as its fall below its last high, so the depth is the picture", D => {
        const x = ex(D, "ch03", "sampler"), S = sim(x), g = plate("The worst run below its high at two sizes", 640, 330);
        const under = q => { let pk = q[0]; return q.map(v => { pk = Math.max(pk, v); return 1 - v / pk; }); };
        const lx = i => 40 + i / 100 * 560, y = v => 70 + v * 220;
        ln(g, 40, 70, 600, 70, INK, 1); cap(g, 600, 62, "at its high", MID, { a: "end", s: 10 });
        [[S.hi.worst, RED, .25], [S.lo.worst, INK, .5]].forEach(([q, c, op]) => {
          const u = under(q), pts = u.map((v, i) => `${lx(i)},${y(v)}`);
          s("polygon", { points: `${lx(0)},70 ${pts.join(" ")} ${lx(100)},70`, fill: c, opacity: op }, g);
          const m = Math.max(...u), i = u.indexOf(m); tx(g, lx(i), y(m) + 18, Math.round(m * 100) + "%", { f: "mono", s: 13, w: 600, c, a: "middle" });
        });
        cap(g, 40, 40, `worst run below its high · risk 1% (black) · risk ${x.risk}% (red)`, INK, { s: 11 });
        return g;
      }],
    ],
  });
})();

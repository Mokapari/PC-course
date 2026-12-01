// Section 3: the interactive lesson plates. The options show every row
// open, so the whole idea reads on paper; in the lesson each still opens
// on a tap.
(() => {
  const { K, plate, head, foot, serif, arrow, outline, dashed, tick, cross } = CMP;
  const { BG, INK, RED, MID, BAND, s, tx, cap, ln, rect, dot, wrap } = K;
  const vis = (D, ch, name) => D.find(D[ch], o => o.name === name && o.type === "diagram");
  const all = (n) => Array.from({ length: n }, (_, k) => k);

  // ------------------------------------------------------------ the switch
  // The untrained reaction for each, from the P1 script (HB 242 to 244).
  const REACT = { Fear: "sell in a panic", Euphoria: "over-size the next trade", FOMO: "chase it" };
  CMP.add({
    id: "switch", group: "Lesson plates", title: "The switch (Ch 1; Ch 4 uses it too)",
    where: "Ch 1 Principle #1 and Ch 4, Learn: tap a feeling to see the process move",
    idea: "You will feel it; what you do next is the switch, from emotion to your process (HB Ch 1, 243 to 245)",
    now: "red arrow tags for each feeling, the move appears in an ink box on a tap",
    asis: D => { const v = vis(D, "ch01", "switch"); return Diagrams.make("switch", v); },
    opts: [
      ["Two columns, the feeling says and the process says: each row a pair, the switch drawn as a turn between them", D => {
        const rows = vis(D, "ch01", "switch").rows, g = plate("The feeling says, the process says");
        head(g, "The switch", "the feeling says · you do instead");
        rows.forEach((r, k) => {
          const y = 116 + k * 92;
          rect(g, 40, y, 170, 70, RED); tx(g, 60, y + 43, r.feel, { s: 22, w: 700, c: "#fff" });
          s("path", { d: `M214 ${y + 35} C 240 ${y + 35}, 240 ${y + 35}, 262 ${y + 35}`, fill: "none", stroke: INK, "stroke-width": 2 }, g);
          arrow(g, 240, y + 35, 266, y + 35, INK, 2);
          rect(g, 270, y, 330, 70, INK);
          wrap(r.instead, 30).forEach((l, i, a) => tx(g, 288, y + 40 + (i - (a.length - 1) / 2) * 22, l, { f: "serif", s: 19, c: BG }));
        });
        return g;
      }],
      ["A literal switch: each feeling a lever thrown from red to ink, the process move written where it lands", D => {
        const rows = vis(D, "ch01", "switch").rows, g = plate("A lever thrown from the feeling to the process for each row");
        head(g, "The switch", "throw it, every time");
        rows.forEach((r, k) => {
          const y = 120 + k * 88;
          tx(g, 40, y + 30, r.feel, { s: 20, w: 700, c: RED });
          rect(g, 170, y + 8, 110, 36, BAND, { rx: 18 });
          dot(g, 262, y + 26, 15, INK);
          cap(g, 180, y + 30, "feel", MID, { s: 9 });
          wrap(r.instead, 34).forEach((l, i) => tx(g, 304, y + 24 + i * 22, l, { f: "serif", s: 18 }));
        });
        foot(g, "You will still feel it. The difference is what you do next.");
        return g;
      }],
      ["A fork at each feeling: the untrained reaction struck through, the process move kept", D => {
        const rows = vis(D, "ch01", "switch").rows, g = plate("At each feeling, two roads: the reaction struck, the process kept");
        head(g, "The switch", "the reaction, or the process");
        rows.forEach((r, k) => {
          const y = 112 + k * 94, cy = y + 36;
          rect(g, 40, y + 14, 120, 44, RED); tx(g, 100, y + 43, r.feel, { s: 17, w: 700, c: "#fff", a: "middle" });
          s("path", { d: `M160 ${cy} C 190 ${cy}, 190 ${y + 12}, 222 ${y + 12}`, fill: "none", stroke: MID, "stroke-width": 1.6 }, g);
          s("path", { d: `M160 ${cy} C 190 ${cy}, 190 ${y + 62}, 222 ${y + 62}`, fill: "none", stroke: INK, "stroke-width": 2.4 }, g);
          const t = REACT[r.feel] || "the reaction";
          tx(g, 232, y + 18, t, { f: "serif", i: 1, s: 17, c: MID }); ln(g, 230, y + 12, 236 + t.length * 7.4, y + 12, RED, 2);
          tx(g, 232, y + 68, r.instead, { f: "serif", s: 18 });
        });
        return g;
      }],
      ["Flash cards: the feeling on the front, the move on the back; all three shown turned over", D => {
        const rows = vis(D, "ch01", "switch").rows, g = plate("Three cards: the feeling on the front, the move on the back");
        head(g, "The switch", "turn the card");
        rows.forEach((r, k) => {
          const x = 40 + k * 196;
          rect(g, x + 8, 112, 180, 230, RED, { rx: 6 });
          rect(g, x, 104, 180, 230, INK, { rx: 6 });
          cap(g, x + 16, 132, r.feel, "#e8a3a5", { s: 12 });
          wrap(r.instead, 16).forEach((l, i) => tx(g, x + 16, 176 + i * 26, l, { f: "serif", s: 21, c: BG }));
        });
        foot(g, "Every one of those micro-decisions puts your mind on math and numbers.");
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ loss recovery
  CMP.add({
    id: "recovery", group: "Lesson plates", title: "Loss recovery",
    where: "Ch 1 Principle #4, Learn (Workbook Appendix B, Loss Recovery)",
    idea: "A loss and the gain needed to erase it are not the same number, and the gap widens fast (WB Appendix B)",
    now: "paired vertical bars, tap a loss to show its gain",
    asis: D => Diagrams.make("recovery", vis(D, "ch01", "recovery")),
    opts: [
      ["Paired horizontal bars, one row per loss: the loss in red, the gain needed in ink, both on one scale", D => {
        const t = vis(D, "ch01", "recovery").table, g = plate("Each loss beside the gain it needs, one scale");
        head(g, "Loss recovery", "the loss · the gain to get back");
        const sc = v => 420 * v / 300;
        t.forEach(([l, gn], k) => {
          const y = 104 + k * 38;
          tx(g, 74, y + 22, l + "%", { f: "mono", s: 15, w: 600, c: RED, a: "end" });
          rect(g, 90, y + 4, sc(l), 12, RED); rect(g, 90, y + 18, sc(gn), 12, INK);
          tx(g, 98 + sc(gn), y + 30, gn + "%", { f: "mono", s: 13, w: 600 });
        });
        foot(g, "Workbook, Appendix B. The gap widens fast.");
        return g;
      }],
      ["The curve: gain needed against loss taken, the table's points on it; at 50% the line has already doubled", D => {
        const t = vis(D, "ch01", "recovery").table, g = plate("The recovery curve with the table's points");
        head(g, "Loss recovery", "gain needed to get back");
        const X0 = 70, X1 = 600, Y0 = 350, Y1 = 110, lx = l => X0 + l / 80 * (X1 - X0), gy = v => Y0 - v / 300 * (Y0 - Y1);
        ln(g, X0, Y0, X1, Y0, INK, 1); ln(g, X0, Y0, X0, Y1, INK, 1);
        [0, 100, 200, 300].forEach(v => tx(g, X0 - 8, gy(v) + 4, v + "%", { f: "mono", s: 11, c: MID, a: "end" }));
        const pts = []; for (let l = 0; l <= 75; l++) pts.push(`${lx(l)},${gy(l / (100 - l) * 100)}`);
        s("polyline", { points: pts.join(" "), fill: "none", stroke: INK, "stroke-width": 2.5 }, g);
        s("polyline", { points: `${lx(0)},${gy(0)} ${lx(75)},${gy(75)}`, fill: "none", stroke: MID, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
        tx(g, lx(75) + 4, gy(75) - 6, "same number", { f: "serif", i: 1, s: 13, c: MID });
        t.forEach(([l, gn]) => { dot(g, lx(l), gy(gn), 5, RED); if ([20, 50, 75].includes(l)) tx(g, lx(l) - 8, gy(gn) - 10, `${l}% → ${gn}%`, { f: "mono", s: 13, w: 600, c: RED, a: "end" }); });
        cap(g, X1, Y0 + 24, "loss taken", MID, { a: "end", s: 11 });
        return g;
      }],
      ["Down and back up: an account falls by the loss and has to climb by the gain, drawn for 20%, 50% and 75%", D => {
        const t = vis(D, "ch01", "recovery").table, g = plate("An account falls and climbs back for three losses");
        head(g, "Loss recovery", "down, then back to even");
        const base = 340, top = 120, y = v => base - (v / 100) * (base - top);
        t.filter(([l]) => [20, 50, 75].includes(l)).forEach(([l, gn], k) => {
          const x = 70 + k * 190;
          ln(g, x - 20, y(100), x + 130, y(100), MID, 1, { "stroke-dasharray": "3 4" });
          rect(g, x, y(100), 40, y(100 - l) - y(100), RED);
          rect(g, x + 54, y(100), 40, y(100 - l) - y(100), INK);
          tx(g, x + 20, y(100 - l) + 22, "−" + l + "%", { f: "mono", s: 15, w: 600, c: RED, a: "middle" });
          tx(g, x + 74, y(100) - 10, "+" + gn + "%", { f: "mono", s: 15, w: 600, a: "middle" });
          cap(g, x + 47, 372, `lose ${l}, need ${gn}`, INK, { a: "middle", s: 11 });
        });
        cap(g, 600, y(100) - 8, "even", MID, { a: "end", s: 11 });
        return g;
      }],
      ["The numbers large: three rows in type, the bar under each growing faster than the loss", D => {
        const t = vis(D, "ch01", "recovery").table, g = plate("Three losses and the gains they need, in large type");
        head(g, "Loss recovery", "lose · need");
        t.filter(([l]) => [20, 50, 75].includes(l)).forEach(([l, gn], k) => {
          const y = 150 + k * 84;
          serif(g, 40, y, l + "%", 44, { c: RED }); serif(g, 150, y, "→", 36, { c: MID }); serif(g, 200, y, gn + "%", 44);
          rect(g, 340, y - 26, 260 * l / 300, 10, RED); rect(g, 340, y - 12, 260 * gn / 300, 10, INK);
        });
        foot(g, "You do not need to be a statistician to see which recovery gain is more probable.");
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ five rules
  CMP.add({
    id: "fiveRules", group: "Lesson plates", title: "The five Core Trading Rules",
    where: "Ch 2, Learn: tap a rule for its line",
    idea: "Five rules, PROTECT CAPITAL first; everything else hangs off them (HB Ch 2)",
    now: "a stack of five bars, PROTECT CAPITAL red on top",
    asis: D => Diagrams.make("fiveRules", vis(D, "ch02", "fiveRules")),
    opts: [
      ["Hanging from the first rule: PROTECT CAPITAL as the bar at the top, the other four hang from it on lines", D => {
        const r = vis(D, "ch02", "fiveRules").rules, g = plate("Four rules hanging from PROTECT CAPITAL");
        rect(g, 40, 40, 560, 60, RED); tx(g, 320, 80, "1  PROTECT CAPITAL", { a: "middle", s: 22, w: 700, ls: "0.06em", c: "#fff" });
        r.slice(1).forEach((x, k) => {
          const cx = 110 + k * 140;
          ln(g, cx, 100, cx, 150 + (k % 2) * 30, INK, 1.4);
          rect(g, cx - 64, 150 + (k % 2) * 30, 128, 110, BAND);
          tx(g, cx - 52, 182 + (k % 2) * 30, String(k + 2), { f: "serif", s: 24, c: RED });
          wrap(x.name, 12).forEach((l, i) => tx(g, cx - 52, 210 + (k % 2) * 30 + i * 20, l, { f: "serif", s: 17 }));
        });
        foot(g, "Everything else hangs off them.");
        return g;
      }],
      ["Rule 1 as the heading, rules 2 to 5 beneath it with their lines, all open: a reference card", D => {
        const r = vis(D, "ch02", "fiveRules").rules, g = plate("The five rules with their lines");
        cap(g, 40, 50, "core trading rule 1", RED, { s: 12 });
        tx(g, 40, 92, "PROTECT CAPITAL", { s: 34, w: 800, ls: "0.04em", c: RED });
        tx(g, 40, 120, r[0].line, { f: "serif", i: 1, s: 17 });
        ln(g, 40, 140, 600, 140, INK, 1);
        r.slice(1).forEach((x, k) => {
          const y = 172 + k * 54;
          tx(g, 40, y, String(k + 2), { f: "serif", s: 26, c: RED });
          tx(g, 74, y - 4, x.name, { s: 15, w: 700 });
          tx(g, 74, y + 16, wrap(x.line, 64)[0], { f: "serif", i: 1, s: 15, c: MID });
        });
        return g;
      }],
      ["Five numbered cards in a row, the first larger and red; a gate: all five before any trade", D => {
        const r = vis(D, "ch02", "fiveRules").rules, g = plate("Five cards, the first one larger");
        head(g, "Five Core Trading Rules", "all five, every trade");
        rect(g, 40, 112, 170, 220, RED);
        tx(g, 58, 156, "1", { f: "serif", s: 44, c: "#fff" });
        wrap("PROTECT CAPITAL", 9).forEach((l, i) => tx(g, 58, 214 + i * 30, l, { s: 22, w: 800, c: "#fff" }));
        r.slice(1).forEach((x, k) => {
          const xx = 224 + (k % 2) * 190, y = 112 + Math.floor(k / 2) * 114;
          rect(g, xx, y, 178, 104, BAND);
          tx(g, xx + 14, y + 34, String(k + 2), { f: "serif", s: 26, c: RED });
          wrap(x.name, 16).forEach((l, i) => tx(g, xx + 14, y + 62 + i * 20, l, { f: "serif", s: 17 }));
        });
        foot(g, "Everything else hangs off them.");
        return g;
      }],
      ["A ladder read from the bottom: PROTECT CAPITAL is the ground the other four rungs stand on", D => {
        const r = vis(D, "ch02", "fiveRules").rules, g = plate("PROTECT CAPITAL at the base, four rules above it");
        head(g, "Five Core Trading Rules", "built from the ground up");
        rect(g, 40, 318, 560, 52, RED); tx(g, 60, 352, "1  PROTECT CAPITAL", { s: 20, w: 700, ls: "0.06em", c: "#fff" });
        r.slice(1).reverse().forEach((x, k) => {
          const y = 110 + k * 52;
          rect(g, 70 + k * 0, y, 500, 44, BAND);
          tx(g, 90, y + 30, String(5 - k), { f: "serif", s: 22, c: RED });
          tx(g, 124, y + 29, x.name, { f: "serif", s: 20 });
        });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ win rate
  // Illustrative units, as the current plate: 8 wins of 1 and 2 losses of 5;
  // 4 wins of 3 and 6 losses of 1.
  const SYS = [{ name: "80% win rate", w: 8, win: 1, l: 2, loss: 5 }, { name: "40% win rate, R 3.0", w: 4, win: 3, l: 6, loss: 1 }];
  // The order of wins and losses inside the ten, for the account lines.
  const ORDER = ["WWWLWWWWLW", "LWLLWLWLWL"];
  const seq = (sy, k) => ORDER[k].split("").map(c => c === "W" ? sy.win : -sy.loss);
  const runs = (sy, k) => { let e = 0; const q = seq(sy, k); return [0, ...q.map(v => (e += v))]; };
  CMP.add({
    id: "winRate", group: "Lesson plates", title: "Win rate is not the score",
    where: "Ch 3, Learn",
    idea: "Expectancy, not win rate: a high win rate with big losses can end lower than a low win rate at R 3.0 (HB Ch 3; illustrative units)",
    now: "ten unit bars per system, wins up and losses down, the net in large type",
    asis: () => Diagrams.make("winRate", {}),
    opts: [
      ["Two account lines over the same ten trades: the 80% system ends below its start, the R 3.0 system above", () => {
        const g = plate("Two account lines over ten trades, illustrative units");
        head(g, "Win rate is not the score", "ten trades each, illustrative units");
        const X0 = 50, X1 = 560, y = v => 260 - v * 14;
        ln(g, X0, y(0), X1, y(0), MID, 1, { "stroke-dasharray": "3 4" }); cap(g, X1 + 6, y(0) + 4, "start", MID, { s: 10 });
        [[SYS[0], RED, "6 4"], [SYS[1], INK, ""]].forEach(([sy, c, d], k) => {
          const r = runs(sy, k), pts = r.map((v, i) => `${X0 + i * (X1 - X0) / 10},${y(v)}`).join(" ");
          s("polyline", { points: pts, fill: "none", stroke: c, "stroke-width": 3, "stroke-dasharray": d || "none" }, g);
          const end = r[10]; tx(g, X1 + 6, y(end) + 5, (end > 0 ? "+" : "") + end, { f: "mono", s: 15, w: 600, c });
          cap(g, X0, sy === SYS[0] ? 360 : 380, sy.name, c, { s: 12 });
        });
        return g;
      }],
      ["Wins stacked up, losses stacked down, the net left over: one column per system", () => {
        const g = plate("Wins stacked up, losses stacked down, the net");
        head(g, "Win rate is not the score", "illustrative units");
        const base = 230, u = 9;
        SYS.forEach((sy, k) => {
          const x = 90 + k * 270, up = sy.w * sy.win, dn = sy.l * sy.loss, net = up - dn;
          rect(g, x, base - up * u, 70, up * u, INK); rect(g, x, base, 70, dn * u, RED);
          rect(g, x + 90, net > 0 ? base - net * u : base, 40, Math.abs(net) * u, net > 0 ? INK : RED, { opacity: .45 });
          tx(g, x + 110, net > 0 ? base - net * u - 8 : base + Math.abs(net) * u + 18, (net > 0 ? "+" : "") + net, { f: "mono", s: 16, w: 600, a: "middle", c: net > 0 ? INK : RED });
          cap(g, x, 372, sy.name, INK, { s: 12 });
          cap(g, x + 75, base - up * u + 14, `${sy.w} wins`, MID, { s: 10 }); cap(g, x + 75, base + dn * u - 4, `${sy.l} losses`, RED, { s: 10 });
        });
        ln(g, 60, base, 600, base, INK, 1);
        return g;
      }],
      ["A scoreboard: wins, losses and the net for each, in large type; only the last column decides", () => {
        const g = plate("A scoreboard for two systems");
        head(g, "Win rate is not the score", "illustrative units");
        ["", "won", "lost", "net"].forEach((h, i) => cap(g, 270 + i * 110 - 110, 128, h, MID, { a: "end", s: 11 }));
        SYS.forEach((sy, k) => {
          const y = 184 + k * 86, up = sy.w * sy.win, dn = sy.l * sy.loss, net = up - dn;
          tx(g, 40, y, sy.name, { f: "serif", s: 21 });
          tx(g, 270, y, "+" + up, { f: "mono", s: 22, w: 600, a: "end" });
          tx(g, 380, y, "−" + dn, { f: "mono", s: 22, w: 600, c: RED, a: "end" });
          rect(g, 400, y - 34, 190, 48, net > 0 ? INK : RED);
          tx(g, 570, y, (net > 0 ? "+" : "") + net, { f: "mono", s: 26, w: 700, c: "#fff", a: "end" });
        });
        foot(g, "Expectancy: how often you win and how much, against how often you lose and how much.");
        return g;
      }],
      ["A balance: what the wins weigh against what the losses weigh, for each system", () => {
        const g = plate("A balance of wins against losses for each system");
        head(g, "Win rate is not the score", "illustrative units");
        SYS.forEach((sy, k) => {
          const cx = 170 + k * 300, up = sy.w * sy.win, dn = sy.l * sy.loss, tilt = Math.max(-18, Math.min(18, (dn - up) * 3));
          s("polygon", { points: `${cx},300 ${cx - 16},330 ${cx + 16},330`, fill: INK }, g);
          const a = tilt * Math.PI / 180, dx = 110 * Math.cos(a), dy = 110 * Math.sin(a);
          ln(g, cx - dx, 300 - dy, cx + dx, 300 + dy, INK, 3);
          rect(g, cx - dx - 36, 300 - dy - 2 - up * 4, 72, up * 4, INK); tx(g, cx - dx, 300 - dy + 22, "+" + up, { f: "mono", s: 14, w: 600, a: "middle" });
          rect(g, cx + dx - 36, 300 + dy - 2 - dn * 4, 72, dn * 4, RED); tx(g, cx + dx, 300 + dy + 22, "−" + dn, { f: "mono", s: 14, w: 600, c: RED, a: "middle" });
          cap(g, cx, 368, sy.name, INK, { a: "middle", s: 12 });
        });
        return g;
      }],
    ],
  });

  // ------------------------------------------------------------ states
  CMP.add({
    id: "states", group: "Lesson plates", title: "Know it by name: eight emotional states",
    where: "Ch 4, Learn: tap a state for the move",
    idea: "Name the state, then make the move the method gives it; anger costs the most (HB Ch 1 and 4)",
    now: "eight tiles, two columns, one opens to its move",
    asis: D => Diagrams.make("states", vis(D, "ch04", "states")),
    opts: [
      ["A reference card: every state with its move, two columns, anger marked as the costliest", D => {
        const st = vis(D, "ch04", "states").states, g = plate("Eight states and their moves", 640, 440);
        head(g, "Know it by name", "the state · the move");
        st.forEach((x, k) => {
          const col = k % 2, r = Math.floor(k / 2), xx = 40 + col * 290, y = 112 + r * 78;
          tx(g, xx, y, x.name, { s: 15, w: 700, c: x.name === "Anger" ? RED : INK });
          wrap(x.move, 34).slice(0, 2).forEach((l, i) => tx(g, xx, y + 20 + i * 18, l, { f: "serif", i: 1, s: 15, c: MID }));
        });
        return g;
      }],
      ["A ring of names around the one instruction: name it, then the move", D => {
        const st = vis(D, "ch04", "states").states, g = plate("Eight states around one question");
        const cx = 320, cy = 210;
        s("circle", { cx, cy, r: 70, fill: INK }, g);
        tx(g, cx, cy - 6, "Name it.", { f: "serif", s: 26, c: BG, a: "middle" }); tx(g, cx, cy + 22, "Then the move.", { f: "serif", i: 1, s: 16, c: BG, a: "middle" });
        st.forEach((x, k) => {
          const a = -Math.PI / 2 + k * Math.PI / 4, px = cx + Math.cos(a) * 150, py = cy + Math.sin(a) * 130;
          ln(g, cx + Math.cos(a) * 72, cy + Math.sin(a) * 72, cx + Math.cos(a) * 112, cy + Math.sin(a) * 100, BAND, 2);
          tx(g, px, py + 7, x.name, { f: "serif", s: 21, c: x.name === "Anger" ? RED : INK, a: Math.abs(Math.cos(a)) < .2 ? "middle" : Math.cos(a) > 0 ? "start" : "end" });
        });
        return g;
      }],
      ["Eight cards in a grid: the name large, the move under it in small italic, all showing", D => {
        const st = vis(D, "ch04", "states").states, g = plate("Eight cards with name and move", 640, 420);
        st.forEach((x, k) => {
          const col = k % 4, r = Math.floor(k / 4), xx = 24 + col * 150, y = 30 + r * 190;
          rect(g, xx, y, 140, 176, x.name === "Anger" ? RED : BAND);
          tx(g, xx + 12, y + 36, x.name, { f: "serif", s: 22, c: x.name === "Anger" ? "#fff" : INK });
          wrap(x.move, 17).slice(0, 5).forEach((l, i) => tx(g, xx + 12, y + 70 + i * 19, l, { f: "serif", i: 1, s: 14, c: x.name === "Anger" ? "#fff" : MID }));
        });
        return g;
      }],
      ["Feeling to move, one line each: the name on the left, an arrow, the move on the right", D => {
        const st = vis(D, "ch04", "states").states, g = plate("Each state with an arrow to its move", 640, 520);
        head(g, "Know it by name", "feeling → move");
        st.forEach((x, k) => {
          const y = 116 + k * 50;
          tx(g, 150, y, x.name, { s: 15, w: 700, c: x.name === "Anger" ? RED : INK, a: "end" });
          arrow(g, 162, y - 5, 196, y - 5, MID, 1.4);
          wrap(x.move, 48).forEach((l, i) => tx(g, 206, y + i * 18, l, { f: "serif", s: 15 }));
        });
        return g;
      }],
    ],
  });
})();

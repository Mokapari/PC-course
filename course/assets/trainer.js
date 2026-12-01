// Chart trainer: short, scored, repeatable drills on the book's own checks.
// The drill list, rules, hints and question banks come from
// content/drills.json (built from the books, every quote asserted). This
// file holds the generators: formulas from the Workbook, Appendix B, with
// placeholder prices (Stock XYZ, Option XYZ), never real trades. Chart
// drills draw a fresh checked chart each question (chartgen.js, chartbook.js).
//
// Drills sit in five categories (Av, 3 Nov): position sizing, charting,
// risk management, Battlelines / Battlezones, trade filter. The app adds
// Glossary / Terms and Trading math as sections. No question repeats inside a round.
//
// Scoring: accuracy gate, then speed. A round passes at 80% or better.
// Only a passed round records a time, and the personal best is the fastest
// passed round. Progress is cumulative: rounds, answers and correct answers
// only ever count up. No streaks.

const Trainer = (() => {
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const between = (a, b, dp = 2) => +(a + Math.random() * (b - a)).toFixed(dp);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = a => [...new Map(a.map(x => [String(x), x])).values()];
  const money = n => "$" + n.toFixed(2);
  const dollars = n => "$" + Math.round(n).toLocaleString();
  const pct = (n, dp = 1) => n.toFixed(dp) + "%";
  const r2 = n => Math.round(n * 100) / 100;
  // "an 8%", "a 25%": the article for a number read aloud (audit, 18 Nov).
  const an = n => /^(8|11|18|80|8\d)(\D|$)/.test(String(n)) && !/^8\d\d/.test(String(n)) ? "an" : "a";
  // Insider info for the math (audit, 18 Nov): the formula, then a way to do it
  // in your head with this question's numbers, never the answer itself.
  const onePct = v => money(v / 100);
  // Seconds to one place, minutes and seconds from 60 (Av, 6 Nov).
  const secs = ms => ms < 6e4 ? (ms / 1000).toFixed(1) + " s" : Math.floor(ms / 6e4) + ":" + String(Math.round(ms % 6e4 / 1000) % 60).padStart(2, "0");
  // Colours resolve where the drawing sits, so the cream chart plate restyles them.
  const cssv = k => `var(${k})`;
  const GATE = .8;
  // The answer plus up to three distinct wrong ones, shuffled.
  // gap: numbers stay at least this far apart, so a worked estimate can tell
  // them apart (Av, 6 Nov: 43% beside 44% is only a guess). Short of options,
  // it steps out from the answer by the gap.
  const opts = (answer, wrong, n = 4, gap = 0) => {
    const out = [], fits = x => [answer, ...out].every(y => Math.abs(y - x) >= gap && String(y) !== String(x));
    shuffle(uniq(wrong)).forEach(x => { if (out.length < n - 1 && (gap ? fits(x) : String(x) !== String(answer))) out.push(x); });
    const dp = Number.isInteger(answer) ? 0 : 2;
    for (let k = 1; gap && out.length < n - 1 && k < 12; k++) [answer + k * gap * 1.3, answer - k * gap * 1.3].map(x => +x.toFixed(dp)).forEach(x => { if (x > 0 && out.length < n - 1 && fits(x)) out.push(x); });
    return shuffle([answer, ...out]);
  };

  // ---------------------------------------------------------------- book data
  // The Loss Recovery and R-Value tables in WB Appendix B are the formulas
  // below, rounded to a whole percent; the generators use the formulas.
  let DRILLS = [], CATS = [];
  const ready = fetch("content/drills.json").then(r => r.json())
    .then(dr => { CATS = dr.categories; DRILLS = dr.drills; DRILLS.forEach(d => { d.make = d.kind === "bank" ? null : GEN[d.id]; }); });

  // ---------------------------------------------------------------- chart helpers
  const swings = (ohlc, which, k = 2) => ohlc.map((c, i) => i).filter(i => i >= k && i < ohlc.length - k && [...Array(2 * k + 1).keys()].map(j => i - k + j).every(j => j === i || (which === "high" ? ohlc[j][1] < ohlc[i][1] : ohlc[j][2] > ohlc[i][2])));
  function indexAt(chart, evt) {
    const pt = chart.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
    const p = pt.matrixTransform(chart.svg.getScreenCTM().inverse());
    const sx = chart.x(1) - chart.x(0);
    return Math.max(0, Math.min(chart.n - 1, Math.round((p.x - chart.x(0)) / sx)));
  }

  // ---------------------------------------------------------------- generators
  // Each returns { key, prompt, options, answer, fmt?, explain, render? }.
  // key identifies the question so a round never asks it twice.
  const GEN = {
    // Any whole loss from 5% to 80%, by the Appendix B formula, rounded to a whole
    // percent as the Appendix B table rounds it. Asked as a percentage, or as
    // a model portfolio that has fallen.
    recovery() {
      const loss = 5 + Math.floor(Math.random() * 76), gain = Math.round(loss / (100 - loss) * 100), gap = Math.max(5, Math.round(gain * .15));
      const wrong = [loss, Math.round(gain * .8), Math.round(gain * 1.25), Math.round(loss * 1.5), gain + 10, gain - 10].filter(x => x > 0);
      const explain = `${loss} / (100 - ${loss}) x 100 = ${gain}%. ${an(loss) === "an" ? "An" : "A"} ${loss}% loss needs ${an(gain)} ${gain}% gain.`;
      const hint = `Divide the loss by what is left: ${loss} out of ${100 - loss}. The Workbook's table to steer by: 20% needs 25%, 25% needs 33%, 30% needs 43%, 40% needs 67%, 50% needs 100%, 60% needs 150%, 75% needs 300%.`;
      if (Math.random() < .35) {
        const a = pick([10000, 15000, 20000, 25000, 40000, 50000, 75000, 100000]), b = a * (1 - loss / 100);
        return { key: "d" + loss, prompt: `Your ${dollars(a)} model portfolio is down to ${dollars(b)}. What gain gets it back to ${dollars(a)}?`,
          options: opts(gain, wrong, 4, gap), answer: gain, fmt: x => x + "%", hint: `First the loss: ${dollars(a - b)} of ${dollars(a)}. ` + hint, explain: `${dollars(a)} to ${dollars(b)} is ${an(loss)} ${loss}% loss. ` + explain + (typeof Hours === "undefined" ? "" : Hours.note(a - b).replace("That is", "The loss is")), pre: () => Diagrams.drill.recovery(loss, null), fig: () => Diagrams.drill.recovery(loss, gain) };
      }
      return { key: loss, prompt: `You lose ${loss}% on a trade. What gain do you need just to get back to even?`,
        options: opts(gain, wrong, 4, gap), answer: gain, fmt: x => x + "%", hint, explain, pre: () => Diagrams.drill.recovery(loss, null), fig: () => Diagrams.drill.recovery(loss, gain) };
    },
    gamble() {
      const mask = Math.random() < .4 ? 7 : pick([0, 1, 2, 3, 4, 5, 6]);
      const e = between(20, 90), stop = r2(e * .98), tgt = r2(e * 1.06), days = pick([5, 7, 10, 14]);
      const parts = [["Stop", money(stop)], ["Target", money(tgt)], ["Timeframe", days + " days"]];
      const missing = parts.filter((_, k) => !(mask >> k & 1)).map(p => p[0].toLowerCase());
      return { key: mask, prompt: `Stock XYZ at ${money(e)}. ` + parts.map(([k, v], i) => `${k}: ${mask >> i & 1 ? v : "not set"}.`).join(" ") + " Trading or gambling?",
        options: ["Trading", "Gambling"], answer: mask === 7 ? "Trading" : "Gambling",
        explain: mask === 7 ? "Stop, target and timeframe are all known before entry. That is a trade." : `No ${missing.join(", no ")}. Without all three it is gambling.` };
    },
    double() {
      const n = 2 + Math.floor(Math.random() * 29);
      return { key: n, prompt: `Your thesis says the move takes ${n} days. What timeframe do you plan for?`,
        options: opts(2 * n, [n, Math.round(1.5 * n), 3 * n]), answer: 2 * n, fmt: x => x + " days", explain: `${n} days, doubled: ${2 * n} days.`, pre: () => Diagrams.drill.double(n, true), fig: () => Diagrams.drill.double(n) };
    },
    rvalue() {
      const entry = pick([1.5, 1.8, 2, 2.2, 2.5, 2.8, 3, 3.5, 4, 4.5, 5]), loss = +(entry * pick([.15, .2, .25])).toFixed(2), r = pick([1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.5]);
      const target = +(entry + loss * r).toFixed(2), stop = +(entry - loss).toFixed(2);
      const R = +((target - entry) / (entry - stop)).toFixed(1);
      const hintR = `Gain: ${money(target)} - ${money(entry)}. Loss: ${money(entry)} - ${money(stop)}. Then gain ÷ loss. Quick check: how many times does the loss fit into the gain?`;
      return { key: [entry, loss, r].join("/"), hint: hintR, prompt: `Option XYZ: entry ${money(entry)}. Estimated value at target ${money(target)}. Estimated value at stop ${money(stop)}. What is the R-Value?`,
        options: opts(R, [R - 1, R - .5, R + .5, R + 1, R + 1.5].map(x => +x.toFixed(1)).filter(x => x > 0), 4, .5), answer: R, fmt: x => x.toFixed(1),
        explain: `Gain ${money(target)} - ${money(entry)} = ${money(target - entry)}. Loss ${money(entry)} - ${money(stop)} = ${money(entry - stop)}. R = ${R.toFixed(1)}. ${R >= 2 ? "It qualifies." : "Below 2.0: the trade is disqualified."}`, pre: () => Diagrams.drill.ladder(entry, target, stop), fig: () => Diagrams.drill.r(target - entry, entry - stop) };
    },
    // A bare R, or the estimated gain and loss to divide first.
    qualify() {
      if (Math.random() < .5) {
        const R = between(1.2, 3.6, 2);
        return { key: R, prompt: `You work out the R-Value on a trade and get ${R.toFixed(2)}. The minimum is 2.0. Does the trade qualify?`, options: ["Qualifies", "No trade"], answer: R >= 2 ? "Qualifies" : "No trade",
          explain: R >= 2 ? `${R.toFixed(2)} clears the 2.0 minimum.` : `${R.toFixed(2)} is below 2.0.`, fig: () => Diagrams.drill.r(R, 1) };
      }
      const loss = pick([.3, .4, .45, .5, .6, .75, .8]), gain = r2(loss * pick([1.4, 1.6, 1.8, 1.9, 2, 2.2, 2.5, 3])), R = gain / loss;
      return { key: [gain, loss].join("/"), hint: `Double the loss: 2 x ${money(loss)} = ${money(2 * loss)}. A gain at or above that clears 2.0.`, prompt: `Option XYZ. If price reaches your target, you estimate a gain of ${money(gain)}. If it hits your stop, you estimate a loss of ${money(loss)}. Does the R-Value clear the 2.0 minimum?`,
        options: ["Qualifies", "No trade"], answer: R >= 2 ? "Qualifies" : "No trade",
        explain: `${money(gain)} / ${money(loss)} = ${R.toFixed(2)}. ${R >= 2 ? "It clears the 2.0 minimum." : "Below 2.0: no trade."}`, fig: () => Diagrams.drill.r(gain, loss) };
    },
    // The Appendix B formula for any R from 0.5 to 4.0 (the table stops at 2.5).
    breakeven() {
      const R = pick([.5, .8, 1, 1.2, 1.5, 1.8, 2, 2.2, 2.5, 2.8, 3, 3.5, 4]), w = Math.round(100 / (1 + R));
      return { key: R, hint: `1 ÷ (1 + ${R.toFixed(1)}) = 1 ÷ ${(1 + R).toFixed(1)}. The Workbook's table: R 0.5 needs 67%, 1.0 needs 50%, 1.5 needs 40%, 2.0 needs 33%, 2.5 needs 29%. A higher R needs fewer wins.`, prompt: `Every winner makes ${R.toFixed(1)} times what every loser costs: an R-Value of ${R.toFixed(1)}. Out of 100 trades, what percent have to win for you to break even?`,
        options: opts(w, [67, 56, 50, 45, 40, 36, 33, 29, 26, 25, 22, 20, Math.round(100 / R)].filter(x => x <= 100), 4, 6), answer: w, fmt: x => x + "%", explain: `1 / (1 + ${R.toFixed(1)}) = ${w}%. Only R goes in the formula: it assumes every winner and every loser come in as planned. Win ${w} of 100 and the winners pay for the losers.`, fig: () => Diagrams.drill.breakeven(R, w) };
    },
    extreme() {
      for (let tries = 0; tries < 80; tries++) {
        const d = PCBook.fresh(["discovery", "uptrend", "downtrend", "battlezone"], 30), which = pick(["high", "low"]);
        const vals = d.ohlc.map(c => which === "high" ? c[1] : c[2]);
        const best = which === "high" ? Math.max(...vals) : Math.min(...vals), at = vals.indexOf(best), low = which === "low";
        // One clear answer (Av, 6 Nov): no other candle reaches near the same price.
        if (vals.some((v, k) => k !== at && Math.abs(v - best) < d.priceStep * .12)) continue;
        const here = [{ t: "level", p: best, from: at }, PCBook.mark(d, at, best, "here", low, true)];
        if (!PCBook.clean(d, here)) continue;
        return { key: [d.seed, which].join("/"),
          prompt: which === "high" ? "Tap the candle where price stopped going up: the highest high in view." : "Tap the candle where price stopped going down: the lowest low in view.",
          explain: `The ${which === "high" ? "highest high" : "lowest low"} in view is ${money(best)}. ${which === "high" ? "Above it" : "Below it"} there is no data: price discovery ended there.`,
          render(host, answer) {
            const box = h("div", { class: "tr-chart tappable" }); host.append(box);
            const c = PCBook.plate(box, d); let done = false;
            const band = s("rect", { y: 0, height: c.Y1, width: c.sx, fill: "#111", "fill-opacity": .07, class: "hover-band" });
            c.svg.insertBefore(band, c.svg.querySelector(".candles"));
            c.svg.addEventListener("mousemove", e => { if (!done) band.setAttribute("x", c.x(indexAt(c, e)) - c.sx / 2); });
            c.svg.addEventListener("click", e => {
              if (done) return; done = true;
              const i = indexAt(c, e), ok = Math.abs(vals[i] - best) <= d.priceStep * .05;
              box.replaceChildren(); box.classList.remove("tappable");
              PCBook.plate(box, d, ok ? here : [...here, PCBook.mark(d, i, vals[i], "you", low)]);
              answer(ok);
            });
          } };
      }
    },
    swings(round) {
      for (let tries = 0; tries < 60; tries++) {
        const d = PCBook.fresh(["uptrend", "downtrend", "discovery", "ups"], 36), which = pick(["high", "low"]);
        const sw = swings(d.ohlc, which); if (sw.length < 2) continue;
        const a = pick(sw.slice(0, -1)), b = sw[sw.indexOf(a) + 1];
        if (b - a < 4) continue;
        const va = which === "high" ? d.ohlc[a][1] : d.ohlc[a][2], vb = which === "high" ? d.ohlc[b][1] : d.ohlc[b][2];
        if (Math.abs(va - vb) < (d.priceStep * .15)) continue;
        const key = [d.seed, a, b].join("/"), ann = [[a, va, "A"], [b, vb, "B"]].map(([i, p, l]) => PCBook.mark(d, i, p, l, which === "low"));
        if (round.keys.has(key) || !PCBook.clean(d, ann)) continue;
        const word = which, correct = (vb < va ? "Lower " : "Higher ") + word;
        return { key, prompt: `Compare swing ${word} A with swing ${word} B. What is B?`,
          options: [`Higher ${word}`, `Lower ${word}`], answer: correct, explain: `A ${money(va)}, B ${money(vb)}. B is a ${correct.toLowerCase()}.`,
          before(host) { const box = h("div", { class: "tr-chart" }); host.append(box); PCBook.plate(box, d, ann); } };
      }
    },
    // A level tested, then today's candle: a close beyond it, or a poke.
    // The generator builds the upward case; the mirror gives the downward one.
    confirm() {
      for (let tries = 0; tries < 30; tries++) {
        const dir = pick(["up", "down"]), closes = Math.random() < .5, full = PCGen.build(closes ? "breakout" : "poke", Math.random());
        let d = PCBook.tail(full, 34), level = full.marks.level;
        if (d.ohlc.slice(0, -1).some(c => c[1] > level + .011)) continue;   // nothing before today may have passed the level
        if (dir === "down") { d = PCBook.mirror(d); level = d.flip(level); }
        const last = d.ohlc.length - 1, ann = [{ t: "level", p: level }, PCBook.mark(d, last, dir === "up" ? d.ohlc[last][1] : d.ohlc[last][2], "today", dir === "down")];
        if (!PCBook.clean(d, ann)) continue;
        return { key: [d.seed, dir].join("/"), prompt: dir === "up" ? "Price pushed up into the level today. Is the break confirmed?" : "Price pushed down into the level today. Is the break confirmed?",
          options: ["Confirmed", "Not confirmed"], answer: closes ? "Confirmed" : "Not confirmed",
          explain: closes ? "The daily close is beyond the level. Confirmed." : "The wick went through, the close did not. An intraday poke is not a confirmation.",
          before(host) { const box = h("div", { class: "tr-chart" }); host.append(box); PCBook.plate(box, d, ann); } };
      }
    },
    // Long, the Speedbump above; short, below (HB Ch 5: within 4% of your entry, either way).
    speedbump() {
      const e = between(20, 140), near = Math.random() < .5, p = near ? between(1.2, 3.4, 1) : between(4.8, 9, 1), long = Math.random() < .6;
      const what = pick(["50DMA", "200DMA", "POC"]), m = r2(e * (1 + (long ? 1 : -1) * p / 100)), real = Math.abs(m - e) / e * 100;
      return { key: e + "/" + long, prompt: `${long ? "Long" : "Short"}. Entry ${money(e)}. The ${what} sits ${long ? "above" : "below"} at ${money(m)}. Trade or no trade?`,
        options: ["Trade", "No trade"], answer: real < 4 ? "No trade" : "Trade",
        hint: `4% of the entry: 1% is about ${onePct(e)}, so 4% is about ${money(e * .04)}. Is the ${what} further away than that?`,
        explain: `(${long ? money(m) + " - " + money(e) : money(e) + " - " + money(m)}) / ${money(e)} x 100 = ${pct(real)}. ${real < 4 ? "Inside 4%: no trade." : "More than 4% of open road."}` };
    },
    spread() {
      const under = Math.random() < .5, wide = Math.random() < .5;
      let bid, ask;
      if (under) { const mid = between(.4, .92); const sp = wide ? between(.18, .3) : between(.03, .08); bid = r2(mid - sp / 2); ask = r2(bid + sp); }
      else { const mid = between(1.5, 6); const sp = mid * (wide ? between(.13, .2, 3) : between(.03, .07, 3)); bid = r2(mid - sp / 2); ask = r2(bid + sp); }
      const mid = (bid + ask) / 2, sp = r2(ask - bid), bad = mid < 1 ? sp > .15 : sp / mid > .1;
      const hintS = mid < 1 ? `Spread: ask minus bid. The option is under a dollar, so compare the spread with $0.10 to $0.15.` : `Spread: ask minus bid. The option is over a dollar, so compare the spread with 10% of the price: about ${money(mid / 10)} here.`;
      return { key: [bid, ask].join("/"), hint: hintS, prompt: `Option XYZ. Bid ${money(bid)}, ask ${money(ask)}. Trade or no trade?`,
        options: ["Trade", "No trade"], answer: bad ? "No trade" : "Trade",
        explain: mid < 1 ? `Spread ${money(sp)} on a contract under a dollar. ${bad ? "Over $0.15: no trade." : "Under $0.10: fine."}` : `Spread ${money(sp)} is ${pct(sp / mid * 100)} of ${money(mid)}. ${bad ? "Over 10%: no trade." : "Under 10%: fine."}` };
    },
    onesd() {
      const S = pick([40, 45, 50, 60, 75, 80, 90, 120]), iv = pick([.25, .3, .35, .4, .45, .5]), dte = pick([30, 45, 60]);
      const v = r2(S * iv * Math.sqrt(dte / 365));
      const root = { 30: "0.2867", 45: "0.3511", 60: "0.4054" }[dte];
      return { key: [S, iv, dte].join("/"), hint: `sqrt(${dte} / 365) = ${root}${dte === 60 ? "" : " (the Workbook's own figure)"}. So: ${money(S)} x ${iv.toFixed(2)} x ${root}. Do ${money(S)} x ${iv.toFixed(2)} first.`, prompt: `Stock XYZ at ${money(S)}. IV ${iv.toFixed(2)}. ${dte} days to expiration. What is the 1SD move?`,
        options: opts(v, [r2(S * iv * dte / 365), r2(S * iv), r2(v * 1.5), r2(v / 2)], 4, r2(v * .15)), answer: v, fmt: money,
        explain: `${money(S)} x ${iv.toFixed(2)} x sqrt(${dte} / 365) = ${money(v)}.` };
    },
    maxsize() {
      const a = 10000 + 500 * Math.floor(Math.random() * 21); // HB Ch 8: a model portfolio of $10,000 to $20,000
      return { key: a, hint: `4% is 1% four times. 1% of ${dollars(a)} is ${dollars(a / 100)}.`, prompt: `Model portfolio ${dollars(a)}. What is the most one Core trade can cost?`,
        options: opts(a * .04, [a * .01, a * .02, a * .05, a * .1]), answer: a * .04, fmt: dollars, explain: `${dollars(a)} x 4% = ${dollars(a * .04)}.` };
    },
    stopfloor() {
      const long = Math.random() < .5, e = between(10, 150), v = r2(e * (long ? .97 : 1.03));
      return { key: e, hint: `3% of the entry: 1% is about ${onePct(e)}, three times that is about ${money(e * .03)}. ${long ? "Take it off the entry." : "Add it to the entry."}`, prompt: `${long ? "Long" : "Short"}. Entry ${money(e)}. What is the stop ${long ? "floor" : "ceiling"}?`,
        options: opts(v, long ? [r2(e * .98), r2(e * .96), r2(e * .975), r2(e * 1.03)] : [r2(e * 1.02), r2(e * 1.04), r2(e * 1.025), r2(e * .97)]), answer: v, fmt: money,
        explain: `${money(e)} x ${long ? "0.97" : "1.03"} = ${money(v)}. Any stop ${long ? "below" : "above"} it is disqualified.` };
    },
    move4() {
      const pair = Math.random() < .5, e = between(15, 120), ok = Math.random() < .5;
      let p = ok ? between(4.4, 7.5, 1) : between(1.8, 3.6, 1);
      const t = r2(e * (1 + p / 100)); p = (t - e) / e * 100;
      const [a, b] = pair ? ["1Up", "2Up"] : ["Entry", "1Up target"];
      return { key: e, hint: `The distance: ${money(t)} - ${money(e)}. 4% of ${money(e)}: 1% is about ${onePct(e)}, so 4% is about ${money(e * .04)}. Is the distance at least that?`, prompt: `${a} at ${money(e)}, ${b} at ${money(t)}. Does it clear 4%?`, options: ["Clears 4%", "Below 4%"], answer: p >= 4 ? "Clears 4%" : "Below 4%",
        explain: `(${money(t)} - ${money(e)}) / ${money(e)} x 100 = ${pct(p)}. ${p >= 4 ? "It clears." : "Below 4% disqualifies the trade."}` };
    },
    possize() {
      const stopChoice = pick([1, 2, 3]), r = pick([2.1, 2.3, 2.4, 2.6, 2.8, 3.1]);
      // Losses under 20% with another deduction are left out: the add-back there is discretionary.
      const reduced = stopChoice > 1 || r < 2.5, loss = reduced ? pick([21, 22, 23, 24]) : pick([16, 18, 21, 22, 23, 24]);
      const steps = [stopChoice === 2 && "2nd Stop Choice: -1%", stopChoice === 3 && "3rd Stop Choice: -2%", loss >= 20 && "Absolute Loss in the 20-25% band: -1%", r < 2.5 && "R-Value below 2.5: -1%"].filter(Boolean);
      const size = Math.max(0, 4 - (stopChoice - 1) - (loss >= 20 ? 1 : 0) - (r < 2.5 ? 1 : 0));
      return { key: [stopChoice, r, loss].join("/"), prompt: `Core trade. ${["1st", "2nd", "3rd"][stopChoice - 1]} Stop Choice. Projected Absolute Loss ${loss}%. R-Value ${r.toFixed(1)}. Final size?`,
        options: [0, 1, 2, 3, 4], answer: size, fmt: x => x + "%",
        explain: `Start 4%. ${steps.length ? steps.join(". ") + "." : "No deductions."} Final size ${size}%.${size === 0 ? " Zero: no trade." : ""}` };
    },
    // WB Appendix B (owner, 18 Oct: follow the Workbook over HB Ch 15): round
    // to the nearest even number, never through the 4% ceiling.
    contracts() {
      for (let t = 0; t < 200; t++) {
        const a = pick([10000, 15000, 20000, 25000, 30000, 35000, 40000, 50000]), sz = pick([2, 3, 4]);
        const prem = pick([.85, 1.1, 1.25, 1.4, 1.6, 1.85, 2.05, 2.3, 2.6, 2.9, 3.2, 3.5, 4.1, 4.6]);
        const raw = a * sz / 100 / (prem * 100), cap = a * .04, near = Math.round(raw / 2) * 2;
        const n = near * prem * 100 > cap ? near - 2 : near;
        if (n < 2 || Number.isInteger(raw)) continue;
        return { key: [a, sz, prem].join("/"), hint: `Dollars for the trade: ${dollars(a)} x ${sz}%. One contract costs ${money(prem)} x 100. Divide, go to the nearest even number, then check it costs no more than 4% of ${dollars(a)} (${dollars(cap)}). If it does, the even number below.`, prompt: `Allocation ${dollars(a)}. Size ${sz}%. Option premium ${money(prem)}. How many contracts?`,
          options: opts(n, [Math.floor(raw), Math.ceil(raw), n + 2, n - 2, near, n + 4, n - 4, n * 2].filter(x => x > 0)), answer: n,
          explain: `${dollars(a)} x ${sz}% = ${dollars(a * sz / 100)}. ${money(prem)} x 100 = ${dollars(prem * 100)} per contract. ${raw.toFixed(2)} contracts. ` +
            (n === near ? `Nearest even number: ${n}, costing ${dollars(n * prem * 100)}, inside the 4% ceiling (${dollars(cap)}).`
                        : `Nearest even number ${near} would cost ${dollars(near * prem * 100)}, through the 4% ceiling (${dollars(cap)}). ${n} contracts.`) };
      }
    },
    rounding() {
      const long = Math.random() < .5, cents = Math.round(between(12, 95) * 100);
      const v = long ? (Math.floor((cents - 9) / 10) * 10 + 9) / 100 : (Math.ceil((cents - 1) / 10) * 10 + 1) / 100;
      const c = cents / 100;
      return { key: cents + "/" + long, prompt: `${long ? "Long" : "Short"}. Candidate stop ${money(c)}. Rounded stop?`,
        options: opts(v, [c, long ? r2(v + .1) : r2(v - .1), long ? (Math.ceil((cents - 1) / 10) * 10 + 1) / 100 : (Math.floor((cents - 9) / 10) * 10 + 9) / 100, Math.round(c * 10) / 10]), answer: v, fmt: money,
        hint: long ? "Long: down to the next price ending in 9 cents. Count down from the candidate until the cents end in 9. A price already ending in 9 stays." : "Short: up to the next price ending in 1 cent. Count up from the candidate until the cents end in 1. A price already ending in 1 stays.",
        explain: `${long ? "Long: round down to the next price ending in 9 cents" : "Short: round up to the next price ending in 1 cent"}. ` + (v === c ? `${money(c)} already ends in ${long ? 9 : 1}, so it stays ${money(v)}.` : `${money(c)} becomes ${money(v)}.`) };
    },
    // Sometimes with the stop already in place (audit, 18 Nov): WB Appendix B,
    // "The trailing stop only moves in the direction of the trade. It does not move backward."
    trailing() {
      const long = Math.random() < .5, lo = between(20, 120), hi = r2(lo * (1 + between(.01, .04, 3)));
      const calc = long ? r2(lo - .01) : r2(hi + .01);
      const withStop = Math.random() < .4, back = withStop && Math.random() < .5;
      // The stop in place: behind the new level (it moves up to it), or already past it (it holds).
      const cur = !withStop ? null : long ? r2(back ? calc + between(.15, .6) : calc - between(.15, .6)) : r2(back ? calc - between(.15, .6) : calc + between(.15, .6));
      const v = back ? cur : calc;
      const curLine = withStop ? ` Your stop now: ${money(cur)}.` : "";
      return { key: lo + "/" + cur, prompt: `${long ? "Long" : "Short"} trade. Yesterday's candle: high ${money(hi)}, low ${money(lo)}.${curLine} New trailing stop?`,
        options: opts(v, [long ? lo : hi, r2(calc + .01), r2(calc - .01), long ? r2(hi - .01) : r2(lo + .01), calc, cur].filter(x => x != null)), answer: v, fmt: money,
        hint: (long ? "Long: the prior day's low, less $0.01." : "Short: the prior day's high, plus $0.01.") + " The stop only moves in the direction of the trade, never back.",
        // HB Ch 14, Trailing Stops (hb.txt): the never-widen rule, for the items with a stop in place.
        rule: withStop ? "Put another way: you never \u201cwiden\u201d your stop; it only moves in the direction of your trade thesis. Even if a subsequent day\u2019s low is lower than the previous day\u2019s low, you do not change your stop." : undefined,
        explain: (long ? `Prior day's low ${money(lo)} minus $0.01 = ${money(calc)}. The high is not used on a long trade.` : `Prior day's high ${money(hi)} plus $0.01 = ${money(calc)}. The low is not used on a short trade.`)
          + (!withStop ? "" : back ? ` That is ${long ? "below" : "above"} your stop at ${money(cur)}, and the stop never moves back: it stays at ${money(cur)}.` : ` It moves up from ${money(cur)} to ${money(calc)}.`.replace("moves up", long ? "moves up" : "moves down")) };
    },
    absloss() {
      for (let t = 0; t < 30; t++) {
        const e = pick([1.5, 2, 2.4, 2.5, 3, 3.2, 4, 4.5, 5]), atStop = r2(e * (1 - between(.12, .33, 3))), l = (e - atStop) / e * 100;
        if (Math.abs(l - 25) < .6 || Math.abs(l - 20) < .6) continue;   // no answer on a band edge
        const v = +l.toFixed(1);
        return { key: [e, atStop].join("/"), prompt: `Option entry ${money(e)}. Estimated option price at the stop ${money(atStop)}. Projected Absolute Loss?`,
          options: opts(v, [+(v - 6).toFixed(1), +(v + 6).toFixed(1), +(atStop / e * 100).toFixed(1), +(v + 12).toFixed(1)].filter(x => x > 0), 4, 5), answer: v, fmt: x => pct(x),
          hint: `Loss in dollars: ${money(e)} - ${money(atStop)}. As a share of ${money(e)}: 10% is ${money(e / 10)}, 25% is ${money(e / 4)}.`,
          explain: `(${money(e)} - ${money(atStop)}) / ${money(e)} x 100 = ${pct(l)}. ${l > 25 ? "Above 25%: adjust the stop before entry." : l >= 20 ? "Inside the 25% ceiling, but in the 20-25% band: it costs 1% of position size." : "Inside the 25% ceiling, and under 20%: no size deduction."}` };
      }
    },
    scaling() {
      const n = pick([4, 8, 12, 16, 20, 24]), ask = pick(["first", "second", "runner"]);
      const first = n / 2, second = n / 4, runner = n - first - second;
      const ans = { first, second, runner }[ask];
      const q = { first: "How many do you sell at the first scale?", second: "How many do you sell at the second scale?", runner: "How many are left as the Runner after the second scale?" }[ask];
      return { key: n + ask, prompt: `You entered ${n} contracts. ${q}`, options: opts(ans, [first, second, runner, n / 2 + 1, n / 4 + 1, n / 4 - 1, n - second, n].filter(x => x > 0)), answer: ans,
        hint: "Half at the first scale. Half of what is left at the second. What remains is the Runner.",
        explain: `First scale: sell ${first} of ${n}, ${n - first} remain. Second scale: sell ${second}, ${runner} ${runner === 1 ? "remains" : "remain"} as the Runner.` };
    },
    trigger() {
      const e = pick([1.5, 2, 2.5, 3, 3.5, 4]), yes = Math.random() < .5, g = yes ? between(30, 40, 0) : between(10, 26, 0), c = r2(e * (1 + g / 100)), real = (c - e) / e * 100;
      return { key: [e, c].join("/"), hint: `Gain in dollars: ${money(c)} - ${money(e)}. 10% of the entry is ${money(e / 10)}: count how many tens fit.`, prompt: `Entry ${money(e)}. The option is at ${money(c)} now. First scale?`, options: ["Scale now", "Not yet"], answer: real >= 30 ? "Scale now" : "Not yet",
        explain: `(${money(c)} - ${money(e)}) / ${money(e)} x 100 = ${pct(real)}. ${real >= 30 ? "Inside the 30-40% window: sell half." : "Under 30%: not yet."}` };
    },
    drawdown() {
      const e = pick([1.5, 2, 2.5, 3, 3.5, 4]), peak = r2(e * between(1.6, 3, 2)), v = r2(e + (peak - e) * .5);
      return { key: [e, peak].join("/"), hint: "The close level sits halfway between the entry and the peak: the profit at the peak, halved, added to the entry.", prompt: `Entry ${money(e)}. The Runner peaked at ${money(peak)}. Where do you close it?`,
        options: opts(v, [r2(peak * .5), r2(peak - e * .5), e, r2(peak * .75), r2(v + e * .25), r2(v - e * .25), peak].filter(x => x > 0), 4, r2(e * .12)), answer: v, fmt: money,
        explain: `${money(e)} + ((${money(peak)} - ${money(e)}) x 0.50) = ${money(v)}.` };
    },
    netrisk() {
      const half = pick([2, 3, 4, 5]), e = pick([1.5, 2, 2.5, 3]), sold = r2(e * between(1.3, 1.4, 2));
      const basis = half * 100 * e, proceeds = half * 100 * sold, v = basis - proceeds;
      const say = x => x < 0 ? `Net credit ${dollars(-x)}` : `${dollars(x)} at risk`;
      return { key: [half, e, sold].join("/"), hint: `What the ${half} still held cost: ${half} x 100 x ${money(e)}. Take off what the ${half} sold brought in: ${half} x 100 x ${money(sold)}. Below zero is a net credit.`, prompt: `${half * 2} contracts at ${money(e)}. First scale: ${half} sold at ${money(sold)}. Net capital at risk on the remaining ${half}?`,
        options: opts(say(v), [say(basis), say(2 * basis), say(2 * basis - proceeds), say(-basis)]), answer: say(v),
        explain: `${half} x 100 x ${money(e)} = ${dollars(basis)} cost basis. Proceeds ${half} x 100 x ${money(sold)} = ${dollars(proceeds)}. ${dollars(basis)} - ${dollars(proceeds)}: ${say(v).toLowerCase()}.` + (typeof Hours === "undefined" ? "" : Hours.note(v)) };
    },
    room() {
      const el = between(30, 120), bl = r2(el - between(.5, 3)), cur = pick([1.5, 1.8, 2.1, 2.4, 2.8, 3.1, 3.6]), v = r2((el - bl) * .8 + cur);
      return { key: el, hint: `The distance: ${money(el)} - ${money(bl)}. 80% of it is the distance less a fifth. Add the option's price now.`, prompt: `Entry Level ${money(el)}. Break Level ${money(bl)}. Option now ${money(cur)}. Projected option price at the Entry Level?`,
        options: opts(v, [r2(el - bl + cur), r2((el - bl) * .5 + cur), cur, r2((el - bl) * .8)], 4, .1), answer: v, fmt: money,
        explain: `((${money(el)} - ${money(bl)}) x 80%) + ${money(cur)} = ${money(v)}.` };
    },
    slippage() {
      const force = Math.random() < .4;
      const loss = force ? pick([18, 21, 22, 24]) : pick([18, 21, 22, 24, 27]), r = force ? pick([2.6, 2.8, 3.0]) : pick([2.2, 2.4, 2.6, 2.8, 3.0]), p = force ? pick([1.2, 1.4, 2.1]) : pick([.8, .95, 1.2, 1.4, 2.1]);
      const fails = [loss >= 25 && "Absolute Loss is not below 25%", r <= 2.5 && "R-Value is not above 2.5", p <= 1 && "Option price is not above $1.00"].filter(Boolean);
      return { key: [loss, r, p].join("/"), prompt: `Projected Absolute Loss ${loss}%. R-Value ${r.toFixed(1)}. Option price ${money(p)}. Add the $0.05?`,
        options: ["Add $0.05", "No slippage"], answer: fails.length ? "No slippage" : "Add $0.05",
        explain: fails.length ? fails.join(". ") + ". One failed condition is enough." : "All three conditions are met. Add $0.05 to the maximum fill." };
    },
    gapday() {
      const g = pick([-1, 1]) * (Math.random() < .5 ? between(1.1, 2.2, 1) : between(.2, .8, 1));
      return { key: g, prompt: `Before the bell the index is gapping ${g > 0 ? "up" : "down"} ${Math.abs(g).toFixed(1)}%. New trades today?`,
        options: ["Run the list", "No new trades"], answer: Math.abs(g) >= 1 ? "No new trades" : "Run the list",
        explain: Math.abs(g) >= 1 ? `${Math.abs(g).toFixed(1)}% is 1% or more. No new trades.` : `${Math.abs(g).toFixed(1)}% is under 1%. Run the list.` };
    },
    prescreen() {
      const fail = Math.random() < .6 ? pick(["price", "volume", "options", "earnings", "adr"]) : null;
      const price = fail === "price" ? between(4, 9.6) : between(12, 140), vol = fail === "volume" ? between(.2, .8, 1) : between(1.3, 9, 1);
      const earn = fail === "earnings" ? pick([2, 3, 5, 6, 7]) : pick([12, 18, 25, 40]);
      const facts = [money(price), vol.toFixed(1) + "M shares a day", fail === "options" ? "no options listed" : "optionable", `earnings in ${earn} days`, fail === "adr" ? "a gap-heavy ADR" : "not an ADR"];
      const why = { price: "Price is not above $10.", volume: "Under a million shares a day.", options: "Not optionable.", earnings: `Earnings in ${earn} days is within eight.`, adr: "A gap-heavy ADR." }[fail];
      return { key: facts.join("|"), prompt: "Stock XYZ: " + facts.join(" · ") + ". Passes the pre-screens?", options: ["Passes", "Fails"], answer: fail ? "Fails" : "Passes",
        explain: fail ? why : "All five pre-screens pass. Open the chart." };
    },
  };

  // What this student has seen lately, per drill, oldest first. A new round
  // asks what they have not seen first, so practising longer means new
  // questions until the pool runs out, then the ones seen longest ago.
  const SEEN = 60;
  const seen = d => Store.get("trainer-seen", d.id, []);
  const markSeen = (d, k) => { const l = seen(d).filter(x => x !== k); l.push(k); Store.set("trainer-seen", d.id, l.slice(-Math.max(SEEN, d.items ? d.items.length - 1 : 0))); };

  // Bank drills: unseen items first, in a fresh random order, never repeated.
  function bankQueue(d) {
    const old = seen(d), at = k => old.indexOf(String(k));
    const order = shuffle(d.items.map((it, k) => k)).sort((x, y) => at(x) - at(y));
    return order.slice(0, d.count).map(k => { const it = d.items[k]; return { key: k, prompt: it.prompt, options: optionsFor(it), answer: it.answer, explain: "Answer: " + [].concat(it.answer).join(", ") + ".", rule: it.rule }; });
  }
  // Up to four options. A two-blank item keeps both answers in the set.
  function optionsFor(it) {
    if (it.options.length <= 4) return shuffle(it.options);
    if (!Array.isArray(it.answer)) return opts(it.answer, it.options);
    const rest = shuffle(it.options.filter(o => !it.answer.includes(o))).slice(0, 4 - it.answer.length);
    return shuffle([...it.answer, ...rest]);
  }

  // Shared with the lesson (Practice and the chapter test): a pool drawn
  // unseen first, under its own key, and fresh generated items.
  // Each question once (Av, 1 Nov): one record across the whole course,
  // keyed by the question's wording, so a question met in a chapter test is
  // not served again in the warm-up or the module test while unseen ones remain.
  // Unseen first, then the longest ago.
  const qkey = it => String(it.prompt || JSON.stringify(it)).toLowerCase().replace(/[^a-z0-9]/g, "");
  function draw(key, items, n) {
    const seen = Store.get("trainer-seen", "q", {}), at = k => seen[qkey(items[k])] || 0;
    const order = shuffle(items.map((it, k) => k)).sort((x, y) => at(x) - at(y)).slice(0, n);
    let t = Store.get("trainer-seen", "t", 0);
    order.forEach(k => { seen[qkey(items[k])] = ++t; });
    Store.set("trainer-seen", "q", seen); Store.set("trainer-seen", "t", t);
    return order.map(k => items[k]);
  }
  // No Workbook exercise repeated (course rule; Av, 3 Nov). Each entry is a
  // worked example or exercise in the Workbook a generator could land on:
  // a question whose prompt holds every string in a list is drawn again.
  // Sources are wb.txt lines (reference/books/text/wb.txt).
  const WB_SEEN = {
    move4: [["$50.00", "$52.00"], ["$45.00", "$46.50"], ["$62.00", "$64.80"], // App. B, 4% Underlying Move Check, Battleline Distance Check
      ["$50.40", "$52.50"], ["$28.30", "$31.00"], ["$64.64", "$67.23"], ["$52.00", "$53.80"], ["$88.00", "$96.00"], ["$61.50", "$66.50"]], // WB 2598, 1365, 1485, 1495, 1502, 1035
    onesd: [["$50.00", "IV 0.40", "30 days"], ["$75.00", "IV 0.35", "45 days"]], // App. B, 1SD Calculation
    rvalue: [["entry $3.00", "$5.40", "$2.00"], ["entry $2.50", "$4.75", "$1.80"]], // App. B, R-Value
    qualify: [["gain of $2.40", "loss of $1.00"], ["gain of $2.25", "loss of $0.70"], ["gain of $3.00", "loss of $0.60"]], // App. B, R-Value; WB 1041
    stopfloor: [["Long. Entry $14.02"], ["Long. Entry $27.40"], ["Short. Entry $88.20"]], // App. B, 3% Global Stop
    rounding: [["$13.75"], ["$44.30"], ["$44.29"], ["$45.10"]], // App. B, Stop Choice Checkoff
    absloss: [["entry $3.00", "$2.35"], ["entry $4.00", "$3.10"], ["entry $2.50", "$1.95"]], // App. B, Absolute Loss at Stop, Absolute Loss
    possize: [["2nd Stop Choice", "Loss 22%"], ["2nd Stop Choice", "R-Value 2.2"]], // App. B, Position Size; WB 1651
    contracts: [["$20,000", "Size 4%", "$2.00"], ["$35,000", "Size 4%", "$1.85"]], // App. B, Contracts from Position Size
    room: [["$52.00", "$50.50", "$3.10"], ["$68.00", "$65.50", "$2.80"]], // App. B, Room Formula
    slippage: [["Loss 22%", "R-Value 2.8", "$1.40"], ["Loss 22%", "R-Value 2.3", "$1.40"]], // App. B, Slippage Adjustment
    trigger: [["Entry $3.00", "$4.20"], ["Entry $2.50", "$3.50"]], // App. B, Absolute Gain
    trailing: [["high $52.30", "low $49.80"]], // App. B, Trailing Stop
    scaling: [["entered 8 contracts"]], // App. B, Scaling Schedule
    netrisk: [["8 contracts at $3.00", "$4.20"], ["8 contracts at $2.50", "$3.50"], ["4 contracts at $2.00", "$2.70"]], // App. B, Net Capital at Risk; WB 2124
    drawdown: [["Entry $3.00", "$6.00"], ["Entry $2.50", "$5.50"]], // App. B, Runner: The 50% Drawdown Rule
    spread: [["$2.15", "$2.30"], ["$1.80", "$2.30"]], // WB 797, 798
    maxsize: [["$20,000"]], // WB 1036, 1661
  };
  const fromWB = (id, it) => (WB_SEEN[id] || []).some(all => all.every(s => it.prompt.includes(s)));

  function make(id, round = { keys: new Set(), windows: [] }) {
    for (let t = 0; t < 200; t++) {
      const it = GEN[id](round);
      if (it && !has13(it) && !fromWB(id, it) && !round.keys.has(String(it.key))) { round.keys.add(String(it.key)); return it; }
    }
  }

  // ---------------------------------------------------------------- answering
  // No 13 anywhere, in any number a student reads (owner, 17 Oct).
  const has13 = it => /13/.test([it.prompt, it.explain, ...(it.options || []).map(o => (it.fmt || String)(o))].join(" "));
  // Sure or Guess after the pick, before the mark (genuine questions only).
  // Shared by the review runner and the course's checks, practice and test.
  const sureRow = (host, go) => {
    const row = h("div", { class: "opts rv-sure" },
      h("span", { class: "label", text: "How sure are you?" }),
      h("button", { class: "btn pick", text: "Sure", onclick: () => { row.remove(); go(true); } }),
      h("button", { class: "btn pick", text: "Guess", onclick: () => { row.remove(); go(false); } }));
    host.append(row);
  };
  // opt.sure: ask Sure or Guess; answer then gets (ok, sure). Two blanks skip it.
  const choice = (host, item, answer, opt = {}) => {
    const row = h("div", { class: "opts" });
    const fmt = item.fmt || (x => String(x));
    // Two blanks: pick both, in order, then check. A tap on a picked option takes it back.
    if (Array.isArray(item.answer)) {
      const picks = [], need = item.answer.length;
      const check = h("button", { class: "btn primary", text: "Check", disabled: true });
      const paint = () => {
        [...row.children].forEach((b, k) => { const at = picks.indexOf(k); b.classList.toggle("sel", at >= 0); b.querySelector(".n")?.remove(); if (at >= 0) b.prepend(h("span", { class: "n", text: String(at + 1) })); });
        check.disabled = picks.length !== need;
      };
      item.options.forEach((o, k) => row.append(h("button", { class: "btn pick big", text: fmt(o), onclick: () => {
        if (row.dataset.done) return;
        const at = picks.indexOf(k);
        if (at >= 0) picks.splice(at, 1); else if (picks.length < need) picks.push(k);
        paint();
      } })));
      check.addEventListener("click", () => {
        if (row.dataset.done || picks.length !== need) return; row.dataset.done = 1; check.remove();
        const ok = picks.every((k, i) => String(item.options[k]) === String(item.answer[i]));
        [...row.children].forEach((b, k) => { const at = picks.indexOf(k); if (at >= 0) b.classList.add(String(item.options[k]) === String(item.answer[at]) ? "right" : "wrong"); else if (item.answer.includes(item.options[k])) b.classList.add("right"); });
        answer(ok);
      });
      host.append(h("p", { class: "tr-gate", text: `Two blanks: pick ${need} answers, in order.` }), row, check);
      return;
    }
    item.options.forEach(x => row.append(h("button", { class: "btn pick big", text: fmt(x), onclick: e => {
      if (row.dataset.done) return; row.dataset.done = 1;
      const picked = e.currentTarget;
      const mark = sure => {
        picked.classList.remove("sel");
        [...row.children].forEach((b, k) => { if (String(item.options[k]) === String(item.answer)) b.classList.add("right"); else if (b === picked) b.classList.add("wrong"); });
        answer(String(x) === String(item.answer), sure, x);
      };
      if (!opt.sure) return mark();
      picked.classList.add("sel");
      sureRow(host, mark);
    } })));
    host.append(row);
  };
  const drill = id => DRILLS.find(d => d.id === id);
  const forModule = m => DRILLS.filter(d => String(d.module) === String(m));

  // ---------------------------------------------------------------- state
  // The drill app keeps its own rounds, bests and stamps (Av, 6 Nov): it sets
  // a scope, so nothing it plays reaches the course's record, or the reverse.
  let scope = "";
  const key = m => scope + "trainer-m" + m;
  const state = m => Object.assign({ best: {}, rounds: 0, answered: 0, correct: 0, mastered: false }, Store.get(key(m), "state", {}));
  const save = (m, st) => Store.set(key(m), "state", st);
  const passed = (d, b) => b && b.time != null;
  // The course's grade scale (lesson.js): A 90, B 80, C 70, D 60, else Redo.
  const gradeOf = (correct, count) => { const pct = pctOf(correct / count); return { pct, letter: pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : pct >= 60 ? "D" : "R" }; };

  function record(d, correct, ms) {
    const st = state(d.module), prev = st.best[d.id] || {}, pass = correct / d.count >= GATE;
    st.rounds++; st.answered += d.count; st.correct += correct;
    const b = { correct: Math.max(prev.correct || 0, correct), time: prev.time ?? null };
    const newTime = pass && (b.time == null || ms < b.time);
    if (newTime) b.time = Math.round(ms);
    st.best[d.id] = b;
    const wasMastered = st.mastered;
    st.mastered = forModule(d.module).every(x => passed(x, st.best[x.id]));
    save(d.module, st);
    return { pass, newTime, nowMastered: st.mastered && !wasMastered };
  }

  // ---------------------------------------------------------------- home
  // Drills grouped by the four categories. Every card is the same width:
  // the grid takes as many columns as the largest group needs, five at most.
  function home(host, m, title) {
    const st = state(m), drills = forModule(m);
    host.innerHTML = "";
    host.append(h("div", { class: "page-head" },
      h("div", { class: "label", text: `Module ${m} · ${title}` }), h("h1", { text: "Chart trainer" }),
      h("p", { class: "lede", text: "Short drills on what this module teaches. Get it right first: a round passes at 80% or better, and each drill shows its pass mark. Then get it faster." })));
    host.append(h("div", { class: "totals" },
      h("div", {}, h("b", { text: st.rounds.toLocaleString() }), h("span", { text: "rounds played" })),
      h("div", {}, h("b", { text: st.correct.toLocaleString() }), h("span", { text: "correct answers" })),
      h("div", {}, h("b", { text: `${drills.filter(d => passed(d, st.best[d.id])).length} of ${drills.length}` }), h("span", { text: "drills passed" })),
      h("div", {}, h("b", { text: st.answered.toLocaleString() }), h("span", { text: "questions answered" }))));
    const groups = CATS.map(c => [c, drills.filter(d => d.cat === c.id)]).filter(([, l]) => l.length);
    const cols = Math.min(5, Math.max(...groups.map(([, l]) => l.length)));
    groups.forEach(([c, list]) => {
      host.append(h("h2", { class: "tr-cat", text: c.title }));
      const grid = h("div", { class: "tr-grid", style: `--cols:${Math.min(cols, list.length > 5 ? Math.ceil(list.length / 2) : cols)}` });
      list.forEach(d => {
        const b = st.best[d.id];
        grid.append(h("button", { class: "tr-card", onclick: () => play(host, d, { onExit: () => home(host, m, title) }) },
          h("div", { class: "label", text: "Chapter " + d.chapter }),
          h("h3", { text: d.title }), h("p", { text: d.blurb }),
          h("div", { class: "tr-best" }, !b ? `${d.count} questions · not played` : b.time != null ? h("span", {}, "Passed · best ", h("b", { text: secs(b.time) })) : `Best ${b.correct} of ${d.count} · pass at ${Math.ceil(d.count * GATE)}`)));
      });
      host.append(grid);
    });
    if (st.mastered) { const sb = h("div", { class: "stamp-box tr-stamp" }); sb.append(Stamps.make({ top: "CHART TRAINER", bottom: "MODULE " + m + " · MASTERED", small: "MODULE", pair: ["C", "T"], num: "0" + m })); host.append(sb); }
    else host.append(h("p", { class: "tr-gate", style: "margin-top:20px", text: "Pass every drill to earn the module stamp." }));
    // Reset (owner, 18 Oct): clears this module's rounds, bests and stamp after one confirm.
    const reset = h("div", { class: "redo" });
    const idle = () => { reset.innerHTML = ""; reset.append(h("button", { class: "btn", text: "Reset the trainer", onclick: ask })); };
    const ask = () => {
      reset.innerHTML = "";
      reset.append(h("p", { text: `Clear your Module ${m} rounds, personal bests and trainer stamp, and start again?` }),
        h("button", { class: "btn primary", text: "Yes, reset", onclick: () => { Store.reset(key(m)); drills.forEach(d => Store.set("trainer-seen", d.id, [])); home(host, m, title); } }),
        h("button", { class: "btn", text: "Cancel", onclick: idle }));
    };
    idle();
    host.append(reset);
    host.append(h("p", { class: "tr-foot", text: "Rules and numbers from the Handbook and the Workbook, Appendix B. Charts are generated for practice: Stock XYZ, illustrative, not market data. Practice prices are placeholders." }));
  }

  // ---------------------------------------------------------------- play
  // opts.onExit: back to wherever the drill was opened from.
  // opts.queue: further drills to run after this one (the chapter drill).
  function play(host, total, o = {}) {
    let q = 0, correct = 0, ms = 0;
    const round = { keys: new Set(), windows: [] };
    const banks = {};
    const nextItem = d => {
      if (d.kind === "bank") { banks[d.id] = banks[d.id] || bankQueue(d); return banks[d.id].shift(); }
      const old = new Set(seen(d));
      let fallback = null;
      for (let t = 0; t < 120; t++) {
        const it = d.make(round); if (!it || has13(it) || fromWB(d.id, it) || round.keys.has(String(it.key))) continue;
        if (!old.has(String(it.key))) return it;
        fallback = fallback || it;
      }
      return fallback || make(d.id, round);
    };
    const next = () => {
      host.innerHTML = "";
      if (q >= total.count) return finish();
      // A mixed round: each question comes from its own drill (d.list).
      const d = total.list ? total.list[q] : total, bank = d.kind === "bank";
      const item = nextItem(d);
      round.keys.add(String(item.key)); markSeen(d, String(item.key));
      const head = h("div", { class: "tr-head" },
        o.onExit ? h("button", { class: "btn", text: "Quit", onclick: o.onExit }) : h("span"),
        h("span", { class: "label", text: `${d.title} · ${q + 1} of ${total.count}` }),
        h("span", { class: "tr-score", text: `${correct} right` }));
      const body = h("div", { class: "tr-q" });
      if (item.before) item.before(body);
      else if (item.pre) body.append(h("div", { class: "tr-fig" }, item.pre()));
      body.append(h("p", { class: "tr-prompt", text: item.prompt }));
      if (d.ask) body.append(h("p", { class: "tr-gate", text: d.ask }));
      const tip = h("div", { class: "insider" }, h("button", { class: "btn", text: "Insider info", onclick: e => { e.currentTarget.remove(); tip.append(h("p", { text: item.hint || d.hint })); } }));
      const fb = h("div", { class: "tr-feedback" });
      host.append(head, h("div", { class: "tr-timer" }), body, fb);
      const t0 = performance.now();
      const answer = ok => {
        ms += performance.now() - t0;
        if (ok) correct++;
        // Spaced review: a term met in a Terms drill joins the queue; a miss anywhere comes back.
        if (typeof Review !== "undefined" && !o.noReview && !d.noReview) {
          if (d.kind === "kit" && d.cat === "terms") Review[ok ? "add" : "miss"]("term", String(item.key));
          else if (!ok) bank ? Review.miss("q", { prompt: item.prompt, options: item.options, answer: item.answer, why: item.rule || d.rule, src: d.source, from: d.title }) : Review.miss("drill", d.id);
        }
        tip.remove();
        head.querySelector(".tr-score").textContent = `${correct} right`;
        fb.append(...[h("div", { class: "tr-verdict " + (ok ? "ok" : "no"), text: ok ? "Bullish" : "Bearish" }),
          item.explain ? h("p", { class: "tr-explain", text: item.explain }) : null,
          item.fig ? h("div", { class: "tr-fig" }, item.fig()) : null,
          h("blockquote", { class: "tr-rule", text: item.rule || d.rule }), h("div", { class: "label", text: d.source }),
          // opts.onMiss: the app shows the student's if-then after a miss (Av, 8 Nov).
          !ok && o.onMiss ? o.onMiss(d) : null,
          h("button", { class: "btn primary", text: q + 1 < total.count ? "Next" : "See result", onclick: () => { q++; next(); } })].filter(Boolean));
        fb.querySelector(".btn.primary").focus({ preventScroll: true });
      };
      if (item.render) item.render(body, answer); else choice(body, item, answer);
      body.append(tip);
    };
    const finish = () => {
      const d = total, mixed = !!d.list;
      const r = o.record ? o.record(correct, ms) : record(d, correct, ms);
      const word = r.word || (r.pass ? (r.newTime ? "Passed · new personal best" : "Passed") : `Not passed yet · pass at ${Math.ceil(d.count * GATE)} of ${d.count}`);
      const box = h("div", { class: "tr-done" },
        h("div", { class: "label", text: d.title }),
        h("div", { class: "big-pct", text: `${correct} of ${d.count}` }),
        h("p", { class: "grade-word", text: word }),
        mixed ? null : h("p", { class: "tr-gate", text: r.pass ? `Time on the answers: ${secs(ms)}. Speed counts only once a round passes.` : "Accuracy first. Speed counts once a round passes." }));
      const row = h("div", { class: "opts" });
      if (o.queue && o.queue.length) row.append(h("button", { class: "btn primary", text: "Next drill: " + o.queue[0].title, onclick: () => play(host, o.queue[0], Object.assign({}, o, { queue: o.queue.slice(1) })) }));
      else if (o.onFinish) o.onFinish();
      if (!mixed) row.append(h("button", { class: "btn" + (o.queue && o.queue.length ? "" : " primary"), text: "Play again", onclick: () => play(host, d, o) }));
      if (o.onExit) row.append(h("button", { class: "btn" + (mixed ? " primary" : ""), text: mixed ? "Done" : "All drills", onclick: o.onExit }));
      box.append(row);
      // opts.grade: the round's grade stamp, on the course's own scale (Av,
      // 3 Nov: stamps for grading and completion in the drill app).
      // A mixed round has no replay, so it shows the stamp at C or above only (Av, 6 Nov).
      if (o.grade && (!mixed || gradeOf(correct, d.count).pct >= 70)) { const g = gradeOf(correct, d.count), sb = h("div", { class: "stamp-box tr-grade" }); sb.append(Stamps.make({ top: "PC THE DRILLS", bottom: d.title.toUpperCase() + " · GRADED", small: "GRADE", center: g.letter === "R" ? "REDO" : g.letter, num: g.pct + "%" })); box.prepend(sb); }
      if (o.after) o.after(box, Object.assign({ correct }, r));
      if (r.nowMastered && !o.ownStamps) { const sb = h("div", { class: "stamp-box tr-stamp" }); sb.append(Stamps.make({ top: scope ? "PC THE DRILLS" : "CHART TRAINER", bottom: "MODULE " + d.module + " · MASTERED", small: "MODULE", pair: ["C", "T"], num: "0" + d.module })); box.append(sb); }
      host.append(box);
    };
    next();
  }

  // A round of one question from each drill in list. o.record replaces the
  // drill record: a mix has no drill of its own to keep a best on.
  const mix = (host, list, title, o) => play(host, { id: "mix", title, count: list.length, list }, o);

  return { ready, secs, opts, get DRILLS() { return DRILLS; }, drill, forModule, state, home, play, mix, scope: s => { scope = s; }, GATE, choice, sureRow, draw, make, has13, gradeOf };
})();

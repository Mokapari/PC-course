// Chart generator: illustrative Stock XYZ charts built to a named condition.
// Seeded, so a chart can be rebuilt exactly. Every condition is checked
// against the Handbook rule it shows (HB Ch 2, 7, 9 to 12, 14) before it is
// returned; a seed that fails the check is skipped. Never market data.
//
// Output keeps the shape chart.js reads: { ohlc: [[o,h,l,c]], volume,
// dateLabels: [[text, i]], priceStep }, plus `marks` (the levels and candles
// the condition is about) and `meta` (timeframe, caption).

const PCGen = (() => {
  // ------------------------------------------------------------ randomness
  const hash = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
  const rng = seed => { let a = hash(String(seed)); const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.n = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    r.u = (a, b) => a + (b - a) * r(); r.i = (a, b) => Math.floor(r.u(a, b + 1)); r.pick = xs => xs[Math.floor(r() * xs.length)]; return r; };
  const r2 = p => Math.round(p * 100) / 100;

  // ------------------------------------------------------------ the tape
  // A tape is built bar by bar. Each step knows the last close, so segments
  // join without seams. sigma is the day's typical move as a fraction.
  function tape(R, start, sigma) {
    const T = { o: [], h: [], l: [], c: [], v: [], last: start, sigma, R, lift: [] };
    // one candle from open to close, wicks drawn from the day's range
    T.bar = (o, c, o2 = {}) => {
      const s = T.sigma * (o2.wick ?? 1);
      let h = Math.max(o, c) * (1 + Math.abs(R.n()) * s * .45);
      let l = Math.min(o, c) * (1 - Math.abs(R.n()) * s * .45);
      if (o2.h != null) h = Math.max(o2.h, Math.max(o, c));
      if (o2.l != null) l = Math.min(o2.l, Math.min(o, c));
      T.o.push(o); T.h.push(h); T.l.push(l); T.c.push(c);
      T.lift.push(o2.vol ?? 1);
      T.last = c;
      return T.o.length - 1;
    };
    // a walk to a target price over n bars (a Brownian bridge on the closes)
    T.walk = (n, to, o2 = {}) => {
      const from = T.last, s = T.sigma * (o2.noise ?? 1);
      let w = 0; const path = [];
      for (let k = 1; k <= n; k++) { w += R.n() * s; path.push(w); }
      for (let k = 1; k <= n; k++) {
        const f = k / n, drift = Math.log(to / from) * f, br = path[k - 1] - f * path[n - 1];
        const c = from * Math.exp(drift + br);
        const op = T.last * (1 + R.n() * T.sigma * .25);
        T.bar(op, c, { vol: o2.vol });
      }
      return T.o.length - 1;
    };
    // a strict trend: every bar a higher high and higher low (or the mirror)
    T.strict = (n, step, dir) => {
      for (let k = 0; k < n; k++) {
        const ph = T.h[T.h.length - 1], pl = T.l[T.l.length - 1];
        const c = T.last * (1 + dir * step * R.u(.6, 1.4));
        const op = T.last * (1 + dir * step * R.u(-.3, .3));
        T.bar(op, c, { vol: o2v(R) });
        const i = T.o.length - 1;
        if (dir > 0) { T.h[i] = Math.max(T.h[i], ph * (1 + step * .3)); T.l[i] = Math.max(T.l[i], pl * (1 + step * .2)); T.l[i] = Math.min(T.l[i], Math.min(T.o[i], T.c[i])); }
        else { T.l[i] = Math.min(T.l[i], pl * (1 - step * .3)); T.h[i] = Math.min(T.h[i], ph * (1 - step * .2)); T.h[i] = Math.max(T.h[i], Math.max(T.o[i], T.c[i])); }
      }
      return T.o.length - 1;
    };
    // a sideways stretch under a ceiling and over a floor; touches land on the line
    T.range = (n, lo, hi, o2 = {}) => {
      const tops = new Set(o2.tops || []), bots = new Set(o2.bots || []);
      for (let k = 0; k < n; k++) {
        const mid = (lo + hi) / 2, half = (hi - lo) / 2;
        let target = mid + half * Math.sin(k / n * Math.PI * (o2.waves || 2) + (o2.phase || 0)) * .7 + R.n() * half * .25;
        if (tops.has(k)) target = hi - half * R.u(.05, .25);
        if (bots.has(k)) target = lo + half * R.u(.05, .25);
        const c = Math.min(hi * .997, Math.max(lo * 1.003, target));
        const op = Math.min(hi * .997, Math.max(lo * 1.003, T.last * (1 + R.n() * T.sigma * .3)));
        const i = T.bar(op, c, { vol: o2.vol ?? .8 });
        T.h[i] = Math.min(T.h[i], hi); T.l[i] = Math.max(T.l[i], lo);
        if (tops.has(k)) T.h[i] = hi;
        if (bots.has(k)) T.l[i] = lo;
      }
      return T.o.length - 1;
    };
    T.done = () => {
      const n = T.o.length, base = 1e6 * T.R.u(.6, 3);
      for (let i = 0; i < n; i++) {
        const body = Math.abs(T.c[i] - T.o[i]) / T.o[i] / T.sigma;
        T.v.push(Math.round(base * Math.exp(R.n() * .28) * (.7 + .45 * Math.min(body, 3)) * T.lift[i]));
      }
      return { ohlc: T.o.map((o, i) => [r2(o), r2(T.h[i]), r2(T.l[i]), r2(T.c[i])]), volume: T.v };
    };
    return T;
  }
  const o2v = R => R.u(.9, 1.3);

  // ------------------------------------------------------------ dates and axes
  const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function tradingDays(n, R, weekly) {
    const d = new Date(Date.UTC(R.i(2023, 2025), R.i(0, 11), R.i(1, 28)));
    const out = [];
    while (out.length < n) {
      const wd = d.getUTCDay();
      if (weekly ? wd === 1 : wd > 0 && wd < 6) out.push(new Date(d));
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
  }
  // The book's date axis: a month name where a month starts (the year at
  // January), day numbers between, spaced to suit the window.
  function dayLabels(dates, weekly) {
    const n = dates.length, every = weekly ? 99 : Math.max(1, Math.round(n / 16));
    const out = []; let last = -99;
    dates.forEach((d, i) => {
      const newMonth = i > 0 && d.getUTCMonth() !== dates[i - 1].getUTCMonth();
      if (newMonth || (weekly && i === 0)) { if (out.length && i - out[out.length - 1][1] < 3 && /^\d{1,2}$/.test(out[out.length - 1][0])) out.pop(); out.push([d.getUTCMonth() === 0 ? String(d.getUTCFullYear()) : MON[d.getUTCMonth()], i]); last = i; }
      else if (!weekly && i - last >= every && (i + 1 >= n || dates[i + 1].getUTCMonth() === d.getUTCMonth() || every === 1)) { out.push([String(d.getUTCDate()), i]); last = i; }
    });
    return out;
  }
  function timeLabels(n, startMin = 570, step = 5) {
    const out = [];
    for (let i = 0; i < n; i++) { const m = startMin + i * step; if (m % 30 === 0) out.push([`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`, i]); }
    return out;
  }
  const niceStep = (lo, hi) => { const raw = (hi - lo) / 8, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw); };
  const caption = (tf, n) => tf === "5m" ? "5 Min / 9:30am to " + (n > 60 ? "4:00pm" : "12:00pm") : tf === "weekly" ? `Weekly / ${Math.round(n / 4.3)} Months` : n <= 8 ? `Daily / ${n} Days` : n <= 12 ? "Daily / 2 Weeks" : n <= 30 ? "Daily / 1 Month" : (m => `Daily / ${m} Month${m > 1 ? "s" : ""}`)(Math.round(n / 21));

  // ------------------------------------------------------------ indicators
  const sma = (c, k) => c.map((_, i) => i < k - 1 ? null : c.slice(i - k + 1, i + 1).reduce((a, b) => a + b, 0) / k);
  const ema = (c, k) => { const a = 2 / (k + 1); let e = c[0]; return c.map(x => (e = x * a + e * (1 - a))); };
  function macd(c) { const m = ema(c, 12).map((x, i) => x - ema(c, 26)[i]); const s = ema(m, 9); return m.map((x, i) => x - s[i]); }
  function channel(c) { // linear regression of the closes, plus and minus one and two standard deviations
    const n = c.length, xs = c.map((_, i) => i), mx = (n - 1) / 2, my = c.reduce((a, b) => a + b, 0) / n;
    const b = xs.reduce((a, x, i) => a + (x - mx) * (c[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const a = my - b * mx, sd = Math.sqrt(c.reduce((s, y, i) => s + (y - (a + b * i)) ** 2, 0) / n);
    return { a, b, sd };
  }
  function profile(ohlc, vol, bins = 40) { // volume spread across each bar's range; the POC is the fullest row
    const lo = Math.min(...ohlc.map(k => k[2])), hi = Math.max(...ohlc.map(k => k[1])), w = (hi - lo) / bins, rows = Array(bins).fill(0);
    ohlc.forEach(([, h, l], i) => { for (let b = 0; b < bins; b++) { const a = lo + b * w, z = a + w, ov = Math.max(0, Math.min(z, h) - Math.max(a, l)); rows[b] += vol[i] * ov / Math.max(h - l, w); } });
    const top = rows.indexOf(Math.max(...rows));
    return { lo, w, rows, poc: r2(lo + (top + .5) * w) };
  }

  // ------------------------------------------------------------ checks
  // HB rules, each a plain test on the generated candles.
  const H = (d, i) => d.ohlc[i][1], L = (d, i) => d.ohlc[i][2], C = (d, i) => d.ohlc[i][3], O = (d, i) => d.ohlc[i][0];
  // LCD trigger (HB Ch 12): the low of a downtrend of "3 lower highs and 3 lower
  // lows": three candles each lower than the one before (Av, 6 Nov: per the HB).
  const downtrend3 = (d, t) => [1, 2, 3].every(k => L(d, t - k + 1) < L(d, t - k) && H(d, t - k + 1) < H(d, t - k));
  const uptrend3 = (d, t) => [1, 2, 3].every(k => H(d, t - k + 1) > H(d, t - k) && L(d, t - k + 1) > L(d, t - k));
  // a swing high: higher than k bars either side
  const swings = (d, k = 3) => { const hi = [], lo = []; for (let i = k; i < d.ohlc.length - k; i++) { let a = true, b = true; for (let j = 1; j <= k; j++) { if (H(d, i) <= H(d, i - j) || H(d, i) <= H(d, i + j)) a = false; if (L(d, i) >= L(d, i - j) || L(d, i) >= L(d, i + j)) b = false; } if (a) hi.push(i); if (b) lo.push(i); } return { hi, lo }; };
  // 1Up (HB Ch 11): from today's candle walk left to the first local high
  // (a top higher than the candles either side) above today's high; 2Up is
  // the next local high beyond it. The same downward with lows.
  function ups(d, dir = 1, count = 2) {
    const n = d.ohlc.length, P = i => dir > 0 ? H(d, i) : L(d, i), past = (a, b) => dir > 0 ? a > b : a < b, out = [];
    let bar = P(n - 1);
    for (let i = n - 2; i >= 1 && out.length < count; i--) {
      if (past(P(i), P(i - 1)) && past(P(i), P(i + 1)) && past(P(i), bar)) { out.push({ i, price: P(i) }); bar = P(i); }
    }
    return out;
  }

  // ------------------------------------------------------------ conditions
  // Each returns the chart or null (the check failed; the caller reseeds).
  const C_ = {};

  C_.uptrend = R => { const T = tape(R, R.u(20, 90), R.u(.014, .022)); T.walk(R.i(8, 14), T.last * R.u(1.06, 1.1)); for (let k = 0; k < 3; k++) { T.walk(R.i(4, 7), T.last * R.u(1.06, 1.12)); T.walk(R.i(3, 5), T.last * R.u(.95, .98)); } T.walk(R.i(4, 7), T.last * R.u(1.05, 1.09));
    const d = T.done(), s = swings(d, 3); if (s.hi.length < 2 || s.lo.length < 2) return null;
    const ok = s.hi.slice(1).every((i, k) => H(d, i) > H(d, s.hi[k])) && s.lo.slice(1).every((i, k) => L(d, i) > L(d, s.lo[k]));
    return ok ? { d, marks: { swingHighs: s.hi, swingLows: s.lo }, rule: "Higher highs and higher lows at every swing." } : null; };
  C_.downtrend = R => { const T = tape(R, R.u(20, 90), R.u(.014, .022)); T.walk(R.i(6, 10), T.last * R.u(.92, .96)); for (let k = 0; k < 3; k++) { T.walk(R.i(4, 7), T.last * R.u(.88, .94)); T.walk(R.i(3, 5), T.last * R.u(1.03, 1.06), { vol: .7 }); } T.walk(R.i(4, 7), T.last * R.u(.91, .95), { vol: 1.3 });
    const d = T.done(), s = swings(d, 3); if (s.hi.length < 2 || s.lo.length < 2) return null;
    const ok = s.hi.slice(1).every((i, k) => H(d, i) < H(d, s.hi[k])) && s.lo.slice(1).every((i, k) => L(d, i) < L(d, s.lo[k]));
    return ok ? { d, marks: { swingHighs: s.hi, swingLows: s.lo }, rule: "Lower highs and lower lows at every swing." } : null; };

  // price discovery levels: the ends of the candles where price stopped (HB Ch 2, 10)
  C_.discovery = R => { const T = tape(R, R.u(15, 80), R.u(.018, .028)); const p0 = T.last;
    T.walk(R.i(10, 14), p0 * R.u(1.25, 1.4)); T.walk(R.i(8, 12), p0 * R.u(1.0, 1.1)); T.walk(R.i(10, 14), p0 * R.u(1.45, 1.6)); T.walk(R.i(8, 11), p0 * R.u(1.15, 1.25)); T.walk(R.i(5, 8), p0 * R.u(1.3, 1.38));
    const d = T.done(), s = swings(d, 4); if (s.hi.length < 2 || s.lo.length < 2) return null;
    return { d, marks: { swingHighs: s.hi, swingLows: s.lo }, rule: "Each level is where a candle's high or low ended: price discovery stopped there." }; };

  // a battleline tested several times, then a probe (poke) or a close beyond it (HB Ch 7)
  const battle = (R, close) => { const T = tape(R, R.u(20, 80), R.u(.012, .018)); const lvl = r2(T.last * R.u(1.12, 1.2));
    T.walk(R.i(12, 18), lvl * R.u(.9, .94)); T.walk(R.i(5, 7), lvl * .985);
    const r0 = T.o.length, n = R.i(14, 20), tops = [1, R.i(5, 8), R.i(11, n - 3)];
    T.range(n, lvl * R.u(.93, .95), lvl, { tops, waves: 3 });
    T.walk(2, lvl * .99);
    const i = T.bar(T.last, close ? lvl * R.u(1.008, 1.02) : lvl * R.u(.985, .995), { h: lvl * R.u(1.012, 1.025), vol: close ? R.u(1.8, 2.4) : R.u(.8, 1.1) });
    const d = T.done(), touches = tops.map(t => r0 + t);
    const okTouches = touches.every(t => Math.abs(H(d, t) - lvl) < .011) && d.ohlc.slice(r0, i).every(k => k[1] <= lvl + .001);
    const avg = d.volume.slice(i - 20, i).reduce((a, b) => a + b, 0) / 20;
    const okLast = close ? C(d, i) > lvl && d.volume[i] >= 1.5 * avg : (H(d, i) > lvl && C(d, i) < lvl);
    return okTouches && okLast ? { d, marks: { level: lvl, touches, last: i }, rule: close ? "A daily close beyond the Battleline, on volume: the break is confirmed." : "Through the Battleline during the day, closed back under it: a probe, not a break." } : null; };
  C_.poke = R => battle(R, false);
  C_.breakout = R => battle(R, true);

  // a battlezone: a cluster of candles between two battlelines (HB Ch 10)
  C_.battlezone = R => { const T = tape(R, R.u(15, 60), R.u(.016, .024)); const p0 = T.last;
    T.walk(R.i(10, 14), p0 * R.u(.92, .98)); T.walk(R.i(6, 8), p0 * R.u(1.08, 1.12)); const z0 = T.o.length;
    const hi = r2(T.last * R.u(1.06, 1.09)), lo = r2(T.last * R.u(.95, .97));
    T.range(R.i(8, 11), lo, hi, { tops: [2], bots: [R.i(5, 7)], waves: 1.5 }); const z1 = T.o.length - 1;
    T.walk(R.i(10, 15), lo * R.u(.86, .9)); T.walk(R.i(8, 12), hi * R.u(.97, .99));
    const d = T.done();
    return { d, marks: { zone: [z0, z1, lo, hi] }, rule: "A cluster of price discovery: the Battlezone, bounded by its two Battlelines." }; };

  // 1Up, 2Up, 1Down, 2Down (HB Ch 11)
  C_.ups = R => { const T = tape(R, R.u(20, 70), R.u(.018, .026)); const p0 = T.last;
    T.walk(R.i(5, 7), p0 * R.u(1.15, 1.22)); T.walk(R.i(8, 11), p0 * R.u(.88, .93)); T.walk(R.i(6, 8), p0 * R.u(1.08, 1.12)); T.walk(R.i(4, 6), p0 * R.u(.95, .99)); T.walk(R.i(4, 6), p0 * R.u(1.0, 1.04));
    const d = T.done(), up = ups(d, 1), dn = ups(d, -1);
    if (up.length < 2 || dn.length < 2) return null;
    const gu = up[1].price / up[0].price - 1, gd = 1 - dn[1].price / dn[0].price;
    if (gu < .04 || gd < .04) return null;
    return { d, marks: { up, dn, gu, gd }, rule: "From today's candle, walk left to the first local high above it: the 1Up; the next beyond it: the 2Up. The same downward. At least 4% between the 1 and 2 levels on both sides." }; };

  // gap and the gap trade back into it (HB Ch 12)
  C_.gap = R => { const T = tape(R, R.u(20, 80), R.u(.015, .022)); T.walk(R.i(8, 12), T.last * R.u(1.03, 1.08));
    const top = T.last, gp = R.u(.08, .14); const g = T.bar(top * (1 - gp), top * (1 - gp) * R.u(.97, .99), { vol: 2.2 });
    T.walk(R.i(4, 6), T.last * R.u(.94, .97)); T.walk(R.i(6, 9), top * (1 - gp) * R.u(.985, 1.0));
    const brk = T.bar(T.last, top * (1 - gp) * R.u(1.015, 1.03), { vol: 1.8 });
    const d = T.done(), bl = r2(Math.max(...d.ohlc.slice(g).map(k => k[1]).slice(0, 1)));
    const gapTop = r2(L(d, g - 1)), gapBot = r2(H(d, g));
    const ok = gapBot < gapTop && d.ohlc.slice(g, brk).every(k => k[1] < gapTop) && C(d, brk) > gapBot && H(d, brk) < gapTop;
    return ok ? { d, marks: { gap: g, gapTop, gapBot, brk }, rule: "No price traded inside the gap. The trade triggers on a close back into it, beyond the edge where it ended." } : null; };

  // LCD and HCD (HB Ch 12): trigger at the end of a 3-candle trend, confirmation within 2 days
  const reversal = (R, dir) => { const T = tape(R, R.u(30, 200), R.u(.012, .018));
    T.walk(R.i(14, 20), T.last * (dir > 0 ? R.u(1.05, 1.1) : R.u(.9, .95))); T.walk(R.i(6, 9), T.last * (dir > 0 ? R.u(1.02, 1.04) : R.u(.96, .98)));
    T.strict(R.i(3, 5), R.u(.012, .02), -dir); const t = T.o.length - 1;
    const k = R.i(1, 2); if (k === 2) T.bar(T.last, T.last * (1 + dir * .002), { h: T.h[t] * (1 - .001), l: T.l[t] * (1 + .001) });
    const ref = dir > 0 ? T.h[t] : T.l[t];
    const c = T.bar(T.last, ref * (1 + dir * R.u(.006, .015)), { vol: 1.6 });
    const d = T.done();
    const trend = dir > 0 ? downtrend3(d, t) : uptrend3(d, t);
    const ext = dir > 0 ? d.ohlc.slice(t + 1).every(q => q[2] > L(d, t)) : d.ohlc.slice(t + 1).every(q => q[1] < H(d, t));
    const conf = dir > 0 ? C(d, c) > H(d, t) : C(d, c) < L(d, t);
    const none = d.ohlc.slice(t + 1, c).every(q => dir > 0 ? q[3] <= H(d, t) : q[3] >= L(d, t));
    return trend && ext && conf && none && c - t <= 2 ? { d, marks: { trigger: t, confirm: c, dir }, rule: dir > 0 ? "Trigger: the lowest low of a downtrend of at least 3 candles. Confirmation: a close above the trigger's high within 2 days." : "Trigger: the highest high of an uptrend of at least 3 candles. Confirmation: a close below the trigger's low within 2 days." } : null; };
  C_.lcd = R => reversal(R, 1);
  C_.hcd = R => reversal(R, -1);

  // the trailing stop (HB Ch 14): after a breakout, the stop trails $0.01 under each previous day's low
  C_.trail = R => { const T = tape(R, R.u(40, 140), R.u(.01, .016)); T.walk(R.i(3, 4), T.last * 1.02);
    const e = T.o.length; T.strict(R.i(5, 7), R.u(.012, .02), 1); T.walk(2, T.last * 1.004, { noise: .4 });
    const d0 = T.o.length; T.bar(T.last, T.l[d0 - 1] * R.u(.985, .995), { vol: 1.5 });
    const d = T.done(), x = d.ohlc.length - 1, stop = r2(L(d, x - 1) - .01);
    const held = d.ohlc.slice(e + 1, x).every((q, k) => q[3] > L(d, e + k) - .01);
    return held && C(d, x) < stop ? { d, marks: { entry: e, exit: x, stop }, rule: "Each day the stop moves to $0.01 below the previous day's low; the first close below it ends the trade." } : null; };

  // a messy chart: no clean level (WB Ch 18 answer, the one to skip)
  C_.messy = R => { const T = tape(R, R.u(15, 70), R.u(.03, .045)); for (let k = 0; k < 6; k++) T.walk(R.i(5, 9), T.last * R.u(.9, 1.11), { noise: 1.4 });
    const d = T.done(), s = swings(d, 2), hs = s.hi.map(i => H(d, i)).sort((a, b) => a - b);
    const lined = hs.some((h, k) => k && Math.abs(h - hs[k - 1]) / h < .006);
    return lined ? null : { d, marks: {}, rule: "No two highs or lows line up: no clean level survives a few seconds of looking." }; };

  // ------------------------------------------------------------ timeframes
  // the stick save (HB Ch 14): yesterday's daily close triggered the stop, so yesterday's last
  // candles close under it; this 5-minute morning reclaims it in the first 45 minutes.
  // Fixed 18 Nov (decided 9 Nov): yesterday's close was drawn above the stop.
  C_.stick = R => { const T = tape(R, R.u(20, 120), R.u(.002, .0032)); const stop = r2(T.last * 1.0 - .01);
    T.last = stop * R.u(1.006, 1.009); T.walk(3, stop * R.u(.992, .995), { noise: .5 }); const prevClose = T.last;
    T.last = stop * R.u(.985, .992); T.walk(R.i(2, 3), stop * R.u(.978, .985)); T.walk(R.i(4, 6), stop * R.u(1.002, 1.006)); const save = T.o.length - 1;
    T.walk(18, stop * R.u(1.008, 1.015));
    const d = T.done(); const open = 3, mins = (save - open) * 5;
    const ok = C(d, open - 1) < stop && O(d, open) < stop && C(d, save) > stop && d.ohlc.slice(open, save).every(q => q[3] < stop) && mins <= 45;
    return ok ? { d, marks: { stop, open, save, prevClose }, tf: "5m", rule: "Opens under yesterday's stop, closes back above it inside the first 45 minutes: the stick save." } : null; };

  // the same move on three timeframes (HB Ch 9)
  C_.weekly = R => { const T = tape(R, R.u(10, 60), R.u(.02, .03)); for (let k = 0; k < 8; k++) T.walk(R.i(15, 30), T.last * R.u(.82, 1.25));
    const d = T.done(); const w = { ohlc: [], volume: [] };
    for (let i = 0; i + 5 <= d.ohlc.length; i += 5) { const g = d.ohlc.slice(i, i + 5); w.ohlc.push([g[0][0], Math.max(...g.map(q => q[1])), Math.min(...g.map(q => q[2])), g[4][3]]); w.volume.push(d.volume.slice(i, i + 5).reduce((a, b) => a + b, 0)); }
    return { d: w, marks: {}, tf: "weekly", rule: "One candle is one week: the open of Monday, the close of Friday, the week's high and low." }; };

  // indicators on a daily chart (HB Ch 5): 50 and 200 DMA, SD channel, MACD, POC
  C_.indicators = R => { const T = tape(R, R.u(20, 80), R.u(.014, .02)); T.walk(200, T.last * R.u(.9, 1.3)); for (let k = 0; k < 4; k++) T.walk(R.i(15, 25), T.last * R.u(.9, 1.15));
    const full = T.done(), n = full.ohlc.length, keep = 120, c = full.ohlc.map(q => q[3]);
    const d = { ohlc: full.ohlc.slice(n - keep), volume: full.volume.slice(n - keep) };
    const m50 = sma(c, 50).slice(n - keep), m200 = sma(c, 200).slice(n - keep), hist = macd(c).slice(n - keep);
    // HB Ch 5: the SD Channel over a 45-day lookback (audit, 18 Nov; it ran over all 120 candles).
    const SDN = 45, ch = Object.assign(channel(d.ohlc.slice(-SDN).map(q => q[3])), { from: keep - SDN }), prof = profile(d.ohlc, d.volume);
    return { d, marks: { m50, m200, hist, ch, prof }, rule: "Computed from the candles shown: the moving averages, MACD (12, 26, 9) and the Point of Control; the SD channel over the last 45 days (HB Ch 5)." }; };

  C_.channel = R => C_.indicators(R);

  // ------------------------------------------------------------ build
  function build(kind, seed = 1) {
    for (let s = 0; s < 400; s++) {
      const R = rng(`${kind}:${seed}:${s}`), out = C_[kind](R);
      if (!out) continue;
      const d = out.d, n = d.ohlc.length, tf = out.tf || "daily";
      const dates = tf === "5m" ? null : tradingDays(n, R, tf === "weekly");
      // the stick save opens on yesterday's last three candles (15:45 to 15:55)
      d.dateLabels = tf === "5m" ? [["15:45", 0], ...timeLabels(n - 3).map(([t, i]) => [t, i + 3])] : dayLabels(dates, tf === "weekly");
      const lo = Math.min(...d.ohlc.map(q => q[2])), hi = Math.max(...d.ohlc.map(q => q[1]));
      d.priceStep = niceStep(lo, hi);
      d.marks = out.marks; d.rule = out.rule; d.kind = kind; d.seed = `${seed}:${s}`;
      d.meta = { tf, caption: caption(tf, n), date: dates ? dates[n - 1] : null };
      return d;
    }
    throw new Error("no chart passed the check: " + kind);
  }
  return { build, kinds: Object.keys(C_), rng, swings, ups, sma, macd, channel, profile };
})();
if (typeof module !== "undefined") module.exports = PCGen;

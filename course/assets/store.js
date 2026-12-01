// Student data store. Everything the course saves goes through here.
// Locally it uses the browser. At FC integration this file is the only
// thing that changes: the same get/set calls go to FC's server instead.
const Store = (() => {
  const NS = "pc:";
  const mem = {};
  const read = k => {
    try { const v = localStorage.getItem(NS + k); return v === null ? undefined : JSON.parse(v); }
    catch (e) { return mem[k]; }
  };
  const write = (k, v) => {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* private mode: memory only */ }
  };
  return {
    get: (lesson, key, fallback) => { const v = read(lesson + "/" + key); return v === undefined ? fallback : v; },
    set: (lesson, key, value) => write(lesson + "/" + key, value),
    reset: lesson => {
      try { Object.keys(localStorage).filter(k => k.startsWith(NS + lesson + "/")).forEach(k => localStorage.removeItem(k)); } catch (e) {}
      Object.keys(mem).filter(k => k.startsWith(lesson + "/")).forEach(k => delete mem[k]);
    },
  };
})();

// A whole percent for display. No 13 anywhere a student reads (owner, 17 Oct):
// 13 shows as 12, the last value actually reached.
function pctOf(f) { const v = Math.floor(f * 100 + 0.5); return v === 13 ? 12 : v; }

// Your hours at work (Av, 20 Oct): the student's hourly pay, kept on their
// own device, turns money at risk into hours of their work.
const Hours = {
  pay: () => Store.get("you", "pay", null),
  set: v => Store.set("you", "pay", v),
  // "7.5 hours", "about 40 hours"; empty without a pay.
  of: d => { const p = Hours.pay(); if (!p || !(d > 0)) return ""; const n = d / p; return n < 10 ? `${(Math.round(n * 2) / 2).toFixed(1).replace(/\.0$/, "")} hours` : `${Math.round(n)} hours`; },
  note: d => { const t = Hours.of(d); return t ? ` That is about ${t} of your work.` : ""; },
};

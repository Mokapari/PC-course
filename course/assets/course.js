// Course-wide logic: the module manifest (content/course.json), progress
// per lesson and module, access, and the cumulative totals shown on the
// home page. Progress only ever counts up: no streaks, no red for a miss.
//
// Access: a module opens when it is released and the module before it is
// complete. Access is held per module so a future per-module price can sit
// on top of this without changing the lessons. ?preview lifts the locks.

const Course = (() => {
  const qs = new URLSearchParams(location.search);
  // DRAFT ONLY, remove before release (owner, 18 Oct): the locks toggle is
  // kept between visits so draft review never meets a locked lesson.
  // ?preview turns locks off, ?locks turns them back on.
  const DRAFT_KEY = "pc:draft/locksOff";
  try { if (qs.has("preview")) localStorage.setItem(DRAFT_KEY, "1"); if (qs.has("locks")) localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  const preview = (() => { try { return localStorage.getItem(DRAFT_KEY) === "1"; } catch (e) { return qs.has("preview"); } })();
  const setLocks = on => { try { on ? localStorage.removeItem(DRAFT_KEY) : localStorage.setItem(DRAFT_KEY, "1"); } catch (e) {} location.reload(); };
  addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("button");
    b.className = "btn draft-locks";
    b.textContent = preview ? "Draft: locks off \u00b7 turn on" : "Draft: locks on \u00b7 turn off";
    b.onclick = () => setLocks(preview);
    document.body.append(b);
  });
  let M = null, lessons = {};

  async function load() {
    M = await fetch("content/course.json").then(r => r.json());
    const built = M.modules.flatMap(m => m.lessons.filter(l => l.built).map(l => l.id));
    const list = await Promise.all(built.map(id => fetch(`content/${id}.json`).then(r => r.json())));
    list.forEach(L => { lessons[L.id] = L; });
    visit();
    return M;
  }

  const partsOf = id => lessons[id] ? lessons[id].parts.filter(p => p.kind !== "held").map(p => p.id) : [];
  const lessonFrac = id => { const p = partsOf(id); if (!p.length) return 0; const d = Store.get(id, "_done", {}); return p.filter(x => d[x]).length / p.length; };
  const moduleFrac = m => m.lessons.length ? m.lessons.reduce((a, l) => a + lessonFrac(l.id), 0) / m.lessons.length : 0;
  const complete = m => m.lessons.length > 0 && m.lessons.every(l => lessonFrac(l.id) === 1);
  // A module once completed stays completed for access, so redoing it never
  // locks the module after it.
  const kept = () => Store.get("course", "kept", { parts: 0, graded: [], done: [] });
  const everDone = m => complete(m) || kept().done.includes(m.n);
  function unlocked(m) {
    if (preview) return true;
    if (!m.released) return false;
    const i = M.modules.indexOf(m);
    return i === 0 || everDone(M.modules[i - 1]);
  }
  const module = n => M.modules.find(m => String(m.n) === String(n));
  // One lesson's lock, the same on the module page, the lesson page and the
  // trainer (audit, Av, 2 Nov): its module is open and every lesson before it
  // is done. The brief and warm-up never lock the lessons after it.
  function lessonOpen(id) {
    if (preview) return true;
    const m = M.modules.find(x => x.lessons.some(l => l.id === id));
    if (!m || !unlocked(m)) return false;
    let prev = true;
    for (const l of m.lessons) {
      if (l.id === id) return !!l.built && prev;
      if (!/-start$/.test(l.id)) prev = prev && lessonFrac(l.id) === 1;
    }
    return false;
  }

  // Redo a module: its lessons start fresh. The trainer is untouched, and
  // totals keep what was earned, since totals only ever count up.
  function resetModule(m) {
    const k = kept(), ever = Store.get("course", "ever", {});
    if (complete(m) && !k.done.includes(m.n)) k.done.push(m.n);
    m.lessons.filter(l => l.built).forEach(l => {
      Object.keys(Store.get(l.id, "_done", {})).forEach(p => { ever[l.id + "/" + p] = true; });
      // Stamps kept by lesson, so a regraded chapter stamps once (audit, Av, 2 Nov).
      if (Store.get(l.id, "_grade", null) && !(k.graded = k.graded || []).includes(l.id)) k.graded.push(l.id);
      Store.reset(l.id);
    });
    Store.set("course", "kept", k);
    Store.set("course", "ever", ever);
  }

  // The student's own date, not UTC: in the US the UTC day turns in the
  // evening (audit, Av, 2 Nov).
  const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // Comebacks: returning after three or more days away counts once.
  function visit() {
    const today = localDay();
    const st = Store.get("course", "visits", { last: null, comebacks: 0, days: 0 });
    if (st.last !== today) {
      if (st.last && (new Date(today) - new Date(st.last)) / 864e5 >= 3) { st.comebacks++; st.justBack = today; }
      st.days++;
      st.last = today;
      Store.set("course", "visits", st);
    }
  }
  const backToday = () => Store.get("course", "visits", {}).justBack === localDay();

  function totals() {
    const ids = Object.keys(lessons);
    const k = kept();
    // Distinct parts ever finished: this run's, plus any finished before a redo.
    const ever = new Set(Object.keys(Store.get("course", "ever", {})));
    ids.forEach(id => Object.keys(Store.get(id, "_done", {})).forEach(p => ever.add(id + "/" + p)));
    const partsDone = ever.size;
    const tr = M.modules.map(m => Store.get("trainer-m" + m.n, "state", null)).filter(Boolean);
    const answered = tr.reduce((a, s) => a + (s.answered || 0), 0);
    const correct = tr.reduce((a, s) => a + (s.correct || 0), 0);
    // A personal best counts once its round has passed (audit, Av, 2 Nov).
    const bests = tr.reduce((a, s) => a + Object.values(s.best || {}).filter(b => b && b.time != null).length, 0);
    const stamps = new Set([...(k.graded || []), ...ids.filter(id => Store.get(id, "_grade", null))]).size
      + (Store.get("orientation", "signature", {}).date ? 1 : 0)
      + M.modules.filter(everDone).length
      + tr.filter(s => s.mastered).length;
    // What there is to earn so far, where a total exists (owner, 18 Oct: "x of y").
    const rel = M.modules.filter(m => m.released);
    const partsAll = ids.reduce((a, id) => a + partsOf(id).length, 0);
    const stampsAll = ids.filter(id => lessons[id].parts.some(p => p.kind === "test")).length + (lessons.orientation ? 1 : 0)
      + rel.length + rel.filter(m => m.trainer).length;
    return { partsDone: Math.min(partsDone, partsAll), partsAll, answered, correct, bests, stamps: Math.min(stamps, stampsAll), stampsAll,
             comebacks: Store.get("course", "visits", {}).comebacks || 0 };
  }

  // Local development only: a page left open across a rebuild mixes old
  // scripts with new content (blank or squeezed pages). When the build stamp
  // changes, offer a reload instead.
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) {
    let first = null;
    const check = () => fetch("content/build.json", { cache: "no-store" }).then(r => r.json()).then(b => {
      if (first === null) first = b.at;
      else if (b.at !== first && !document.getElementById("rebuilt")) {
        const bar = document.createElement("div");
        bar.id = "rebuilt"; bar.className = "rebuilt";
        bar.innerHTML = "The site was rebuilt. <button class=\"btn primary\">Reload</button>";
        bar.querySelector("button").onclick = () => location.reload();
        document.body.append(bar);
      }
    }).catch(() => {});
    check(); setInterval(check, 15000);
  }

  // Keep ?preview on internal links.
  const link = href => preview ? href + (href.includes("?") ? "&" : "?") + "preview" : href;

  return { load, lessons, lessonFrac, moduleFrac, complete, everDone, resetModule, unlocked, lessonOpen, module, totals, backToday, link, preview, get M() { return M; } };
})();

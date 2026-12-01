/* Video prototype engine (Av, 2 Nov): every frame is a pure function of
   time. Scenes declare keyframes on channels (opacity, offset, scale,
   rotation, line draw, wipe, count, colour); render(t) works out every
   channel at t. So the player can scrub, stays in sync with the voice,
   and the same scene code can be stepped frame by frame to an MP4 later.
   No libraries. Stage: SVG, 1920 x 1080. */
const PV = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const W = 1920, H = 1080;
  let wipes = 0; // page wide: two players on one page must not share clip ids
  const C = { ground: "#0e0e0e", plate: "#f1eee8", ink: "#111111", cream: "#f0eee9", dim: "#8b8984", red: "#c72026",
              line: "#3a3833", level: "#ee8f3e", tag: "#f39a4c", up: "#bccd84", upEdge: "#7f914a", dn: "#d4504f", dnEdge: "#a33535",
              wickUp: "#7f914a", wickDn: "#a33535", faint: "#d9d4ca" };
  const F = { sans: "Inter, 'Helvetica Neue', Arial, sans-serif", num: "'D-DIN', Inter, sans-serif", big: "'D-DIN Condensed', 'D-DIN', Inter, sans-serif" };

  const EASE = {
    lin: p => p,
    out: p => 1 - Math.pow(1 - p, 3),
    in: p => p * p * p,
    io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
    back: p => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
    expo: p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p),
  };

  // ------------------------------------------------------------ elements
  let defs = null;
  const el = (tag, attrs = {}, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  // A group placed at (x, y); its channels move it from there.
  const g = (parent, x = 0, y = 0, attrs = {}) => { const e = el("g", attrs, parent); e._b = { x, y }; e.setAttribute("transform", `translate(${x} ${y})`); return e; };
  const text = (parent, x, y, s, o = {}) => el("text", {
    x, y, fill: o.fill || C.ink, "font-family": o.font || F.sans, "font-size": o.size || 40, "font-weight": o.weight || 500,
    "text-anchor": o.anchor || "start", "letter-spacing": o.ls, "font-style": o.italic ? "italic" : null, opacity: o.o,
  }, parent, s);
  const kicker = (parent, x, y, s, o = {}) => text(parent, x, y, s.toUpperCase(), Object.assign({ size: 30, weight: 700, ls: "0.14em" }, o));
  const rect = (parent, x, y, w, h, fill, o = {}) => el("rect", Object.assign({ x, y, width: w, height: h, fill }, o), parent);
  const line = (parent, x1, y1, x2, y2, stroke = C.ink, w = 4, o = {}) => el("line", Object.assign({ x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "square" }, o), parent);
  const path = (parent, d, stroke = C.ink, w = 4, o = {}) => el("path", Object.assign({ d, stroke, "stroke-width": w, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, o), parent);
  // A wipe: the group shows only inside a box whose width (or height) grows.
  const wipe = (parent, x, y, w, h, dir = "x") => {
    const id = "pvw" + (++wipes), cp = el("clipPath", { id }, defs), r = rect(cp, x, y, dir === "x" ? 0 : w, dir === "y" ? 0 : h, "#000");
    const grp = el("g", { "clip-path": `url(#${id})` }, parent);
    grp._wipe = { r, x, y, w, h, dir };
    return grp;
  };

  // ------------------------------------------------------------ timeline
  let chans = [], sfxList = [];
  // Sound cues: short, soft, only on key moments (signalling, not music).
  const sfx = (t, kind, gain = 1) => sfxList.push({ t: +t.toFixed(3), kind, gain });
  const chan = new Map();
  // k(el, prop, [t, value, ease], ...): keyframes on one channel.
  const k = (e, prop, ...frames) => {
    const key = e;
    let m = chan.get(key);
    if (!m) { m = {}; chan.set(key, m); }
    if (!m[prop]) { m[prop] = []; chans.push([e, prop, m[prop]]); }
    m[prop].push(...frames.map(f => ({ t: f[0], v: f[1], e: EASE[f[2] || "out"] })));
  };
  const lerp = (a, b, p) => a + (b - a) * p;
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, p) => "#" + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], p)).toString(16).padStart(2, "0")).join("");
  const at = (fr, t) => {
    if (t <= fr[0].t) return fr[0].v;
    for (let i = 1; i < fr.length; i++) {
      const a = fr[i - 1], b = fr[i];
      if (t < b.t) {
        const p = b.e((t - a.t) / (b.t - a.t || 1));
        return typeof a.v === "string" ? (p < 1 ? (a.v[0] === "#" && b.v[0] === "#" ? mix(a.v, b.v, p) : a.v) : b.v) : lerp(a.v, b.v, p);
      }
    }
    return fr[fr.length - 1].v;
  };
  // list: a player's own channels, so two players on one page do not share them.
  const render = (t, list = chans) => {
    const tf = new Map();
    for (const [e, prop, fr] of list) {
      const v = at(fr, t);
      if (prop === "o") e.setAttribute("opacity", Math.max(0, Math.min(1, v)));
      else if (prop === "x" || prop === "y" || prop === "s" || prop === "r") { let s = tf.get(e); if (!s) tf.set(e, s = { x: 0, y: 0, s: 1, r: 0 }); s[prop] = v; }
      else if (prop === "draw") { const L = e._len || (e._len = e.getTotalLength()); e.setAttribute("stroke-dasharray", `${L} ${L}`); e.setAttribute("stroke-dashoffset", L * (1 - v)); }
      else if (prop === "wipe") { const w = e._wipe; if (w.dir === "x") w.r.setAttribute("width", Math.max(0, w.w * v)); else if (w.dir === "y") w.r.setAttribute("height", Math.max(0, w.h * v)); else { w.r.setAttribute("x", w.x + w.w * (1 - v)); w.r.setAttribute("width", Math.max(0, w.w * v)); } }
      else if (prop === "count") e.textContent = e._fmt ? e._fmt(v) : Math.round(v);
      else if (prop === "fill" || prop === "stroke") e.setAttribute(prop, v);
      else if (prop === "w") e.setAttribute("width", Math.max(0, v));
      else if (prop === "h") { const b = e._base; e.setAttribute("height", Math.max(0, v)); if (b && b.grow === "up") e.setAttribute("y", b.y + b.h - v); }
    }
    for (const [e, s] of tf) {
      const b = e._b || { x: 0, y: 0 };
      e.setAttribute("transform", `translate(${b.x + s.x} ${b.y + s.y}) rotate(${s.r}) scale(${s.s})`);
    }
  };
  const finish = () => { for (const c of chans) c[2].sort((a, b) => a.t - b.t); };

  // ------------------------------------------------------------ helpers
  // in: fade and rise from dy; out: fade.
  // Things arrive a touch ahead of the word that names them (pacing pass).
  const show = (e, t, o = {}) => {
    t -= o.early == null ? .12 : o.early;
    const d = o.d || .5, dy = o.dy == null ? 28 : o.dy;
    k(e, "o", [t, 0], [t + d, o.to == null ? 1 : o.to, o.ease]);
    if (dy) k(e, "y", [t, dy], [t + d, 0, o.ease || "out"]);
    if (o.s0) k(e, "s", [t, o.s0], [t + d, 1, o.ease || "back"]);
  };
  const hide = (e, t, d = .4, to = 0) => k(e, "o", [t, null], [t + d, to, "io"]);
  const dimTo = (e, t, to, d = .5) => k(e, "o", [t, null], [t + d, to, "io"]);
  const draw = (e, t, d = .8, ease = "io") => k(e, "draw", [t, 0], [t + d, 1, ease]);
  const wipeIn = (e, t, d = .7, ease = "io") => k(e, "wipe", [t, 0], [t + d, 1, ease]);
  // Word-by-word reveal of a line built from tspans, between t0 and t1.
  const words = (parent, x, y, s, t0, t1, o = {}) => {
    const tx = text(parent, x, y, "", o);
    const ws = s.split(" ");
    const parts = ws.map((w, i) => el("tspan", { fill: (o.red && o.red.includes(i)) ? C.red : null }, tx, (i ? " " : "") + w));
    parts.forEach((p, i) => { const tt = t0 + (t1 - t0) * i / Math.max(1, ws.length); k(p, "o", [tt, 0], [tt + .28, 1]); });
    return tx;
  };
  // Null-valued "from" frames take the channel's value at that moment.
  const fixNulls = () => {
    for (const [, , fr] of chans) {
      fr.sort((a, b) => a.t - b.t);
      for (let i = 0; i < fr.length; i++) if (fr[i].v == null) fr[i].v = i ? fr[i - 1].v : 1;
    }
  };

  // ------------------------------------------------------------ player
  function player(host, o) {
    const wrap = document.createElement("div"); wrap.className = "pv";
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "pv-stage", role: "img", "aria-label": o.title });
    defs = el("defs", {}, svg);
    rect(svg, 0, 0, W, H, C.ground);
    const root = el("g", {}, svg);
    const cc = document.createElement("div"); cc.className = "pv-cc";
    const stageBox = document.createElement("div"); stageBox.className = "pv-box"; stageBox.append(svg, cc);
    const bar = document.createElement("div"); bar.className = "pv-bar";
    const play = document.createElement("button"); play.className = "btn primary"; play.textContent = "Play";
    const scrub = document.createElement("input"); scrub.type = "range"; scrub.min = 0; scrub.max = o.length; scrub.step = 0.01; scrub.value = 0; scrub.className = "pv-scrub";
    const time = document.createElement("span"); time.className = "pv-time";
    const ccb = document.createElement("button"); ccb.className = "btn pick sel"; ccb.textContent = "Captions on";
    // Learner-paced segments (research: Rey et al. 2019): scene by scene,
    // with a tick on the track for each scene and a red one for each question.
    const prevB = document.createElement("button"); prevB.className = "btn pv-step"; prevB.textContent = "\u2039"; prevB.setAttribute("aria-label", "Previous scene");
    const nextB = document.createElement("button"); nextB.className = "btn pv-step"; nextB.textContent = "\u203a"; nextB.setAttribute("aria-label", "Next scene");
    const track = document.createElement("div"); track.className = "pv-track"; track.append(scrub);
    const scenes = (o.scenes || []).slice().sort((a, b) => a.t - b.t);
    const asks = (o.asks || []).slice().sort((a, b) => a.t - b.t);
    const tick = (at, cls) => { const d = document.createElement("span"); d.className = "pv-tick " + cls; d.style.left = (100 * at / o.length) + "%"; track.append(d); };
    scenes.forEach(sc => tick(sc.t, "")); asks.forEach(a => tick(a.t, "ask"));
    bar.append(play, ...(scenes.length ? [prevB, nextB] : []), track, time, ccb);
    // Questions in the video (Av, 3 Nov: all four Ch 1 videos): at a red
    // tick the video stops on the finished board and asks before the next
    // scene. One answer, kept in the lesson's store under the same key the
    // old player used, so it still counts wherever it counted before.
    const askBox = document.createElement("div"); askBox.className = "vid-ask pv-ask"; askBox.hidden = true;
    stageBox.append(askBox);
    wrap.append(stageBox, bar);
    host.append(o.bare ? svg : wrap);

    chans = []; chan.clear(); sfxList = [];
    o.build(root, { k, show, hide, dimTo, draw, wipeIn, words, g, text, kicker, rect, line, path, el, wipe, sfx, C, F, W, H, EASE });
    fixNulls(); finish();
    const mine = chans, renderMine = t => render(t, mine);
    if (o.bare) { renderMine(0); return { render: renderMine, length: o.length, sfx: sfxList.slice() }; }

    const audio = new Audio(o.audio); audio.preload = "auto";
    let playing = false, t = 0, ccOn = true, lastT = 0, asking = false;
    const mem = {}, store = o.store || { get: kk => mem[kk] || { pick: null }, set: (kk, v) => { mem[kk] = v; } };
    const answered = a => store.get(a.key).pick !== null;
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const caption = t => { const b = o.captions.find(c => t >= c.t - .05 && t < c.t + c.d + .25); return b ? b.text : ""; };
    const paint = () => { renderMine(t); scrub.value = t; time.textContent = `${fmt(t)} / ${fmt(o.length)}`; cc.textContent = ccOn ? caption(t) : ""; cc.hidden = asking || !ccOn || !cc.textContent; cc.style.display = ccOn ? "" : "none"; };
    // Stops when its page is left (paged lessons) or the clip ends.
    const loop = () => {
      if (!playing) return;
      if (!wrap.isConnected || (!wrap.offsetParent && !wrap.closest(".enl"))) return stop();
      t = audio.currentTime;
      const a = asks.find(q => lastT < q.t && t >= q.t && !answered(q));
      lastT = t;
      if (a) return ask(a);
      if (audio.ended) { playing = false; play.textContent = "Play again"; }
      paint(); requestAnimationFrame(loop);
    };
    // One player answers the keys and plays at a time (Videos page, audit 18 Nov):
    // the one last touched or started. Starting one pauses the one before.
    const me = { stop: () => stop(), wrap }; wrap.dataset.pv = 1;
    const take = () => { const was = document.__pvActive; if (was && was !== me) was.stop(); document.__pvActive = me; };
    wrap.addEventListener("pointerdown", () => { document.__pvActive = me; });
    wrap.addEventListener("focusin", () => { document.__pvActive = me; });
    const go = () => { if (asking) return; take(); if (t >= o.length - .05) { t = 0; audio.currentTime = 0; } lastT = t; audio.play(); playing = true; play.textContent = "Pause"; loop(); };
    const stop = () => { audio.pause(); playing = false; play.textContent = "Play"; };
    const seek = s => { t = Math.max(0, Math.min(o.length, s)); audio.currentTime = t; lastT = t; paint(); };
    const ask = a => {
      audio.pause(); playing = false; asking = true; t = a.t; audio.currentTime = a.t; paint();
      play.disabled = prevB.disabled = nextB.disabled = scrub.disabled = true; play.textContent = "Play";
      const st = { pick: null }, row = document.createElement("div"); row.className = "opts";
      const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; e.textContent = txt; return e; };
      askBox.replaceChildren(mk("div", "label", "Before the next scene"), mk("p", "prompt", a.prompt), row);
      askBox.hidden = false; cc.hidden = true;
      a.options.forEach((op, i) => { const b = mk("button", "btn pick", op); row.append(b); b.onclick = () => {
        if (st.pick !== null) return; st.pick = i; store.set(a.key, st);
        row.querySelectorAll(".btn").forEach((x, m) => x.classList.add(m === a.correct ? "right" : m === i ? "wrong" : "x"));
        const on = mk("button", "btn primary", "Carry on");
        on.onclick = () => { askBox.hidden = true; asking = false; play.disabled = prevB.disabled = nextB.disabled = scrub.disabled = false; go(); };
        askBox.append(mk("p", "tr-note", a.note), on); on.focus();
      }; });
      row.querySelector(".btn").focus({ preventScroll: true });
    };
    // Scene steps land just after the scene's first frame, so the picture is there.
    const sceneAt = s => { let i = -1; scenes.forEach((sc, k) => { if (s >= sc.t - .01) i = k; }); return i; };
    prevB.onclick = () => { const i = sceneAt(t); seek(i < 0 ? 0 : (t - scenes[i].t > 1.5 || i === 0 ? scenes[i].t : scenes[i - 1].t)); };
    nextB.onclick = () => { const i = sceneAt(t); if (i + 1 < scenes.length) seek(scenes[i + 1].t); };
    play.onclick = () => playing ? stop() : go();
    scrub.oninput = () => seek(+scrub.value);
    ccb.onclick = () => { ccOn = !ccOn; ccb.classList.toggle("sel", ccOn); ccb.textContent = ccOn ? "Captions on" : "Captions off"; paint(); };
    document.addEventListener("keydown", e => {
      if (e.target.tagName === "INPUT" && e.target.type !== "range") return;
      if (e.target.tagName === "TEXTAREA" || asking || (!wrap.offsetParent && !wrap.closest(".enl"))) return;
      const shown = w => !!(w.offsetParent || w.closest(".enl")), act = document.__pvActive;
      if (act && act !== me && shown(act.wrap)) return;
      if ((!act || !shown(act.wrap)) && [...document.querySelectorAll("[data-pv]")].filter(shown).length > 1) return;
      if (e.key === " ") { e.preventDefault(); playing ? stop() : go(); }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); seek(t + (e.key === "ArrowRight" ? 5 : -5)); }
    });
    // ?t=seconds opens at that moment (review and screenshots).
    const q = new URLSearchParams(location.search).get("t");
    if (q) { t = +q; audio.currentTime = t; lastT = t; }
    paint();
    return { seek, render: renderMine, length: o.length, sfx: sfxList.slice(), stop };
  }

  return { player, C, F, W, H };
})();

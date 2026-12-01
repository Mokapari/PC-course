// Narrated video player. A video is drawn live, not a rendered file: the
// segment's own visual (the redrawn book chart or the diagram) on a 16:9
// stage, one cue at a time. Each cue is one or more verbatim lines and the
// picture change that goes with them (content/videos.json, built by
// tools/content_videos.py).
//
// Audio: one continuous take per video (owner, 18 Oct), media/voice/<take>.m4a,
// with each cue's start time; the picture follows the audio clock. Without
// a take the browser's voice reads the cues back to back. Captions are
// always the verbatim line, one sentence at a time.

const Video = (() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let all = null;
  const load = base => all || (all = fetch(base + "content/videos.json").then(r => r.json()));
  // A sentence ends at . ? or ! followed by a space, so "2.0" and "$11.17" stay whole.
  const sentences = t => t.split(/(?<=[.?!]["”)]?)\s+/).map(x => x.trim()).filter(Boolean);
  const words = t => t.split(/\s+/).length;

  // Space plays or pauses the video in view (Av, 19 Oct), unless the
  // student is typing or has a button focused.
  const players = [];
  document.addEventListener("keydown", e => {
    if (e.code !== "Space" || e.repeat || e.target.closest("input, textarea, select, button, [contenteditable]")) return;
    const p = players.find(x => { const r = x.host.getBoundingClientRect(); return x.host.offsetParent && r.bottom > 0 && r.top < innerHeight; });
    if (p) { e.preventDefault(); p.toggle(); }
  });

  // The most natural voice the browser offers, for the fallback only.
  const pickVoice = () => {
    const vs = ("speechSynthesis" in window ? speechSynthesis.getVoices() : []).filter(v => /^en[-_]/.test(v.lang));
    const score = v => (/premium|enhanced|natural|neural/i.test(v.name) ? 40 : 0) + (/^Google US English/.test(v.name) ? 30 : 0)
      + (/^(Samantha|Daniel|Ava|Evan|Zoe|Nathan|Allison|Susan|Tom)\b/.test(v.name) ? 20 : 0) + (v.lang === "en-US" ? 5 : 0) + (v.localService ? 1 : 0);
    return vs.sort((a, b) => score(b) - score(a))[0] || null;
  };

  // host: element to fill. spec: one video. visual: the segment's visual.
  // base: path from the page to course/ ("" or "../"). opts.lesson: the
  // lesson the answers save under; without it the video does not pause to ask.
  function mount(host, spec, visual, base = "", opts = {}) {
    const stage = el("div", "vid");
    const pic = el("div", "stage-pic");
    const big = el("div", "vid-big");
    const title = el("div", "title");
    title.append(el("div", "label", spec.label), el("h2", "", spec.title));
    const end = el("div", "end"), pair = el("div", "pair");
    spec.end.forEach((w, k) => pair.append(el("span", k === spec.end.length - 1 ? "hot" : "", w)));
    end.append(pair);
    const cc = el("div", "cc");
    const askBox = el("div", "vid-ask");
    askBox.hidden = true;
    stage.append(pic, big, title, end, askBox);
    const bar = el("div", "vbar");
    const play = el("button", "btn primary", "Play");
    const dots = el("div", "dots");
    const vbtn = el("button", "btn pick sel", "Voice on");
    const cbtn = el("button", "btn pick sel", "Captions on");
    const note = el("div", "vnote");
    bar.append(play, dots, vbtn, cbtn);
    host.append(stage, cc, bar, note);

    const cues = spec.cues, take = spec.audio;
    const audio = take ? new Audio(base + "media/voice/" + take.file) : null;
    if (audio) audio.preload = "auto";
    note.textContent = take ? (take.voice === "stand-in" ? "Stand-in computer voice, one take, until his recording is in." : "Recorded voice.")
      : "Stand-in voice: the browser reads his lines until the recording is in.";
    let at = 0, playing = false, voice = true, run = 0, data = null;
    const chartReady = visual.type === "chart" ? PCChart.load(base + visual.data).then(d => { data = d; }) : Promise.resolve();

    // ---------------------------------------------------------- the picture
    // Each visual of this video is built once per reset and kept, so taps
    // made before a swap are still there when it comes back.
    const views = {}, rv = { R: 1.5 };
    let shown = null, chart = null, sent = 0, titleTill = null;
    // Scene parts carry data-at "group.sentence" (diagrams.js, video scenes).
    // A cue opens a group with show:NAME or on:NAME; its parts show as the
    // voice reaches that sentence of the cue. Groups of earlier cues stay shown.
    const groups = new Map();
    const settle = () => groups.forEach((v, g) => groups.set(g, "done"));
    const reveal = j => {
      sent = j;
      pic.querySelectorAll("[data-at]").forEach(e => {
        const [g, n] = e.dataset.at.split("."), st = groups.get(g);
        e.classList.toggle("in", st === "done" || (st === "live" && j >= +n));
      });
      if (titleTill != null && j >= titleTill) title.classList.add("off");
    };
    const specFor = name => name === "main" ? visual : (spec.visuals || {})[name];
    const view = name => {
      if (views[name]) return views[name];
      const v = specFor(name), box = el("div", "view");
      if (v.type === "chart") chart = PCChart.create(box, data, { label: v.alt, min: v.range[0], max: v.range[1], buildMs: 40 });
      else {
        const d = Diagrams.make(v.name, v);
        // R-Value: keep the stepper, hidden, so the video can drive it.
        d.querySelectorAll(".dg-ctl").forEach(c => v.name === "rvalue" ? c.classList.add("vid-hidden") : c.remove());
        box.append(d);
      }
      return (views[name] = box);
    };
    const showView = name => { const v = view(name); if (shown !== v) { pic.replaceChildren(v); shown = v; } pic.classList.add("on"); reveal(sent); };
    const reset = () => {
      title.classList.remove("off"); end.classList.remove("on"); big.classList.remove("on"); pic.className = "stage-pic";
      pic.replaceChildren(); for (const k in views) delete views[k]; shown = null; chart = null; rv.R = 1.5; groups.clear(); titleTill = null;
      view("main"); pic.append(views.main); shown = views.main;
    };
    const act1 = (a, k, instant) => {
      const [name, arg] = a.split(":");
      if (name === "title") { title.classList.remove("off"); return; }
      title.classList.add("off");
      if (name !== "big") big.classList.remove("on");
      if (name === "stage") pic.classList.add("on");
      if (name === "show" || name === "on") { if (groups.get(arg) !== "done") groups.set(arg, "live"); }
      if (name === "show") showView(arg);
      if (name === "build" && chart) instant ? chart.shown() : chart.build();
      if (name === "eose" && chart) {
        chart.show(chart.callout(chart.n - 1, data.bookLevels.close, visual.label));
        if (instant) pic.querySelectorAll(".a").forEach(x => x.classList.add("on"));
      }
      if (name === "focus") pic.classList.add("focus");
      if (name === "tap") { const t = shown && shown.querySelectorAll("[data-tap]")[+arg]; if (t) t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
      if (name === "r") {
        const want = +arg, btns = [...(shown || pic).querySelectorAll(".vid-hidden .btn")];
        while (rv.R < want && btns[1]) { btns[1].click(); rv.R += .5; }
        while (rv.R > want && btns[0]) { btns[0].click(); rv.R -= .5; }
      }
      if (name === "big") { big.textContent = cues[k].big; big.classList.toggle("over", pic.classList.contains("on")); big.classList.add("on"); }
      if (name === "end") end.classList.add("on");
    };
    const act = (k, instant) => {
      settle(); titleTill = null;
      if (!cues[k].act) { title.classList.add("off"); if (!instant) big.classList.remove("on"); reveal(instant ? 99 : 0); return; }
      const as = cues[k].act.split(" ");
      // A title with a scene: the title holds for the first sentence, then the scene takes over.
      if (as.includes("title") && as.some(a => a.startsWith("show:"))) { titleTill = 1; as.sort((a, b) => (a === "title") - (b === "title")); }
      as.forEach(a => act1(a, k, instant));
      if (instant) settle();
      reveal(instant ? 99 : 0);
    };
    // The picture at the start of cue k: rebuilt, then every earlier action replayed instantly.
    const draw = k => { reset(); for (let i = 0; i < k; i++) act(i, true); big.classList.remove("on"); if (k === 0) title.classList.remove("off"); };

    // ---------------------------------------------------------- captions
    // One sentence at a time, timed by its share of the cue's words.
    const lines = cues.map(c => { const ss = sentences(c.say), n = words(c.say); let acc = 0; return ss.map(s => { const at0 = acc / n; acc += words(s); return [at0, s]; }); });
    const cueLen = k => take ? (k + 1 < cues.length ? take.times[k + 1] : audio.duration || take.times[k] + 10) - take.times[k] : 0;
    const caption = (k, frac) => { const ls = lines[k]; let s = ls[0][1], j = 0; ls.forEach(([f, t], i) => { if (frac >= f) { s = t; j = i; } }); if (cc.textContent !== s) cc.textContent = s; return j; };

    const paint = () => [...dots.children].forEach((b, k) => { b.className = k < at ? "done" : k === at ? "now" : ""; });
    cues.forEach((c, k) => { const b = el("button"); b.setAttribute("aria-label", "Cue " + (k + 1)); b.onclick = () => seek(k); dots.append(b); });

    // ---------------------------------------------------------- playback
    const enter = k => { at = k; paint(); act(k, false); caption(k, 0); };
    // A hold between scenes (Av, 19 Oct): before the picture changes, the
    // voice pauses so the finished board can be read. About 1.5 s, plus
    // reading time for the words on the board, capped.
    const sceneOf = k => { for (let i = k; i >= 0; i--) { const sw = (cues[i].act || "").split(" ").find(a => a.startsWith("show:")); if (sw) return sw; } return "main"; };
    const newScene = k => k > 0 && ((cues[k].act || "").split(" ").includes("end") || sceneOf(k) !== sceneOf(k - 1));
    const holdMs = () => 1500 + Math.min(3500, words(pic.textContent.trim() || "x") * 220);
    let heldAt = -1;
    // Pause and place (Av, 20 Oct): where the next scene has a question
    // (spec.asks, the same ones as Step through it), the video stops on the
    // finished board and asks it first. One answer, shared with the stepper,
    // and it earns the board's card in the deck. Asked once; after that the
    // usual hold. Voiced takes only; the browser voice fallback does not ask.
    const firstCue = {};
    scenes(spec).forEach((sc, j) => { firstCue[cues.indexOf(sc.cues[0])] = j; });
    const asks = {}; (opts.lesson ? spec.asks || [] : []).forEach(a => { asks[a.before] = a; });
    const askKey = j => "ask/" + spec.take + "/" + j;
    const places = {}; (opts.lesson ? spec.places || [] : []).forEach(p => { places[p.before] = p; });
    const placeKey = j => "place/" + spec.take + "/" + j;
    // A scene with a place does the place in the video; its question stays in Step through it.
    const pending = k => { const j = firstCue[k], a = asks[j]; return a && !places[j] && Store.get(opts.lesson, askKey(j), { pick: null }).pick === null ? j : null; };
    const pendingPlace = k => { const j = firstCue[k]; return places[j] && Store.get(opts.lesson, placeKey(j), null) === null ? j : null; };
    const resume = me => { askBox.hidden = true; askBox.classList.remove("place"); play.disabled = false; if (run !== me) return; audio.play().catch(stop); requestAnimationFrame(tick); };
    // Pause and place, the placing (Av, 20 Oct): the setup board, a line to
    // drag (or boxes to tap), Place it, then the answer drawn over theirs.
    const NS = "http://www.w3.org/2000/svg";
    const svgEl = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.append(e); return e; };
    const place = (j, me) => {
      const p = places[j], fig = Diagrams.make(p.board, {}), svg = fig.matches("svg") ? fig : fig.querySelector("svg");
      fig.querySelectorAll("[data-at]").forEach(e => e.classList.add("in"));
      const done = el("button", "btn primary", "Place it");
      const foot = el("div", "place-foot");
      askBox.replaceChildren(el("div", "label", "Before the next scene"), el("p", "prompt", p.prompt), fig, foot);
      askBox.classList.add("place"); askBox.hidden = false; play.disabled = true;
      const pt = e => { const m = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(m); };
      const finish = (val, ok) => {
        Store.set(opts.lesson, placeKey(j), { val, ok });
        const mark = svgEl("g", {}, svg);
        if (p.kind === "line") {
          svgEl("rect", { x: 60, y: p.ok[0], width: 840, height: p.ok[1] - p.ok[0], fill: "#c72026", opacity: .12 }, mark);
          if (p.at != null) svgEl("line", { x1: 60, x2: 900, y1: p.at, y2: p.at, stroke: "#c72026", "stroke-width": 3 }, mark);
        } else p.taps.forEach((b, i) => svgEl("rect", { x: b[0], y: b[1], width: b[2], height: b[3], fill: "none", stroke: i === p.correct ? "#c72026" : "transparent", "stroke-width": 3 }, mark));
        const on = el("button", "btn primary", "Carry on");
        on.onclick = () => resume(me);
        foot.replaceChildren(el("span", "verdict " + (ok ? "ok" : "no"), ok ? "Right" : "Not quite"), el("p", "tr-note", p.note), on); on.focus();
      };
      if (p.kind === "line") {
        let y = p.start, live = true;
        const g = svgEl("g", { class: "place-line" }, svg);
        const line = svgEl("line", { x1: 60, x2: 900, stroke: "#141414", "stroke-width": 4, "stroke-dasharray": "14 8" }, g);
        const knob = svgEl("circle", { cx: 900, r: 14, fill: "#141414" }, g);
        const read = p.r || p.rl ? svgEl("text", { x: 892, "text-anchor": "end", "font-size": 22, "font-family": "EB Garamond, serif", fill: "#141414" }, g) : null;
        const set = v => {
          y = Math.max(40, Math.min(520, v));
          [["y1", y], ["y2", y]].forEach(([k, val]) => line.setAttribute(k, val)); knob.setAttribute("cy", y);
          // r: the line is the target (gain moves); rl: [base, gain], the line is the loss.
          if (read && p.r) { const R = (p.r[0] - y) / (p.r[1] - p.r[0]); read.setAttribute("y", y - 20); read.textContent = R > 0 ? "gain \u00f7 loss = " + R.toFixed(1) : "no gain"; }
          if (read && p.rl) { const L = p.rl[0] - y; read.setAttribute("y", y - 20); read.textContent = L > 0 ? "gain \u00f7 loss = " + (p.rl[1] / L).toFixed(1) : "no loss"; }
        };
        set(y);
        let drag = false;
        svg.style.touchAction = "none"; svg.style.cursor = "ns-resize";
        svg.addEventListener("pointerdown", e => { if (!live) return; drag = true; svg.setPointerCapture(e.pointerId); set(pt(e).y); });
        svg.addEventListener("pointermove", e => { if (drag && live) set(pt(e).y); });
        svg.addEventListener("pointerup", () => { drag = false; });
        // Keys for the line: up and down move it.
        svg.tabIndex = 0; svg.setAttribute("aria-label", p.prompt + " Up and down arrows move the line.");
        svg.addEventListener("keydown", e => { if (!live) return; if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); set(y + (e.key === "ArrowUp" ? -6 : 6)); } });
        done.onclick = () => { live = false; svg.style.cursor = ""; finish(Math.round(y), y >= p.ok[0] && y <= p.ok[1]); };
        foot.append(done);
      } else {
        p.taps.forEach((b, i) => {
          const hit = svgEl("rect", { x: b[0], y: b[1], width: b[2], height: b[3], fill: "transparent", class: "place-hit", tabindex: 0, role: "button", "aria-label": (p.names || ["Candle A", "Candle B"])[i] }, svg);
          const pick = () => { if (svg.dataset.done) return; svg.dataset.done = 1; finish(i, i === p.correct); };
          hit.addEventListener("click", pick); hit.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        });
        foot.append(el("span", "dim", p.hint || "Tap a candle on the picture."));
      }
    };
    const ask = (j, me) => {
      const a = asks[j], st = { pick: null }, row = el("div", "opts");
      askBox.replaceChildren(el("div", "label", "Before the next scene"), el("p", "prompt", a.prompt), row);
      askBox.hidden = false; play.disabled = true;
      a.options.forEach((o, i) => { const b = el("button", "btn pick", o); row.append(b); b.onclick = () => {
        if (st.pick !== null) return; st.pick = i; Store.set(opts.lesson, askKey(j), st);
        row.querySelectorAll(".btn").forEach((x, m) => x.classList.add(m === a.correct ? "right" : m === i ? "wrong" : "x"));
        const on = el("button", "btn primary", "Carry on");
        on.onclick = () => resume(me);
        askBox.append(el("p", "tr-note", a.note), on); on.focus();
      }; });
    };
    const tick = () => {
      if (!playing || !audio) return;
      const t = audio.currentTime;
      while (at + 1 < cues.length && t >= take.times[at + 1]) {
        if (newScene(at + 1) && heldAt !== at + 1) {
          heldAt = at + 1; audio.pause(); reveal(99);
          const me = run, j = pending(at + 1), q = pendingPlace(at + 1);
          if (q !== null) { place(q, me); return; }
          if (j !== null) { ask(j, me); return; }
          setTimeout(() => { if (run !== me) return; audio.play().catch(stop); requestAnimationFrame(tick); }, holdMs());
          return;
        }
        enter(at + 1);
      }
      const j = caption(at, Math.max(0, (t - take.times[at]) / cueLen(at)));
      if (j !== sent) reveal(j);
      requestAnimationFrame(tick);
    };
    // Without a take: the browser's voice, every sentence queued at once so
    // there is no gap between lines; each cue's first sentence moves the picture.
    const speakFrom = (k, me) => {
      speechSynthesis.cancel();
      const v = pickVoice();
      for (let i = k; i < cues.length; i++) {
        sentences(cues[i].readAs || cues[i].say).forEach((s, j, ss) => {
          const u = new SpeechSynthesisUtterance(s); if (v) u.voice = v; u.rate = 1;
          u.onstart = () => { if (run !== me) return; if (j === 0) enter(i); else cc.textContent = sentences(cues[i].say)[j] || cc.textContent; reveal(j); };
          if (i === cues.length - 1 && j === ss.length - 1) u.onend = () => { if (run === me) finish(); };
          speechSynthesis.speak(u);
        });
      }
    };
    // Voice off and no take: the pictures run on a reading clock.
    const timedFrom = async (k, me) => {
      for (let i = k; i < cues.length && run === me; i++) {
        enter(i); reveal(99);
        await new Promise(r => setTimeout(r, 900 + words(cues[i].say) * 360));
      }
      if (run === me) finish();
    };
    const finish = () => { at = cues.length; paint(); stop(); };
    const stop = () => {
      playing = false; run++;
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (audio) audio.pause();
      play.textContent = "Play";
    };
    const go = async () => {
      const me = ++run; playing = true; play.textContent = "Pause";
      if (at >= cues.length) { at = 0; heldAt = -1; draw(0); if (audio) audio.currentTime = 0; }
      if (audio) {
        audio.muted = !voice;
        if (audio.readyState < 1) { audio.load(); await new Promise(r => audio.addEventListener("loadedmetadata", r, { once: true })); if (run !== me) return; }
        // Paused during a hold: carry on from the hold, do not replay the cue.
        const fromHold = heldAt === at + 1 && audio.currentTime >= take.times[at + 1];
        if (!fromHold && (audio.currentTime < take.times[at] || audio.currentTime >= (take.times[at + 1] ?? Infinity))) audio.currentTime = take.times[at];
        if (!fromHold) enter(at);
        try { await audio.play(); } catch (e) { stop(); return; }
        audio.onended = () => { if (run === me) finish(); };
        requestAnimationFrame(tick);
      } else if (voice && "speechSynthesis" in window) speakFrom(at, me);
      else timedFrom(at, me);
    };
    function seek(k) {
      const was = playing; stop(); at = k; heldAt = k; draw(k); cc.textContent = ""; paint();
      askBox.hidden = true; askBox.classList.remove("place"); play.disabled = false;
      if (audio) audio.currentTime = take.times[k];
      if (was) go();
    }
    play.onclick = () => playing ? stop() : go();
    players.push({ host: stage, toggle: () => play.click(), stop: () => { if (playing) stop(); } });
    vbtn.onclick = () => { voice = !voice; vbtn.textContent = voice ? "Voice on" : "Voice off"; vbtn.classList.toggle("sel", voice); if (audio) audio.muted = !voice; else if (playing) { const k = at; stop(); at = k; go(); } };
    cbtn.onclick = () => { const off = cc.classList.toggle("off"); cbtn.textContent = off ? "Captions off" : "Captions on"; cbtn.classList.toggle("sel", !off); };
    chartReady.then(() => { draw(0); paint(); });
    return { stop };
  }

  // The video's scenes in order: each board's name, the lines spoken over it
  // and their cues. Shared by Step through it and the deck.
  function scenes(spec) {
    const list = [];
    let cur = null;
    spec.cues.forEach(c => {
      const acts = (c.act || "").split(" ");
      const sw = acts.find(a => a.startsWith("show:"));
      const name = sw ? sw.slice(5) : acts.includes("stage") ? "main" : acts.includes("end") ? null : cur && cur.name;
      if (name && (!cur || cur.name !== name)) list.push(cur = { name, lines: [], cues: [] });
      if (cur && name) { cur.lines.push(c.say); cur.cues.push(c); }
    });
    return list;
  }

  // Stop every player whose page is hidden (paged lesson, Av, 2 Nov).
  const stopHidden = () => players.forEach(p => { if (!p.host.offsetParent) p.stop(); });
  return { load, mount, scenes, stopHidden };
})();

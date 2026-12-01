// Section 2: the ecosystem map (Av, 20 Oct: four alternates). From HB Ch 22:
// "The whole thing rests on one rule I never bend: PROTECT CAPITAL first,
// and let every other decision grow from there." Owner, 18 Oct: not a path
// (not everyone comes through it in order), no centre product, no free or
// paid labels, no prices; "the full self-study program", not "course".
(() => {
  const { K, plate, serif, outline, dashed } = CMP;
  const { BG, INK, RED, MID, BAND, s, tx, cap, ln, rect, dot } = K;
  const groups = D => D.find(D.orientation, o => o.name === "ecosystem").groups;
  const here = (g, x, y, a = "start") => { dot(g, a === "start" ? x - 12 : x + 12, y - 6, 5, RED); };
  const item = (g, x, y, it, o = {}) => { tx(g, x, y, it.name, { f: "serif", s: o.s || 19, c: it.here ? RED : INK, a: o.a || "start" }); if (it.here) { here(g, x, y, o.a); cap(g, o.a === "end" ? x : x, y + 16, "you are here", RED, { s: 9, a: o.a || "start" }); } };

  CMP.add({
    id: "ecosystem", group: "Ecosystem map", title: "Where this course fits: the MrNotAdvice ecosystem",
    where: "Orientation, Where this course fits",
    idea: "Everything rests on PROTECT CAPITAL (HB Ch 22); the course is one part among the books, practice, trading alongside and community; not a path, no centre product",
    now: "PROTECT CAPITAL bar in the middle, four groups hanging off hairlines; owner: \"doesn't quite feel right\"",
    asis: D => Diagrams.make("ecosystem", D.find(D.orientation, o => o.name === "ecosystem")),
    opts: [
      ["Grows from the rule: PROTECT CAPITAL is the ground; four stems rise from it, each carrying its group", D => {
        const g = plate("The ecosystem growing from PROTECT CAPITAL", 960, 560), G = groups(D);
        rect(g, 40, 470, 880, 54, RED);
        tx(g, 480, 505, "PROTECT CAPITAL", { a: "middle", s: 22, w: 700, ls: "0.1em", c: "#fff" });
        G.forEach((b, k) => {
          const x = 70 + k * 222;
          ln(g, x + 6, 470, x + 6, 116, INK, 1.4);
          cap(g, x + 20, 100, b.group, MID, { s: 12 });
          let yy = 140;
          b.items.forEach(it => { const ls = K.wrap(it.name, 19); ls.forEach((l, i) => tx(g, x + 20, yy + i * 21, l, { f: "serif", s: 18, c: it.here ? RED : INK })); if (it.here) { dot(g, x + 8, yy - 6, 5, RED); cap(g, x + 20, yy + 16, "you are here", RED, { s: 9 }); yy += 12; } yy += ls.length * 21 + 22; });
        });
        tx(g, 40, 50, "Rests on one rule.", { f: "serif", s: 28 });
        tx(g, 40, 76, "PROTECT CAPITAL first, and let every other decision grow from there.", { f: "serif", i: 1, s: 16, c: MID });
        return g;
      }],
      ["Four columns on one foundation: the groups stand side by side on a red plinth; nothing in the middle, nothing first", D => {
        const g = plate("Four columns standing on PROTECT CAPITAL", 960, 560), G = groups(D);
        G.forEach((b, k) => {
          const x = 40 + k * 222, w = 206;
          rect(g, x, 60, w, 40, INK); tx(g, x + w / 2, 86, b.group.toUpperCase(), { a: "middle", s: 13, w: 700, ls: "0.1em", c: BG });
          rect(g, x + 10, 100, w - 20, 330, BAND);
          b.items.forEach((it, j) => { const words = K.wrap(it.name, 20); words.forEach((l, i) => tx(g, x + w / 2, 140 + j * 58 + i * 20, l, { f: "serif", s: 17, c: it.here ? RED : INK, a: "middle" })); if (it.here) cap(g, x + w / 2, 140 + j * 58 + words.length * 20 - 2, "you are here", RED, { a: "middle", s: 9 }); });
        });
        rect(g, 30, 430, 900, 16, INK, { opacity: .15 });
        rect(g, 20, 446, 920, 60, RED);
        tx(g, 480, 484, "PROTECT CAPITAL", { a: "middle", s: 22, w: 700, ls: "0.1em", c: "#fff" });
        tx(g, 480, 536, "The one rule under all of it.", { f: "serif", i: 1, s: 17, a: "middle" });
        return g;
      }],
      ["A contents page: the rule as the heading, the four groups listed like a book's contents, this course marked", D => {
        const g = plate("The ecosystem as a contents page", 960, 560), G = groups(D);
        cap(g, 60, 64, "the mrnotadvice ecosystem · hb ch 22", MID, { s: 12 });
        tx(g, 60, 112, "PROTECT CAPITAL", { s: 34, w: 800, ls: "0.06em", c: RED });
        tx(g, 60, 142, "first, and let every other decision grow from there.", { f: "serif", i: 1, s: 20 });
        ln(g, 60, 170, 900, 170, INK, 1);
        G.forEach((b, k) => {
          const x = 60 + (k % 2) * 430, y = 214 + Math.floor(k / 2) * 170;
          cap(g, x, y, b.group, INK, { s: 13 });
          ln(g, x, y + 10, x + 380, y + 10, BAND, 1);
          const half = Math.ceil(b.items.length / 2) > 3 ? 3 : Math.ceil(b.items.length / 2);
          b.items.forEach((it, j) => { const col = j < half ? 0 : 1; item(g, x + 18 + col * 200, y + 40 + (j % half) * 30, it, { s: 17 }); });
        });
        return g;
      }],
      ["The program as a frame: the full self-study program drawn around the parts it holds, across the groups (contents from the 16 Oct notes, Av to confirm)", D => {
        const g = plate("The full self-study program as a frame around the parts it holds", 960, 560), G = groups(D);
        // Program contents, 16 Oct notes: the course, the books, Discord, one-to-one meetings, trade ideas, the video library, Substack.
        const inProgram = ["The Handbook", "The Workbook", "This course", "Video Lessons and the AI Agent", "Daily Trade Ideas", "Discord", "Substack"];
        rect(g, 40, 470, 880, 50, RED);
        tx(g, 480, 502, "PROTECT CAPITAL", { a: "middle", s: 20, w: 700, ls: "0.1em", c: "#fff" });
        const list = G.map(b => ({ group: b.group, items: b.items.filter(it => it.name !== "The full self-study program") }));
        list.forEach((b, k) => {
          const x = 60 + k * 222;
          cap(g, x, 70, b.group, MID, { s: 12 });
          b.items.forEach((it, j) => {
            const y = 120 + j * 64, inn = inProgram.includes(it.name);
            if (inn) rect(g, x - 12, y - 30, 200, 48, BAND);
            K.wrap(it.name, 20).forEach((l, i) => tx(g, x, y - 4 + i * 18, l, { f: "serif", s: 16, c: it.here ? RED : INK }));
            if (it.here) cap(g, x, y + 12 + (it.name.length > 20 ? 14 : 0), "you are here", RED, { s: 9 });
          });
        });
        rect(g, 40, 420, 18, 18, BAND); tx(g, 66, 435, "inside the full self-study program", { f: "serif", i: 1, s: 17 });
        tx(g, 920, 435, "contents to confirm", { f: "serif", i: 1, s: 15, c: MID, a: "end" });
        return g;
      }],
    ],
  });
})();

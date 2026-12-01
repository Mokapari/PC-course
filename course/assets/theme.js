/* Theme switch. Night grid B is the course look (Av, 31 Oct). ?theme=old
   shows the look before it for this tab, ?theme=ng-a the study with brand
   type; ?theme=ng-b goes back. Kept per tab (sessionStorage), so links keep
   it. Load in <head>, before paint. */
(function () {
  const q = new URLSearchParams(location.search).get("theme");
  if (q) sessionStorage.setItem("pc-theme", q);
  document.documentElement.dataset.theme = sessionStorage.getItem("pc-theme") || "ng-b";
})();

// Type scale (Av, 12 Nov, 1A; on by default since Av's yes, 20 Nov): the one
// set of sizes; ?type=old shows the sizes before it. Kept per tab, like the theme.
(function () {
  // In a frame (the review page) the link decides for that frame alone.
  const q = new URLSearchParams(location.search).get("type");
  if (q && window === top) sessionStorage.setItem("pc-type", q);
  if ((q || sessionStorage.getItem("pc-type") || "new") === "new") document.documentElement.dataset.type = "scale";
})();

/*
 * SprintZero brand runtime for the templates (classic script, works on file://).
 * - ?theme=light|dark    sets <html data-theme> (light is the primary edition)
 * - ?w=&h=               artboard size (else the artboard's data-w/data-h)
 * - ?text=               overrides [data-text] (simple HTML allowed: <br>, <span>)
 * - [data-mark="ticks"]  the 72-tick mark; [data-mark="ring"] the small cut (from marks.js)
 * - [data-ruler]         the 72-hour ruler: 73 ticks, day boundaries tallest
 * - [data-arrow]         the CTA's small dial
 * Sets window.__brandReady = true once fonts are loaded and everything is drawn.
 */
(function () {
  var params = new URLSearchParams(location.search);
  document.documentElement.dataset.theme = params.get("theme") === "dark" ? "dark" : "light";

  var art = document.querySelector(".artboard");
  if (art) {
    var w = Number(params.get("w") || art.dataset.w || 1200);
    var h = Number(params.get("h") || art.dataset.h || 630);
    art.style.setProperty("--w", w + "px");
    art.style.setProperty("--h", h + "px");
    document.documentElement.classList.add(h > w ? "portrait" : w > h ? "landscape" : "square");
  }

  function dial() {
    var n = 12, out = "";
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      var x = 10 + 6.2 * Math.cos(a), y = 10 + 8 * Math.sin(a);
      var nx = Math.cos(a), ny = Math.sin(a) * (6.2 / 8), l = Math.hypot(nx, ny);
      nx /= l; ny /= l;
      out += '<line x1="' + (x - nx * 1.6).toFixed(2) + '" y1="' + (y - ny * 1.6).toFixed(2) + '" x2="' + (x + nx * 1.6).toFixed(2) + '" y2="' + (y + ny * 1.6).toFixed(2) + '" stroke="currentColor" stroke-width="1.5"/>';
    }
    return '<svg viewBox="0 0 20 20" aria-hidden="true">' + out + "</svg>";
  }

  function hydrate() {
    var text = params.get("text");
    if (text) document.querySelectorAll("[data-text]").forEach(function (el) { el.innerHTML = text; });
    document.querySelectorAll("[data-mark]").forEach(function (el) {
      el.innerHTML = el.dataset.mark === "ticks" ? window.SZ_MARKS.mark72 : window.SZ_MARKS.ring;
    });
    document.querySelectorAll("[data-ruler]").forEach(function (el) {
      var html = "";
      for (var h = 0; h <= 72; h++) {
        var kind = h === 0 ? "day start" : h % 24 === 0 ? "day" : h % 6 === 0 ? "six" : "hour";
        html += '<i class="' + kind + '"></i>';
      }
      el.innerHTML = html;
    });
    document.querySelectorAll("[data-arrow]").forEach(function (el) { el.outerHTML = dial(); });
  }

  function imagesReady() {
    return Promise.all([].slice.call(document.images).map(function (img) {
      return img.complete ? null : new Promise(function (r) { img.onload = img.onerror = r; });
    }));
  }

  window.__brandReady = false;
  document.fonts.ready.then(function () {
    hydrate();
    return imagesReady();
  }).then(function () {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { window.__brandReady = true; });
    });
  });
})();

/*
 * SprintZero brand runtime for the templates (classic script, works on file://).
 * - ?theme=light|dark    sets <html data-theme> (day print is the primary edition)
 * - ?w=&h=               artboard size (else the artboard's data-w/data-h)
 * - ?text=               overrides [data-text] (simple HTML allowed: <br>, <span class="line">)
 * - [data-mark="dots"]   the 72-dot mark; [data-mark="ring"] the small cut (from marks.js)
 * - [data-op]            text printed in two plates (green, then pink out of register)
 * - [data-wordmark]      the wordmark: ring mark, SPRINTZERO in two plates, "Studios"
 * - [data-dots]          the 72-hour dot ruler
 * - [data-arrow]         the CTA arrow
 * - [data-hex="--token"] prints the token's value as resolved on that element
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

  var ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function hydrate() {
    var text = params.get("text");
    if (text) document.querySelectorAll("[data-text]").forEach(function (el) { el.innerHTML = text; });

    document.querySelectorAll("[data-wordmark]").forEach(function (el) {
      el.classList.add("wordmark");
      el.innerHTML =
        '<span data-mark="ring"></span>' +
        '<span class="word">SprintZero<span class="p" aria-hidden="true">SprintZero</span></span>' +
        (el.dataset.wordmark === "bare" ? "" : '<span class="studios">Studios</span>');
    });
    document.querySelectorAll("[data-mark]").forEach(function (el) {
      el.innerHTML = el.dataset.mark === "dots" ? window.SZ_MARKS.dots : window.SZ_MARKS.ring;
    });
    document.querySelectorAll("[data-op]").forEach(function (el) {
      var html = el.innerHTML;
      el.classList.add("op");
      if (el.dataset.op) {
        var off = el.dataset.op.split(" ");
        el.style.setProperty("--mx", off[0]);
        el.style.setProperty("--my", off[1] || off[0]);
      }
      el.innerHTML = '<span class="g">' + html + '</span><span class="p" aria-hidden="true">' + html + "</span>";
    });
    document.querySelectorAll("[data-dots]").forEach(function (el) {
      var out = "";
      for (var i = 0; i < 72; i++) {
        var day = i % 24 === 0;
        var s = i === 0 ? 1 : 0.3 + 0.62 * (i / 71);
        out += '<i class="' + (day ? "day" : "") + '" style="--s:' + s.toFixed(3) + '"></i>';
      }
      el.innerHTML = out;
    });
    document.querySelectorAll("[data-arrow]").forEach(function (el) { el.outerHTML = ARROW; });
    document.querySelectorAll("[data-hex]").forEach(function (el) {
      el.textContent = getComputedStyle(el).getPropertyValue(el.dataset.hex).trim().toUpperCase();
    });
  }

  function imagesReady() {
    return Promise.all([].slice.call(document.images).map(function (img) {
      return img.complete ? null : new Promise(function (r) { img.onload = img.onerror = r; });
    }));
  }

  window.__brandReady = false;
  document.fonts.ready.then(function () {
    hydrate();
    return document.fonts.ready;
  }).then(imagesReady).then(function () {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { window.__brandReady = true; });
    });
  });
})();

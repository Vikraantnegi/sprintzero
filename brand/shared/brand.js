/*
 * SprintZero brand runtime for the templates (classic script, works on file://).
 * - ?theme=light|dark    sets <html data-theme>: light is the Survey edition (primary), dark is Night
 * - ?w=&h=               artboard size (else the artboard's data-w/data-h)
 * - ?text=               overrides [data-text] (simple HTML allowed: <br>, <span class="line">)
 * - [data-mark="zero"]   the slashed zero; [data-mark="tile"] the zero on the survey-ink tile (from marks.js)
 * - [data-wordmark]      the wordmark: the zero, SPRINTZERO, "Studios"
 * - [data-summit]        the Summit map (from summit.js): 72 contours, the route, its camps. Options:
 *                          data-scale   px per map unit (map is 1440 x 900 units)   default 1
 *                          data-focus   "summit" | "base" | "x,y" map point          default summit
 *                          data-at      "0.5 0.5" where the focus sits in the box (fractions)
 *                          data-camps   "t0:right,t24,t60,t72" camps to draw (id[:left|right|below[:nosub]])
 *                          data-label   camp title size in px (default 22); data-sub="1" adds sub labels
 *                          data-route="off" hides the route; data-idx="1" labels the 24H/48H contours
 * - [data-ruler]         the 72-hour ruler: a tick per hour
 * - [data-compass]       north arrow + coordinate; [data-scalebar] the "1 contour = 1 hour" bar
 * - [data-fit="min"]     shrinks the element's font-size (down to min px) until its .line children fit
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

  var NS = "http://www.w3.org/2000/svg";
  var ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var FONTS = [
    '800 20px "Barlow Condensed"', '700 20px "Barlow Condensed"', '600 20px "Barlow Condensed"', '500 20px "Barlow Condensed"',
    '400 20px "Barlow"', '500 20px "Barlow"', '600 20px "Barlow"',
    '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"',
  ];

  function svg(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var r1 = function (n) { return Math.round(n * 10) / 10; };

  /** Draws the Summit map into box: contours, route, camps. Placement is by focus point + scale, so no crop maths in templates. */
  function drawSummit(box) {
    var S = window.SZ_SUMMIT;
    if (!S) return;
    var rect = box.getBoundingClientRect();
    var W = rect.width;
    var H = rect.height;
    var scale = Number(box.dataset.scale || 1);
    var f = box.dataset.focus || "summit";
    var fp = f === "summit" ? S.summit : f === "base" ? S.base : f.split(",").map(Number);
    var at = (box.dataset.at || "0.5 0.5").split(/\s+/).map(Number);
    // The map is 1440 x 900 units: raise the scale if the box would otherwise run past its edge.
    scale = Math.max(scale, (at[0] * W) / fp[0], ((1 - at[0]) * W) / (S.w - fp[0]), (at[1] * H) / fp[1], ((1 - at[1]) * H) / (S.h - fp[1]));
    var x0 = fp[0] - (at[0] * W) / scale;
    var y0 = fp[1] - (at[1] * H) / scale;
    var root = svg("svg", { width: W, height: H, viewBox: [r1(x0), r1(y0), r1(W / scale), r1(H / scale)].join(" "), "aria-hidden": "true" });
    var u = function (px) { return r1((px * 100) / scale) / 100; };

    var g = svg("g", { opacity: box.dataset.dim || "1" }, root);
    S.contours.forEach(function (c) {
      var cls = "sm-contour" + (c.k % 24 === 0 ? " i24" : c.k % 6 === 0 ? " m6" : "");
      svg("path", { d: c.d, class: cls }, g);
    });

    if (box.dataset.idx) {
      S.idxLabels.forEach(function (l) {
        var t = svg("text", { x: l.x - u(30), y: l.y, class: "sm-idx", "font-size": u(17), "stroke-width": u(5) }, root);
        t.textContent = l.k + "H";
      });
    }

    if (box.dataset.route !== "off") {
      svg("path", { d: S.routeD, class: "sm-casing" }, root);
      svg("path", { d: S.routeD, class: "sm-route" }, root);
    }

    var title = Number(box.dataset.label || 22);
    var showSub = Boolean(box.dataset.sub);
    var list = (box.dataset.camps || "t0:right,t24,t60,t72").split(",");
    list.forEach(function (token) {
      var p = token.split(":");
      var camp = S.camps.filter(function (c) { return c.id === p[0].trim(); })[0];
      if (!camp) return;
      var side = p[1] || (camp.left ? "left" : "right");
      var sub = showSub && p[2] !== "nosub";
      var x = camp.at[0];
      var y = camp.at[1];
      var isSummit = camp.id === "t72";
      var r = isSummit ? 12 : 9;
      if (isSummit) svg("circle", { cx: x, cy: y, r: u(r + 15), class: "sm-pulse" }, root);
      svg("circle", { cx: x, cy: y, r: u(r), class: isSummit ? "sm-summit" : "sm-camp" }, root);

      var dir = side === "left" ? -1 : 1;
      var below = side === "below";
      var tx = below ? x : x + dir * u(r + 12);
      var anchor = below ? "middle" : dir < 0 ? "end" : "start";
      var dy = u(camp.dy || 0);
      var fs = title;
      var sfs = Math.max(12, Math.round(fs * 0.6));
      var ty = below ? y + u(r + 10 + fs * 0.8) : sub ? y - u(2) + dy : y + u(fs * 0.34) + dy;
      var t = svg("text", { x: r1(tx), y: r1(ty), class: "sm-title", "text-anchor": anchor, "font-size": u(fs), "stroke-width": u(7) }, root);
      t.textContent = camp.title;
      if (sub) {
        var s = svg("text", { x: r1(tx), y: r1(ty + u(sfs + 5)), class: "sm-sub", "text-anchor": anchor, "font-size": u(sfs), "stroke-width": u(5) }, root);
        s.textContent = camp.sub;
      }
    });

    box.appendChild(root);
  }

  function hydrate() {
    var text = params.get("text");
    if (text) document.querySelectorAll("[data-text]").forEach(function (el) { el.innerHTML = text; });

    document.querySelectorAll("[data-wordmark]").forEach(function (el) {
      el.classList.add("wordmark");
      el.innerHTML =
        '<span data-mark="zero"></span>' +
        '<span class="word">SprintZero</span>' +
        (el.dataset.wordmark === "bare" ? "" : '<span class="studios">Studios</span>');
    });
    document.querySelectorAll("[data-mark]").forEach(function (el) {
      el.innerHTML = el.dataset.mark === "tile" ? window.SZ_MARKS.tile : window.SZ_MARKS.zero;
    });
    document.querySelectorAll("[data-ruler]").forEach(function (el) {
      var out = "";
      for (var i = 0; i <= 72; i++) {
        var cls = i % 24 === 0 ? "day" : i % 6 === 0 ? "six" : "";
        if (i === 72) cls += " last";
        out += '<i class="' + cls + '" style="left:' + ((i / 72) * 100).toFixed(3) + '%"></i>';
      }
      el.innerHTML = out;
    });
    document.querySelectorAll("[data-compass]").forEach(function (el) {
      el.classList.add("compass");
      var coord = el.dataset.compass || "30.73°N 76.78°E · Chandigarh";
      el.innerHTML =
        '<svg viewBox="0 0 26 50" aria-hidden="true">' +
        '<text x="13" y="13" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="16" fill="var(--ink)">N</text>' +
        '<path d="M13 19 L24 49 L13 41 Z" fill="var(--ink)"/>' +
        '<path d="M13 19 L2 49 L13 41 Z" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<span class="stamp">' + coord + "</span>";
    });
    document.querySelectorAll("[data-scalebar]").forEach(function (el) {
      el.classList.add("scalebar");
      el.innerHTML = '<span class="stamp">1 contour = 1 hour</span><i></i>';
    });
    document.querySelectorAll("[data-arrow]").forEach(function (el) { el.outerHTML = ARROW; });
    document.querySelectorAll("[data-hex]").forEach(function (el) {
      el.textContent = getComputedStyle(el).getPropertyValue(el.dataset.hex).trim().toUpperCase();
    });
    document.querySelectorAll("[data-fit]").forEach(function (el) {
      var min = Number(el.dataset.fit) || 20;
      var size = parseFloat(getComputedStyle(el).fontSize);
      var lines = [].slice.call(el.querySelectorAll(".line"));
      if (!lines.length) lines = [el];
      var over = function () { return lines.some(function (l) { return l.scrollWidth > l.clientWidth + 1; }); };
      while (size > min && over()) {
        size -= 1;
        el.style.fontSize = size + "px";
      }
    });
    document.querySelectorAll("[data-summit]").forEach(drawSummit);
  }

  function imagesReady() {
    return Promise.all([].slice.call(document.images).map(function (img) {
      return img.complete ? null : new Promise(function (r) { img.onload = img.onerror = r; });
    }));
  }

  window.__brandReady = false;
  Promise.all(FONTS.map(function (f) { return document.fonts.load(f); }))
    .then(function () { return document.fonts.ready; })
    .then(function () {
      hydrate();
      return document.fonts.ready;
    })
    .then(imagesReady)
    .then(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { window.__brandReady = true; });
      });
    });
})();

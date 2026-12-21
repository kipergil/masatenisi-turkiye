/* Masa Tenisi Türkiye: /kanallar sayfasında arama, kategori süzme ve sıralama.
   Liste sunucudan düz HTML gelir; süzgeçler ana sayfadaki gibi açılır menülerdedir. */
(function () {
  "use strict";
  var q = document.getElementById("kq"), katOpts = document.getElementById("kat-opts");
  if (!q || !katOpts) return;
  var MAP = { "ı": "i", "İ": "i", "I": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c" };
  function fold(s) { return String(s || "").replace(/[ıİIşŞğĞüÜöÖçÇ]/g, function (c) { return MAP[c]; }).toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var items = [].slice.call(document.querySelectorAll(".kanal-grup .kanal")).map(function (el, i) {
    return { el: el, home: el.parentNode, i: i, kat: el.dataset.kat, ad: el.dataset.ad || "", takipci: +el.dataset.takipci || 0, hay: fold(el.dataset.ara) };
  });
  var groups = [].slice.call(document.querySelectorAll(".kanal-grup"));
  var flat = document.getElementById("k-flat");
  var tr = new Intl.Collator("tr");
  var total = items.length;
  var state = { kat: "", sira: "kategori" };

  // Adres çubuğundan: ?kategori=…&sirala=…
  var p = new URLSearchParams(location.search);
  if (katOpts.querySelector('[data-kat="' + (p.get("kategori") || "").replace(/"/g, "") + '"]')) state.kat = p.get("kategori") || "";
  if (["takipci", "ad"].indexOf(p.get("sirala")) >= 0) state.sira = p.get("sirala");

  function writeURL() {
    var u = new URLSearchParams();
    if (state.kat) u.set("kategori", state.kat);
    if (state.sira !== "kategori") u.set("sirala", state.sira);
    var qs = u.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function apply() {
    var words = fold(q.value).split(/\s+/).filter(Boolean), n = 0;
    // Sıralama: kategoriye göre gruplar yerinde; diğerlerinde tek düz liste
    if (state.sira === "kategori") {
      items.forEach(function (it) { it.home.appendChild(it.el); });
    } else {
      var s = items.slice().sort(state.sira === "ad"
        ? function (a, b) { return tr.compare(a.ad, b.ad); }
        : function (a, b) { return b.takipci - a.takipci || tr.compare(a.ad, b.ad); });
      s.forEach(function (it) { flat.appendChild(it.el); });
    }
    flat.hidden = state.sira === "kategori";
    items.forEach(function (it) {
      var ok = (!state.kat || it.kat === state.kat) && words.every(function (w) { return it.hay.indexOf(w) >= 0; });
      it.el.hidden = !ok;
      if (ok) n++;
    });
    groups.forEach(function (g) { g.hidden = state.sira !== "kategori" || !g.querySelector(".kanal:not([hidden])"); });
    document.getElementById("k-empty").hidden = n > 0;
    document.getElementById("k-sub").textContent = n === total ? total + " kayıt" : n + " / " + total + " kayıt";

    // Menü düğmeleri ve seçili durum
    var katEl = katOpts.querySelector('[data-kat="' + state.kat + '"]');
    [].forEach.call(katOpts.querySelectorAll(".opt"), function (o) { o.setAttribute("aria-checked", String(o === katEl)); });
    document.getElementById("kat-face").textContent = state.kat ? katEl.dataset.ad : "Kategori";
    document.getElementById("dd-kat").classList.toggle("is-set", !!state.kat);
    var siraEl = document.querySelector('#sira-opts [data-sira="' + state.sira + '"]');
    [].forEach.call(document.querySelectorAll("#sira-opts .opt"), function (o) { o.setAttribute("aria-checked", String(o === siraEl)); });
    document.getElementById("sira-face").textContent = siraEl.dataset.kisa;
    document.getElementById("dd-sira").classList.toggle("is-set", state.sira !== "kategori");

    // Kaldırılabilir etiketler
    var pills = document.getElementById("pills"), h = "";
    if (state.kat) h += '<button type="button" class="pill" data-pill="kat" aria-label="' + esc(katEl.dataset.ad) + ' süzgecini kaldır">' + esc(katEl.dataset.ad) + X + '</button>';
    if (state.kat || q.value || state.sira !== "kategori") h += '<button type="button" class="style-toggle" data-pill="reset">Süzgeçleri temizle</button>';
    pills.innerHTML = h;
    pills.hidden = !h;
    writeURL();
  }

  function closeAll(except) {
    [].forEach.call(document.querySelectorAll("#filters details.dd[open]"), function (d) { if (d !== except) d.open = false; });
  }
  var qTimer;
  q.addEventListener("input", function () { clearTimeout(qTimer); qTimer = setTimeout(apply, 120); });
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("a, button");
    if (t && t.dataset.ddClose) { t.closest("details").open = false; return; }
    if (t && t.dataset.kat !== undefined && katOpts.contains(t)) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault(); state.kat = t.dataset.kat; closeAll(); apply(); return;
    }
    if (t && t.dataset.sira) { state.sira = t.dataset.sira; closeAll(); apply(); return; }
    if (t && t.dataset.pill === "kat") { state.kat = ""; apply(); return; }
    if (t && t.dataset.pill === "reset") { state.kat = ""; state.sira = "kategori"; q.value = ""; apply(); return; }
    if (!ev.target.closest("#filters details.dd")) closeAll();
  });
  document.addEventListener("toggle", function (ev) {
    var d = ev.target;
    if (!d.matches || !d.matches("#filters details.dd")) return;
    if (d.open) closeAll(d);
    document.getElementById("controls").classList.toggle("menu-open", !!document.querySelector("#filters details.dd[open]"));
  }, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    var o = document.querySelector("#filters details.dd[open]");
    if (o) { o.open = false; o.querySelector("summary").focus(); }
  });

  // Süzgeç çubuğu: aşağı kaydırırken çekilir, yukarı kaydırınca geri gelir.
  var ctl = document.getElementById("controls"), last = scrollY, ticking = false;
  addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = scrollY, stuck = ctl.getBoundingClientRect().top <= 0 && y > 200;
      if (!stuck || ctl.classList.contains("menu-open")) ctl.classList.remove("tucked");
      else if (y > last + 6) ctl.classList.add("tucked");
      else if (y < last - 6) ctl.classList.remove("tucked");
      ctl.classList.toggle("stuck", stuck);
      last = y; ticking = false;
    });
  }, { passive: true });
  ctl.addEventListener("focusin", function () { ctl.classList.remove("tucked"); });

  document.getElementById("dd-sira").hidden = false;
  apply();
})();

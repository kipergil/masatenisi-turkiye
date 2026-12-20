/* Masa Tenisi Türkiye: /kanallar sayfasında arama ve kategori süzme. Liste sunucudan düz HTML gelir. */
(function () {
  "use strict";
  var q = document.getElementById("kq"), chips = document.getElementById("kat-chips");
  if (!q || !chips) return;
  var MAP = { "ı": "i", "İ": "i", "I": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c" };
  function fold(s) { return String(s || "").replace(/[ıİIşŞğĞüÜöÖçÇ]/g, function (c) { return MAP[c]; }).toLowerCase(); }
  var items = [].slice.call(document.querySelectorAll(".kanal")).map(function (el) {
    return { el: el, kat: el.dataset.kat, hay: fold(el.dataset.ara) };
  });
  var groups = [].slice.call(document.querySelectorAll(".kanal-grup"));
  var total = items.length, kat = "";
  function apply() {
    var words = fold(q.value).split(/\s+/).filter(Boolean), n = 0;
    items.forEach(function (it) {
      var ok = (!kat || it.kat === kat) && words.every(function (w) { return it.hay.indexOf(w) >= 0; });
      it.el.hidden = !ok;
      if (ok) n++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector(".kanal:not([hidden])"); });
    document.getElementById("k-empty").hidden = n > 0;
    document.getElementById("k-sub").textContent = n === total ? total + " kayıt" : n + " / " + total + " kayıt";
    [].forEach.call(chips.querySelectorAll(".chip"), function (c) { c.setAttribute("aria-pressed", String(c.dataset.kat === kat)); });
  }
  q.addEventListener("input", apply);
  chips.addEventListener("click", function (ev) {
    var c = ev.target.closest(".chip");
    if (!c || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    kat = kat === c.dataset.kat ? "" : c.dataset.kat;
    apply();
  });
})();

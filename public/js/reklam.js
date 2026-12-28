/* Çerez tercihi ve reklam alanlarının doldurulması. Reklam ya da Google etiketi açıkken yüklenir (src/components/reklam.tsx). */
(function () {
  "use strict";
  var KEY = "ttt-cerez";
  var bant = document.getElementById("cerez");
  function oku() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function yaz(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function uygula(v) {
    var g = v === "evet" ? "granted" : "denied";
    if (window.gtag) window.gtag("consent", "update", { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
  }
  function goster() { if (bant) { bant.hidden = false; var b = bant.querySelector("[data-cerez-sec='evet']"); if (b) b.focus({ preventScroll: true }); } }
  function gizle() { if (bant) bant.hidden = true; }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest && ev.target.closest("[data-cerez-sec],[data-cerez-ac]");
    if (!t) return;
    if (t.hasAttribute("data-cerez-ac")) { ev.preventDefault(); goster(); return; }
    var v = t.getAttribute("data-cerez-sec");
    yaz(v); uygula(v); gizle();
  });
  if (!oku()) goster();
  document.querySelectorAll("[data-cerez-ac]").forEach(function (b) { b.hidden = false; });

  // Sayfadaki (ve listeye sonradan eklenen) boş reklam alanlarını doldurur.
  function doldur() {
    var bos = document.querySelectorAll("ins.adsbygoogle:not([data-adsbygoogle-status]):not([data-istendi])");
    for (var i = 0; i < bos.length; i++) {
      if (!bos[i].offsetWidth) continue;
      bos[i].setAttribute("data-istendi", "1");
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    }
  }
  // Liste her süzgeç değişiminde yeniden çizilir; yazarken her tuşta reklam istenmesin diye beklenir.
  var zaman = null;
  window.TTT_REKLAM = { doldur: function () { clearTimeout(zaman); zaman = setTimeout(doldur, 900); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", doldur); else doldur();
})();

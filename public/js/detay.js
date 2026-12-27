/* Masa Tenisi Türkiye: kayıt sayfasının (/tür/il/slug) etkileşimli parçaları: harita ve Paylaş düğmesi. */
(function () {
  "use strict";

  var C = window.TTT;
  var page = document.querySelector(".detail");
  if (!C || !page) return;

  [].forEach.call(document.querySelectorAll("[data-share]"), function (share) {
    share.addEventListener("click", function () {
      var status = document.getElementById("share-status");
      var title = document.querySelector(".detail-title").textContent;
      if (navigator.share) { navigator.share({ title: title, url: location.href }).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () { status.textContent = "Bağlantı kopyalandı"; },
          function () { status.textContent = "Paylaşmak için adres çubuğunu kopyalayın"; });
      } else { status.textContent = "Paylaşmak için adres çubuğunu kopyalayın"; }
    });
  });

  // Tek pinli küçük harita. Adres bilinmiyorsa pin yerine il/ilçe merkezinde bir daire çizilir.
  var el = document.getElementById("detail-map");
  if (!el) return;
  // Harita kodu ancak harita ekrana yaklaşınca yüklenir.
  function start() { C.loadLeaflet(false).then(draw, function () { el.textContent = "Harita yüklenemedi."; }); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
    }, { rootMargin: "300px" });
    io.observe(el);
  } else start();

  function draw() {
  var lat = Number(el.dataset.lat), lng = Number(el.dataset.lng), kesin = el.dataset.hassasiyet === "adres";
  var map = L.map(el, { scrollWheelZoom: false }).setView([lat, lng], kesin ? 15 : { mahalle: 14, ilce: 11 }[el.dataset.hassasiyet] || 9);
  L.tileLayer(C.TILE, { maxZoom: 18, attribution: C.ATTR }).addTo(map);
  if (kesin) {
    L.marker([lat, lng], {
      title: el.dataset.title || "",
      icon: L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 26], html: '<div class="pin cat-' + (el.dataset.cat || 0) + (el.dataset.sp ? " pin--sp" : "") + '"><span></span></div>' })
    }).addTo(map);
  } else {
    L.circle([lat, lng], { radius: { mahalle: 700, ilce: 3000 }[el.dataset.hassasiyet] || 9000, color: "#17408b", weight: 2, dashArray: "6 6", fillOpacity: 0.08 }).addTo(map);
  }
  }
})();

// Sponsor videosu: tıklanınca youtube-nocookie ile yüklenir.
(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".video-btn");
    if (!b) return;
    var box = b.parentNode, id = box.getAttribute("data-yt");
    if (!/^[\w-]{11}$/.test(id || "")) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    f.title = b.getAttribute("aria-label") || "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    box.replaceChild(f, b);
  });
})();

/* Liste sayfaları (app.js) ve kayıt sayfaları (detay.js) için ortak yardımcılar. Derleme adımı yok. */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Arama için sadeleştirme: "Çankaya" ile "cankaya" eşleşir.
  var TR_MAP = { "ı": "i", "İ": "i", "I": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c", "â": "a", "î": "i", "û": "u" };
  function fold(s) {
    return String(s || "").replace(/[ıİIşŞğĞüÜöÖçÇâîû]/g, function (c) { return TR_MAP[c]; }).toLowerCase();
  }

  // "Ankara" -> "Ankara'da", "İzmir" -> "İzmir'de", "Sinop" -> "Sinop'ta"
  function de(ad) {
    var s = ad.toLocaleLowerCase("tr"), last = "e";
    for (var i = 0; i < s.length; i++) if ("aıoueiöü".indexOf(s[i]) >= 0) last = s[i];
    var back = "aıou".indexOf(last) >= 0;
    var hard = "fstkçşhp".indexOf(s[s.length - 1]) >= 0;
    return ad + "'" + (hard ? "t" : "d") + (back ? "a" : "e");
  }

  function telHref(t) {
    var first = String(t || "").split(/[;,\/]| ve /)[0] || "";
    var digits = first.replace(/[^\d+]/g, "");
    return digits.length >= 7 ? "tel:" + digits : "";
  }

  function num(n) { return String(n).replace(".", ","); }

  // kuş uçuşu km
  function mesafe(aLat, aLng, bLat, bLng) {
    var p = Math.PI / 180;
    var x = (bLng - aLng) * p * Math.cos(((aLat + bLat) / 2) * p);
    var y = (bLat - aLat) * p;
    return 6371 * Math.sqrt(x * x + y * y);
  }

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    pinSmall: '<svg class="org-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    star: '<svg class="star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    near: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z"/></svg>'
  };

  var TILE = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  var ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar';

  // Harita kütüphanesi (Leaflet) yalnızca bir harita gerçekten gösterileceği zaman yüklenir.
  var CDN = "https://cdnjs.cloudflare.com/ajax/libs/";
  var LEAFLET = { css: [CDN + "leaflet/1.9.4/leaflet.min.css"], js: [CDN + "leaflet/1.9.4/leaflet.min.js"] };
  var CLUSTER = { css: [CDN + "leaflet.markercluster/1.5.3/MarkerCluster.min.css"], js: [CDN + "leaflet.markercluster/1.5.3/leaflet.markercluster.min.js"] };
  var loading = {};
  function loadOne(url, isCss) {
    if (!loading[url]) {
      loading[url] = new Promise(function (resolve, reject) {
        var el = document.createElement(isCss ? "link" : "script");
        if (isCss) { el.rel = "stylesheet"; el.href = url; } else { el.src = url; el.async = false; }
        el.onload = function () { resolve(); };
        el.onerror = function () { delete loading[url]; reject(new Error(url)); };
        document.head.appendChild(el);
      });
    }
    return loading[url];
  }
  function loadSet(set) {
    return Promise.all(set.css.map(function (u) { return loadOne(u, true); }).concat(set.js.map(function (u) { return loadOne(u, false); })));
  }
  /** withCluster: liste haritası için pin kümeleme eklentisi de yüklenir. */
  function loadLeaflet(withCluster) {
    return loadSet(LEAFLET).then(function () { return withCluster ? loadSet(CLUSTER) : null; });
  }

  // Çalışma saatleri: serbest metinden haftalık çizelge. Emin olunamayan metin için null döner (açık/kapalı denmez).
  var GUN = { pzt: 0, sal: 1, "çar": 2, per: 3, cum: 4, cmt: 5, paz: 6 };
  function gunler(spec) {
    spec = spec.replace(/[,:]\s*$/, "").trim();
    if (!spec || /^(her gün|günlük|her gün açık)$/.test(spec)) return [0, 1, 2, 3, 4, 5, 6];
    if (spec === "hafta içi") return [0, 1, 2, 3, 4];
    if (spec === "hafta sonu") return [5, 6];
    var out = [], parts = spec.split(/\s*[,\/]\s*|\s+/).filter(Boolean);
    for (var i = 0; i < parts.length; i++) {
      var r = parts[i].split("-");
      if (r.length > 2 || !(r[0] in GUN) || (r[1] && !(r[1] in GUN))) return null;
      var a = GUN[r[0]], b = r[1] ? GUN[r[1]] : a;
      for (var d = a; ; d = (d + 1) % 7) { out.push(d); if (d === b) break; }
    }
    return out;
  }
  function dk(t) { var m = t.split(/[:.]/); return +m[0] * 60 + +m[1]; }
  function saatCizelge(metin) {
    if (!metin) return null;
    var s = metin.toLocaleLowerCase("tr").replace(/\([^)]*\)/g, " ").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
    if (/\bara\b|^site:/.test(s)) return null;
    var hafta = [[], [], [], [], [], [], []], bulundu = false;
    if (/24 saat/.test(s) && !/\d{1,2}[:.]\d{2}/.test(s) && !/\b(pzt|sal|çar|per|cum|cmt|paz)\b/.test(s)) {
      return hafta.map(function () { return [[0, 1440]]; });
    }
    var seg = s.split(/\s*;\s*/);
    for (var i = 0; i < seg.length; i++) {
      var x = seg[i].replace(/^günlük,\s*/, "her gün ").trim();
      if (!x) continue;
      if (/^(maps|google|yandex)\b/.test(x)) continue;
      var m = x.match(/^(.*?)\s*((?:\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}[\s,]*)+)$/), g, araliklar = [];
      if (m) {
        g = gunler(m[1]);
        m[2].replace(/(\d{1,2}[:.]\d{2})\s*-\s*(\d{1,2}[:.]\d{2})/g, function (_, a, b) {
          var A = dk(a), B = dk(b); if (B <= A) B += 1440; araliklar.push([A, B]); return "";
        });
      } else if ((m = x.match(/^(.*?)\s*24 saat( açık)?$/))) {
        g = gunler(m[1]); araliklar.push([0, 1440]);
      } else return null;
      if (!g) return null;
      g.forEach(function (d) { hafta[d] = hafta[d].concat(araliklar); });
      bulundu = true;
    }
    return bulundu ? hafta : null;
  }
  var IST = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var WD = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  /** true: şu an açık, false: kapalı, null: saat bilgisi yok ya da okunamadı. Saat Türkiye saatine göre. */
  function acikMi(metin, simdi) {
    var h = Array.isArray(metin) ? metin : saatCizelge(metin);
    if (!h) return null;
    var p = {}; IST.formatToParts(simdi || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = WD[p.weekday], m = +p.hour * 60 + +p.minute, dun = (d + 6) % 7;
    return h[d].some(function (r) { return m >= r[0] && m < r[1]; }) || h[dun].some(function (r) { return r[1] > 1440 && m < r[1] - 1440; });
  }

  window.TTT = { esc: esc, fold: fold, de: de, telHref: telHref, num: num, mesafe: mesafe, ICON: ICON, TILE: TILE, ATTR: ATTR, loadLeaflet: loadLeaflet, saatCizelge: saatCizelge, acikMi: acikMi };
})();

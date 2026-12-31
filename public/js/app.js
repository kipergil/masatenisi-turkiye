/* Masa Tenisi Rehberi: arama, filtreler, sıralama, liste ve harita. Düz JS, derleme adımı yok.
   Sunucu her sayfayı düz HTML olarak gönderir; bu betik veriyi /data/kayitlar.json'dan alıp listeyi canlandırır. */
(function () {
  "use strict";

  var C = window.TTT;
  var root = document.getElementById("results");
  if (!C || !root) return;
  var esc = C.esc, fold = C.fold, ICON = C.ICON;
  var tr = new Intl.Collator("tr");
  var PAGE = 40;

  var ETIKETLER = [
    ["ozel-ders", "Özel ders"], ["kurs", "Kurs / grup dersi"], ["masa-kiralama", "Masa kiralama / serbest oyun"],
    ["turnuva", "Turnuva / müsabaka"], ["lisansli", "Lisanslı sporcu"], ["cocuk", "Çocuklara uygun"]
  ];
  var SIRALAR = [
    ["onerilen", "Önerilen (bilgisi en dolu)"], ["ad", "Ada göre (A–Z)"], ["il", "İl ve ilçeye göre"],
    ["puan", "Google puanına göre"], ["yorum", "Yorum sayısına göre"], ["yakin", "Bana en yakın"]
  ];
  // Liste ve harita yan yana yalnızca geniş ekranda.
  var GENIS = window.matchMedia("(min-width: 1100px)");
  var BOLGELER = ["Marmara", "Ege", "Akdeniz", "İç Anadolu", "Karadeniz", "Doğu Anadolu", "Güneydoğu Anadolu"];

  var ALL = [], TIPLER = [], TIP = {}, TIP_BY_SLUG = {};
  var state = {
    tip: root.dataset.tip || "", il: root.dataset.il || "", ilce: root.dataset.ilce || "", bolge: "",
    q: "", etiket: [], tel: false, adres: false, kesin: false, puan: false, acik: false,
    sirala: "onerilen", view: root.dataset.view === "harita" ? "harita" : "liste", limit: PAGE, konum: null
  };
  var scope = { tip: state.tip, il: state.il, ilce: state.ilce };
  // Kurs sayfaları (/masa-tenisi-kursu): yalnızca kurs ya da ders verenler. src/lib/kurs.ts ile aynı kural.
  var KAPSAM = root.dataset.kapsam || "";
  var KURS_PATH = "/masa-tenisi-kursu";
  // İl içi bölgeler (İstanbul yakaları): src/lib/bolge.ts ile aynı liste.
  var YAKALAR = {
    "anadolu-yakasi": { ad: "Anadolu Yakası", ilceler: "adalar atasehir beykoz cekmekoy kadikoy kartal maltepe pendik sancaktepe sultanbeyli sile tuzla umraniye uskudar".split(" ") },
    "avrupa-yakasi": { ad: "Avrupa Yakası", ilceler: "arnavutkoy avcilar bagcilar bahcelievler bakirkoy basaksehir bayrampasa besiktas beylikduzu beyoglu buyukcekmece catalca esenler esenyurt eyupsultan fatih gaziosmanpasa gungoren kagithane kucukcekmece sariyer silivri sultangazi sisli zeytinburnu".split(" ") }
  };
  function ilceUyar(il, ilce, k) {
    var y = il === "istanbul" && YAKALAR[ilce];
    return y ? y.ilceler.indexOf(k.ilceSlug) >= 0 : k.ilceSlug === ilce;
  }
  function kursVerir(k) { return k.tip === "koc" || k.etiketler.indexOf("kurs") >= 0 || k.etiketler.indexOf("ozel-ders") >= 0; }

  (function readURL() {
    var p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    if (KAPSAM && p.get("tur")) state.tip = p.get("tur");
    if (BOLGELER.indexOf(p.get("bolge")) >= 0) state.bolge = p.get("bolge");
    if (p.get("ilce") && state.il) state.ilce = p.get("ilce");
    if (p.get("etiket")) state.etiket = p.get("etiket").split(",").filter(function (e) { return ETIKETLER.some(function (x) { return x[0] === e; }); });
    state.tel = p.get("tel") === "1"; state.adres = p.get("adres") === "1";
    state.kesin = p.get("kesin") === "1"; state.puan = p.get("puan") === "4"; state.acik = p.get("acik") === "1";
    if (SIRALAR.some(function (s) { return s[0] === p.get("sirala") && s[0] !== "yakin"; })) state.sirala = p.get("sirala");
    if (p.get("gorunum") === "harita") state.view = "harita";
    if (p.get("gorunum") === "ikisi" && GENIS.matches) state.view = "ikisi";
  })();

  function basePath() {
    if (KAPSAM) return KURS_PATH + (state.il ? "/" + state.il + (state.ilce && !state.tip ? "/" + state.ilce : "") : "");
    var t = state.tip ? TIP[state.tip].slug : "";
    if (t && state.il) return "/" + t + "/" + state.il;
    if (t) return "/" + t;
    if (state.il && state.ilce) return "/il/" + state.il + "/" + state.ilce;
    if (state.il) return "/il/" + state.il;
    return state.view === "harita" ? "/harita" : "/";
  }
  function writeURL() {
    var p = new URLSearchParams();
    var path = basePath();
    if (state.q) p.set("q", state.q);
    if (state.bolge && !state.il) p.set("bolge", state.bolge);
    if (KAPSAM && state.tip) p.set("tur", state.tip);
    if (state.ilce && state.tip) p.set("ilce", state.ilce);
    if (state.etiket.length) p.set("etiket", state.etiket.join(","));
    if (state.tel) p.set("tel", "1");
    if (state.adres) p.set("adres", "1");
    if (state.kesin) p.set("kesin", "1");
    if (state.puan) p.set("puan", "4");
    if (state.acik) p.set("acik", "1");
    if (state.sirala !== "onerilen" && state.sirala !== "yakin") p.set("sirala", state.sirala);
    if (state.view === "harita" && path !== "/harita") p.set("gorunum", "harita");
    if (state.view === "ikisi") p.set("gorunum", "ikisi");
    var qs = p.toString();
    history.replaceState(null, "", path + (qs ? "?" + qs : "") + location.hash);
  }

  // ---------- süzme ----------
  function prepare(list) {
    list.forEach(function (k, i) {
      k._i = i;
      k._saat = C.saatCizelge(k.saatler);
      k._hay = fold([k.ad, k.il, k.ilce, k.bolge, k.adres, k.hizmetler, k.kocAdlari, k.yasSeviye, TIP[k.tip].ad].join(" "));
    });
    return list;
  }
  function filtered(o) {
    o = o || {};
    var tip = o.tip != null ? o.tip : state.tip, il = o.il != null ? o.il : state.il;
    var ilce = o.ilce != null ? o.ilce : state.ilce, bolge = o.bolge != null ? o.bolge : state.bolge;
    var etiket = o.etiket || state.etiket;
    var words = fold(state.q).split(/\s+/).filter(Boolean);
    return ALL.filter(function (k) {
      if (KAPSAM && !kursVerir(k)) return false;
      if (tip && k.tip !== tip) return false;
      if (il && k.ilSlug !== il) return false;
      if (il && ilce && !ilceUyar(il, ilce, k)) return false;
      if (!il && bolge && k.bolge !== bolge) return false;
      if (state.tel && !k.telefon) return false;
      if (state.adres && !k.adres) return false;
      if (state.kesin && k.hassasiyet !== "adres") return false;
      if (state.puan && !(k.puan >= 4)) return false;
      if (state.acik && k._acik !== true) return false;
      for (var i = 0; i < etiket.length; i++) if (k.etiketler.indexOf(etiket[i]) < 0) return false;
      for (var j = 0; j < words.length; j++) if (k._hay.indexOf(words[j]) < 0) return false;
      return true;
    });
  }
  function km(k) { return state.konum && k.lat != null ? C.mesafe(state.konum.lat, state.konum.lng, k.lat, k.lng) : Infinity; }
  function sorted(list) {
    var s = state.sirala;
    var by = {
      onerilen: function (a, b) { return (b.sp || 0) - (a.sp || 0) || b.skor - a.skor || tr.compare(a.ad, b.ad); },
      ad: function (a, b) { return tr.compare(a.ad, b.ad); },
      il: function (a, b) { return tr.compare(a.il, b.il) || tr.compare(a.ilce || "\uffff", b.ilce || "\uffff") || tr.compare(a.ad, b.ad); },
      puan: function (a, b) { return (b.puan || 0) - (a.puan || 0) || (b.yorum || 0) - (a.yorum || 0) || tr.compare(a.ad, b.ad); },
      yorum: function (a, b) { return (b.yorum || 0) - (a.yorum || 0) || tr.compare(a.ad, b.ad); },
      yakin: function (a, b) { return km(a) - km(b) || tr.compare(a.ad, b.ad); }
    };
    return list.slice().sort(by[s] || by.onerilen);
  }
  function tally(list, key, nameKey) {
    var c = {};
    list.forEach(function (k) { if (k[key]) { (c[k[key]] = c[k[key]] || { key: k[key], ad: k[nameKey || key], n: 0 }).n++; } });
    return Object.keys(c).map(function (x) { return c[x]; });
  }
  function ilAd(slug) { for (var i = 0; i < ALL.length; i++) if (ALL[i].ilSlug === slug) return ALL[i].il; return slug; }
  function ilceAd(il, slug) { if (il === "istanbul" && YAKALAR[slug]) return YAKALAR[slug].ad; for (var i = 0; i < ALL.length; i++) if (ALL[i].ilSlug === il && ALL[i].ilceSlug === slug) return ALL[i].ilce; return slug; }
  /** "Masa tenisi kulüpleri" -> "masa tenisi kulüpleri"; "TMTF il temsilcilikleri" olduğu gibi kalır. */
  function kucukBas(s) { return /^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLocaleLowerCase("tr") + s.slice(1) : s; }
  function plural(n, w) { return n + " " + w; }

  // ---------- filtreler: açılır menüler ----------
  var BILGI = [["tel", "Telefonu olanlar"], ["adres", "Adresi olanlar"], ["kesin", "Haritada kesin konumu olanlar"], ["puan", "Google puanı 4 ve üzeri"]];
  var SIRA_KISA = { onerilen: "Önerilen", ad: "A–Z", il: "İle göre", puan: "Puana göre", yorum: "Yoruma göre", yakin: "En yakın" };
  var openDD = null;
  function select(id, label, opts, val) {
    var h = '<label class="dd-field"><span>' + label + '</span><span class="dd-select"><select id="' + id + '"' + (opts.disabled ? " disabled" : "") + '>';
    opts.list.forEach(function (o) { h += '<option value="' + esc(o[0]) + '"' + (o[0] === val ? " selected" : "") + '>' + esc(o[1]) + '</option>'; });
    return h + '</select>' + ICON.chev + '</span></label>';
  }
  function opt(attrs, label, n, on, kind, cls, lead) {
    return '<button type="button" class="opt ' + (kind || "") + " " + (cls || "") + '" ' + attrs + ' role="' + (kind === "check" ? "menuitemcheckbox" : "menuitemradio") + '" aria-checked="' + on + '">' +
      (lead || '<span class="box" aria-hidden="true"></span>') + '<span class="opt-l">' + esc(label) + '</span>' + (n != null ? '<span class="count">' + n + '</span>' : "") + '</button>';
  }
  /** face: düğmede görünen kısa metin (seçim varsa yalnızca seçilen değer). */
  function dd(key, label, value, set, panel, cls, face) {
    face = face || '<span class="dd-l">' + esc(value || label) + '</span>';
    return '<details class="dd' + (set ? " is-set" : "") + (cls ? " " + cls : "") + '" data-dd="' + key + '"' + (openDD === key ? " open" : "") + '>' +
      '<summary class="dd-btn" aria-label="' + esc(label + (value ? ": " + value : "")) + '">' + (set && set !== true ? set : "") + face + ICON.chev + '</summary>' +
      '<div class="dd-panel" role="menu" aria-label="' + esc(label) + '"><div class="dd-head"><b>' + esc(label) + '</b><button type="button" class="icon-btn" data-dd-close="1" aria-label="Kapat">' + ICON.x + '</button></div>' + panel + '</div></details>';
  }
  function ozellikSayisi() { return state.etiket.length + (state.tel ? 1 : 0) + (state.adres ? 1 : 0) + (state.kesin ? 1 : 0) + (state.puan ? 1 : 0) + (state.acik ? 1 : 0); }
  function renderFilters() {
    var box = document.getElementById("filters");
    // Tür
    var tipBase = filtered({ tip: "" });
    var tp = opt('data-tip=""', KAPSAM ? "Kurs ve ders verenlerin hepsi" : "Tüm türler", tipBase.length, !state.tip, "radio");
    TIPLER.forEach(function (t, i) {
      var n = tipBase.filter(function (k) { return k.tip === t.key; }).length;
      if (!n && state.tip !== t.key) return;
      tp += opt('data-tip="' + t.key + '"', t.ad, n, state.tip === t.key, "radio", "cat-" + i, '<span class="dot" aria-hidden="true"></span>');
    });
    var tipSet = state.tip ? '<span class="dot" style="background:var(--c' + TIP[state.tip].c + ')" aria-hidden="true"></span>' : false;
    var h = dd("tur", "Tür", state.tip ? TIP[state.tip].ad : "", tipSet, '<div class="opts">' + tp + '</div>');

    // Konum
    var bolgeBase = filtered({ bolge: "", il: "", ilce: "" });
    var ilBase = filtered({ il: "", ilce: "" });
    var iller = tally(ilBase, "ilSlug", "il").sort(function (a, b) { return tr.compare(a.ad, b.ad); });
    if (state.il && !iller.some(function (x) { return x.key === state.il; })) iller.push({ key: state.il, ad: ilAd(state.il), n: 0 });
    var ilceler = state.il ? tally(filtered({ ilce: "" }), "ilceSlug", "ilce").sort(function (a, b) { return tr.compare(a.ad, b.ad); }) : [];
    if (state.ilce && !ilceler.some(function (x) { return x.key === state.ilce; })) ilceler.push({ key: state.ilce, ad: ilceAd(state.il, state.ilce), n: 0 });
    var kp = select("il-sel", "İl", {
      list: [["", "Tüm iller (" + ilBase.length + ")"]].concat(iller.map(function (x) { return [x.key, x.ad + " (" + x.n + ")"]; }))
    }, state.il);
    kp += select("ilce-sel", "İlçe", {
      disabled: !state.il || !ilceler.length,
      list: [["", !state.il ? "Önce il seçin" : ilceler.length ? "Tüm ilçeler" : "İlçe bilgisi yok"]].concat(ilceler.map(function (x) { return [x.key, x.ad + " (" + x.n + ")"]; }))
    }, state.ilce);
    kp += select("bolge-sel", "Bölge", {
      disabled: !!state.il,
      list: [["", state.il ? "İl seçiliyken kullanılmaz" : "Tüm bölgeler"]].concat(BOLGELER.map(function (b) {
        return [b, b + " (" + bolgeBase.filter(function (k) { return k.bolge === b; }).length + ")"];
      }))
    }, state.il ? "" : state.bolge);
    kp += '<div class="dd-foot">' + (state.il || state.bolge ? '<button type="button" class="style-toggle" data-clear="il">Konumu kaldır</button>' : "<span></span>") +
      '<button type="button" class="opt-near' + (state.sirala === "yakin" ? " on" : "") + '" data-near="1" aria-pressed="' + (state.sirala === "yakin") + '">' + ICON.near + '<span>Bana en yakın</span></button></div>';
    var yer = state.il ? (state.ilce ? ilceAd(state.il, state.ilce) + ", " : "") + ilAd(state.il) : state.bolge;
    h += dd("konum", "Konum", yer, !!yer, kp);

    // Özellikler: hizmet + bilgi + şimdi açık
    var op = '<p class="dd-label">Hizmet</p><div class="opts">';
    ETIKETLER.forEach(function (e) {
      var on = state.etiket.indexOf(e[0]) >= 0;
      var n = filtered({ etiket: on ? state.etiket : state.etiket.concat([e[0]]) }).length;
      if (!n && !on) return;
      op += opt('data-etiket="' + e[0] + '"', e[1], n, on, "check");
    });
    op += '</div><p class="dd-label">Bilgi</p><div class="opts">';
    var acikN = ALL.filter(function (k) { return k._acik === true; }).length;
    op += opt('data-flag="acik"', "Şu an açık", acikN, state.acik, "check");
    BILGI.forEach(function (f) { op += opt('data-flag="' + f[0] + '"', f[1], null, state[f[0]], "check"); });
    op += '</div><p class="dd-note">“Şu an açık”, saatleri bilinen ' + ALL.filter(function (k) { return k._saat; }).length + ' kayda göre ve Türkiye saatiyle hesaplanır.</p>';
    var oz = ozellikSayisi();
    h += dd("ozellik", "Özellikler", oz ? oz + " seçili" : "", oz > 0, op, "dd-count",
      '<span class="dd-l">Özellikler</span>' + (oz ? '<span class="dd-n">' + oz + '</span>' : ""));

    // Sıralama
    var sp = '<div class="opts">';
    SIRALAR.forEach(function (x) { sp += opt('data-sira="' + x[0] + '"', x[1], null, state.sirala === x[0], "radio"); });
    sp += '</div>';
    h += dd("sira", "Sıralama", SIRA_KISA[state.sirala], state.sirala !== "onerilen", sp, "dd-sort",
      '<span class="dd-l">' + (state.sirala === "onerilen" ? "Sırala" : esc(SIRA_KISA[state.sirala])) + '</span>');
    box.innerHTML = h;
    document.getElementById("controls").classList.toggle("menu-open", !!openDD);

    // Seçili özellikler: kaldırılabilir küçük etiketler (alt satırda, kaydırma çubuğu yok, sığmazsa alta geçer)
    var pills = [];
    state.etiket.forEach(function (e) { var x = ETIKETLER.filter(function (y) { return y[0] === e; })[0]; pills.push(['data-etiket="' + e + '"', x[1]]); });
    if (state.acik) pills.push(['data-flag="acik"', "Şu an açık"]);
    BILGI.forEach(function (f) { if (state[f[0]]) pills.push(['data-flag="' + f[0] + '"', f[1]]); });
    var pb = document.getElementById("pills");
    if (pb) {
      pb.innerHTML = pills.map(function (p) {
        return '<button type="button" class="pill" ' + p[0] + ' aria-label="' + esc(p[1]) + ' süzgecini kaldır">' + esc(p[1]) + ICON.x + '</button>';
      }).join("") + (extraFilter() ? '<button type="button" class="style-toggle" data-reset="scope">Süzgeçleri temizle</button>' : "");
      pb.hidden = !pills.length && !extraFilter();
    }
  }
  /** Sayfanın kendi kapsamı dışında seçilmiş bir şey var mı? */
  function extraFilter() {
    return state.tip !== scope.tip || state.il !== scope.il || state.ilce !== scope.ilce || state.bolge || state.q || ozellikSayisi() || state.sirala !== "onerilen";
  }
  function anyFilter() {
    return state.tip || state.il || state.bolge || state.q || ozellikSayisi();
  }

  // ---------- başlık ----------
  function headingText() {
    var where = state.il ? (state.ilce ? ilceAd(state.il, state.ilce) + ", " : "") + ilAd(state.il) : state.bolge ? state.bolge + " Bölgesi" : "";
    var t;
    if (KAPSAM) {
      t = (where ? where + " masa tenisi kursları ve özel ders" : "Türkiye'de masa tenisi kursları ve özel ders") + (state.tip ? ": " + TIP[state.tip].cogul.toLocaleLowerCase("tr") : "");
    } else if (state.tip) {
      var cogul = TIP[state.tip].cogul;
      t = where ? where + " " + kucukBas(cogul) : cogul;
    } else {
      t = where ? (state.bolge && !state.il ? where + "'nde masa tenisi" : C.de(where) + " masa tenisi") : "Türkiye'de masa tenisi: tüm kayıtlar";
    }
    if (state.q) t += " · “" + state.q + "”";
    return t;
  }
  function renderHeading(list) {
    var t = headingText();
    document.getElementById("heading").textContent = t;
    var sub;
    if (!list.length) sub = "Bu filtrelere uyan kayıt yok.";
    else {
      var iln = tally(list, "ilSlug").length;
      sub = plural(list.length, "kayıt") + (state.il ? "" : ", " + iln + " ilde");
      if (!state.tip) {
        var parts = TIPLER.map(function (x) { return [x, list.filter(function (k) { return k.tip === x.key; }).length]; })
          .filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4)
          .map(function (x) { return x[1] + " " + x[0].kucuk; });
        sub += " · " + parts.join(", ");
      }
      var sira = SIRALAR.filter(function (s) { return s[0] === state.sirala; })[0];
      if (state.sirala !== "onerilen") sub += " · " + sira[1].toLocaleLowerCase("tr");
    }
    document.getElementById("subheading").textContent = sub;
    var changed = state.tip !== scope.tip || state.il !== scope.il || state.ilce !== scope.ilce;
    if (changed || state.q) document.title = t + " · Masa Tenisi Rehberi";
    var info = document.getElementById("scope-info");
    if (info) info.hidden = changed;
    var intro = document.getElementById("scope-intro");
    if (intro) intro.hidden = changed;
    var vitrin = document.getElementById("scope-vitrin");
    if (vitrin) vitrin.hidden = changed || !!state.q;
  }

  // ---------- liste ----------
  function href(k) { return "/" + TIP[k.tip].slug + "/" + k.ilSlug + "/" + k.slug; }
  function clip(s, n) { return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }
  function rowHTML(k) {
    var yer = (k.ilce ? k.ilce + ", " : "") + k.il;
    var yerHref = k.ilce ? "/il/" + k.ilSlug + "/" + k.ilceSlug : "/il/" + k.ilSlug;
    var facts = [];
    if (k.kocAdlari) facts.push("<li><b>" + (k.tip === "federasyon" ? "Yetkili" : "Antrenör") + "</b> " + esc(clip(k.kocAdlari, 90)) + "</li>");
    if (k.saatler) facts.push("<li><b>Saatler</b> " + esc(clip(k.saatler, 70)) + "</li>");
    if (k.ucret) facts.push("<li><b>Ücret</b> " + esc(clip(k.ucret, 90)) + "</li>");
    if (k.yasSeviye) facts.push("<li><b>Yaş / seviye</b> " + esc(clip(k.yasSeviye, 60)) + "</li>");
    var tel = C.telHref(k.telefon);
    var d = state.sirala === "yakin" && state.konum && k.lat != null ? km(k) : null;
    var plus = k.sp >= 2;
    return '<article class="row cat-' + k.c + (k.sp ? ' row--sp' : '') + (plus ? ' row--plus' : '') + '">' +
      '<p class="row-org"><a class="org-btn" href="' + yerHref + '" data-yer="' + esc(k.ilSlug + "|" + (k.ilceSlug || "")) + '" title="' + esc(yer) + ' kayıtlarını göster">' + ICON.pinSmall +
        '<span class="visually-hidden">Konum: </span><span>' + esc(yer) + '</span></a>' +
        (d != null ? '<span class="dist">' + (k.hassasiyet === "adres" ? "" : "≈ ") + C.num(d < 10 ? d.toFixed(1) : Math.round(d)) + ' km</span>' : "") + '</p>' +
      '<div class="row-when"><span class="tag">' + esc(TIP[k.tip].ad) + '</span>' +
        (k.sp ? '<span class="sp-badge" title="Ücretli öne çıkarma">Sponsorlu</span>' : "") +
        (k._acik === true ? '<span class="open-now">Şu an açık</span>' : "") +
        (k.puan != null ? '<span class="row-rate" title="Google puanı">' + ICON.star + C.num(k.puan) + (k.yorum != null ? ' <small>(' + k.yorum + ')</small>' : "") + '</span>' : "") + '</div>' +
      '<div class="row-body">' +
        (plus && (k.spImg || k.spKmp) ? '<a class="row-thumb" href="' + href(k) + '" tabindex="-1" aria-hidden="true">' +
          (k.spImg ? '<img src="' + esc(k.spImg) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : "") +
          (k.spKmp ? '<span class="spk-kampanya">' + esc(k.spKmp) + '</span>' : "") + '</a>' : "") +
        '<h3 class="row-title"><a href="' + href(k) + '">' + esc(k.ad) + '</a></h3>' +
        (plus && k.spMetin ? '<p class="row-sp-metin">' + esc(k.spMetin) + '</p>' : "") +
        (k.adres ? '<p class="row-venue"><span>' + esc(k.adres) + '</span></p>' : "") +
        (k.hizmetler ? '<p class="row-span">' + esc(clip(k.hizmetler.split(";").map(function (x) { return x.trim(); }).filter(Boolean).join(" · "), 140)) + '</p>' : "") +
        (facts.length ? '<ul class="facts">' + facts.join("") + '</ul>' : "") +
        tamlik(k) +
        '<div class="actions">' +
          (plus && k.spCta ? '<a class="btn sp-cta" href="' + esc(k.spCta.url) + '"' + (/^tel:/.test(k.spCta.url) ? "" : ' target="_blank" rel="noopener sponsored"') + '>' + esc(k.spCta.metin) + '</a>' : "") +
          (tel ? '<a class="btn" href="' + tel + '">' + ICON.phone + '<span class="long">' + esc(k.telefon.split(/[;,]/)[0].trim()) + '</span><span class="short">Ara</span></a>' : "") +
          (k.lat != null ? '<button type="button" class="btn" data-pin="' + esc(k.slug) + '">' + ICON.pin + '<span class="long">Haritada göster</span><span class="short">Harita</span></button>' : "") +
          '<a class="btn primary" href="' + href(k) + '" aria-label="Detay: ' + esc(k.ad) + '">Detay' + ICON.arrow + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }
  // Bilgi tamlığı: hangi temel bilgilerin kayıtlı olduğunu tek satırda gösterir.
  var TAM = [["telefon", "Telefon"], ["adres", "Adres"], ["saatler", "Saatler"], ["ucret", "Ücret"], ["web", "Web / Instagram"]];
  function tamlik(k) {
    var var_ = TAM.filter(function (x) { return x[0] === "web" ? k.web || k.instagram : k[x[0]]; });
    return '<p class="tam" title="Kayıtlı bilgiler"><span class="tam-bar" aria-hidden="true">' +
      TAM.map(function (x) { return '<i' + (var_.indexOf(x) >= 0 ? ' class="on"' : "") + '></i>'; }).join("") + '</span>' +
      '<span class="tam-l">Bilgi ' + var_.length + '/' + TAM.length + '</span><span class="visually-hidden">: ' +
      (var_.length ? esc(var_.map(function (x) { return x[1]; }).join(", ")) + " var" : "temel bilgi yok") + '</span></p>';
  }
  function emptyHTML() {
    return '<div class="empty"><p>Bu filtrelere uyan kayıt yok. Daha geniş bir bölge ya da başka bir tür deneyin.</p>' +
      '<button type="button" class="btn" data-reset="1">Tüm kayıtları göster</button></div>';
  }
  // Reklam açıksa listede 4. kayıttan sonra ve sonra her 10 kayıtta bir yer ayrılmış reklam alanı.
  var RES = document.getElementById("results");
  var AD = RES && RES.getAttribute("data-ad-client") ? { c: RES.getAttribute("data-ad-client"), s: RES.getAttribute("data-ad-slot") } : null;
  function adHTML() {
    return '<aside class="ad ad--liste" aria-label="Reklam"><span class="ad-l">Reklam</span><ins class="adsbygoogle" style="display:block" data-ad-client="' +
      esc(AD.c) + '" data-ad-slot="' + esc(AD.s) + '" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>';
  }
  function rowsWithAds(list) {
    return list.map(function (k, i) { return rowHTML(k) + (AD && (i === 3 || (i > 3 && (i - 3) % 10 === 0)) && i < list.length - 1 ? adHTML() : ""); }).join("");
  }
  function renderList(list) {
    var box = document.getElementById("view-list");
    if (!list.length) { box.innerHTML = emptyHTML(); return; }
    var shown = list.slice(0, state.limit), h = "";
    if (state.sirala === "il") {
      var last = null;
      shown.forEach(function (k) {
        if (k.ilSlug !== last) {
          if (last !== null) h += '</div></section>';
          var n = list.filter(function (x) { return x.ilSlug === k.ilSlug; }).length;
          h += '<section class="day grp" aria-label="' + esc(k.il) + '"><div class="day-date"><a class="grp-name" href="/il/' + k.ilSlug + '">' + esc(k.il) + '</a>' +
            '<span class="day-mon">' + esc(k.bolge) + '</span><span class="rel">' + n + ' kayıt</span></div><div class="day-items">';
          last = k.ilSlug;
        }
        h += rowHTML(k);
      });
      h += '</div></section>';
    } else {
      h = '<div class="feed">' + rowsWithAds(shown) + '</div>';
    }
    if (list.length > shown.length) {
      h += '<p class="more"><button type="button" class="btn primary" data-more="1">Daha fazla göster (' + (list.length - shown.length) + ' kayıt daha)</button></p>';
    }
    box.innerHTML = h;
    if (AD && window.TTT_REKLAM) window.TTT_REKLAM.doldur();
  }

  // ---------- harita ----------
  var map = null, cluster = null, markerBySlug = {};
  function initMap() {
    if (map || !window.L) return !!map;
    map = L.map("map", { scrollWheelZoom: false }).setView([39, 35.2], 6);
    L.tileLayer(C.TILE, { maxZoom: 18, attribution: C.ATTR }).addTo(map);
    return true;
  }
  function popItem(k) {
    return '<div class="pop-item cat-' + k.c + '"><span class="tag">' + esc(TIP[k.tip].ad) + '</span>' + (k.sp ? ' <span class="sp-badge">Sponsorlu</span>' : "") + '<h4>' + esc(k.ad) + '</h4>' +
      (k.adres ? '<p>' + esc(clip(k.adres, 90)) + '</p>' : "") +
      '<div class="pop-actions"><a class="btn primary" href="' + href(k) + '">Detay</a>' +
      (C.telHref(k.telefon) ? '<a class="btn" href="' + C.telHref(k.telefon) + '">Ara</a>' : "") + '</div></div>';
  }
  var mapLoading = false;
  function renderMap(list, focusSlug) {
    var note = document.getElementById("map-note");
    if (!window.L || !L.markerClusterGroup) {
      // Harita kodu ilk kez gerekiyor: yükle, sonra o anki görünümü yeniden çiz.
      note.textContent = "Harita yükleniyor…";
      if (!mapLoading) {
        mapLoading = true;
        C.loadLeaflet(true).then(function () {
          mapLoading = false; note.textContent = "";
          if (state.view !== "liste") { pendingFocus = focusSlug || pendingFocus; render(); }
        }, function () {
          mapLoading = false;
          note.textContent = "Harita yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.";
        });
      }
      return;
    }
    if (!initMap()) { note.textContent = "Harita yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin."; return; }
    setTimeout(function () { map.invalidateSize(); }, 50);
    if (cluster) map.removeLayer(cluster);
    markerBySlug = {};
    cluster = L.markerClusterGroup({
      showCoverageOnHover: false, maxClusterRadius: 45,
      iconCreateFunction: function (c) {
        var n = c.getAllChildMarkers().reduce(function (s, m) { return s + (m.options.count || 1); }, 0);
        var sp = c.getAllChildMarkers().some(function (m) { return m.options.sp; });
        return L.divIcon({ html: '<div class="cluster' + (sp ? ' cluster--sp' : '') + '" aria-label="' + n + ' kayıt">' + n + '</div>', className: "", iconSize: [40, 40] });
      }
    });
    var groups = {}, order = [], noPin = 0, yaklasik = 0;
    list.forEach(function (k) {
      if (k.lat == null || k.lng == null) { noPin++; return; }
      if (k.hassasiyet !== "adres") yaklasik++;
      var key = k.lat.toFixed(5) + "," + k.lng.toFixed(5) + (k.hassasiyet === "adres" ? "" : "~");
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(k);
    });
    var bounds = [];
    order.forEach(function (key) {
      var ks = groups[key], k0 = ks[0], approx = k0.hassasiyet !== "adres";
      var tl = {};
      ks.forEach(function (k) { tl[k.c] = (tl[k.c] || 0) + 1; });
      var top = Object.keys(tl).sort(function (a, b) { return tl[b] - tl[a] || a - b; })[0];
      var altin = ks.some(function (k) { return k.sp >= 2; });
      var icon = L.divIcon({
        className: "", iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24],
        html: '<div class="pin cat-' + top + (approx ? " approx" : "") + (altin ? " pin--sp" : "") + '"><span>' + (ks.length > 1 ? ks.length : "") + '</span></div>'
      });
      var merkez = { mahalle: "mahalle", ilce: "ilçe", il: "il" }[k0.hassasiyet] || "il";
      var yer = approx ? (k0.hassasiyet !== "il" && k0.ilce ? k0.ilce + ", " + k0.il : k0.il) : (ks.length > 1 ? (k0.adres || k0.il) : k0.ad);
      var mk = L.marker([k0.lat, k0.lng], { icon: icon, count: ks.length, zIndexOffset: altin ? 1000 : 0, sp: altin, title: yer + (ks.length > 1 ? ", " + ks.length + " kayıt" : ""), keyboard: true });
      var pop = '<p class="pop-venue">' + esc(yer) + '</p>' +
        (approx ? '<p class="pop-approx">Yaklaşık konum: tam adres haritada bulunamadı, pin ' + merkez + ' merkezini gösterir.</p>' : "") +
        ks.slice(0, 8).map(popItem).join("") +
        (ks.length > 8 ? '<p class="pop-more"><a href="#" data-yer="' + esc(k0.ilSlug + "|" + (k0.hassasiyet === "ilce" ? k0.ilceSlug || "" : "")) + '" data-liste="1">' + ks.length + ' kaydın tümünü listede gör</a></p>' : "");
      mk.bindPopup(pop, { maxWidth: 300, maxHeight: 340 });
      cluster.addLayer(mk);
      ks.forEach(function (k) { markerBySlug[k.slug] = mk; });
      bounds.push([k0.lat, k0.lng]);
    });
    map.addLayer(cluster);
    var parts = [];
    if (yaklasik) parts.push(yaklasik + " kaydın tam konumu bilinmediği için pin il, ilçe ya da mahalle merkezinde (kesikli çerçeveli pinler)");
    if (noPin) parts.push(noPin + " kaydın konumu yok, yalnızca listede görünür");
    note.textContent = parts.length ? parts.join("; ") + "." : "";
    if (focusSlug && markerBySlug[focusSlug]) {
      var m = markerBySlug[focusSlug];
      cluster.zoomToShowLayer(m, function () { m.openPopup(); });
    } else if (bounds.length) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
    }
  }

  // ---------- çizim ----------
  var pendingFocus = null;
  function render() {
    var now = new Date();
    ALL.forEach(function (k) { k._acik = k._saat ? C.acikMi(k._saat, now) : null; });
    if (state.view === "ikisi" && !GENIS.matches) state.view = "liste";
    var list = sorted(filtered());
    renderFilters();
    renderHeading(list);
    document.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
    if (!KAPSAM) document.querySelectorAll(".menu [data-nav]").forEach(function (a) {
      var on = (a.dataset.nav === "harita" && state.view === "harita") || (a.dataset.nav === "liste" && state.view === "liste" && !scope.tip && !scope.il);
      if (a.dataset.nav === "harita" || a.dataset.nav === "liste") { if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }
    });
    var ikisi = state.view === "ikisi";
    root.classList.toggle("split", ikisi);
    document.getElementById("view-list").hidden = state.view === "harita";
    document.getElementById("view-map").hidden = state.view === "liste";
    if (state.view !== "harita") renderList(list);
    if (state.view !== "liste") { renderMap(list, pendingFocus); pendingFocus = null; }
    document.getElementById("q-clear").hidden = !state.q;
    writeURL();
  }
  function change(fn, focusSel) {
    fn(); state.limit = PAGE; render();
    if (focusSel) { var el = document.querySelector(focusSel); if (el) el.focus({ preventScroll: true }); }
  }
  function toResults() { root.scrollIntoView({ behavior: "smooth", block: "start" }); }

  // ---------- olaylar ----------
  var qInput = document.getElementById("q");
  function bind() {
    qInput.value = state.q;
    var qTimer;
    qInput.addEventListener("input", function () {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { state.q = qInput.value.trim(); state.limit = PAGE; render(); }, 160);
    });
    qInput.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && qInput.value) { ev.preventDefault(); qInput.value = ""; change(function () { state.q = ""; }); }
    });
    document.getElementById("q-clear").addEventListener("click", function () {
      qInput.value = ""; change(function () { state.q = ""; }); qInput.focus();
    });

    document.addEventListener("click", function (ev) {
      var t = ev.target.closest("button, a");
      if (!t) return;
      var mod = ev.metaKey || ev.ctrlKey || ev.shiftKey;
      if (t.dataset.view) { change(function () { state.view = t.dataset.view; }); return; }
      if ((t.dataset.nav === "harita" || t.dataset.nav === "liste") && !mod && !KAPSAM) {
        ev.preventDefault();
        change(function () { state.view = t.dataset.nav; if (t.dataset.nav === "liste") resetAll(); });
        toResults(); return;
      }
      if (t.dataset.ddClose) { openDD = null; t.closest("details").open = false; return; }
      if (t.dataset.tip !== undefined && t.matches(".opt")) {
        if (mod && t.tagName === "A") return;
        ev.preventDefault();
        var key = t.dataset.tip;
        openDD = null;
        change(function () { state.tip = key; }, '[data-dd="tur"] > summary'); return;
      }
      if (t.dataset.sira) {
        var sr = t.dataset.sira;
        openDD = null;
        if (sr === "yakin") { nearMe(); return; }
        change(function () { state.sirala = sr; }, '[data-dd="sira"] > summary'); return;
      }
      if (t.dataset.etiket) {
        ev.preventDefault();
        var e = t.dataset.etiket;
        var inPill = t.classList.contains("pill");
        change(function () { var i = state.etiket.indexOf(e); if (i >= 0) state.etiket.splice(i, 1); else state.etiket.push(e); }, inPill ? '[data-dd="ozellik"] > summary' : '.opt[data-etiket="' + e + '"]'); return;
      }
      if (t.dataset.flag) {
        ev.preventDefault();
        var f = t.dataset.flag;
        var inPill2 = t.classList.contains("pill");
        change(function () { state[f] = !state[f]; }, inPill2 ? '[data-dd="ozellik"] > summary' : '.opt[data-flag="' + f + '"]'); return;
      }
      if (t.dataset.near) {
        if (state.sirala === "yakin") { change(function () { state.sirala = "onerilen"; }, "[data-near]"); return; }
        openDD = null; nearMe(); return;
      }
      if (t.dataset.clear) {
        var c = t.dataset.clear;
        change(function () {
          if (c === "il") { state.il = ""; state.ilce = ""; state.bolge = ""; } else if (c === "ilce") state.ilce = ""; else state.bolge = "";
        }, "#il-sel"); return;
      }
      if (t.dataset.reset === "scope") {
        qInput.value = "";
        change(function () { resetAll(); state.tip = scope.tip; state.il = scope.il; state.ilce = scope.ilce; }); return;
      }
      if (t.dataset.reset) { qInput.value = ""; change(resetAll); return; }
      if (t.dataset.more) { state.limit += PAGE * 2; render(); return; }
      if (t.dataset.yer !== undefined && !mod) {
        ev.preventDefault();
        var p = t.dataset.yer.split("|");
        change(function () { state.il = p[0]; state.ilce = p[1] || ""; state.bolge = ""; if (t.dataset.liste) state.view = "liste"; });
        toResults(); return;
      }
      if (t.dataset.pin) {
        if (state.view === "ikisi" && cluster && markerBySlug[t.dataset.pin]) {
          var mk = markerBySlug[t.dataset.pin];
          cluster.zoomToShowLayer(mk, function () { mk.openPopup(); });
          return;
        }
        pendingFocus = t.dataset.pin; state.view = state.view === "ikisi" ? "ikisi" : "harita"; render();
        if (state.view === "harita") root.scrollIntoView({ block: "start" });
      }
    });
    document.addEventListener("change", function (ev) {
      var id = ev.target.id, v = ev.target.value;
      if (id === "bolge-sel") change(function () { state.bolge = v; }, "#bolge-sel");
      if (id === "il-sel") change(function () { state.il = v; state.ilce = ""; if (v) state.bolge = ""; }, "#il-sel");
      if (id === "ilce-sel") change(function () { state.ilce = v; }, "#ilce-sel");
    });
  }
  // Açılır menüler: aynı anda yalnızca biri açık; dışarı tıklayınca ya da Esc ile kapanır.
  function bindMenus() {
    document.addEventListener("toggle", function (ev) {
      var d = ev.target;
      if (!d.matches || !d.matches("#filters details.dd")) return;
      if (d.open) {
        openDD = d.dataset.dd || null;
        document.querySelectorAll("#filters details.dd[open]").forEach(function (o) { if (o !== d) o.open = false; });
      } else if (openDD === d.dataset.dd) openDD = null;
      document.getElementById("controls").classList.toggle("menu-open", !!document.querySelector("#filters details.dd[open]"));
    }, true);
    document.addEventListener("click", function (ev) {
      // Tıklanan öğe yeniden çizimde DOM'dan çıkmışsa menünün içindendir.
      if (!document.contains(ev.target) || ev.target.closest("#filters details.dd")) return;
      document.querySelectorAll("#filters details.dd[open]").forEach(function (o) { o.open = false; });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      var o = document.querySelector("#filters details.dd[open]");
      if (o) { o.open = false; o.querySelector("summary").focus(); }
    });
  }
  // Süzgeç çubuğu: aşağı kaydırırken çekilir, yukarı kaydırınca geri gelir; menü açıkken yerinde kalır.
  function smartSticky() {
    var ctl = document.getElementById("controls");
    if (!ctl) return;
    var last = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, top = ctl.parentElement ? 0 : 0;
        var stuck = ctl.getBoundingClientRect().top <= 0 && y > 200;
        if (!stuck || ctl.classList.contains("menu-open")) ctl.classList.remove("tucked");
        else if (y > last + 6) ctl.classList.add("tucked");
        else if (y < last - 6) ctl.classList.remove("tucked");
        ctl.classList.toggle("stuck", stuck);
        last = y; ticking = false;
      });
    }, { passive: true });
    ctl.addEventListener("focusin", function () { ctl.classList.remove("tucked"); });
  }
  function resetAll() {
    state.tip = ""; state.il = ""; state.ilce = ""; state.bolge = ""; state.q = ""; state.etiket = [];
    state.tel = state.adres = state.kesin = state.puan = state.acik = false; state.sirala = "onerilen";
  }
  function nearMe() {
    var sub = document.getElementById("subheading");
    if (!navigator.geolocation) { sub.textContent = "Tarayıcınız konum paylaşımını desteklemiyor."; return; }
    sub.textContent = "Konumunuz alınıyor…";
    navigator.geolocation.getCurrentPosition(function (pos) {
      state.konum = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      change(function () { state.sirala = "yakin"; }, "[data-near]");
    }, function () {
      render();
      document.getElementById("subheading").textContent = "Konum alınamadı. Tarayıcıdan konum izni verip yeniden deneyin ya da il seçin.";
    }, { timeout: 10000, maximumAge: 600000 });
  }

  // ---------- başlat ----------
  fetch("/data/kayitlar.json").then(function (r) { return r.json(); }).then(function (d) {
    TIPLER = d.tipler || [];
    TIPLER.forEach(function (t) { TIP[t.key] = t; TIP_BY_SLUG[t.slug] = t; });
    ALL = prepare(d.kayitlar || []);
    if (!TIP[state.tip]) state.tip = "";
    bind();
    bindMenus();
    render();
    var wide = document.querySelector('[data-view="ikisi"]');
    function syncWide() {
      if (wide) wide.hidden = !GENIS.matches;
      if (!GENIS.matches && state.view === "ikisi") change(function () { state.view = "liste"; });
    }
    syncWide();
    if (GENIS.addEventListener) GENIS.addEventListener("change", syncWide);
    smartSticky();
    root.dataset.ready = "1";
  }).catch(function (err) {
    if (window.console) console.error(err);
    // Sunucunun gönderdiği liste yerinde kalır; yalnızca filtreler çalışmaz.
    var box = document.getElementById("filters");
    if (box) box.insertAdjacentHTML("beforeend", '<p class="map-note">Filtreler yüklenemedi. Sayfayı yenilemeyi deneyin.</p>');
  });
})();

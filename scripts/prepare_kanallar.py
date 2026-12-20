#!/usr/bin/env python3
"""data/kanal-ham/*.jsonl (araştırma çıktısı) + kayıtlardaki Instagram bağlantıları -> data/kanallar.json

Aynı hesabı (platform + kullanıcı adı / alan adı) bir kez alır; sitelerin kendi YouTube ve Instagram
bağlantılarını ayrı satır olarak ekler. Kullanım: python3 scripts/prepare_kanallar.py
"""
import glob, json, os, re, sys
from urllib.parse import urlparse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
TR = str.maketrans("ıİşŞğĞüÜöÖçÇâîû", "iIsSgGuUoOcCaiu")
slugify = lambda s: re.sub(r"[^a-z0-9]+", "-", s.translate(TR).lower()).strip("-")
KATEGORI = {"kisi_antrenor", "kisi_sporcu", "icerik_uretici", "kulup", "akademi_salon", "federasyon_kurum", "magaza_marka",
            "yayin_haber", "topluluk_forum", "egitim", "lig_turnuva"}
TIP_KAT = {"kulup": "kulup", "ozel_salon": "akademi_salon", "koc": "kisi_antrenor", "federasyon": "federasyon_kurum",
           "magaza": "magaza_marka", "kamu_tesisi": "akademi_salon", "kafe_mekan": "akademi_salon", "universite_okul": "kulup"}
iller = {i["ad"]: i["slug"] for i in json.load(open(os.path.join(ROOT, "data", "iller.json"), encoding="utf8"))}


def anahtar(platform, url):
    """(kimlik, temiz adres) ya da None"""
    u = urlparse(url.strip() if "://" in url else "https://" + url.strip())
    host = u.netloc.lower().removeprefix("www.").removeprefix("m.")
    path = u.path.rstrip("/")
    if platform == "instagram":
        if host != "instagram.com": return None
        h = path.strip("/").split("/")[0].lower()
        if not h or h in {"p", "reel", "reels", "explore", "stories", "tv", "accounts"}: return None
        return "instagram-" + h, f"https://www.instagram.com/{h}/", "@" + h
    if platform == "youtube":
        if host not in {"youtube.com"}: return None
        m = re.match(r"^/(@[^/]+|channel/[^/]+|c/[^/]+|user/[^/]+)", path)
        if not m: return None
        ident = m.group(1)
        return "youtube-" + slugify(ident.split("/")[-1]), f"https://www.youtube.com/{ident}", ident if ident.startswith("@") else ""
    if platform == "web":
        if not host or host in {"instagram.com", "youtube.com", "facebook.com", "x.com", "twitter.com"}: return None
        return "web-" + slugify(host), f"{u.scheme}://{u.netloc}{path}/" if path else f"{u.scheme}://{u.netloc}/", ""
    return None


# Elle çıkarılanlar: açılmayan ya da güvenilirliği şüpheli siteler, kuruma ait olduğu doğrulanamayan kişisel kanallar.
HARIC = {"web-ttvets-com", "web-ttbursa-com", "youtube-marinanayanova-akdagl7265"}

out, atlanan = {}, []
def ekle(r, kaynak):
    url = (r.get("url") or "").strip()
    if r.get("platform") == "instagram" and "/" not in url and url:  # yalnızca kullanıcı adı yazılmış
        url = "https://www.instagram.com/" + url.lstrip("@")
    k = anahtar(r.get("platform", ""), url)
    if k and k[0] in HARIC: return
    # Sitelerden toplanan /channel/ ve /c/ adresleri, @adıyla zaten listede olan kanalın tekrarı olabilir.
    if kaynak == "site-baglantisi" and k and r.get("platform") == "youtube" and not k[2]: return
    kat = r.get("kategori", "")
    if not k or kat not in KATEGORI or not (r.get("ad") or "").strip():
        atlanan.append((kaynak, r.get("url"))); return
    slug, url, handle = k
    if slug in out: return
    il = (r.get("il") or "").strip()
    t = r.get("takipci")
    if r.get("platform") == "instagram": t = None  # arama özetlerinden gelen sayılar eski olabilir; yalnızca sayfasından okunanlar yazılır
    out[slug] = {
        "slug": slug[:120], "status": "published", "platform": r["platform"], "ad": r["ad"].strip(), "url": url,
        "kullanici_adi": handle or None, "kategori": kat, "il": il or None, "il_slug": iller.get(il),
        "aciklama": (r.get("aciklama") or "").strip() or None,
        "takipci": t if isinstance(t, int) and t > 0 else None,
        "takipci_tarihi": (r.get("takipci_tarihi") or None) if isinstance(t, int) and t > 0 else None,
        "kaynak_url": (r.get("kaynak_url") or "").strip() or None, "dogrulama": r.get("dogrulama") if r.get("dogrulama") in {"acildi", "arama"} else "arama",
    }

for f in sorted(glob.glob(os.path.join(ROOT, "data", "kanal-ham", "*.jsonl"))):
    for line in open(f, encoding="utf8"):
        line = line.strip()
        if not line: continue
        try: r = json.loads(line)
        except Exception: atlanan.append((f, "bozuk satir")); continue
        ekle(r, os.path.basename(f))
        # sitenin kendi hesapları
        for key, plat in (("youtube_url", "youtube"), ("instagram_url", "instagram")):
            if r.get(key):
                ekle({**r, "platform": plat, "url": r[key], "takipci": None, "aciklama": f"{r['ad'].strip()} sitesinin {plat.capitalize() if plat != 'youtube' else 'YouTube'} hesabı.",
                      "kategori": r.get("kategori") if r.get("kategori") in KATEGORI else "yayin_haber", "kaynak_url": r.get("url"), "dogrulama": "arama"}, "site-baglantisi")

# Rehberdeki kayıtların Instagram hesapları
for k in json.load(open(os.path.join(ROOT, "data", "kayitlar.json"), encoding="utf8")):
    if k.get("instagram"):
        ekle({"platform": "instagram", "url": k["instagram"], "ad": k["ad"], "kategori": TIP_KAT.get(k["tip"], "kulup"), "il": k.get("il"),
              "aciklama": f"{k['il']} ilindeki {k['ad']} kaydının Instagram hesabı.", "kaynak_url": k.get("kaynak_url"), "dogrulama": "arama"}, "kayitlar")

rows = sorted(out.values(), key=lambda r: (r["platform"], r["ad"].translate(TR).lower()))
json.dump(rows, open(os.path.join(ROOT, "data", "kanallar.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
say = {}
for r in rows: say[r["platform"]] = say.get(r["platform"], 0) + 1
print(len(rows), "kanal", say, "| atlanan", len(atlanan))
for a in atlanan[:40]: print("  atlandi:", a)

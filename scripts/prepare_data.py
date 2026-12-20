#!/usr/bin/env python3
"""Araştırma veritabanını (masa_tenisi_turkiye.json) ve koordinatları sitenin tohum verisine çevirir.

  python3 scripts/prepare_data.py <masa_tenisi_turkiye.json> <geo klasörü>

Çıktı: data/kayitlar.json, data/iller.json  (scripts/directus/import-data.ts bunları Directus'a yazar)
Her kayda kalıcı bir slug, il/ilçe slug'ı, filtre etiketleri ve harita konumu ekler.
"""
import json, os, re, sys, unicodedata

SRC = sys.argv[1] if len(sys.argv) > 1 else "../cikti/masa_tenisi_turkiye.json"
GEO = sys.argv[2] if len(sys.argv) > 2 else "../geo"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")

TR = str.maketrans({"ı": "i", "İ": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c", "â": "a", "î": "i", "û": "u"})


def slugify(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.translate(TR)).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s.replace("&", " ve ")).strip("-")


def lower_tr(s: str) -> str:
    return s.replace("I", "ı").replace("İ", "i").lower()


def etiketler(r: dict) -> list[str]:
    h = lower_tr(" ; ".join([r.get("hizmetler") or "", r.get("yas_seviye") or ""]))
    out = []
    if r["tip"] == "koc" or re.search(r"özel ders|kişiselleştirilmiş|birebir", h):
        out.append("ozel-ders")
    if re.search(r"kurs|grup dersi|eğitim|spor okulu|masa tenisi dersi|kamp", h):
        out.append("kurs")
    if re.search(r"kiralama|serbest oyun|rezervasyonlu oyun|sınırsız oyun|üyelik", h) or r["tip"] == "kafe_mekan":
        out.append("masa-kiralama")
    if re.search(r"turnuva|müsabaka|birincili|şampiyona|lig", h):
        out.append("turnuva")
    if re.search(r"lisanslı sporcu|lig takımı", h):
        out.append("lisansli")
    if re.search(r"çocuk|minik|altyapı|okul|4-18", h):
        out.append("cocuk")
    return out


def num(v, cast):
    try:
        return cast(str(v).replace(",", ".").strip()) if str(v).strip() else None
    except ValueError:
        return None


def main():
    rows = json.load(open(SRC, encoding="utf-8"))
    coords = json.load(open(os.path.join(GEO, "coords.json"), encoding="utf-8"))
    il_geo = json.load(open(os.path.join(GEO, "iller.json"), encoding="utf-8"))
    seen: dict[str, int] = {}
    out, iller = [], {}
    atlanan = 0
    for r in rows:
        # Tek bir koç olmayan dizin sayfaları kayıt değildir.
        if "liste sayfası" in r["ad"] or "ilan dizini" in (r.get("notlar") or ""):
            atlanan += 1
            continue
        ad = re.sub(r"\s*\((Armut[^)]*)\)", "", r["ad"]).strip()
        il = r["il"].strip()
        il_slug = slugify(il)
        ilce = (r.get("ilce") or "").strip()
        if ilce in ("Bilinmiyor", ""):
            ilce = ""
        elif ilce.endswith(" Merkez") or ilce == il:
            ilce = "Merkez"
        base = slugify(ad)[:70].strip("-") or "kayit"
        slug = base
        if slug in seen:
            slug = f"{base}-{il_slug}"
        n = 2
        while slug in seen:
            slug = f"{base}-{il_slug}-{n}"
            n += 1
        seen[slug] = 1
        c = coords.get(str(r["id"])) or {}
        out.append({
            "slug": slug,
            "status": "published",
            "tip": r["tip"],
            "ad": ad,
            "bolge": r["bolge"],
            "il": il,
            "il_slug": il_slug,
            "ilce": ilce or None,
            "ilce_slug": slugify(ilce) if ilce else None,
            "adres": (r.get("mahalle_adres") or "").strip() or None,
            "telefon": (r.get("telefon") or "").strip() or None,
            "email": (r.get("email") or "").strip() or None,
            "web": (r.get("web") or "").strip() or None,
            "instagram": (r.get("instagram") or "").strip() or None,
            "hizmetler": (r.get("hizmetler") or "").strip() or None,
            "etiketler": etiketler(r),
            "koc_adlari": (r.get("koc_adlari") or "").strip() or None,
            "ucret_bilgisi": (r.get("ucret_bilgisi") or "").strip() or None,
            "yas_seviye": (r.get("yas_seviye") or "").strip() or None,
            "calisma_saatleri": (r.get("calisma_saatleri") or "").strip() or None,
            "google_puan": num(r.get("google_puan"), float),
            "google_yorum_sayisi": num(r.get("google_yorum_sayisi"), lambda x: int(float(x))),
            "google_maps_url": (r.get("google_maps_url") or "").strip() or None,
            "lat": c.get("lat"),
            "lng": c.get("lng"),
            "konum_hassasiyeti": c.get("hassasiyet"),
            "notlar": (r.get("notlar") or "").strip() or None,
            "kaynak_url": (r.get("kaynak_url") or "").strip() or None,
            "kaynak_turu": (r.get("kaynak_turu") or "").strip() or None,
        })
        if il_slug not in iller:
            g = il_geo.get(il) or [None, None]
            iller[il_slug] = {"slug": il_slug, "ad": il, "bolge": r["bolge"], "lat": g[0], "lng": g[1]}
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(os.path.join(OUT, "kayitlar.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(sorted(iller.values(), key=lambda x: x["slug"]), open(os.path.join(OUT, "iller.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    from collections import Counter
    print(len(out), "kayıt,", len(iller), "il,", atlanan, "atlandı")
    print("konum:", dict(Counter(x["konum_hassasiyeti"] for x in out)))
    print("etiket:", dict(Counter(e for x in out for e in x["etiketler"])))


if __name__ == "__main__":
    main()

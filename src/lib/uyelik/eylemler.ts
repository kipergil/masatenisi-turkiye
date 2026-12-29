"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getKayit, kayitBelleginiBosalt } from "@/lib/data";
import { kayitHref } from "@/lib/seo";
import { abs } from "@/lib/site";
import { TIP_BY_KEY } from "@/lib/tipler";
import { alanHatasi, epostaGecerli, ozetHtml, telefonGecerli, temizle } from "@/lib/uyelik/dogrula";
import { aktifUye, yoneticiMi } from "@/lib/uyelik/oturum";
import { ALANLAR, MAX_BEKLEYEN_TALEP, alanlarFor, iliskiSecenekleri, sahiplenilebilir, sahiplenYolu, girisYolu, type Iliski } from "@/lib/uyelik/sabitler";
import {
  duzenlemeGetir, duzenlemeGuncelle, duzenlemeOlustur, kaydinSahipleri, kayitGuncelle, kayitHam, talebinDuzenlemeleri,
  talepGetir, talepGuncelle, talepOlustur, uyeninTalepleri, type Degisiklikler,
} from "@/lib/uyelik/veri";

/** Formun durumu. `degerler`: gönderilen değerler; hata sonrası React formu sıfırlayınca yazılanlar kaybolmasın diye geri döner. */
export interface FormDurumu { durum: "bos" | "hata" | "tamam"; mesaj?: string; degerler?: Record<string, string> }
const formDegerleri = (fd: FormData): Record<string, string> =>
  Object.fromEntries([...fd.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, v as string]));

const etiketOf = (alan: string) => ALANLAR.find((a) => a.alan === alan)?.etiket ?? alan;
const ham = (v: unknown) => (v == null ? "" : String(v).trim());

/** Kayıt sayfası ve listeler bir sonraki istekte güncel veriyle çizilsin. */
function kaydiYenile(path: string) {
  kayitBelleginiBosalt();
  updateTag("ttt");
  revalidatePath(path);
  revalidatePath("/", "layout");
}

// ---------- üye: sahiplik talebi ----------
export async function talepGonder(slug: string, _onceki: FormDurumu, fd: FormData): Promise<FormDurumu> {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu(sahiplenYolu(slug)));
  const k = await getKayit(slug);
  if (!k || !sahiplenilebilir(k.tip)) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Bu kayıt sahiplenilemiyor." };

  const iliski = String(fd.get("iliski") ?? "") as Iliski;
  if (!iliskiSecenekleri(k.tip).includes(iliski)) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Kayıtla bağlantınızı seçin." };
  const adSoyad = temizle(fd.get("ad_soyad"), 120);
  const eposta = temizle(fd.get("iletisim_eposta"), 120);
  const telefon = temizle(fd.get("iletisim_telefon"), 40);
  const kanit = temizle(fd.get("kanit"), 2000, true);
  if (!adSoyad) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Adınızı ve soyadınızı yazın." };
  if (!epostaGecerli(eposta)) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Geçerli bir e-posta adresi yazın." };
  if (telefon && !telefonGecerli(telefon)) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Telefon numarasını kontrol edin." };
  if (kanit.length < 20) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Kaydın size ait olduğunu nasıl doğrulayabileceğimizi birkaç cümleyle anlatın." };
  if (fd.get("onay") !== "on") return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Bilgilerin doğru olduğunu onaylayın." };

  const talepler = await uyeninTalepleri(uye.id);
  if (talepler.some((t) => t.kayit_slug === slug && (t.durum === "bekliyor" || t.durum === "onaylandi"))) redirect("/hesabim");
  if (talepler.filter((t) => t.durum === "bekliyor").length >= MAX_BEKLEYEN_TALEP) {
    return { durum: "hata", degerler: formDegerleri(fd), mesaj: `İncelenmeyi bekleyen ${MAX_BEKLEYEN_TALEP} talebiniz var. Sonuçlanınca yenisini gönderebilirsiniz.` };
  }
  if ((await kaydinSahipleri(slug)).length) return { durum: "hata", degerler: formDegerleri(fd), mesaj: "Bu kaydın onaylı bir sahibi var. Bir yanlışlık olduğunu düşünüyorsanız sayfanın altındaki iletişim yolundan bize yazın." };

  await talepOlustur({
    iliski, kayit_slug: slug, kayit_ad: k.ad, kayit_tip: TIP_BY_KEY.get(k.tip)?.ad ?? k.tip, kayit_il: [k.ilce, k.il].filter(Boolean).join(", "),
    kayit_url: abs(kayitHref(k)), uye: uye.id, ad_soyad: adSoyad, iletisim_eposta: eposta, iletisim_telefon: telefon || null, kanit,
  });
  redirect("/hesabim?gonderildi=talep");
}

/** Üye onaylı sahipliğini bırakır ya da bekleyen talebini geri çeker. */
export async function talepBirak(fd: FormData): Promise<void> {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu("/hesabim"));
  const t = await talepGetir(Number(fd.get("talep")));
  if (!t || t.uye !== uye.id || (t.durum !== "bekliyor" && t.durum !== "onaylandi")) redirect("/hesabim");
  const onayliydi = t.durum === "onaylandi";
  await talepGuncelle(t.id, { durum: onayliydi ? "birakildi" : "geri_cekildi", birakildi_tarih: new Date().toISOString() });
  if (onayliydi) {
    for (const x of await talebinDuzenlemeleri(t.id)) if (x.durum === "bekliyor") await duzenlemeGuncelle(x.id, { durum: "geri_cekildi" });
    if (!(await kaydinSahipleri(t.kayit_slug)).length) await kayitGuncelle(t.kayit_slug, { sahip_dogrulandi: false });
    const k = await getKayit(t.kayit_slug);
    if (k) kaydiYenile(kayitHref(k));
  }
  revalidatePath("/hesabim");
  redirect(`/hesabim?gonderildi=${onayliydi ? "birakildi" : "geri_cekildi"}`);
}

// ---------- sahip: düzenleme ----------
export async function duzenlemeGonder(talepId: number, _onceki: FormDurumu, fd: FormData): Promise<FormDurumu> {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu(`/hesabim/duzenle/${talepId}`));
  const t = await talepGetir(talepId);
  if (!t || t.uye !== uye.id || t.durum !== "onaylandi") return { durum: "hata", mesaj: "Bu kaydı düzenleme yetkiniz yok." };
  const mevcut = await kayitHam(t.kayit_slug);
  if (!mevcut) return { durum: "hata", mesaj: "Kayıt bulunamadı." };

  const deg: Degisiklikler = {};
  for (const a of alanlarFor(String(mevcut.tip ?? ""))) {
    const yeni = temizle(fd.get(a.alan), a.max, a.tur === "uzun");
    const hata = alanHatasi(a, yeni);
    if (hata) return { durum: "hata", mesaj: hata, degerler: formDegerleri(fd) };
    const eski = ham(mevcut[a.alan]);
    if (yeni !== eski) deg[a.alan] = { eski, yeni };
  }
  const bekleyen = (await talebinDuzenlemeleri(t.id)).find((x) => x.durum === "bekliyor");
  if (!Object.keys(deg).length) {
    if (bekleyen) {
      await duzenlemeGuncelle(bekleyen.id, { durum: "geri_cekildi" });
      revalidatePath("/hesabim");
      return { durum: "tamam", degerler: formDegerleri(fd), mesaj: "Kayıttaki bilgilerle aynı; bekleyen değişikliğiniz geri çekildi." };
    }
    return { durum: "hata", mesaj: "Hiçbir alanı değiştirmediniz.", degerler: formDegerleri(fd) };
  }
  const ozet = ozetHtml(deg, etiketOf);
  if (bekleyen) await duzenlemeGuncelle(bekleyen.id, { degisiklikler: deg, ozet, eposta: uye.email, durum: "bekliyor" });
  else await duzenlemeOlustur({ talep: t.id, kayit_slug: t.kayit_slug, kayit_ad: t.kayit_ad, kayit_url: t.kayit_url, uye: uye.id, eposta: uye.email, degisiklikler: deg, ozet });
  revalidatePath("/hesabim");
  revalidatePath(`/hesabim/duzenle/${t.id}`);
  return { durum: "tamam", degerler: formDegerleri(fd), mesaj: `${Object.keys(deg).length} alandaki değişikliğiniz onaya gönderildi. Onaylanınca e-postayla haber vereceğiz.` };
}

export async function duzenlemeGeriCek(fd: FormData): Promise<void> {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu("/hesabim"));
  const x = await duzenlemeGetir(Number(fd.get("duzenleme")));
  if (x && x.uye === uye.id && x.durum === "bekliyor") await duzenlemeGuncelle(x.id, { durum: "geri_cekildi" });
  revalidatePath("/hesabim");
  if (x?.talep) revalidatePath(`/hesabim/duzenle/${x.talep}`);
}

// ---------- yönetici ----------
async function yoneticiGerekli() {
  if (!(await yoneticiMi())) throw new Error("Yetkiniz yok.");
}

export async function talepKarar(fd: FormData): Promise<void> {
  await yoneticiGerekli();
  const t = await talepGetir(Number(fd.get("talep")));
  const karar = String(fd.get("karar") ?? "");
  const not = temizle(fd.get("not"), 1000, true) || null;
  if (!t) redirect("/yonetim");
  const simdi = new Date().toISOString();
  if (karar === "onayla" && t.durum === "bekliyor") {
    await talepGuncelle(t.id, { durum: "onaylandi", incelendi: simdi, yonetici_notu: not });
    await kayitGuncelle(t.kayit_slug, { sahip_dogrulandi: true });
  } else if (karar === "reddet" && t.durum === "bekliyor") {
    await talepGuncelle(t.id, { durum: "reddedildi", incelendi: simdi, yonetici_notu: not });
  } else if (karar === "kaldir" && t.durum === "onaylandi") {
    await talepGuncelle(t.id, { durum: "kaldirildi", incelendi: simdi, yonetici_notu: not });
    for (const x of await talebinDuzenlemeleri(t.id)) if (x.durum === "bekliyor") await duzenlemeGuncelle(x.id, { durum: "geri_cekildi" });
    if (!(await kaydinSahipleri(t.kayit_slug)).length) await kayitGuncelle(t.kayit_slug, { sahip_dogrulandi: false });
  }
  const k = await getKayit(t.kayit_slug);
  if (k && karar !== "reddet") kaydiYenile(kayitHref(k));
  revalidatePath("/yonetim");
  redirect("/yonetim");
}

export async function duzenlemeKarar(fd: FormData): Promise<void> {
  await yoneticiGerekli();
  const x = await duzenlemeGetir(Number(fd.get("duzenleme")));
  const karar = String(fd.get("karar") ?? "");
  const not = temizle(fd.get("not"), 1000, true) || null;
  if (!x || x.durum !== "bekliyor") redirect("/yonetim");
  const simdi = new Date().toISOString();
  if (karar === "onayla") {
    const t = x.talep ? await talepGetir(x.talep) : null;
    if (!t || t.durum !== "onaylandi") {
      await duzenlemeGuncelle(x.id, { durum: "reddedildi", incelendi: simdi, yonetici_notu: "Kaydın onaylı sahibi değişti." });
      redirect("/yonetim");
    }
    const izinli = new Set(ALANLAR.map((a) => a.alan));
    const yama = Object.fromEntries(Object.entries(x.degisiklikler ?? {}).filter(([k]) => izinli.has(k)).map(([k, v]) => [k, v.yeni === "" ? null : v.yeni]));
    if (Object.keys(yama).length) await kayitGuncelle(x.kayit_slug, yama);
    await duzenlemeGuncelle(x.id, { durum: "onaylandi", incelendi: simdi, yonetici_notu: not });
    const k = await getKayit(x.kayit_slug);
    kaydiYenile(k ? kayitHref(k) : "/");
  } else if (karar === "reddet") {
    await duzenlemeGuncelle(x.id, { durum: "reddedildi", incelendi: simdi, yonetici_notu: not });
  }
  revalidatePath("/yonetim");
  redirect("/yonetim");
}

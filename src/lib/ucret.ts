import type { Kayit } from "@/lib/data";

export const UCRET_PATH = "/masa-tenisi-ucretleri";
export const ucretHref = (ilSlug?: string) => (ilSlug ? `${UCRET_PATH}/${ilSlug}` : UCRET_PATH);
/** İl ücret sayfası bu sayıdan az ücret notu olan kayıtla dizine eklenmez. */
export const UCRET_IL_SINIR = 3;

/** "a; b (x; y); c" -> ["a", "b (x; y)", "c"]: parantez içindeki noktalı virgülde bölmez. */
export function noktaliBol(s: string): string[] {
  const out: string[] = [];
  let d = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") d++;
    if (ch === ")") d = Math.max(0, d - 1);
    if (ch === ";" && d === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

export const ucretParcalari = (k: Pick<Kayit, "ucret">) => noktaliBol(k.ucret);

export type UcretTuru = "masa" | "ders" | "uyelik" | "paket" | "ucretsiz" | "platform-ders" | "platform-kurs" | "diger";

export interface UcretNotu {
  k: Kayit;
  tur: UcretTuru;
  metin: string;
  /** Saatlik ücretlerde ilk TL tutarı */
  tl: number | null;
  /** Platform aralıkları: [alt, üst] */
  aralik: [number, number] | null;
}

const sayi = (s: string) => Number(s.replace(/\./g, ""));

/** Bir ücret parçasının ne olduğunu kestirir. Emin olunamayan her şey "diger" olur ve istatistiğe girmez. */
export function ucretTuru(metin: string, k: Pick<Kayit, "tip">): Omit<UcretNotu, "k" | "metin"> {
  const m = metin.toLocaleLowerCase("tr");
  const ar = m.match(/(\d{1,3}(?:\.\d{3})*)\s*[-–]\s*(\d{1,3}(?:\.\d{3})*)\s*tl/);
  if (/armut|genel (fiyat )?aral|talebe göre/.test(m) && ar) {
    return { tur: /kurs/.test(m) ? "platform-kurs" : "platform-ders", tl: null, aralik: [sayi(ar[1]!), sayi(ar[2]!)] };
  }
  if (/ücretsiz/.test(m)) return { tur: "ucretsiz", tl: null, aralik: null };
  const tl = m.match(/(\d{1,3}(?:\.\d{3})+|\d+)\s*tl/);
  if (!tl || /eur|euro|€/.test(m)) return { tur: "diger", tl: null, aralik: null };
  const n = sayi(tl[1]!);
  if (/paket/.test(m)) return { tur: "paket", tl: null, aralik: null };
  if (/üyelik|aylık|1 ay/.test(m)) return { tur: "uyelik", tl: null, aralik: null };
  const saatlik = /saat/.test(m);
  if (/ders/.test(m) || (k.tip === "koc" && saatlik)) return { tur: "ders", tl: saatlik ? n : null, aralik: null };
  if (saatlik && /kirala|oyna|masa|saat/.test(m) && k.tip !== "koc") return { tur: "masa", tl: n, aralik: null };
  return { tur: "diger", tl: null, aralik: null };
}

export function ucretNotlari(list: Kayit[]): UcretNotu[] {
  const out: UcretNotu[] = [];
  for (const k of list) for (const metin of ucretParcalari(k)) out.push({ k, metin, ...ucretTuru(metin, k) });
  return out;
}

export const tlYaz = (n: number) => `${n.toLocaleString("tr-TR")} TL`;
export function araligiYaz(ns: number[]): string {
  if (!ns.length) return "";
  const lo = Math.min(...ns), hi = Math.max(...ns);
  return lo === hi ? tlYaz(lo) : `${lo.toLocaleString("tr-TR")}–${tlYaz(hi)}`;
}
export function ortanca(ns: number[]): number | null {
  if (!ns.length) return null;
  const s = [...ns].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : Math.round((s[m - 1]! + s[m]!) / 2);
}

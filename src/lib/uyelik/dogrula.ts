import type { Alan } from "@/lib/uyelik/sabitler";
import type { Degisiklikler } from "@/lib/uyelik/veri";

/** Serbest metni temizler: kontrol karakterleri ve HTML açılı parantezleri atılır, boşluklar toparlanır. */
export function temizle(v: FormDataEntryValue | null, max: number, cokSatir = false): string {
  if (typeof v !== "string") return "";
  let s = v.normalize("NFC").replace(/[<>]/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  s = cokSatir ? s.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}
export const epostaGecerli = (s: string) => /^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/.test(s);
export const telefonGecerli = (s: string) => s.split(/[;,]/).every((p) => /^[+()\d\s.-]{7,25}$/.test(p.trim()));
export function urlGecerli(s: string): boolean {
  try {
    const u = new URL(s);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Alanın kurallarına göre doğrular; hata varsa açıklamasını döner. Boş değer her alanda geçerlidir (ad hariç). */
export function alanHatasi(a: Alan, v: string): string | null {
  if (!v) return a.alan === "ad" ? "Ad boş bırakılamaz." : null;
  if (a.tur === "eposta" && !epostaGecerli(v)) return `${a.etiket}: geçerli bir e-posta adresi yazın.`;
  if (a.tur === "telefon" && !telefonGecerli(v)) return `${a.etiket}: yalnızca rakam, boşluk, +, ( ) ve - kullanın; birden fazla numarayı ; ile ayırın.`;
  if (a.tur === "url" && !urlGecerli(v)) return `${a.etiket}: https:// ile başlayan tam bir adres yazın.`;
  return null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** E-postalarda ve Directus'ta gösterilen önce/sonra tablosu; her değer kaçışlanır. */
export function ozetHtml(deg: Degisiklikler, etiket: (alan: string) => string): string {
  const satir = (k: string, x: { eski: string; yeni: string }) =>
    `<tr><td style="padding:6px 10px;border-top:1px solid #ddd;vertical-align:top"><strong>${esc(etiket(k))}</strong></td>` +
    `<td style="padding:6px 10px;border-top:1px solid #ddd;vertical-align:top;color:#888">${esc(x.eski || "(boş)").replace(/\n/g, "<br>")}</td>` +
    `<td style="padding:6px 10px;border-top:1px solid #ddd;vertical-align:top">${esc(x.yeni || "(boş)").replace(/\n/g, "<br>")}</td></tr>`;
  return `<table style="border-collapse:collapse;font-size:14px"><thead><tr><th align="left" style="padding:6px 10px">Alan</th><th align="left" style="padding:6px 10px">Önce</th><th align="left" style="padding:6px 10px">Sonra</th></tr></thead><tbody>${Object.entries(deg).map(([k, x]) => satir(k, x)).join("")}</tbody></table>`;
}

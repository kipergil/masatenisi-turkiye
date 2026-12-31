/**
 * Çalışma saatlerini schema.org OpeningHoursSpecification'a çevirir.
 * Yalnızca baştan sona temiz kalıptaki metinler çevrilir ("Pzt-Cum 09:00-21:00; Cmt 10:00-18:00");
 * not, parantez ya da kaynak açıklaması içeren metinler işaretlenmez, sayfada olduğu gibi gösterilir.
 */
const GUNLER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const KISA: Record<string, number> = { pzt: 0, pts: 0, sal: 1, car: 2, çar: 2, per: 3, cum: 4, cmt: 5, paz: 6 };

function gunAraligi(s: string): number[] | null {
  const t = s.trim().toLocaleLowerCase("tr");
  if (t === "her gün" || t === "günlük" || t === "hergün") return [0, 1, 2, 3, 4, 5, 6];
  if (t === "hafta içi") return [0, 1, 2, 3, 4];
  if (t === "hafta sonu") return [5, 6];
  const out: number[] = [];
  for (const p of t.split(/\s*,\s*/)) {
    const m = p.match(/^([a-zçğıöşü]{3})(?:\s*-\s*([a-zçğıöşü]{3}))?$/);
    if (!m) return null;
    const a = KISA[m[1]!], b = m[2] ? KISA[m[2]] : a;
    if (a == null || b == null || b < a) return null;
    for (let i = a; i <= b; i++) out.push(i);
  }
  return out.length ? out : null;
}

const SAAT = /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/;

export function saatSpec(metin: string) {
  if (!metin || /[()]|saat açık|göre|belirtil|site|maps|arayın/i.test(metin)) return null;
  const out: { "@type": "OpeningHoursSpecification"; dayOfWeek: string[]; opens: string; closes: string }[] = [];
  for (const parca of metin.split(";")) {
    const m = parca.trim().replace(/^günlük,\s*/i, "Her gün ").match(/^(.+?)\s+(\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2})$/);
    if (!m) return null;
    const gun = gunAraligi(m[1]!), s = m[2]!.match(SAAT);
    if (!gun || !s) return null;
    const hh = (h: string, d: string) => `${h.padStart(2, "0")}:${d}`;
    if (+s[1]! > 24 || +s[3]! > 24) return null;
    out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: gun.map((g) => GUNLER[g]!), opens: hh(s[1]!, s[2]!), closes: hh(s[3]!, s[4]!) });
  }
  return out.length ? out : null;
}

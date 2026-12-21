import { ImageResponse } from "next/og";
import { getKayit } from "@/lib/data";
import { tipOf, yerText } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { tipIndex } from "@/lib/tipler";

/** Kayda özel paylaşım görseli: /og/<slug>. İlk istekte çizilir, sonra önbellekten gelir. */
export const revalidate = 86400;

// Tür renkleri style.css'teki --c değerleriyle aynı sırada (cat-0 … cat-7).
const RENK = ["#c4510f", "#1f56c2", "#c0182f", "#16794d", "#7340c4", "#b0277f", "#0f7c8a", "#6b5d16"];
const top = "radial-gradient(circle at 35% 30%, #ffe3c7 0%, #f8a765 28%, #ee7623 62%, #b9510f 100%)";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.replace(/\.png$/, "");
  const k = await getKayit(slug);
  if (!k) return new Response("Bulunamadı", { status: 404 });
  const t = tipOf(k);
  const renk = RENK[tipIndex(k.tip)] ?? "#1d4ed8";
  const ad = k.ad.length > 70 ? `${k.ad.slice(0, 68)}…` : k.ad;
  const boy = ad.length > 44 ? 60 : ad.length > 26 ? 72 : 86;
  const bilgi = [k.telefon ? "Telefon" : "", k.adres ? "Adres" : "", k.ucret ? "Ücret" : "", k.saatler ? "Saatler" : ""].filter(Boolean);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 72px", background: "linear-gradient(160deg, #17408b 0%, #12306b 100%)", color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", right: -170, top: -210, width: 520, height: 520, borderRadius: 520, background: top }} />
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 30, height: 30, borderRadius: 30, background: top, marginRight: 14 }} />
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 700, padding: "8px 20px", borderRadius: 999, background: "#ffffff", color: renk }}>
              <div style={{ width: 16, height: 16, borderRadius: 16, background: renk, marginRight: 12 }} />
              {t.ad}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: boy, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 860 }}>{ad}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 36, color: "#ffc9a0", fontWeight: 600 }}>{yerText(k)}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#dbe6fb" }}>
          {bilgi.length ? `${bilgi.join(" · ")} ve harita` : "Konum ve harita"} · masa tenisi rehberi
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}

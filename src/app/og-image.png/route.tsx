import { ImageResponse } from "next/og";

/** Paylaşım görseli: derleme sırasında bir kez üretilir, /og-image.png adresinden sunulur. */
export const dynamic = "force-static";

const top = "radial-gradient(circle at 35% 30%, #ffe3c7 0%, #f8a765 28%, #ee7623 62%, #b9510f 100%)";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 72px",
          background: "linear-gradient(160deg, #17408b 0%, #12306b 100%)",
          color: "#ffffff",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -150,
            top: -190,
            width: 560,
            height: 560,
            borderRadius: 560,
            background: top,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 700 }}>
          <div style={{ width: 34, height: 34, borderRadius: 34, background: top, marginRight: 16 }} />
          Masa Tenisi Rehberi
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontSize: 82, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>
          <div style={{ display: "flex" }}>Masa tenisi oynanan</div>
          <div style={{ display: "flex" }}>
            her yer,<span style={{ color: "#ffc9a0", marginLeft: 22 }}>tek yerde</span>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 40, fontSize: 31, color: "#dbe6fb" }}>
          Türkiye&apos;nin masa tenisi rehberi: kulüpler, salonlar, tesisler ve koçlar.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

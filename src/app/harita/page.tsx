import type { Metadata } from "next";
import { Home } from "@/components/home";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Türkiye masa tenisi haritası",
  description: "Türkiye'deki masa tenisi kulüpleri, salonları, tesisleri ve koçları harita üzerinde. Yakınınızdaki yerleri pinlerle görün, türe ve ile göre süzün.",
  alternates: { canonical: "/harita" },
  openGraph: { ...OG, url: "/harita", title: "Türkiye masa tenisi haritası", images: [OG_IMAGE] },
};

export default function Page() {
  return <Home view="harita" />;
}

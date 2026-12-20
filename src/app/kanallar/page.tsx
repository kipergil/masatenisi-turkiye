import type { Metadata } from "next";
import { KanalSayfa } from "@/components/kanallar";
import { getKanallar } from "@/lib/data";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getKanallar()).length;
  const title = "Türkçe masa tenisi YouTube kanalları, Instagram hesapları ve siteleri";
  return {
    title,
    description: `Masa tenisi üzerine Türkçe yayın yapan ${n} kanal, hesap ve site: antrenörler, sporcular, kulüpler, topluluklar, haber siteleri ve mağazalar.`,
    alternates: { canonical: "/kanallar" },
    openGraph: { ...OG, url: "/kanallar", title, images: [OG_IMAGE] },
  };
}

export default async function Kanallar() {
  return <KanalSayfa all={await getKanallar()} />;
}

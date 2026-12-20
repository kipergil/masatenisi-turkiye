import type { Metadata } from "next";
import { Home } from "@/components/home";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900; // saniye; lib/directus.ts içindeki REVALIDATE ile aynı

export const metadata: Metadata = {
  title: { absolute: "Masa Tenisi Türkiye: kulüp, salon, kurs ve koç rehberi" },
  description:
    "Türkiye'de masa tenisi nerede oynanır? Kulüpler, salonlar, belediye tesisleri, kafeler ve özel ders veren koçlar; 81 il, ilçe ilçe, harita ile.",
  alternates: { canonical: "/" },
  openGraph: { ...OG, url: "/", title: "Masa Tenisi Türkiye", description: "Türkiye'de masa tenisi oynanan her yer: kulüpler, salonlar, tesisler ve koçlar, il il, ilçe ilçe.", images: [OG_IMAGE] },
};

export default function Page() {
  return <Home view="liste" />;
}

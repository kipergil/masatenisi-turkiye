import type { Metadata } from "next";
import { seoTitle } from "@/lib/seo";
import { notFound } from "next/navigation";
import { KanalSayfa, platformHref } from "@/components/kanallar";
import { getKanallar } from "@/lib/data";
import { PLATFORMLAR, PLATFORM_BY_SLUG } from "@/lib/kanal";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;
export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORMLAR.map((p) => ({ platform: p.slug }));
}

type Props = { params: Promise<{ platform: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = PLATFORM_BY_SLUG.get((await params).platform);
  if (!p) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const n = (await getKanallar()).filter((k) => k.platform === p.key).length;
  return {
    title: seoTitle(`${p.cogul} (${n})`),
    description: p.giris,
    alternates: { canonical: platformHref(p) },
    openGraph: { ...OG, url: platformHref(p), title: p.cogul, images: [OG_IMAGE] },
    ...(n ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function KanalPlatform({ params }: Props) {
  const p = PLATFORM_BY_SLUG.get((await params).platform);
  if (!p) notFound();
  return <KanalSayfa all={await getKanallar()} platform={p} />;
}

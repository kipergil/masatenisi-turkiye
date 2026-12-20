import type { Metadata } from "next";
import { seoTitle } from "@/lib/seo";
import { Crumbs, SiteFooter, SiteNav } from "@/components/chrome";
import { getPage } from "@/lib/data";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("hakkinda");
  return {
    title: seoTitle(page?.title ?? "Hakkında ve veri kaynakları"),
    description: page?.description ?? "Masa Tenisi Türkiye nedir, veriler nereden gelir, ne kadar eksiksizdir ve bir hata gördüğünüzde ne yapabilirsiniz.",
    alternates: { canonical: "/hakkinda" },
    openGraph: { ...OG, url: "/hakkinda", title: page?.title ?? "Hakkında", images: [OG_IMAGE] },
  };
}

export default async function Hakkinda() {
  const page = await getPage("hakkinda");
  return (
    <>
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active="hakkinda" /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose">
          <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Hakkında" }]} />
          <h1>{page?.title ?? "Hakkında ve veri kaynakları"}</h1>
          {/* Gövde Directus'ta (ttt_pages) site sahibi tarafından düzenlenir. */}
          <div dangerouslySetInnerHTML={{ __html: page?.body ?? "" }} />
          <p><a href="/">← Tüm kayıtlara dön</a></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

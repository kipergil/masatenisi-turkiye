import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { getPage, getPages } from "@/lib/data";
import { breadcrumbJsonLd, seoTitle, metaDesc } from "@/lib/seo";
import { OG, OG_IMAGE, SITE_NAME, abs } from "@/lib/site";

export const revalidate = 900;
export const dynamicParams = true; // Directus'ta sonradan eklenen yazılar ilk ziyarette çizilir

export async function generateStaticParams() {
  return (await getPages()).filter((p) => p.tur === "rehber").map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  if (!page || page.tur !== "rehber") return { title: "Yazı bulunamadı", robots: { index: false } };
  const path = `/rehber/${page.slug}`;
  return {
    title: seoTitle(page.title),
    description: page.description ? metaDesc(page.description) : undefined,
    alternates: { canonical: path },
    openGraph: { ...OG, type: "article", url: path, title: page.title, description: page.description ?? undefined, images: [OG_IMAGE] },
  };
}

export default async function RehberYazi({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page || page.tur !== "rehber") notFound();
  const others = (await getPages()).filter((p) => p.tur === "rehber" && p.slug !== page.slug);
  const path = `/rehber/${page.slug}`;
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Article", headline: page.title, description: page.description ?? undefined, inLanguage: "tr",
          mainEntityOfPage: abs(path), ...(page.date_updated ? { dateModified: page.date_updated } : {}),
          author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: SITE_NAME }, image: [abs(OG_IMAGE.url)],
        },
        breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: "Rehber", path: "/rehber" }, { name: page.title, path }]),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active="rehber" /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose">
          <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Rehber", path: "/rehber" }, { name: page.title }]} />
          <h1>{page.title}</h1>
          {/* Gövde Directus'ta (ttt_pages) site sahibi tarafından düzenlenir. */}
          <div dangerouslySetInnerHTML={{ __html: page.body ?? "" }} />
          {others.length ? (
            <>
              <h2>Diğer rehber yazıları</h2>
              <ul>{others.map((p) => <li key={p.slug}><a href={`/rehber/${p.slug}`}>{p.title}</a></li>)}</ul>
            </>
          ) : null}
          <p><a href="/">← Tüm kayıtlara dön</a></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

import { ReklamAlani } from "@/components/reklam";
import { SponsorKart } from "@/components/sponsor";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { getKayitlar, getPage, getPages, vitrinSec } from "@/lib/data";
import { LinkGrid } from "@/components/sss";
import { KURS_PATH, kursVerir } from "@/lib/kurs";
import { faqJsonLd, breadcrumbJsonLd, seoTitle, metaDesc } from "@/lib/seo";
import { UCRET_PATH } from "@/lib/ucret";
import { OG, OG_IMAGE, SITE_NAME, abs } from "@/lib/site";

export const revalidate = 900;
export const dynamicParams = true; // Directus'ta sonradan eklenen yazılar ilk ziyarette çizilir

export async function generateStaticParams() {
  return (await getPages()).filter((p) => p.tur === "rehber").map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

/** Gövdedeki "Sık sorulan sorular" bölümünden (h3 soru + p yanıt) SSS işaretlemesi için çiftler. */
function govdeSss(body: string): { s: string; c: string }[] {
  const m = body.match(/<h2>\s*Sık sorulan sorular\s*<\/h2>([\s\S]*?)(?=<h2|$)/i);
  if (!m) return [];
  const duz = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
  return [...m[1]!.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((x) => ({ s: duz(x[1]!), c: duz(x[2]!) })).filter((x) => x.s && x.c);
}

/** Rehber yazısının konusuna göre listelere bağlantılar; sayılar canlı veriden. Bilinmeyen yazılar için genel bağlantılar. */
async function ilgiliBaglantilar(slug: string): Promise<{ href: string; ad: string; n?: number }[]> {
  const all = await getKayitlar();
  const say = (f: (k: (typeof all)[number]) => boolean) => all.filter(f).length;
  const L = {
    kurs: { href: KURS_PATH, ad: "Masa tenisi kursları ve özel ders", n: say(kursVerir) },
    cocuk: { href: "/?etiket=cocuk", ad: "Çocuklara uygun kulüp ve kurslar", n: say((k) => k.etiketler.includes("cocuk")) },
    kiralama: { href: "/?etiket=masa-kiralama", ad: "Saatlik masa kiralanan yerler", n: say((k) => k.etiketler.includes("masa-kiralama")) },
    salon: { href: "/ozel-salonlar", ad: "Masa tenisi salonları ve akademileri", n: say((k) => k.tip === "ozel_salon") },
    kulup: { href: "/kulupler", ad: "Masa tenisi kulüpleri", n: say((k) => k.tip === "kulup") },
    kamu: { href: "/kamu-tesisleri", ad: "Belediye ve ücretsiz kurslar", n: say((k) => k.tip === "kamu_tesisi") },
    koc: { href: "/koclar", ad: "Özel ders veren koçlar", n: say((k) => k.tip === "koc") },
    ucret: { href: UCRET_PATH, ad: "Masa tenisi ücretleri" },
    temsilci: { href: "/il-temsilcilikleri", ad: "TMTF il temsilcilikleri", n: say((k) => k.tip === "federasyon") },
    lisansli: { href: "/?etiket=lisansli", ad: "Lisanslı sporcu yetiştiren yerler", n: say((k) => k.etiketler.includes("lisansli")) },
    magaza: { href: "/magazalar", ad: "Masa tenisi malzemesi satan mağazalar", n: say((k) => k.tip === "magaza") },
    kanal: { href: "/kanallar/youtube", ad: "Türkçe masa tenisi YouTube kanalları" },
    kafe: { href: "/kafe-ve-mekanlar", ad: "Masa tenisi olan kafeler", n: say((k) => k.tip === "kafe_mekan") },
    harita: { href: "/harita", ad: "Masa tenisi haritası" },
    iller: { href: "/iller", ad: "İl il masa tenisi" },
    veteran: { href: "/veteran-masa-tenisi", ad: "Veteran ve yetişkin masa tenisi" },
  };
  const byk: Record<string, (keyof typeof L)[]> = {
    "masa-tenisine-nasil-baslanir": ["kurs", "cocuk", "kamu", "kiralama", "kafe", "iller"],
    "kulup-ve-salon-nasil-secilir": ["kulup", "salon", "kiralama", "lisansli", "harita", "ucret"],
    "ozel-ders-rehberi": ["koc", "kurs", "ucret", "cocuk", "salon"],
    "masa-top-ve-raket-olculeri": ["magaza", "kanal", "kiralama", "kurs"],
    "lisans-ve-musabakalar": ["temsilci", "kulup", "lisansli", "kurs"],
    "masa-tenisi-kurallari": ["kurs", "kiralama", "kafe", "magaza"],
    "masa-tenisi-lisansi-nasil-alinir": ["temsilci", "kulup", "lisansli"],
    "masa-tenisi-hakemi-nasil-olunur": ["temsilci", "kulup"],
    "masa-tenisi-antrenoru-nasil-olunur": ["temsilci", "kulup", "koc", "kurs"],
    "masa-tenisi-kulubu-nasil-kurulur": ["temsilci", "kulup", "salon"],
    "masa-tenisi-ligleri-ve-turnuvalar": ["kulup", "lisansli", "temsilci", "kanal"],
    "veteran-masa-tenisi": ["veteran", "kulup", "salon", "kurs"],
  };
  return (byk[slug] ?? ["kurs", "kulup", "ucret", "iller"]).map((x) => L[x]).filter((x) => !("n" in x) || x.n);
}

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
  // Premium sponsorlar rehber yazılarında da görünür (her gün dönen sırayla, en çok 2).
  const oneriler = vitrinSec(await getKayitlar(), page.slug, 2);
  const ilgili = await ilgiliBaglantilar(page.slug);
  const path = `/rehber/${page.slug}`;
  const sss = govdeSss(page.body ?? "");
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Article", headline: page.title, description: page.description ?? undefined, inLanguage: "tr",
          mainEntityOfPage: abs(path), ...(page.date_updated ? { dateModified: page.date_updated } : {}),
          author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: SITE_NAME }, image: [abs(OG_IMAGE.url)],
        },
        breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: "Rehber", path: "/rehber" }, { name: page.title, path }]),
        ...(sss.length ? [faqJsonLd(sss)] : []),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active="rehber" /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose">
          <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Rehber", path: "/rehber" }, { name: page.title }]} />
          <h1>{page.title}</h1>
          {/* Gövde Directus'ta (ttt_pages) site sahibi tarafından düzenlenir. */}
          <div dangerouslySetInnerHTML={{ __html: page.body ?? "" }} />
          {oneriler.length ? (
            <aside className="rehber-sp" aria-label="Önerilen yerler">
              <p className="vitrin-h"><span>Bu konuda öne çıkanlar</span><a href="/reklam" className="vitrin-ne">Sponsorlu · Bu nedir?</a></p>
              <div className="vitrin-grid n2">{oneriler.map((k) => <SponsorKart key={k.slug} k={k} yer={`rehber-${page.slug}`} />)}</div>
            </aside>
          ) : null}
          <ReklamAlani yer="yazi" />
          {ilgili.length ? (
            <section className="rehber-ilgili" aria-labelledby="ilgili-h">
              <h2 id="ilgili-h">Bu yazıdan sonra</h2>
              <LinkGrid items={ilgili} />
            </section>
          ) : null}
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

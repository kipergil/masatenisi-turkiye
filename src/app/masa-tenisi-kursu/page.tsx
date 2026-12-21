import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, tipSayim } from "@/lib/data";
import { KURS_PATH, kursGiris, kursHref, kursSss, kursVerir } from "@/lib/kurs";
import { breadcrumbJsonLd, faqJsonLd, listJsonLd, metaDesc } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { tipIndex } from "@/lib/tipler";

export const revalidate = 900;

const TITLE = "Masa tenisi kursları ve özel ders: il il liste";

export async function generateMetadata(): Promise<Metadata> {
  const list = (await getKayitlar()).filter(kursVerir);
  return {
    title: { absolute: TITLE },
    description: metaDesc(`Türkiye'de masa tenisi kursu, grup dersi ve özel ders veren ${list.length} kulüp, salon, belediye tesisi ve koç; il il, ücret örnekleri ve iletişim bilgileriyle.`),
    alternates: { canonical: KURS_PATH },
    openGraph: { ...OG, url: KURS_PATH, title: TITLE, images: [OG_IMAGE] },
  };
}

export default async function KursPage() {
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const list = all.filter(kursVerir);
  const sayi = new Map<string, number>();
  for (const k of list) sayi.set(k.ilSlug, (sayi.get(k.ilSlug) ?? 0) + 1);
  const ilList = iller.filter((i) => sayi.has(i.slug)).sort((a, b) => sayi.get(b.slug)! - sayi.get(a.slug)! || a.ad.localeCompare(b.ad, "tr"));
  const sss = kursSss("Türkiye", list).slice(0, 3);
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Kurslar ve özel ders", path: KURS_PATH }];
  return (
    <Feed
      view="liste"
      nav={null}
      scope={{ kapsam: "kurs" }}
      crumbs={[crumbs[0]!, { name: crumbs[1]!.name }]}
      h1="Masa tenisi kursları ve özel ders"
      lead="Kurs, grup dersi ya da özel ders veren kulüpler, salonlar, belediye tesisleri ve bireysel koçlar bir arada. İlinizi seçin, türe ve ücrete göre karşılaştırın."
      intro={kursGiris("Türkiye", list).map((p, i) => <p key={i}>{p}</p>)}
      list={list}
      ssrLimit={60}
      heading="Türkiye'de masa tenisi kursları ve özel ders"
      subheading={`${list.length} kayıt, ${ilList.length} ilde`}
      jsonLd={[listJsonLd("Masa tenisi kursları ve özel ders", list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <h2>İllere göre masa tenisi kursları</h2>
      <LinkGrid items={ilList.map((i) => ({ href: kursHref(i.slug), ad: `${i.ad} masa tenisi kursu`, n: sayi.get(i.slug) }))} />
      <h2>Türe göre</h2>
      <LinkGrid cat items={tipSayim(list).map((x) => ({ href: `${KURS_PATH}?tur=${x.tip.key}`, ad: x.tip.ad, n: x.n, c: tipIndex(x.tip.key) }))} />
      <p className="detail-note">Ders ve kurs ücretlerini il il karşılaştırmak için <a href="/masa-tenisi-ucretleri">masa tenisi ücretleri</a> sayfasına bakın.</p>
      <Sss items={sss} baslik="Masa tenisi kursu: sık sorulan sorular" />
    </Feed>
  );
}

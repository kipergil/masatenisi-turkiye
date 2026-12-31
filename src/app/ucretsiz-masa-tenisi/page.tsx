import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getKayitlar } from "@/lib/data";
import { UCRETSIZ_PATH, ilSayim, ucretsizMi } from "@/lib/konu";
import { KURS_PATH } from "@/lib/kurs";
import { liste } from "@/lib/metin";
import { breadcrumbJsonLd, faqJsonLd, ilHref, listJsonLd, metaDesc, ilkSigan, seoTitle, tipIlHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { TIP_BY_KEY } from "@/lib/tipler";
import { UCRET_PATH } from "@/lib/ucret";

export const revalidate = 900;

async function load() {
  const all = await getKayitlar();
  const list = all.filter(ucretsizMi);
  return { list, iller: ilSayim(list) };
}

export async function generateMetadata(): Promise<Metadata> {
  const { list, iller } = await load();
  const title = `Ücretsiz masa tenisi: belediye, gençlik merkezi ve kurslar (${list.length})`;
  return {
    title: ilkSigan([title, `Ücretsiz masa tenisi kursu ve oynanacak yerler (${list.length})`]),
    description: metaDesc(`Ücretsiz ya da düşük ücretli masa tenisi oynanacak yerler ve kurslar: ${list.length} belediye, gençlik merkezi ve kamu tesisi, ${iller.length} ilde. Halk eğitim ve GSB kurslarına başvuru.`),
    alternates: { canonical: UCRETSIZ_PATH },
    openGraph: { ...OG, url: UCRETSIZ_PATH, title, images: [OG_IMAGE] },
  };
}

export default async function UcretsizPage() {
  const { list, iller } = await load();
  const kamuTip = TIP_BY_KEY.get("kamu_tesisi")!;
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Ücretsiz masa tenisi", path: UCRETSIZ_PATH }];
  const sss = [
    {
      s: "Ücretsiz masa tenisi nerede oynanır?",
      c: `Belediye spor tesisleri, Gençlik ve Spor Bakanlığı'nın gençlik merkezleri ve spor salonları, halk eğitim merkezleri ve bazı parklardaki açık hava masaları ücretsiz ya da düşük ücretlidir. Bu rehberde ${iller.length} ilde ${list.length} kayıt var; en çok ${liste(iller.slice(0, 4).map((x) => `${x.ad} (${x.n})`))}.`,
    },
    {
      s: "Ücretsiz masa tenisi kursu var mı?",
      c: "Evet. Halk eğitim merkezlerinin kursları çoğunlukla ücretsizdir; başvuru e-Devlet girişiyle e-Yaygın (e-yaygin.meb.gov.tr) üzerinden yapılır ve hangi kursun açılacağı merkeze göre değişir. Gençlik ve Spor Bakanlığı'nın gençlik merkezlerindeki etkinlik ve kurslar da ücretsizdir; başvurular edu.gsb.gov.tr ya da en yakın gençlik merkezi üzerinden alınır. Belediyelerin spor okulları dönem dönem ücretsiz kurs açar.",
    },
    {
      s: "Gençlik merkezlerinde masa tenisi kimler oynayabilir?",
      c: "Gençlik merkezleri gençlere yöneliktir; Bakanlık gençliği 14–29 yaş olarak tanımlar ve merkezlerin kendi yaş kuralları olabilir. Masa tenisi masası olup olmadığını ve serbest oyun saatlerini merkeze sorun.",
    },
    {
      s: "Halk eğitim masa tenisi kursu kaç saat sürer?",
      c: "Kurs süresi ve programı her halk eğitim merkezinin açtığı kursa göre değişir. e-Yaygın'da kursu seçtiğinizde süresi, günleri ve kontenjanı görünür.",
    },
  ];
  return (
    <Feed
      view="liste"
      nav={null}
      duz
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1="Ücretsiz masa tenisi: oynanacak yerler ve kurslar"
      lead={`Belediye, gençlik merkezi ve kamu spor tesislerinde ücretsiz ya da düşük ücretli masa tenisi: ${iller.length} ilde ${list.length} yer.`}
      intro={
        <p>
          En çok seçenek {liste(iller.slice(0, 5).map((x) => `${x.ad} (${x.n})`))} illerinde. Kamu tesislerinde masa sayısı ve serbest oyun saatleri sınırlıdır;
          kurslar genellikle dönem başında kayıt alır ve kontenjanlıdır. Gitmeden önce tesisi arayın.
        </p>
      }
      list={list}
      heading="Ücretsiz ve düşük ücretli yerler"
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd("Ücretsiz masa tenisi oynanacak yerler", list), breadcrumbJsonLd(crumbs), faqJsonLd(sss)]}
    >
      <h2>İllere göre</h2>
      <LinkGrid items={iller.map((x) => ({ href: list.filter((k) => k.ilSlug === x.slug && k.tip === "kamu_tesisi").length === x.n ? tipIlHref(kamuTip, x.slug) : ilHref(x.slug), ad: `${x.ad}: ücretsiz masa tenisi`, n: x.n }))} />
      <h2>Kurslara nasıl başvurulur?</h2>
      <ul>
        <li><strong>Halk eğitim merkezi:</strong> e-Devlet ile <a href="https://e-yaygin.meb.gov.tr" rel="noopener nofollow" target="_blank">e-Yaygın</a>&apos;a girin, ilinizde açılan masa tenisi kurslarını arayın. Kurs yoksa ilçenizdeki merkeze talep bildirin; yeterli başvuru olunca açılabilir.</li>
        <li><strong>Gençlik merkezi (GSB):</strong> <a href="https://edu.gsb.gov.tr" rel="noopener nofollow" target="_blank">edu.gsb.gov.tr</a> üzerinden ya da en yakın gençlik merkezine giderek kaydolun. 18 yaş altındakilerin kaydını veli yapar.</li>
        <li><strong>Belediye spor okulları:</strong> belediyenizin spor müdürlüğünün duyurularını takip edin; yaz ve kış dönemlerinde kayıt alırlar.</li>
      </ul>
      <Sss items={sss} baslik="Ücretsiz masa tenisi: sık sorulan sorular" />
      <h2>İlgili sayfalar</h2>
      <LinkGrid items={[
        { href: "/kamu-tesisleri", ad: "Belediye ve kamu tesisleri: tüm liste" },
        { href: KURS_PATH, ad: "Masa tenisi kursları ve özel ders" },
        { href: UCRET_PATH, ad: "Masa tenisi ücretleri" },
        { href: "/cocuklar-icin-masa-tenisi", ad: "Çocuklar için masa tenisi" },
      ]} />
      <p className="detail-note">
        Kaynaklar: <a href="https://e-yaygin.meb.gov.tr" rel="noopener nofollow" target="_blank">MEB e-Yaygın</a>,{" "}
        <a href="https://edu.gsb.gov.tr" rel="noopener nofollow" target="_blank">GSB EDU</a>, kayıtların kendi sayfaları.
      </p>
    </Feed>
  );
}

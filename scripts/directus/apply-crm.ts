/**
 * Lead (potansiyel müşteri) takibi ve şablonlu e-posta gönderimi için Directus kurulumu.
 *
 *   DIRECTUS_TOKEN=... pnpm directus:apply-crm
 *
 * Oluşturur (yoksa) ya da günceller:
 *   - tt-turkiye > tt-turkiye-crm klasörü
 *   - ttt_leadler, ttt_mail_sablonlari, ttt_lead_mailleri, ttt_crm_ayarlar
 *   - Başlangıç e-posta şablonları (yalnızca hiç şablon yoksa)
 *   - İki Flow: "Lead'e e-posta gönder" (lead sayfasındaki düğme) ve onun her lead için çalıştırdığı alt akış
 *
 * Bu koleksiyonlar sitenin okuma hesabına AÇILMAZ: lead bilgileri yalnızca Directus yöneticilerine görünür.
 * Şablon ekleyip sildikten sonra betiği yeniden çalıştırın: Flow'daki şablon listesi buradan yenilenir.
 */

const url = (process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app").replace(/\/$/, "");
const token = process.env.DIRECTUS_TOKEN;
if (!token) throw new Error("DIRECTUS_TOKEN (admin token) gerekli.");

const PARENT = "tt-turkiye";
const GROUP = "tt-turkiye-crm";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type J = any;
async function api(method: string, path: string, body?: J): Promise<J> {
  const r = await fetch(url + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text).data : null;
}

type Choice = { text: string; value: string };
interface Opts {
  required?: boolean;
  note?: string;
  choices?: Choice[];
  default?: unknown;
  width?: "half" | "full";
  iface?: string;
  options?: Record<string, unknown>;
  special?: string[];
  readonly?: boolean;
  hidden?: boolean;
  display?: string;
  displayOptions?: Record<string, unknown>;
}
function field(name: string, type: string, o: Opts = {}): J {
  let iface = o.iface ?? "input";
  const options: Record<string, unknown> = { ...(o.options ?? {}) };
  if (o.choices) {
    iface = o.iface ?? "select-dropdown";
    options.choices = o.choices;
  } else if (!o.iface) {
    if (type === "text") iface = "input-multiline";
    else if (type === "boolean") iface = "boolean";
    else if (type === "date" || type === "timestamp") iface = "datetime";
  }
  return {
    field: name,
    type,
    meta: {
      note: o.note ?? null,
      required: o.required ?? false,
      interface: iface,
      options: Object.keys(options).length ? options : null,
      special: o.special ?? null,
      readonly: o.readonly ?? false,
      hidden: o.hidden ?? false,
      width: o.width ?? "full",
      display: o.display ?? (o.choices ? "labels" : null),
      display_options: o.displayOptions ?? (o.choices ? { choices: o.choices.map((c) => ({ ...c, foreground: "#fff", background: renk(c.value) })) } : null),
    },
    schema: type === "alias" ? undefined : { is_nullable: !o.required, ...(o.default !== undefined ? { default_value: o.default } : {}) },
  };
}
const RENK: Record<string, string> = {
  yeni: "#6644FF", arastiriliyor: "#3399FF", iletisime_gecildi: "#2ECDA7", yanit_bekleniyor: "#FFA439",
  gorusuluyor: "#FFC23B", teklif_verildi: "#E35169", kazanildi: "#00C897", kaybedildi: "#A2B5CD", ilgilenmiyor: "#A2B5CD",
  iletisime_gecme: "#263238", yuksek: "#E35169", orta: "#FFA439", dusuk: "#A2B5CD",
  gonderildi: "#00C897", test: "#3399FF", onizleme: "#A2B5CD", hata: "#E35169", atlandi: "#FFA439",
};
const renk = (v: string) => RENK[v] ?? "#607D8B";
const pk = (): J => ({ field: "id", type: "integer", meta: { hidden: true, readonly: true, interface: "input" }, schema: { is_primary_key: true, has_auto_increment: true } });
const created = (): J => field("date_created", "timestamp", { special: ["date-created"], readonly: true, width: "half", display: "datetime", displayOptions: { relative: true } });
const updated = (): J => field("date_updated", "timestamp", { special: ["date-updated"], readonly: true, width: "half", hidden: true });

export const DURUMLAR: Choice[] = [
  { text: "Yeni", value: "yeni" },
  { text: "Araştırılıyor", value: "arastiriliyor" },
  { text: "İletişime geçildi", value: "iletisime_gecildi" },
  { text: "Yanıt bekleniyor", value: "yanit_bekleniyor" },
  { text: "Görüşülüyor", value: "gorusuluyor" },
  { text: "Teklif verildi", value: "teklif_verildi" },
  { text: "Kazanıldı", value: "kazanildi" },
  { text: "Kaybedildi", value: "kaybedildi" },
  { text: "İlgilenmiyor", value: "ilgilenmiyor" },
  { text: "İletişime geçme (ret)", value: "iletisime_gecme" },
];
const TURLER: Choice[] = [
  { text: "Masa tenisi mağazası", value: "uzman_magaza" },
  { text: "Online masa tenisi mağazası", value: "online_magaza" },
  { text: "Spor malzemeleri mağazası", value: "spor_magazasi" },
  { text: "Bilardo / oyun masaları", value: "bilardo_oyun" },
  { text: "İthalatçı / distribütör / marka", value: "ithalatci_distributor" },
  { text: "Zincir mağaza", value: "zincir" },
  { text: "Kulüp / salon", value: "kulup_salon" },
  { text: "Antrenör", value: "koc" },
  { text: "Diğer", value: "diger" },
];
const ONCELIK: Choice[] = [
  { text: "Yüksek", value: "yuksek" },
  { text: "Orta", value: "orta" },
  { text: "Düşük", value: "dusuk" },
];
const PAKET: Choice[] = [
  { text: "Bilinmiyor", value: "bilinmiyor" },
  { text: "Temel", value: "temel" },
  { text: "Plus", value: "plus" },
  { text: "Premium", value: "premium" },
  { text: "Banner / reklam", value: "reklam" },
  { text: "İndirim kodu / iş birliği", value: "isbirligi" },
];

interface CollectionDef { collection: string; note: string; icon: string; template?: string; singleton?: boolean; sort?: string; fields: J[] }
const COLLECTIONS: CollectionDef[] = [
  {
    collection: "ttt_leadler",
    note: "Potansiyel reklam verenler ve sponsorlar: mağazalar, markalar, kulüpler. Yalnızca yöneticiler görür.",
    icon: "storefront",
    template: "{{ad}} · {{il}}",
    fields: [
      pk(),
      field("durum", "string", { choices: DURUMLAR, default: "yeni", width: "half", required: true, note: "'İletişime geçme' seçilenlere e-posta gönderilmez." }),
      field("oncelik", "string", { choices: ONCELIK, default: "orta", width: "half" }),
      field("ad", "string", { required: true, note: "İşletme adı" }),
      field("tur", "string", { choices: TURLER, width: "half" }),
      field("ilgi_paket", "string", { choices: PAKET, default: "bilinmiyor", width: "half", note: "Hangi paket ya da iş birliğiyle ilgilenebilir" }),
      field("yetkili_kisi", "string", { width: "half", note: "E-postalarda hitap için ({{yetkili}})" }),
      field("unvan", "string", { width: "half" }),
      field("email", "string", { width: "half", note: "E-postaların gideceği adres" }),
      field("email_2", "string", { width: "half" }),
      field("telefon", "string", { width: "half" }),
      field("whatsapp", "string", { width: "half", note: "Ülke koduyla, ör. 905xxxxxxxxx" }),
      field("web", "string", { width: "half", iface: "input", options: { iconLeft: "link" } }),
      field("instagram", "string", { width: "half", note: "Kullanıcı adı" }),
      field("facebook", "string", { width: "half" }),
      field("il", "string", { width: "half" }),
      field("ilce", "string", { width: "half" }),
      field("adres", "text"),
      field("maps_url", "string", { width: "half" }),
      field("google_puan", "float", { width: "half" }),
      field("google_yorum", "integer", { width: "half" }),
      field("kayit_slug", "string", { width: "half", note: "Sitede kaydı varsa ttt_kayitlar slug'ı" }),
      field("kaynak", "string", { note: "Bilginin nereden geldiği" }),
      field("notlar", "text"),
      field("sonraki_adim", "string", { width: "half" }),
      field("sonraki_adim_tarihi", "date", { width: "half" }),
      field("son_iletisim", "timestamp", { width: "half", readonly: true, note: "Son gönderilen e-postanın zamanı (Flow yazar)" }),
      field("gonderilen_mail", "integer", { width: "half", default: 0, readonly: true, note: "Gönderilen e-posta sayısı (test ve önizleme hariç)" }),
      created(),
      updated(),
    ],
  },
  {
    collection: "ttt_mail_sablonlari",
    note: "Lead'lere gönderilecek e-posta şablonları. Değişkenler: {{ad}} {{yetkili}} {{selamlama}} {{il}} {{ilce}} {{web}} {{ozel_not}} {{site_url}} {{reklam_url}} {{il_url}} {{imza}} {{gonderen}}",
    icon: "mail",
    template: "{{ad}}",
    sort: "sira",
    fields: [
      pk(),
      field("aktif", "boolean", { default: true, width: "half" }),
      field("sira", "integer", { width: "half", hidden: true }),
      field("ad", "string", { required: true, note: "Flow'daki listede görünen ad" }),
      field("aciklama", "string", { note: "Ne zaman kullanılır" }),
      field("konu", "string", { required: true, note: "Değişken kullanılabilir, ör. {{ad}} için öneri" }),
      field("govde", "text", { required: true, iface: "input-rich-text-html", note: "HTML. Değişkenler {{...}} biçiminde. {{ozel_not}} boşsa paragrafı kendiliğinden kalkar." }),
      field("sonraki_durum", "string", { choices: DURUMLAR, default: "iletisime_gecildi", width: "half", note: "Gönderimden sonra lead'in alacağı durum" }),
      field("varsayilan_sonraki_adim_gun", "integer", { width: "half", default: 7, note: "Gönderimden kaç gün sonra takip hatırlatması (0: yok)" }),
      created(),
      updated(),
    ],
  },
  {
    collection: "ttt_lead_mailleri",
    note: "Gönderilen, test edilen ve önizlenen e-postaların kaydı.",
    icon: "outgoing_mail",
    template: "{{konu}} → {{alici}}",
    fields: [
      pk(),
      field("durum", "string", {
        choices: [
          { text: "Gönderildi", value: "gonderildi" },
          { text: "Test (bana)", value: "test" },
          { text: "Önizleme", value: "onizleme" },
          { text: "Atlandı", value: "atlandi" },
          { text: "Hata", value: "hata" },
        ],
        width: "half",
      }),
      field("alici", "string", { width: "half" }),
      field("lead", "integer", { iface: "select-dropdown-m2o", special: ["m2o"], width: "half", options: { template: "{{ad}} · {{il}}" }, display: "related-values", displayOptions: { template: "{{ad}}" } }),
      field("sablon", "integer", { iface: "select-dropdown-m2o", special: ["m2o"], width: "half", options: { template: "{{ad}}" }, display: "related-values", displayOptions: { template: "{{ad}}" } }),
      field("konu", "string"),
      field("govde", "text", { iface: "input-rich-text-html" }),
      field("hata", "text"),
      created(),
    ],
  },
  {
    collection: "ttt_crm_ayarlar",
    note: "E-posta gönderim ayarları: imza, yanıt adresi, test alıcısı.",
    icon: "tune",
    singleton: true,
    fields: [
      pk(),
      field("gonderen_adi", "string", { default: "Masa Tenisi Rehberi", width: "half", note: "{{gonderen}}; e-postanın kimden göründüğünü sunucunun EMAIL_FROM ayarı belirler" }),
      field("yanit_adresi", "string", { width: "half", note: "Reply-To: yanıtlar bu adrese gelir" }),
      field("test_alici", "string", { width: "half", note: "Test modunda e-postalar bu adrese gider" }),
      field("bcc", "string", { width: "half", note: "Gerçek gönderimlerin gizli kopyası (isteğe bağlı)" }),
      field("site_url", "string", { default: "https://www.masatenisirehberi.xyz", width: "half" }),
      field("reklam_url", "string", { default: "https://www.masatenisirehberi.xyz/reklam", width: "half" }),
      field("imza", "text", { iface: "input-rich-text-html", note: "{{imza}} yerine geçer" }),
      field("ret_metni", "text", { iface: "input-rich-text-html", note: "Her e-postanın sonuna eklenir (ticari ileti ret hakkı)" }),
    ],
  },
];

async function ensureCollections() {
  const existing = new Set((await api("GET", "/collections")).map((c: J) => c.collection));
  if (!existing.has(GROUP)) {
    await api("POST", "/collections", { collection: GROUP, meta: { group: PARENT, icon: "contact_mail", note: "Lead takibi ve e-posta şablonları (yalnızca yöneticiler)", collapse: "open", sort: 99 }, schema: null });
    console.log(`klasör: ${GROUP}`);
  }
  for (const [i, def] of COLLECTIONS.entries()) {
    const meta = { group: GROUP, sort: i + 1, note: def.note, icon: def.icon, display_template: def.template ?? null, singleton: def.singleton ?? false, sort_field: def.sort ?? null, accountability: "all" };
    if (!existing.has(def.collection)) {
      await api("POST", "/collections", { collection: def.collection, meta, schema: {}, fields: def.fields });
      console.log(`oluşturuldu: ${def.collection}`);
      continue;
    }
    await api("PATCH", `/collections/${def.collection}`, { meta });
    const have = new Set((await api("GET", `/fields/${def.collection}`)).map((f: J) => f.field));
    for (const f of def.fields) {
      if (!have.has(f.field)) {
        await api("POST", `/fields/${def.collection}`, f);
        console.log(`  + ${def.collection}.${f.field}`);
      } else if (f.field !== "id") {
        await api("PATCH", `/fields/${def.collection}/${f.field}`, { meta: f.meta });
      }
    }
    console.log(`güncellendi: ${def.collection}`);
  }
  // İlişkiler: gönderim kaydı -> lead, şablon; lead sayfasında "mailler" listesi
  const rels = await api("GET", "/relations/ttt_lead_mailleri");
  const has = (f: string) => rels.some((r: J) => r.field === f);
  if (!has("lead")) {
    await api("POST", "/relations", { collection: "ttt_lead_mailleri", field: "lead", related_collection: "ttt_leadler", meta: { one_field: "mailler", sort_field: null }, schema: { on_delete: "CASCADE" } });
    console.log("ilişki: ttt_lead_mailleri.lead");
  }
  if (!has("sablon")) {
    await api("POST", "/relations", { collection: "ttt_lead_mailleri", field: "sablon", related_collection: "ttt_mail_sablonlari", schema: { on_delete: "SET NULL" } });
    console.log("ilişki: ttt_lead_mailleri.sablon");
  }
  const leadFields = new Set((await api("GET", "/fields/ttt_leadler")).map((f: J) => f.field));
  if (!leadFields.has("mailler")) {
    await api("POST", "/fields/ttt_leadler", {
      field: "mailler", type: "alias",
      meta: { special: ["o2m"], interface: "list-o2m", options: { template: "{{durum}} · {{konu}} · {{date_created}}", enableCreate: false, enableSelect: false }, readonly: true, note: "Bu lead'e giden e-postalar" },
    });
    console.log("  + ttt_leadler.mailler (o2m)");
  }
}

// ---------- şablonlar ----------
const P = (s: string) => `<p>${s}</p>`;
const SABLONLAR = [
  {
    ad: "1. Mağaza: ilk tanışma (sponsorlu yer)",
    aciklama: "Masa tenisi malzemesi satan mağazalara ilk e-posta. Rehberi tanıtır, sponsorlu yerleşimi kısaca anlatır.",
    konu: "{{ad}}: masa tenisi oyuncularına doğrudan ulaşmak ister misiniz?",
    sonraki_durum: "yanit_bekleniyor",
    varsayilan_sonraki_adim_gun: 7,
    govde: [
      P("{{selamlama}}"),
      P("Ben {{gonderen}} adına yazıyorum. <a href=\"{{site_url}}\">Masa Tenisi Rehberi</a>, Türkiye'de masa tenisi oynanacak kulüp, salon, tesis ve özel ders veren antrenörleri il il ve ilçe ilçe listeleyen ücretsiz bir rehber. Ziyaretçilerimiz \"nerede oynarım, kimden ders alırım, hangi raketi alayım\" sorusuyla geliyor; yani tam sizin müşterileriniz."),
      P("{{ozel_not}}"),
      P("{{ad}} için sitede birkaç görünürlük seçeneği var:"),
      "<ul><li><strong>Vitrin:</strong> ana sayfada ve il sayfalarında \"Öne çıkanlar\" alanında mağazanız, fotoğraf ve kampanyanızla.</li><li><strong>Rehber yazıları:</strong> raket seçimi, başlangıç malzemeleri gibi yazıların sonunda \"Bu konuda öne çıkanlar\" kutusu.</li><li><strong>Kendi düğmeniz:</strong> WhatsApp, online mağaza ya da telefon; bağlantılar sizin analitiğinizde ayrıca görünür (utm).</li></ul>",
      P("Paketlerin karşılaştırmasını <a href=\"{{reklam_url}}\">buradan</a> görebilirsiniz. İlginizi çekerse kısa bir görüşme ayarlayabilir ya da size özel bir teklif gönderebilirim."),
      P("İyi çalışmalar,"),
      "{{imza}}",
    ].join("\n"),
  },
  {
    ad: "2. Mağaza: okuyuculara indirim kodu iş birliği",
    aciklama: "Ücretli paket yerine ya da önce: okuyuculara özel indirim kodu karşılığında rehber yazılarında ve vitrinde yer.",
    konu: "{{ad}} ile masa tenisi oyuncularına özel indirim iş birliği",
    sonraki_durum: "yanit_bekleniyor",
    varsayilan_sonraki_adim_gun: 7,
    govde: [
      P("{{selamlama}}"),
      P("<a href=\"{{site_url}}\">Masa Tenisi Rehberi</a>'nde Türkiye'deki masa tenisi kulüplerini, salonlarını ve antrenörlerini listeliyoruz. Malzeme sorularına cevap veren rehber yazıları da hazırlıyoruz: ilk raket nasıl seçilir, lastik ne zaman değişir gibi."),
      P("{{ozel_not}}"),
      P("Okuyucularımıza özel bir indirim kodu verirseniz, {{ad}}'yı bu yazılarda ve ilgili il sayfalarında \"önerilen mağaza\" olarak gösterebiliriz. Kodun kullanım sayısından hangi kanalın işe yaradığını da birlikte görebiliriz."),
      P("Uygun görürseniz kodun oranını ve geçerli olduğu ürünleri yazmanız yeterli; gerisini biz hazırlarız."),
      P("Teşekkürler,"),
      "{{imza}}",
    ].join("\n"),
  },
  {
    ad: "3. Kulüp / salon: kaydınızı öne çıkarın",
    aciklama: "Sitede zaten kaydı olan kulüp, salon ve antrenörlere: bilgileri doğrulama + Plus/Premium.",
    konu: "{{ad}} Masa Tenisi Rehberi'nde: bilgilerinizi birlikte güncelleyelim",
    sonraki_durum: "yanit_bekleniyor",
    varsayilan_sonraki_adim_gun: 7,
    govde: [
      P("{{selamlama}}"),
      P("{{ad}}, <a href=\"{{il_url}}\">{{il}} masa tenisi sayfamızda</a> listeleniyor. Bilgileri açık kaynaklardan derledik; adres, telefon, saat ya da ücretlerde eksik veya hatalı bir şey varsa bu e-postayı yanıtlamanız yeterli, ücretsiz düzeltiriz."),
      P("{{ozel_not}}"),
      P("Daha fazla öğrenciye ve oyuncuya ulaşmak isterseniz kaydınızı öne çıkarabilirsiniz: listelerde en üstte, fotoğraflı kart, kampanya şeridi (\"İlk ders ücretsiz\" gibi), haritada altın pin ve kendi tanıtım videonuz. Ayrıntılar <a href=\"{{reklam_url}}\">burada</a>."),
      P("İyi çalışmalar,"),
      "{{imza}}",
    ].join("\n"),
  },
  {
    ad: "4. Takip: yanıt gelmedi",
    aciklama: "İlk e-postadan yaklaşık bir hafta sonra kısa hatırlatma.",
    konu: "Re: {{ad}} ve Masa Tenisi Rehberi",
    sonraki_durum: "yanit_bekleniyor",
    varsayilan_sonraki_adim_gun: 14,
    govde: [
      P("{{selamlama}}"),
      P("Geçen hafta Masa Tenisi Rehberi'nde {{ad}}'yı öne çıkarmakla ilgili yazmıştım; yoğunlukta gözden kaçmış olabilir diye kısaca hatırlatıyorum."),
      P("{{ozel_not}}"),
      P("Şu an uygun değilse sorun değil; \"şimdilik değil\" demeniz yeterli, sizi tekrar rahatsız etmem. Merak ettiğiniz bir şey varsa da memnuniyetle cevaplarım."),
      P("Teşekkürler,"),
      "{{imza}}",
    ].join("\n"),
  },
  {
    ad: "5. Teklif: paket ve fiyat",
    aciklama: "Görüşme sonrası teklif. {{ozel_not}} alanına paket, süre ve fiyatı yazın.",
    konu: "{{ad}} için Masa Tenisi Rehberi teklifi",
    sonraki_durum: "teklif_verildi",
    varsayilan_sonraki_adim_gun: 5,
    govde: [
      P("{{selamlama}}"),
      P("Görüşmemiz için teşekkürler. Konuştuğumuz gibi {{ad}} için teklifimiz:"),
      P("{{ozel_not}}"),
      P("Onaylarsanız görsellerinizi, kampanya metninizi ve yönlendirmek istediğiniz bağlantıyı (WhatsApp, online mağaza ya da rezervasyon sayfası) göndermeniz yeterli; aynı gün yayına alırız. Paketlerin tüm ayrıntıları <a href=\"{{reklam_url}}\">burada</a>."),
      P("Sorularınız için buradayım,"),
      "{{imza}}",
    ].join("\n"),
  },
];

async function ensureSablonlar() {
  const n = (await api("GET", "/items/ttt_mail_sablonlari?aggregate[count]=*"))[0].count;
  if (Number(n) === 0) {
    await api("POST", "/items/ttt_mail_sablonlari", SABLONLAR.map((s, i) => ({ ...s, sira: i + 1, aktif: true })));
    console.log(`${SABLONLAR.length} şablon eklendi`);
  }
  const ayar = await api("GET", "/items/ttt_crm_ayarlar");
  if (!ayar || !ayar.imza) {
    await api("PATCH", "/items/ttt_crm_ayarlar", {
      gonderen_adi: "Masa Tenisi Rehberi",
      site_url: "https://www.masatenisirehberi.xyz",
      reklam_url: "https://www.masatenisirehberi.xyz/reklam",
      imza: "<p>{{gonderen}}<br><a href=\"{{site_url}}\">masatenisirehberi.xyz</a></p>",
      ret_metni: "<p style=\"color:#888;font-size:12px\">Bu e-postayı işletmenizin herkese açık iletişim adresine gönderdik. Bu tür e-postaları almak istemiyorsanız \"listeden çıkar\" yazarak yanıtlamanız yeterli; sizi bir daha yazmayız.</p>",
    });
    console.log("ayarlar dolduruldu");
  }
}

// ---------- flow'lar ----------
const ANA = "Lead'e e-posta gönder";
const ALT = "Lead e-postası (tek alıcı, alt akış)";

/**
 * Exec operasyonunun kodu: şablonu her lead için doldurur. Directus'un sandbox'ında çalışır (yalnızca saf JS).
 * Dikkat: Directus operasyon seçeneklerindeki çift süslü parantezleri kendisi doldurur; bu yüzden kodda yan yana
 * iki süslü parantez geçmemeli (desen [{][{] biçiminde yazıldı).
 */
const HAZIRLA = `module.exports = async function (data) {
  const t = data.$trigger.body || {};
  const mod = t.mod || "onizleme";
  const leads = [].concat(data.leadler || []);
  const s = [].concat(data.sablon || [])[0] || {};
  const a = [].concat(data.ayarlar || [])[0] || {};
  const esc = (x) => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const slug = (x) => String(x || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const site = (a.site_url || "https://www.masatenisirehberi.xyz").replace(/\\/$/, "");
  const notHtml = t.ozel_not ? String(t.ozel_not).split(/\\n\\s*\\n/).map((p) => esc(p).replace(/\\n/g, "<br>")).join("</p><p>") : "";
  const bugun = new Date();
  const gun = Number(s.varsayilan_sonraki_adim_gun || 0);
  const takip = gun > 0 ? new Date(bugun.getTime() + gun * 864e5).toISOString().slice(0, 10) : null;
  const out = [], atlanan = [];
  for (const l of leads) {
    const alici = mod === "test" ? a.test_alici : l.email;
    if (mod === "gonder" && l.durum === "iletisime_gecme") { atlanan.push({ lead: l.id, neden: "İletişime geçme (ret) durumunda" }); continue; }
    if (!alici || !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(alici)) { atlanan.push({ lead: l.id, neden: mod === "test" ? "CRM ayarlarında test alıcısı yok" : "Lead'in e-postası yok" }); continue; }
    const v = {
      ad: esc(l.ad), yetkili: esc(l.yetkili_kisi || ""), il: esc(l.il || ""), ilce: esc(l.ilce || ""), web: esc(l.web || ""),
      selamlama: l.yetkili_kisi ? "Merhaba " + esc(l.yetkili_kisi) + "," : "Merhaba,",
      site_url: esc(site), reklam_url: esc(a.reklam_url || site + "/reklam"),
      il_url: esc(l.il ? site + "/il/" + slug(l.il) : site), gonderen: esc(a.gonderen_adi || "Masa Tenisi Rehberi"),
      ozel_not: notHtml,
    };
    const doldur = (x) => String(x || "").replace(new RegExp("[{][{]\\\\s*(\\\\w+)\\\\s*[}][}]", "g"), (m, k) => (k in v ? v[k] : m));
    v.imza = a.imza ? doldur(a.imza) : "<p>" + v.gonderen + "</p>";
    let govde = doldur(s.govde);
    govde = govde.replace(/<p>\\s*<\\/p>\\n?/g, "");
    govde += a.ret_metni ? "\\n" + doldur(a.ret_metni) : "";
    const konu = (t.konu ? doldur(esc(t.konu)) : doldur(s.konu)).replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    out.push({
      mod, lead: l.id, sablon: s.id, alici, konu,
      govde: (mod === "test" ? '<p style="background:#fff3cd;padding:8px">TEST: gerçek alıcı ' + esc(l.email || "(e-posta yok)") + "</p>\\n" : "") + govde,
      reply_to: a.yanit_adresi ? [a.yanit_adresi] : [],
      bcc: mod === "gonder" && a.bcc ? [a.bcc] : [],
      lead_guncelle: mod === "gonder" && t.durum_guncelle !== false,
      yeni_durum: s.sonraki_durum || "iletisime_gecildi",
      gonderilen_mail: Number(l.gonderilen_mail || 0) + 1,
      sonraki_adim: takip ? "Takip e-postası" : null,
      sonraki_adim_tarihi: takip,
      zaman: bugun.toISOString(),
    });
  }
  return { mailler: out, atlanan, ozet: out.length + " hazırlandı, " + atlanan.length + " atlandı (" + mod + ")" };
};`;

async function upsertFlow(name: string, body: J): Promise<string> {
  const [f] = await api("GET", `/flows?filter[name][_eq]=${encodeURIComponent(name)}&fields=id`);
  if (f) {
    await api("PATCH", `/flows/${f.id}`, { ...body, operation: null });
    const ops = await api("GET", `/operations?filter[flow][_eq]=${f.id}&fields=id&limit=-1`);
    if (ops.length) await api("DELETE", "/operations", ops.map((o: J) => o.id));
    return f.id;
  }
  const n = await api("POST", "/flows", { name, ...body });
  return n.id;
}

/** Operasyonları sondan başa oluşturur (resolve/reject bağlantıları için önce hedef gerekir). */
async function zincir(flow: string, ops: J[]): Promise<void> {
  const ids: Record<string, string> = {};
  for (const op of [...ops].reverse()) {
    const { resolveKey, rejectKey, ...rest } = op;
    const n = await api("POST", "/operations", { ...rest, flow, resolve: resolveKey ? ids[resolveKey] : null, reject: rejectKey ? ids[rejectKey] : null });
    ids[op.key] = n.id;
  }
  await api("PATCH", `/flows/${flow}`, { operation: ids[ops[0].key] });
}

async function ensureFlows() {
  const sablonlar = await api("GET", "/items/ttt_mail_sablonlari?filter[aktif][_eq]=true&sort=sira&fields=id,ad&limit=-1");
  const choices = sablonlar.map((s: J) => ({ text: s.ad, value: String(s.id) }));

  // Alt akış: tek alıcıya gönderir ya da önizleme kaydı yazar.
  const alt = await upsertFlow(ALT, {
    icon: "forward_to_inbox", color: "#2ECDA7", status: "active", trigger: "operation", accountability: "all",
    description: "Ana akıştan her alıcı için çağrılır. Elle çalıştırmayın.",
    options: { return: "$last" },
  });
  const kayit = (durum: string, hata = false) => ({
    collection: "ttt_lead_mailleri", permissions: "$full", emitEvents: false,
    payload: { durum, alici: "{{$trigger.alici}}", lead: "{{$trigger.lead}}", sablon: "{{$trigger.sablon}}", konu: "{{$trigger.konu}}", govde: "{{$trigger.govde}}", ...(hata ? { hata: "{{$last.message}}" } : {}) },
  });
  await zincir(alt, [
    { key: "gonderilsin_mi", name: "Gönderilsin mi?", type: "condition", position_x: 19, position_y: 1, options: { filter: { $trigger: { mod: { _in: ["gonder", "test"] } } } }, resolveKey: "mail", rejectKey: "onizleme_kaydi" },
    { key: "mail", name: "E-postayı gönder", type: "mail", position_x: 37, position_y: 1, options: { to: ["{{$trigger.alici}}"], subject: "{{$trigger.konu}}", type: "wysiwyg", body: "{{$trigger.govde}}", replyTo: "{{$trigger.reply_to}}", bcc: "{{$trigger.bcc}}" }, resolveKey: "test_mi", rejectKey: "hata_kaydi" },
    { key: "test_mi", name: "Gerçek gönderim mi?", type: "condition", position_x: 55, position_y: 1, options: { filter: { $trigger: { mod: { _eq: "gonder" } } } }, resolveKey: "gonderim_kaydi", rejectKey: "test_kaydi" },
    { key: "gonderim_kaydi", name: "Kaydet: gönderildi", type: "item-create", position_x: 73, position_y: 1, options: kayit("gonderildi"), resolveKey: "guncellensin_mi" },
    { key: "guncellensin_mi", name: "Lead güncellensin mi?", type: "condition", position_x: 91, position_y: 1, options: { filter: { $trigger: { lead_guncelle: { _eq: true } } } }, resolveKey: "lead_guncelle" },
    { key: "lead_guncelle", name: "Lead: durum ve son iletişim", type: "item-update", position_x: 109, position_y: 1, options: { collection: "ttt_leadler", key: ["{{$trigger.lead}}"], permissions: "$full", emitEvents: false, payload: { durum: "{{$trigger.yeni_durum}}", son_iletisim: "{{$trigger.zaman}}", gonderilen_mail: "{{$trigger.gonderilen_mail}}", sonraki_adim: "{{$trigger.sonraki_adim}}", sonraki_adim_tarihi: "{{$trigger.sonraki_adim_tarihi}}" } } },
    { key: "test_kaydi", name: "Kaydet: test", type: "item-create", position_x: 73, position_y: 19, options: kayit("test") },
    { key: "hata_kaydi", name: "Kaydet: hata", type: "item-create", position_x: 55, position_y: 19, options: kayit("hata", true) },
    { key: "onizleme_kaydi", name: "Kaydet: önizleme", type: "item-create", position_x: 37, position_y: 19, options: kayit("onizleme") },
  ]);

  // Ana akış: lead sayfasındaki / listedeki düğme.
  const ana = await upsertFlow(ANA, {
    icon: "send", color: "#6644FF", status: "active", trigger: "manual", accountability: "all",
    description: "Seçili lead'lere şablondan e-posta. Önce Önizleme ya da Test ile deneyin; kayıtlar 'Lead e-postaları'na düşer.",
    options: {
      collections: ["ttt_leadler"],
      location: "both",
      requireConfirmation: true,
      confirmationDescription: "Şablon seçin, isterseniz kişisel bir not ekleyin. Önizleme hiçbir şey göndermez; Test, CRM ayarlarındaki test adresine gönderir.",
      fields: [
        { field: "sablon", type: "string", name: "Şablon", meta: { interface: "select-dropdown", required: true, width: "full", options: { choices } } },
        { field: "mod", type: "string", name: "Ne yapılsın?", meta: { interface: "select-radio", required: true, width: "full", options: { choices: [
          { text: "Önizleme: yalnızca kaydet, gönderme", value: "onizleme" },
          { text: "Test: test adresime gönder", value: "test" },
          { text: "Gönder: lead'e gönder", value: "gonder" },
        ] } } },
        { field: "ozel_not", type: "text", name: "Kişisel not ({{ozel_not}})", meta: { interface: "input-multiline", width: "full", note: "Bu işletmeye özel bir iki cümle. Boş bırakılırsa paragraf çıkarılır." } },
        { field: "konu", type: "string", name: "Konuyu değiştir (isteğe bağlı)", meta: { interface: "input", width: "full", note: "Boşsa şablonun konusu kullanılır. Değişken kullanılabilir." } },
        { field: "durum_guncelle", type: "boolean", name: "Gönderimden sonra lead durumunu güncelle", meta: { interface: "boolean", width: "full" } },
      ],
    },
  });
  await zincir(ana, [
    { key: "leadler", name: "Lead'leri oku", type: "item-read", position_x: 19, position_y: 1, options: { collection: "ttt_leadler", key: "{{$trigger.body.keys}}", permissions: "$full", query: { fields: ["id", "ad", "email", "yetkili_kisi", "il", "ilce", "web", "durum", "gonderilen_mail"] } }, resolveKey: "sablon" },
    { key: "sablon", name: "Şablonu oku", type: "item-read", position_x: 37, position_y: 1, options: { collection: "ttt_mail_sablonlari", key: ["{{$trigger.body.sablon}}"], permissions: "$full" }, resolveKey: "ayarlar" },
    { key: "ayarlar", name: "CRM ayarlarını oku", type: "item-read", position_x: 55, position_y: 1, options: { collection: "ttt_crm_ayarlar", permissions: "$full" }, resolveKey: "hazirla" },
    { key: "hazirla", name: "E-postaları hazırla", type: "exec", position_x: 73, position_y: 1, options: { code: HAZIRLA }, resolveKey: "gonder" },
    { key: "gonder", name: "Her alıcı için alt akış", type: "trigger", position_x: 91, position_y: 1, options: { flow: alt, payload: "{{hazirla.mailler}}", iterationMode: "serial" }, resolveKey: "ozet" },
    { key: "ozet", name: "Özet", type: "log", position_x: 109, position_y: 1, options: { message: "{{hazirla.ozet}} · atlananlar: {{hazirla.atlanan}}" } },
  ]);
  console.log(`flow'lar hazır (${choices.length} şablon)`);
}

async function main() {
  await ensureCollections();
  await ensureSablonlar();
  await ensureFlows();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});

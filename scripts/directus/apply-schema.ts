/**
 * Masa Tenisi Rehberi'nin ihtiyaç duyduğu Directus koleksiyonlarını idempotent biçimde oluşturur.
 * Hepsi "tt-turkiye" klasörünün altında ve ttt_ önekiyle durur; bu paylaşımlı Directus'taki
 * diğer uygulamalara dokunmaz. Ayrıca salt-okunur bir hesap açar:
 *
 *   - "TT Türkiye Site"  yalnızca ttt_* okur; Next.js sitesi (Vercel) bunu kullanır
 *
 * Tekrar çalıştırmak güvenlidir: eksik olanı oluşturur, var olan alanların `meta` bilgisini
 * günceller, sütun tipini ve veriyi değiştirmez. Site hesabının token'ı yalnızca
 * SET_SERVICE_TOKENS_FILE verildiğinde üretilir (o dosyaya yazılır, ekrana basılmaz).
 *
 * Kullanım: DIRECTUS_URL=... DIRECTUS_TOKEN=<admin> pnpm directus:apply-schema
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import {
  createCollection,
  createDirectus,
  createField,
  createPermission,
  createPolicy,
  createRole,
  createUser,
  readCollections,
  readFieldsByCollection,
  readPermissions,
  readPolicies,
  readRoles,
  readUsers,
  rest,
  staticToken,
  updateCollection,
  updateField,
  updateUser,
} from "@directus/sdk";
import type { DirectusField, NestedPartial } from "@directus/sdk";

const GROUP = "tt-turkiye";
const GROUP_NOTE = "Masa Tenisi Rehberi: kulüpler, salonlar, tesisler, koçlar, iller, rehber yazıları ve site ayarları";

const url = process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app";
const token = process.env.DIRECTUS_TOKEN;
if (!token) throw new Error("DIRECTUS_TOKEN (admin token) gerekli.");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const directus = createDirectus<any>(url).with(rest()).with(staticToken(token));

type FieldDef = NestedPartial<DirectusField>;
type Choice = { text: string; value: string };
interface Opts {
  required?: boolean;
  note?: string;
  choices?: Choice[];
  tags?: boolean;
  unique?: boolean;
  default?: unknown;
  special?: string[];
  hidden?: boolean;
  readonly?: boolean;
  width?: "half" | "full";
}

function field(name: string, type: string, o: Opts = {}): FieldDef {
  let iface = "input";
  const options: Record<string, unknown> = {};
  if (o.choices) {
    iface = "select-dropdown";
    options.choices = o.choices;
  } else if (o.tags) iface = "tags";
  else if (type === "text") iface = "input-multiline";
  else if (type === "boolean") iface = "boolean";
  else if (type === "date" || type === "timestamp") iface = "datetime";
  else if (type === "json") iface = "input-code";
  return {
    field: name,
    type,
    meta: {
      note: o.note ?? null,
      required: o.required ?? false,
      interface: iface,
      ...(Object.keys(options).length ? { options } : {}),
      ...(o.special ? { special: o.special } : {}),
      hidden: o.hidden ?? false,
      readonly: o.readonly ?? false,
      width: o.width ?? "full",
    },
    schema: {
      is_nullable: !o.required,
      ...(o.unique ? { is_unique: true } : {}),
      ...(o.default !== undefined ? { default_value: o.default } : {}),
    },
  };
}

const stringPk = (name: string, note: string): FieldDef => ({
  field: name,
  type: "string",
  meta: { interface: "input", note, readonly: false },
  schema: { is_primary_key: true, has_auto_increment: false, is_nullable: false },
});
const intPk = (): FieldDef => ({
  field: "id",
  type: "integer",
  meta: { interface: "input", readonly: true, hidden: true },
  schema: { is_primary_key: true, has_auto_increment: true },
});
const updatedAt = (): FieldDef => field("date_updated", "timestamp", { special: ["date-updated"], readonly: true, hidden: true });

const TIPLER: Choice[] = [
  { text: "Kulüp", value: "kulup" },
  { text: "Özel salon / akademi", value: "ozel_salon" },
  { text: "Kamu tesisi", value: "kamu_tesisi" },
  { text: "Kafe / mekan", value: "kafe_mekan" },
  { text: "Üniversite / okul", value: "universite_okul" },
  { text: "Bireysel koç", value: "koc" },
  { text: "Federasyon / il temsilciliği", value: "federasyon" },
  { text: "Mağaza", value: "magaza" },
];
const BOLGELER = ["Akdeniz", "Doğu Anadolu", "Ege", "Güneydoğu Anadolu", "İç Anadolu", "Karadeniz", "Marmara"].map((v) => ({ text: v, value: v }));
const DURUM: Choice[] = [
  { text: "Yayında", value: "published" },
  { text: "Taslak", value: "draft" },
];

interface CollectionDef {
  collection: string;
  note: string;
  icon: string;
  singleton?: boolean;
  archive?: { field: string; value: string; unarchive: string };
  sort?: string;
  template?: string;
  fields: FieldDef[];
}

const COLLECTIONS: CollectionDef[] = [
  {
    collection: "ttt_kayitlar",
    note: "Sitede listelenen her şey: kulüpler, salonlar, kamu tesisleri, kafeler, okullar, koçlar, il temsilcilikleri ve mağazalar. Her kaydın kendi sayfası vardır (/tip/il/slug).",
    icon: "sports_tennis",
    archive: { field: "status", value: "hidden", unarchive: "published" },
    template: "{{ad}} · {{il}}",
    fields: [
      stringPk("slug", "URL'deki kısa ad. Bir kez verilir, değiştirilmez."),
      field("status", "string", {
        required: true,
        default: "published",
        choices: [
          { text: "Yayında", value: "published" },
          { text: "Gizli (sayfa ve liste kapalı)", value: "hidden" },
        ],
        width: "half",
      }),
      field("tip", "string", { required: true, choices: TIPLER, width: "half" }),
      field("ad", "string", { required: true }),
      field("bolge", "string", { choices: BOLGELER, width: "half" }),
      field("il", "string", { required: true, width: "half" }),
      field("il_slug", "string", { required: true, note: "ttt_iller.slug ile aynı", width: "half" }),
      field("ilce", "string", { note: "Bilinmiyorsa boş", width: "half" }),
      field("ilce_slug", "string", { width: "half" }),
      field("adres", "string", { note: "Mahalle, sokak, numara" }),
      field("telefon", "string", { width: "half" }),
      field("email", "string", { width: "half" }),
      field("web", "text"),
      field("instagram", "text"),
      field("hizmetler", "text", { note: "Noktalı virgülle ayrılmış serbest metin" }),
      field("etiketler", "json", { tags: true, note: "Filtreler: ozel-ders, kurs, masa-kiralama, turnuva, lisansli, cocuk" }),
      field("koc_adlari", "text", { note: "Antrenör / yetkili adları" }),
      field("ucret_bilgisi", "text"),
      field("yas_seviye", "string"),
      field("calisma_saatleri", "text"),
      field("google_puan", "float", { width: "half" }),
      field("google_yorum_sayisi", "integer", { width: "half" }),
      field("google_maps_url", "text"),
      field("lat", "float", { width: "half" }),
      field("lng", "float", { width: "half" }),
      field("konum_hassasiyeti", "string", {
        choices: [
          { text: "Adres (pin adresten bulundu)", value: "adres" },
          { text: "Mahalle merkezi (yaklaşık)", value: "mahalle" },
          { text: "İlçe merkezi (yaklaşık)", value: "ilce" },
          { text: "İl merkezi (yaklaşık)", value: "il" },
        ],
        note: "Haritadaki pinin ne kadar kesin olduğu",
        width: "half",
      }),
      field("notlar", "text", { note: "Sitede 'Notlar' başlığı altında gösterilir" }),
      field("sahip_dogrulandi", "boolean", { note: "Onaylı bir sahibi var (pnpm directus:apply-uyelik); site talep onayında ve bırakılınca yazar" }),
      field("kaynak_url", "text", { note: "Bilginin alındığı sayfa" }),
      field("kaynak_turu", "string", { width: "half" }),
      field("sponsorlu", "boolean", { default: false, note: "Ücretli öne çıkarma: listelerde en üstte, 'Sponsorlu' etiketiyle", width: "half" }),
      field("sponsor_bitis", "date", { note: "Bu tarihten sonra sponsorluk kendiliğinden biter. Boşsa süresiz.", width: "half" }),
      field("sponsor_paket", "string", {
        default: "temel",
        choices: [
          { text: "Temel: listelerde üstte + Sponsorlu etiketi", value: "temel" },
          { text: "Plus: + zengin kart, altın pin, genişletilmiş profil", value: "plus" },
          { text: "Premium: + vitrinler, rakip sayfaları, rehberler", value: "premium" },
        ],
        note: "Sponsorlu kaydın hangi yerleşimlerde görüneceği",
        width: "half",
      }),
      field("sponsor_metni", "string", { note: "Tek satırlık tanıtım (en çok 160 karakter): detay başlığının altında ve vitrin kartlarında" }),
      field("sponsor_kampanya", "string", { note: "Plus+: kartta kampanya şeridi, ör. 'İlk ders ücretsiz' (en çok 60 karakter)", width: "half" }),
      field("sponsor_cta_metni", "string", { note: "Plus+: düğme metni, ör. 'WhatsApp'tan yaz', 'Rezervasyon yap'", width: "half" }),
      field("sponsor_cta_url", "text", { note: "Plus+: düğmenin bağlantısı (https://wa.me/90…, rezervasyon sayfası ya da tel:…)" }),
      field("sponsor_gorsel", "text", { note: "Plus+: kapak ya da logo görselinin https adresi (yatay, en az 800 px)" }),
      field("sponsor_galeri", "json", { tags: true, note: "Plus+: detay sayfası galerisi için görsel adresleri (en çok 8)" }),
      field("sponsor_aciklama", "text", { note: "Plus+: detay sayfasındaki 'İşletmeden' bölümü; paragrafları boş satırla ayırın (en çok 2000 karakter)" }),
      field("sponsor_video", "text", { note: "Plus+: YouTube video bağlantısı (tanıtım, salon turu)" }),
      updatedAt(),
    ],
  },
  {
    collection: "ttt_iller",
    note: "81 il: bölge, harita merkezi ve il sayfasında gösterilen tanıtım yazısı.",
    icon: "map",
    template: "{{ad}}",
    fields: [
      stringPk("slug", "URL: /il/<slug>"),
      field("ad", "string", { required: true, width: "half" }),
      field("bolge", "string", { choices: BOLGELER, width: "half" }),
      field("lat", "float", { width: "half" }),
      field("lng", "float", { width: "half" }),
      { ...field("aciklama", "text"), meta: { interface: "input-rich-text-html", note: "İl sayfasının başındaki yazı (isteğe bağlı, HTML)" } },
      updatedAt(),
    ],
  },
  {
    collection: "ttt_pages",
    note: "Düzenlenebilir sayfalar: Hakkında ve rehber yazıları. Gövde HTML'dir.",
    icon: "article",
    archive: { field: "status", value: "draft", unarchive: "published" },
    sort: "sira",
    template: "{{title}}",
    fields: [
      stringPk("slug", "URL: rehber yazıları /rehber/<slug>, sayfalar /<slug>"),
      field("status", "string", { required: true, default: "published", choices: DURUM, width: "half" }),
      field("tur", "string", {
        required: true,
        default: "rehber",
        choices: [
          { text: "Rehber yazısı", value: "rehber" },
          { text: "Sayfa", value: "sayfa" },
        ],
        width: "half",
      }),
      field("title", "string", { required: true }),
      field("description", "text", { note: "Arama sonuçlarındaki açıklama (yaklaşık 150 karakter)" }),
      { ...field("body", "text"), meta: { interface: "input-rich-text-html", note: "Sayfa içeriği" } },
      field("sira", "integer", { hidden: true }),
      updatedAt(),
    ],
  },
  {
    collection: "ttt_kanallar",
    note: "Türkçe masa tenisi yayını yapan Instagram hesapları, YouTube kanalları ve siteler (/kanallar).",
    icon: "smart_display",
    archive: { field: "status", value: "hidden", unarchive: "published" },
    template: "{{ad}} · {{platform}}",
    fields: [
      stringPk("slug", "Kısa ad: platform + kullanıcı adı. Bir kez verilir, değiştirilmez."),
      field("status", "string", { required: true, default: "published", choices: [...DURUM, { text: "Gizli", value: "hidden" }], width: "half" }),
      field("platform", "string", {
        required: true,
        choices: [
          { text: "Instagram", value: "instagram" },
          { text: "YouTube", value: "youtube" },
          { text: "Web sitesi", value: "web" },
        ],
        width: "half",
      }),
      field("ad", "string", { required: true }),
      field("url", "string", { required: true }),
      field("kullanici_adi", "string", { note: "@ ile başlayan kullanıcı adı (varsa)", width: "half" }),
      field("kategori", "string", {
        required: true,
        choices: [
          { text: "Antrenör", value: "kisi_antrenor" },
          { text: "Sporcu", value: "kisi_sporcu" },
          { text: "İçerik üretici", value: "icerik_uretici" },
          { text: "Kulüp", value: "kulup" },
          { text: "Akademi / salon", value: "akademi_salon" },
          { text: "Federasyon / kurum", value: "federasyon_kurum" },
          { text: "Mağaza / marka", value: "magaza_marka" },
          { text: "Yayın / haber", value: "yayin_haber" },
          { text: "Topluluk / forum", value: "topluluk_forum" },
          { text: "Eğitim", value: "egitim" },
          { text: "Lig / turnuva", value: "lig_turnuva" },
        ],
        width: "half",
      }),
      field("il", "string", { note: "Belli bir ille bağlıysa", width: "half" }),
      field("il_slug", "string", { hidden: true }),
      field("aciklama", "text"),
      field("takipci", "integer", { note: "Takipçi / abone sayısı (görüldüğü tarihte)", width: "half" }),
      field("takipci_tarihi", "string", { note: "YYYY-AA", width: "half" }),
      field("kaynak_url", "string", { note: "Hesabın görüldüğü sayfa" }),
      field("dogrulama", "string", {
        choices: [
          { text: "Hesap açılıp görüldü", value: "acildi" },
          { text: "Arama sonucunda ya da başka sayfada görüldü", value: "arama" },
        ],
        width: "half",
      }),
      updatedAt(),
    ],
  },
  {
    collection: "ttt_settings",
    note: "Site genelindeki tek satırlık değerler.",
    icon: "settings",
    singleton: true,
    fields: [
      intPk(),
      field("veri_guncelleme", "timestamp", { note: "Verinin en son içe aktarıldığı an" }),
      field("kayit_sayisi", "integer"),
    ],
  },
];

async function ensureCollections() {
  const existing = new Map((await directus.request(readCollections())).map((c: { collection: string }) => [c.collection, c]));
  if (!existing.has(GROUP)) {
    await directus.request(createCollection({ collection: GROUP, meta: { note: GROUP_NOTE, icon: "sports_tennis", collapse: "open" }, schema: null } as never));
    console.log(`klasör oluşturuldu: ${GROUP}`);
  }
  for (const [i, def] of COLLECTIONS.entries()) {
    const meta = {
      group: GROUP,
      sort: i + 1,
      note: def.note,
      icon: def.icon,
      singleton: def.singleton ?? false,
      display_template: def.template ?? null,
      sort_field: def.sort ?? null,
      archive_field: def.archive?.field ?? null,
      archive_value: def.archive?.value ?? null,
      unarchive_value: def.archive?.unarchive ?? null,
      archive_app_filter: Boolean(def.archive),
    };
    if (!existing.has(def.collection)) {
      await directus.request(createCollection({ collection: def.collection, meta, schema: {}, fields: def.fields } as never));
      console.log(`oluşturuldu: ${def.collection}`);
      continue;
    }
    await directus.request(updateCollection(def.collection, { meta } as never));
    const have = new Map(
      (await directus.request(readFieldsByCollection(def.collection))).map((f: { field: string }) => [f.field, f]),
    );
    for (const f of def.fields) {
      if (!have.has(f.field!)) {
        await directus.request(createField(def.collection, f as never));
        console.log(`  + ${def.collection}.${f.field}`);
      } else {
        await directus.request(updateField(def.collection, f.field!, { meta: f.meta } as never));
      }
    }
    console.log(`güncellendi: ${def.collection}`);
  }
}

const ALL = COLLECTIONS.map((c) => c.collection);

interface Account {
  name: string;
  email: string;
  icon: string;
  perms: { collection: string; action: "create" | "read" | "update" | "delete" }[];
  tokenKey: string;
}
const ACCOUNTS: Account[] = [
  {
    name: "TT Türkiye Site",
    email: "site@tt-turkiye.dev",
    icon: "public",
    tokenKey: "SITE_TOKEN",
    perms: ALL.map((collection) => ({ collection, action: "read" as const })),
  },
];

async function ensureAccounts(tokenFile?: string) {
  const tokens: Record<string, string> = {};
  for (const acc of ACCOUNTS) {
    let [policy] = await directus.request(readPolicies({ filter: { name: { _eq: acc.name } }, fields: ["id"] }));
    if (!policy) {
      policy = await directus.request(
        createPolicy({ name: acc.name, icon: acc.icon, admin_access: false, app_access: false, description: `Yalnızca ${GROUP} koleksiyonları.` } as never),
      );
      console.log(`policy oluşturuldu: ${acc.name}`);
    }
    const have = await directus.request(
      readPermissions({ filter: { policy: { _eq: policy.id } }, fields: ["collection", "action"], limit: -1 }),
    );
    const key = (p: { collection: string; action: string }) => `${p.collection}:${p.action}`;
    const haveKeys = new Set(have.map(key));
    for (const p of acc.perms) {
      if (haveKeys.has(key(p))) continue;
      await directus.request(createPermission({ policy: policy.id, collection: p.collection, action: p.action, fields: ["*"], permissions: {}, validation: {} } as never));
    }
    let [role] = await directus.request(readRoles({ filter: { name: { _eq: acc.name } }, fields: ["id"] }));
    if (!role) {
      role = await directus.request(createRole({ name: acc.name, icon: acc.icon, policies: { create: [{ policy: policy.id }] } } as never));
      console.log(`rol oluşturuldu: ${acc.name}`);
    }
    let [user] = await directus.request(readUsers({ filter: { email: { _eq: acc.email } }, fields: ["id"] }));
    if (!user) {
      user = await directus.request(createUser({ email: acc.email, first_name: acc.name, role: role.id, status: "active" } as never));
      console.log(`kullanıcı oluşturuldu: ${acc.email}`);
    }
    if (tokenFile) {
      const t = randomBytes(32).toString("base64url");
      await directus.request(updateUser(user.id, { token: t } as never));
      tokens[acc.tokenKey] = t;
    }
  }
  if (tokenFile) {
    writeFileSync(tokenFile, Object.entries(tokens).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { mode: 0o600 });
    console.log(`token dosyaya yazıldı: ${tokenFile}`);
  }
}

async function main() {
  await ensureCollections();
  await ensureAccounts(process.env.SET_SERVICE_TOKENS_FILE);
  console.log("tamam");
}
main().catch((e) => {
  console.error(e?.errors ?? e);
  process.exit(1);
});

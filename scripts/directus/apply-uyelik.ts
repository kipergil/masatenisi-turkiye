/**
 * Üyelik ve kayıt sahiplenme için Directus kurulumu.
 *
 *   DIRECTUS_TOKEN=<admin> ADMIN_EMAIL=<bildirim adresi> pnpm directus:apply-uyelik [--token-dosyasi <yol>]
 *
 * Oluşturur (yoksa) ya da günceller:
 *   - tt-turkiye > tt-turkiye-uyelik klasörü
 *   - ttt_uyeler: Clerk üyelerinin aynası (Directus kullanıcılarından ayrı; kimlik Clerk'in user id'si)
 *   - ttt_sahiplik_talepleri: "Bu kayıt benim" başvuruları. Onaylı talep, düzenleme izninin kendisidir.
 *   - ttt_sahip_duzenlemeleri: sahiplerin önerdiği değişiklikler; yönetici onaylayınca kayda yazılır
 *   - ttt_kayitlar.sahip_dogrulandi alanı
 *   - "TT Türkiye Üyelik" hesabı: sitenin üyelik işlemleri için yazma izni olan ayrı token.
 *     --token-dosyasi verilirse hesaba yeni bir token atanır ve yalnızca o dosyaya yazılır.
 *   - E-posta bildirimleri (Flow): yeni talep ve düzenleme yöneticiye; sonuçlar üyeye; bırakılan sahiplik yöneticiye.
 *
 * Bu koleksiyonlar sitenin salt-okunur hesabına AÇILMAZ.
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const url = (process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app").replace(/\/$/, "");
const token = process.env.DIRECTUS_TOKEN;
if (!token) throw new Error("DIRECTUS_TOKEN (admin token) gerekli.");
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "").trim();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ADMIN_EMAIL)) throw new Error("ADMIN_EMAIL (bildirimlerin gideceği adres) gerekli.");
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.masatenisirehberi.xyz").replace(/\/$/, "");
const tokenArg = process.argv.indexOf("--token-dosyasi");
const TOKEN_FILE = tokenArg > 0 ? process.argv[tokenArg + 1] : undefined;

const PARENT = "tt-turkiye";
const GROUP = "tt-turkiye-uyelik";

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
  required?: boolean; note?: string; choices?: Choice[]; default?: unknown; width?: "half" | "full";
  iface?: string; options?: Record<string, unknown>; special?: string[]; readonly?: boolean; hidden?: boolean;
  display?: string; displayOptions?: Record<string, unknown>;
}
const RENK: Record<string, string> = {
  bekliyor: "#FFA439", onaylandi: "#00C897", reddedildi: "#E35169", kaldirildi: "#263238", birakildi: "#A2B5CD", geri_cekildi: "#A2B5CD",
};
function field(name: string, type: string, o: Opts = {}): J {
  let iface = o.iface ?? "input";
  const options: Record<string, unknown> = { ...(o.options ?? {}) };
  if (o.choices) { iface = o.iface ?? "select-dropdown"; options.choices = o.choices; }
  else if (!o.iface) {
    if (type === "text") iface = "input-multiline";
    else if (type === "boolean") iface = "boolean";
    else if (type === "timestamp") iface = "datetime";
    else if (type === "json") iface = "input-code";
  }
  return {
    field: name, type,
    meta: {
      note: o.note ?? null, required: o.required ?? false, interface: iface,
      options: Object.keys(options).length ? options : null, special: o.special ?? (type === "json" ? ["cast-json"] : null),
      readonly: o.readonly ?? false, hidden: o.hidden ?? false, width: o.width ?? "full",
      display: o.display ?? (o.choices ? "labels" : null),
      display_options: o.displayOptions ?? (o.choices ? { choices: o.choices.map((c) => ({ ...c, foreground: "#fff", background: RENK[c.value] ?? "#607D8B" })) } : null),
    },
    schema: { is_nullable: !o.required, ...(o.default !== undefined ? { default_value: o.default } : {}) },
  };
}
const intPk = (): J => ({ field: "id", type: "integer", meta: { hidden: true, readonly: true, interface: "input" }, schema: { is_primary_key: true, has_auto_increment: true } });
const created = (): J => field("date_created", "timestamp", { special: ["date-created"], readonly: true, width: "half", display: "datetime", displayOptions: { relative: true } });
const updated = (): J => field("date_updated", "timestamp", { special: ["date-updated"], readonly: true, width: "half" });
const uyeM2o = (): J => field("uye", "string", { required: true, iface: "select-dropdown-m2o", special: ["m2o"], width: "half", options: { template: "{{email}}" }, display: "related-values", displayOptions: { template: "{{email}}" }, note: "Clerk üyesi (ttt_uyeler)" });

export const TALEP_DURUMLARI: Choice[] = [
  { text: "Onay bekliyor", value: "bekliyor" },
  { text: "Onaylandı (sahip)", value: "onaylandi" },
  { text: "Reddedildi", value: "reddedildi" },
  { text: "Yetki kaldırıldı", value: "kaldirildi" },
  { text: "Üye bıraktı", value: "birakildi" },
  { text: "Üye geri çekti", value: "geri_cekildi" },
];
const DUZENLEME_DURUMLARI: Choice[] = [
  { text: "Onay bekliyor", value: "bekliyor" },
  { text: "Onaylandı, yayında", value: "onaylandi" },
  { text: "Reddedildi", value: "reddedildi" },
  { text: "Üye geri çekti", value: "geri_cekildi" },
];
const ILISKI: Choice[] = [
  { text: "İşletmenin sahibiyim", value: "sahibi" },
  { text: "İşletmede yöneticiyim / çalışıyorum", value: "yonetici" },
  { text: "Bu benim (antrenör)", value: "kendim" },
  { text: "Kulüp yönetimindeyim", value: "kulup_yonetimi" },
];

interface CollectionDef { collection: string; note: string; icon: string; template?: string; fields: J[] }
const COLLECTIONS: CollectionDef[] = [
  {
    collection: "ttt_uyeler",
    note: "Sitenin üyeleri (Clerk). Directus kullanıcıları değildir; kimlik Clerk'in user id'si. Site her girişte günceller.",
    icon: "badge",
    template: "{{email}}",
    fields: [
      { field: "id", type: "string", meta: { readonly: true, interface: "input", note: "Clerk user id (user_...)" }, schema: { is_primary_key: true, length: 64 } },
      field("email", "string", { required: true, width: "half" }),
      field("ad", "string", { width: "half" }),
      field("soyad", "string", { width: "half" }),
      field("gorsel", "string", { width: "half", hidden: true }),
      field("son_giris", "timestamp", { width: "half", readonly: true }),
      created(),
      updated(),
    ],
  },
  {
    collection: "ttt_sahiplik_talepleri",
    note: "\"Bu kayıt benim\" başvuruları. Onaylı talep, üyenin o kaydı düzenleme iznidir. Onay ve reddi sitenin /yonetim sayfasından yapın; kayıttaki doğrulanmış rozeti ve e-postalar oradan yönetilir.",
    icon: "how_to_reg",
    template: "{{kayit_ad}} · {{iletisim_eposta}}",
    fields: [
      intPk(),
      field("durum", "string", { choices: TALEP_DURUMLARI, default: "bekliyor", required: true, width: "half" }),
      field("iliski", "string", { choices: ILISKI, width: "half" }),
      field("kayit_slug", "string", { required: true, width: "half" }),
      field("kayit_ad", "string", { width: "half", note: "Başvuru anındaki kayıt adı" }),
      field("kayit_tip", "string", { width: "half" }),
      field("kayit_il", "string", { width: "half" }),
      field("kayit_url", "string", { note: "Sitedeki sayfası" }),
      uyeM2o(),
      field("ad_soyad", "string", { width: "half" }),
      field("iletisim_eposta", "string", { required: true, width: "half", note: "Yalnızca yöneticiler görür" }),
      field("iletisim_telefon", "string", { width: "half", note: "Yalnızca yöneticiler görür" }),
      field("kanit", "text", { note: "Üyenin kaydın kendisine ait olduğunu nasıl doğrulayabileceğimize dair açıklaması" }),
      field("yonetici_notu", "text", { note: "Ret ya da yetki kaldırma nedeni; üyeye e-postayla gider ve hesabında görünür" }),
      field("incelendi", "timestamp", { width: "half", readonly: true }),
      field("birakildi_tarih", "timestamp", { width: "half", readonly: true }),
      created(),
    ],
  },
  {
    collection: "ttt_sahip_duzenlemeleri",
    note: "Kayıt sahiplerinin önerdiği değişiklikler. Yönetici /yonetim sayfasından onaylayınca kayda yazılır ve sayfa yenilenir.",
    icon: "edit_note",
    template: "{{kayit_ad}} · {{eposta}}",
    fields: [
      intPk(),
      field("durum", "string", { choices: DUZENLEME_DURUMLARI, default: "bekliyor", required: true, width: "half" }),
      field("talep", "integer", { iface: "select-dropdown-m2o", special: ["m2o"], width: "half", options: { template: "{{kayit_ad}}" }, display: "related-values", displayOptions: { template: "{{kayit_ad}}" } }),
      field("kayit_slug", "string", { required: true, width: "half" }),
      field("kayit_ad", "string", { width: "half" }),
      field("kayit_url", "string"),
      uyeM2o(),
      field("eposta", "string", { width: "half", note: "Sonucun bildirileceği adres" }),
      field("degisiklikler", "json", { note: "{ alan: { eski, yeni } }" }),
      field("ozet", "text", { iface: "input-rich-text-html", readonly: true, note: "Sitenin oluşturduğu, değerleri kaçışlanmış HTML özet" }),
      field("yonetici_notu", "text", { note: "Ret nedeni; üyeye gider" }),
      field("incelendi", "timestamp", { width: "half", readonly: true }),
      created(),
      updated(),
    ],
  },
];

async function ensureCollections() {
  const existing = new Set((await api("GET", "/collections")).map((c: J) => c.collection));
  if (!existing.has(GROUP)) {
    await api("POST", "/collections", { collection: GROUP, meta: { group: PARENT, icon: "verified_user", note: "Üyeler, sahiplik talepleri ve sahip düzenlemeleri", collapse: "open", sort: 98 }, schema: null });
    console.log(`klasör: ${GROUP}`);
  }
  for (const [i, def] of COLLECTIONS.entries()) {
    const meta = { group: GROUP, sort: i + 1, note: def.note, icon: def.icon, display_template: def.template ?? null, accountability: "all" };
    if (!existing.has(def.collection)) {
      await api("POST", "/collections", { collection: def.collection, meta, schema: {}, fields: def.fields });
      console.log(`oluşturuldu: ${def.collection}`);
      continue;
    }
    await api("PATCH", `/collections/${def.collection}`, { meta });
    const have = new Set((await api("GET", `/fields/${def.collection}`)).map((f: J) => f.field));
    for (const f of def.fields) {
      if (!have.has(f.field)) { await api("POST", `/fields/${def.collection}`, f); console.log(`  + ${def.collection}.${f.field}`); }
      else if (f.field !== "id") await api("PATCH", `/fields/${def.collection}/${f.field}`, { meta: f.meta });
    }
    console.log(`güncellendi: ${def.collection}`);
  }
  const rel = async (collection: string, fieldName: string, related: string, extra: J = {}) => {
    const rels = await api("GET", `/relations/${collection}`);
    if (rels.some((r: J) => r.field === fieldName)) return;
    await api("POST", "/relations", { collection, field: fieldName, related_collection: related, ...extra });
    console.log(`ilişki: ${collection}.${fieldName}`);
  };
  await rel("ttt_sahiplik_talepleri", "uye", "ttt_uyeler", { schema: { on_delete: "NO ACTION" } });
  await rel("ttt_sahip_duzenlemeleri", "uye", "ttt_uyeler", { schema: { on_delete: "NO ACTION" } });
  await rel("ttt_sahip_duzenlemeleri", "talep", "ttt_sahiplik_talepleri", { meta: { one_field: "duzenlemeler" }, schema: { on_delete: "SET NULL" } });
  const tf = new Set((await api("GET", "/fields/ttt_sahiplik_talepleri")).map((f: J) => f.field));
  if (!tf.has("duzenlemeler")) {
    await api("POST", "/fields/ttt_sahiplik_talepleri", { field: "duzenlemeler", type: "alias", meta: { special: ["o2m"], interface: "list-o2m", readonly: true, options: { template: "{{durum}} · {{date_created}}", enableCreate: false, enableSelect: false }, note: "Bu sahibin önerdiği değişiklikler" } });
    console.log("  + ttt_sahiplik_talepleri.duzenlemeler (o2m)");
  }
  const kf = new Set((await api("GET", "/fields/ttt_kayitlar")).map((f: J) => f.field));
  if (!kf.has("sahip_dogrulandi")) {
    await api("POST", "/fields/ttt_kayitlar", field("sahip_dogrulandi", "boolean", { default: false, width: "half", note: "Onaylı bir sahibi var: sayfada 'Sahibi tarafından yönetiliyor' rozeti. Site, talep onaylanınca ve sahiplik bırakılınca yazar." }));
    console.log("  + ttt_kayitlar.sahip_dogrulandi");
  }
}

/** Sitenin üyelik işlemlerini yaptığı hesap: yalnızca bu koleksiyonlar ve kayıtların düzenlenebilir alanları. */
export const KAYIT_YAZILABILIR = ["ad", "adres", "telefon", "email", "web", "instagram", "hizmetler", "koc_adlari", "ucret_bilgisi", "yas_seviye", "calisma_saatleri", "notlar", "sahip_dogrulandi"];
async function ensureAccount() {
  const NAME = "TT Türkiye Üyelik";
  const EMAIL = "uyelik@tt-turkiye.dev";
  let [policy] = await api("GET", `/policies?filter[name][_eq]=${encodeURIComponent(NAME)}&fields=id`);
  if (!policy) {
    policy = await api("POST", "/policies", { name: NAME, icon: "manage_accounts", admin_access: false, app_access: false, description: "Sitenin üyelik işlemleri: üyeler, sahiplik talepleri, sahip düzenlemeleri; kayıtların sahip tarafından düzenlenebilen alanları." });
    console.log(`policy oluşturuldu: ${NAME}`);
  }
  const want: { collection: string; action: string; fields: string[] }[] = [];
  for (const c of ["ttt_uyeler", "ttt_sahiplik_talepleri", "ttt_sahip_duzenlemeleri"]) for (const a of ["create", "read", "update"]) want.push({ collection: c, action: a, fields: ["*"] });
  want.push({ collection: "ttt_kayitlar", action: "read", fields: ["*"] }, { collection: "ttt_kayitlar", action: "update", fields: KAYIT_YAZILABILIR });
  const have = await api("GET", `/permissions?filter[policy][_eq]=${policy.id}&fields=id,collection,action,fields&limit=-1`);
  for (const p of want) {
    const h = have.find((x: J) => x.collection === p.collection && x.action === p.action);
    if (!h) await api("POST", "/permissions", { policy: policy.id, collection: p.collection, action: p.action, fields: p.fields, permissions: {}, validation: {} });
    else if (JSON.stringify(h.fields) !== JSON.stringify(p.fields)) await api("PATCH", `/permissions/${h.id}`, { fields: p.fields });
  }
  let [role] = await api("GET", `/roles?filter[name][_eq]=${encodeURIComponent(NAME)}&fields=id`);
  if (!role) {
    role = await api("POST", "/roles", { name: NAME, icon: "manage_accounts", policies: { create: [{ policy: policy.id }] } });
    console.log(`rol oluşturuldu: ${NAME}`);
  }
  let [user] = await api("GET", `/users?filter[email][_eq]=${encodeURIComponent(EMAIL)}&fields=id`);
  if (!user) {
    user = await api("POST", "/users", { email: EMAIL, first_name: NAME, role: role.id, status: "active" });
    console.log(`kullanıcı oluşturuldu: ${EMAIL}`);
  }
  if (TOKEN_FILE) {
    const t = randomBytes(32).toString("base64url");
    await api("PATCH", `/users/${user.id}`, { token: t });
    writeFileSync(TOKEN_FILE, t, { mode: 0o600 });
    console.log(`token yazıldı: ${TOKEN_FILE}`);
  }
}

// ---------- flow'lar ----------
async function upsertFlow(name: string, body: J): Promise<string> {
  const [f] = await api("GET", `/flows?filter[name][_eq]=${encodeURIComponent(name)}&fields=id`);
  if (f) {
    await api("PATCH", `/flows/${f.id}`, { ...body, operation: null });
    const ops = await api("GET", `/operations?filter[flow][_eq]=${f.id}&fields=id&limit=-1`);
    if (ops.length) await api("DELETE", "/operations", ops.map((o: J) => o.id));
    return f.id;
  }
  return (await api("POST", "/flows", { name, ...body })).id;
}
async function zincir(flow: string, ops: J[]): Promise<void> {
  const ids: Record<string, string> = {};
  for (const op of [...ops].reverse()) {
    const { resolveKey, rejectKey, ...rest } = op;
    if (rest.type === "exec" && /\{\{|\}\}/.test(rest.options.code)) throw new Error(`${rest.name}: exec kodunda yan yana süslü parantez var; Directus bunu doldurur.`);
    const n = await api("POST", "/operations", { ...rest, flow, resolve: resolveKey ? ids[resolveKey] : null, reject: rejectKey ? ids[rejectKey] : null });
    ids[op.key] = n.id;
  }
  await api("PATCH", `/flows/${flow}`, { operation: ids[ops[0].key] });
}

/*
 * E-postaları hazırlayan exec kodu. Directus operasyon seçeneklerindeki çift süslü parantezleri kendisi doldurur;
 * bu yüzden kodda yan yana iki süslü parantez yok. Kullanıcıdan gelen her değer kaçışlanır.
 */
const ORTAK = `
  const esc = (x) => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const p = (s) => "<p>" + s + "</p>";
  const SITE = ${JSON.stringify(SITE)};
  const ADMIN = ${JSON.stringify(ADMIN_EMAIL)};
  const DIRECTUS = ${JSON.stringify(url)};
  const imza = p("Masa Tenisi Rehberi<br><a href=\\"" + SITE + "\\">masatenisirehberi.xyz</a>");
  const not = (x) => x ? p("<strong>Not:</strong> " + esc(x).replace(/\\n/g, "<br>")) : "";
  const one = (x) => [].concat(x || [])[0] || {};
`;
const TALEP_KODU = `module.exports = async function (data) {${ORTAK}
  const t = one(data.oku);
  const yeni = (data.$trigger.payload || {}).durum;
  const ad = esc(t.kayit_ad || t.kayit_slug);
  const link = "<a href=\\"" + esc(t.kayit_url || SITE) + "\\">" + ad + "</a>";
  if (yeni === "onaylandi") return { gonder: true, to: t.iletisim_eposta, konu: "Sahiplik talebiniz onaylandı: " + (t.kayit_ad || ""), govde: p("Merhaba,") + p("Masa Tenisi Rehberi'ndeki " + link + " kaydı için sahiplik talebiniz onaylandı. Artık kaydın bilgilerini kendiniz güncelleyebilirsiniz: adres, telefon, çalışma saatleri, ücretler, hizmetler ve açıklama.") + p("<a href=\\"" + SITE + "/hesabim\\">Hesabım</a> sayfasından kaydı seçip \\"Bilgileri düzenle\\"ye tıklayın. Gönderdiğiniz değişiklikler kısa bir kontrolden sonra yayına alınır.") + imza };
  if (yeni === "reddedildi") return { gonder: true, to: t.iletisim_eposta, konu: "Sahiplik talebiniz hakkında: " + (t.kayit_ad || ""), govde: p("Merhaba,") + p(link + " kaydı için gönderdiğiniz sahiplik talebini şu an onaylayamadık.") + not(t.yonetici_notu) + p("Kaydın size ait olduğunu gösteren ek bir bilgi varsa (işletmenin resmi e-posta adresi, web sitesi ya da sosyal medya hesabından bir mesaj gibi) bu e-postayı yanıtlayabilir ya da yeniden başvurabilirsiniz.") + imza };
  if (yeni === "kaldirildi") return { gonder: true, to: t.iletisim_eposta, konu: "Kayıt yönetim yetkiniz kaldırıldı: " + (t.kayit_ad || ""), govde: p("Merhaba,") + p(link + " kaydını yönetme yetkiniz kaldırıldı.") + not(t.yonetici_notu) + p("Bir yanlışlık olduğunu düşünüyorsanız bu e-postayı yanıtlayın.") + imza };
  if (yeni === "birakildi" || yeni === "geri_cekildi") return { gonder: true, to: ADMIN, konu: (yeni === "birakildi" ? "Sahiplik bırakıldı: " : "Sahiplik talebi geri çekildi: ") + (t.kayit_ad || ""), govde: p(esc(t.iletisim_eposta) + ", " + link + " kaydı için " + (yeni === "birakildi" ? "onaylı sahipliğini bıraktı. Kaydın 'Sahibi tarafından yönetiliyor' rozeti kaldırıldı." : "bekleyen sahiplik talebini geri çekti.")) + p("<a href=\\"" + DIRECTUS + "/admin/content/ttt_sahiplik_talepleri/" + t.id + "\\">Directus'ta aç</a>") };
  return { gonder: false };
};`;
const DUZENLEME_KODU = `module.exports = async function (data) {${ORTAK}
  const d = one(data.oku);
  const yeni = (data.$trigger.payload || {}).durum;
  const ad = esc(d.kayit_ad || d.kayit_slug);
  const link = "<a href=\\"" + esc(d.kayit_url || SITE) + "\\">" + ad + "</a>";
  if (yeni === "onaylandi") return { gonder: true, to: d.eposta, konu: "Değişiklikleriniz yayında: " + (d.kayit_ad || ""), govde: p("Merhaba,") + p(link + " kaydı için gönderdiğiniz değişiklikler onaylandı ve yayına alındı. Sayfanın güncellenmesi birkaç dakika sürebilir.") + (d.ozet || "") + imza };
  if (yeni === "reddedildi") return { gonder: true, to: d.eposta, konu: "Değişiklikleriniz hakkında: " + (d.kayit_ad || ""), govde: p("Merhaba,") + p(link + " kaydı için gönderdiğiniz değişiklikleri yayına alamadık.") + not(d.yonetici_notu) + p("Düzeltip <a href=\\"" + SITE + "/hesabim\\">Hesabım</a> sayfasından yeniden gönderebilirsiniz.") + imza };
  if (yeni === "bekliyor") return { gonder: true, to: ADMIN, konu: "Sahip düzenlemesi güncellendi: " + (d.kayit_ad || ""), govde: p(esc(d.eposta) + ", " + link + " için bekleyen değişikliklerini güncelledi.") + (d.ozet || "") + p("<a href=\\"" + SITE + "/yonetim\\">Onay sayfasına git</a>") };
  return { gonder: false };
};`;

async function ensureFlows() {
  const yonetim = `${SITE}/yonetim`;
  // 1) Yeni talep → yönetici
  const f1 = await upsertFlow("Üyelik: yeni sahiplik talebi", {
    icon: "how_to_reg", color: "#FFA439", status: "active", trigger: "event", accountability: "all",
    description: "Yeni sahiplik başvurusunu yöneticiye e-postayla bildirir.",
    options: { type: "action", scope: ["items.create"], collections: ["ttt_sahiplik_talepleri"] },
  });
  await zincir(f1, [
    { key: "oku", name: "Talebi oku", type: "item-read", position_x: 19, position_y: 1, options: { collection: "ttt_sahiplik_talepleri", key: ["{{$trigger.key}}"], permissions: "$full" }, resolveKey: "hazirla" },
    { key: "hazirla", name: "E-postayı hazırla", type: "exec", position_x: 37, position_y: 1, resolveKey: "mail", options: { code: `module.exports = async function (data) {${ORTAK}
  const t = one(data.oku);
  const satir = (k, v) => v ? "<li><strong>" + k + ":</strong> " + v + "</li>" : "";
  return { konu: "Yeni sahiplik talebi: " + (t.kayit_ad || t.kayit_slug), govde: p("Yeni bir sahiplik talebi geldi.") + "<ul>" + satir("Kayıt", "<a href=\\"" + esc(t.kayit_url) + "\\">" + esc(t.kayit_ad) + "</a> (" + esc(t.kayit_tip) + ", " + esc(t.kayit_il) + ")") + satir("İlişki", esc(t.iliski)) + satir("Ad soyad", esc(t.ad_soyad)) + satir("E-posta", esc(t.iletisim_eposta)) + satir("Telefon", esc(t.iletisim_telefon)) + "</ul>" + p("<strong>Doğrulama için açıklaması:</strong><br>" + esc(t.kanit).replace(/\\n/g, "<br>")) + p("<a href=\\"${yonetim}\\">Onay sayfasına git</a>") };
};` } },
    { key: "mail", name: "Yöneticiye gönder", type: "mail", position_x: 55, position_y: 1, options: { to: [ADMIN_EMAIL], subject: "{{hazirla.konu}}", type: "wysiwyg", body: "{{hazirla.govde}}" } },
  ]);
  // 2) Talep durumu değişti → üyeye ya da yöneticiye
  const f2 = await upsertFlow("Üyelik: sahiplik talebi sonucu", {
    icon: "mark_email_read", color: "#00C897", status: "active", trigger: "event", accountability: "all",
    description: "Onay, ret ve yetki kaldırmada üyeye; üye sahipliği bırakır ya da talebi geri çekerse yöneticiye e-posta.",
    options: { type: "action", scope: ["items.update"], collections: ["ttt_sahiplik_talepleri"] },
  });
  await zincir(f2, [
    { key: "durum_mu", name: "Durum değişti mi?", type: "condition", position_x: 19, position_y: 1, options: { filter: { $trigger: { payload: { durum: { _nnull: true } } } } }, resolveKey: "oku" },
    { key: "oku", name: "Talebi oku", type: "item-read", position_x: 37, position_y: 1, options: { collection: "ttt_sahiplik_talepleri", key: "{{$trigger.keys}}", permissions: "$full" }, resolveKey: "hazirla" },
    { key: "hazirla", name: "E-postayı hazırla", type: "exec", position_x: 55, position_y: 1, options: { code: TALEP_KODU }, resolveKey: "gonderilsin" },
    { key: "gonderilsin", name: "Gönderilecek mi?", type: "condition", position_x: 73, position_y: 1, options: { filter: { hazirla: { gonder: { _eq: true } } } }, resolveKey: "mail" },
    { key: "mail", name: "E-postayı gönder", type: "mail", position_x: 91, position_y: 1, options: { to: ["{{hazirla.to}}"], subject: "{{hazirla.konu}}", type: "wysiwyg", body: "{{hazirla.govde}}", replyTo: [ADMIN_EMAIL] } },
  ]);
  // 3) Yeni düzenleme → yönetici
  const f3 = await upsertFlow("Üyelik: yeni sahip düzenlemesi", {
    icon: "edit_note", color: "#3399FF", status: "active", trigger: "event", accountability: "all",
    description: "Sahibin önerdiği değişiklikleri yöneticiye e-postayla bildirir.",
    options: { type: "action", scope: ["items.create"], collections: ["ttt_sahip_duzenlemeleri"] },
  });
  await zincir(f3, [
    { key: "oku", name: "Düzenlemeyi oku", type: "item-read", position_x: 19, position_y: 1, options: { collection: "ttt_sahip_duzenlemeleri", key: ["{{$trigger.key}}"], permissions: "$full" }, resolveKey: "hazirla" },
    { key: "hazirla", name: "E-postayı hazırla", type: "exec", position_x: 37, position_y: 1, resolveKey: "mail", options: { code: `module.exports = async function (data) {${ORTAK}
  const d = one(data.oku);
  return { konu: "Onay bekleyen değişiklik: " + (d.kayit_ad || d.kayit_slug), govde: p(esc(d.eposta) + ", <a href=\\"" + esc(d.kayit_url) + "\\">" + esc(d.kayit_ad) + "</a> kaydı için değişiklik önerdi.") + (d.ozet || "") + p("<a href=\\"${yonetim}\\">Onay sayfasına git</a>") };
};` } },
    { key: "mail", name: "Yöneticiye gönder", type: "mail", position_x: 55, position_y: 1, options: { to: [ADMIN_EMAIL], subject: "{{hazirla.konu}}", type: "wysiwyg", body: "{{hazirla.govde}}" } },
  ]);
  // 4) Düzenleme durumu değişti → üyeye (ya da güncellenen bekleyen düzenleme → yöneticiye)
  const f4 = await upsertFlow("Üyelik: sahip düzenlemesi sonucu", {
    icon: "mark_email_read", color: "#00C897", status: "active", trigger: "event", accountability: "all",
    description: "Onaylanan ya da reddedilen değişikliği sahibine; güncellenen bekleyen değişikliği yöneticiye bildirir.",
    options: { type: "action", scope: ["items.update"], collections: ["ttt_sahip_duzenlemeleri"] },
  });
  await zincir(f4, [
    { key: "durum_mu", name: "Durum yazıldı mı?", type: "condition", position_x: 19, position_y: 1, options: { filter: { $trigger: { payload: { durum: { _nnull: true } } } } }, resolveKey: "oku" },
    { key: "oku", name: "Düzenlemeyi oku", type: "item-read", position_x: 37, position_y: 1, options: { collection: "ttt_sahip_duzenlemeleri", key: "{{$trigger.keys}}", permissions: "$full" }, resolveKey: "hazirla" },
    { key: "hazirla", name: "E-postayı hazırla", type: "exec", position_x: 55, position_y: 1, options: { code: DUZENLEME_KODU }, resolveKey: "gonderilsin" },
    { key: "gonderilsin", name: "Gönderilecek mi?", type: "condition", position_x: 73, position_y: 1, options: { filter: { hazirla: { gonder: { _eq: true } } } }, resolveKey: "mail" },
    { key: "mail", name: "E-postayı gönder", type: "mail", position_x: 91, position_y: 1, options: { to: ["{{hazirla.to}}"], subject: "{{hazirla.konu}}", type: "wysiwyg", body: "{{hazirla.govde}}", replyTo: [ADMIN_EMAIL] } },
  ]);
  console.log("flow'lar hazır");
}

function bracesCheck() {
  for (const [ad, kod] of [["TALEP", TALEP_KODU], ["DUZENLEME", DUZENLEME_KODU], ["ORTAK", ORTAK]]) {
    if (/\{\{|\}\}/.test(kod)) throw new Error(`${ad} kodunda yan yana süslü parantez var; Directus bunu doldurur.`);
  }
}

async function main() {
  bracesCheck();
  await ensureCollections();
  await ensureAccount();
  await ensureFlows();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});

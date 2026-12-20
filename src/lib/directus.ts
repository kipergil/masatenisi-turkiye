import "server-only";
import { createDirectus, rest, staticToken } from "@directus/sdk";

/** Oluşturulan bir sayfanın (ve Directus okumalarının) Vercel'de yenilenmeden önce önbellekte kaldığı saniye. */
export const REVALIDATE = 900;

const url = process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app";
const token = process.env.DIRECTUS_TOKEN;
if (!token) {
  throw new Error('DIRECTUS_TOKEN eksik: salt-okunur "TT Türkiye Site" token\'ı gerekli (README\'ye bakın).');
}

/**
 * Yalnızca sunucuda çalışan Directus istemcisi. "TT Türkiye Site" token'ıyla okur; bu hesap sadece
 * ttt_* koleksiyonlarını okuyabilir. Her istek Next tarafından REVALIDATE saniye önbelleğe alınır.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const directus = createDirectus<any>(url)
  .with(
    rest({
      onRequest: (options) => ({ ...options, next: { revalidate: REVALIDATE, tags: ["ttt"] } }) as RequestInit,
    }),
  )
  .with(staticToken(token));

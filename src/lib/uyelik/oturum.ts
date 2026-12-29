import "server-only";
import { cache } from "react";
import { currentUser } from "@clerk/nextjs/server";
import { uyeyiEsle } from "@/lib/uyelik/veri";

export interface Uye { id: string; email: string; ad: string }

/**
 * Giriş yapmış üye; yoksa null. Üye ilk kez göründüğünde ve her sayfa açılışında ttt_uyeler aynasına yazılır
 * (Clerk webhook'u gerekmez). Aynı istek içinde bir kez çalışır.
 */
export const aktifUye = cache(async (): Promise<Uye | null> => {
  const u = await currentUser();
  if (!u) return null;
  const email = (u.primaryEmailAddress ?? u.emailAddresses[0])?.emailAddress ?? "";
  if (!email) return null;
  await uyeyiEsle({ id: u.id, email, ad: u.firstName, soyad: u.lastName, gorsel: u.imageUrl }).catch((e) => console.error("ttt_uyeler eşlenemedi", e));
  return { id: u.id, email, ad: [u.firstName, u.lastName].filter(Boolean).join(" ") };
});

function yoneticiAdresleri(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
/** ADMIN_EMAILS listesindeki, doğrulanmış bir e-posta adresiyle giriş yapmış üye mi? */
export const yoneticiMi = cache(async (): Promise<boolean> => {
  const liste = yoneticiAdresleri();
  if (!liste.length) return false;
  const u = await currentUser();
  if (!u) return false;
  return u.emailAddresses.some((a) => a.verification?.status === "verified" && liste.includes(a.emailAddress.toLowerCase()));
});

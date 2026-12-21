import { NextResponse } from "next/server";
import { getIller } from "@/lib/data";
import { kursHref } from "@/lib/kurs";
import { TIPLER } from "@/lib/tipler";

/** Ana sayfadaki "Ne arıyorsunuz / Nerede" formu buraya gelir ve doğru liste sayfasına yönlendirir.
 *  Betik gerekmez; form düz GET ile çalışır. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tur = q.get("tur") ?? "";
  const ilSlug = q.get("il") ?? "";
  const il = ilSlug && (await getIller()).some((i) => i.slug === ilSlug) ? ilSlug : "";
  const tip = TIPLER.find((t) => t.key === tur);
  let path = "/";
  if (tur === "kurs") path = kursHref(il || undefined);
  else if (tip && il) path = `/${tip.slug}/${il}`;
  else if (tip) path = `/${tip.slug}`;
  else if (il) path = `/il/${il}`;
  return NextResponse.redirect(new URL(path, req.url), 303);
}

import { getFeed } from "@/lib/data";
import { TIPLER } from "@/lib/tipler";

export const revalidate = 900; // saniye
export const dynamicParams = false;

/** /data/kayitlar.json (hepsi) ve her tür için ayrı akış: /data/kulupler.json, /data/koclar.json … */
export function generateStaticParams() {
  return [{ dosya: "kayitlar.json" }, ...TIPLER.map((t) => ({ dosya: `${t.slug}.json` }))];
}

export async function GET(_req: Request, { params }: { params: Promise<{ dosya: string }> }) {
  const { dosya } = await params;
  const tip = TIPLER.find((t) => `${t.slug}.json` === dosya);
  if (!tip && dosya !== "kayitlar.json") return new Response("Not found", { status: 404 });
  return Response.json(await getFeed(tip?.key), { headers: { "Access-Control-Allow-Origin": "*" } });
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Betikler, stiller ve veri taranabilir kalır: Google etkileşimli kısımları onlarla çizer.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/ara", "/giris", "/uye-ol", "/sahiplen/", "/hesabim", "/yonetim"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

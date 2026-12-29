import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { OG, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { ClerkProvider } from "@clerk/nextjs";
import { trTR } from "@clerk/localizations";
import { CerezBandi, ReklamBasi } from "@/components/reklam";

// Yazı tipi siteden sunulur: Google Fonts CSS'i ilk boyamayı bekletmez.
const font = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["opsz"], display: "swap", variable: "--font-bricolage" });

const verification = {
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
  ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: Türkiye'de kulüpler, salonlar, tesisler ve koçlar`, template: `%s · ${SITE_NAME}` },
  description:
    "Türkiye'de masa tenisi oynanan yerler: kulüpler, özel salonlar, belediye ve gençlik merkezi tesisleri, kafeler ve özel ders veren koçlar. 81 il, ilçe ilçe; liste ve harita.",
  applicationName: SITE_NAME,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: { ...OG, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  alternates: { types: { "application/json": "/data/kayitlar.json" } },
  ...(Object.keys(verification).length ? { verification } : {}),
};

export const viewport: Viewport = { themeColor: "#17408b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      localization={trTR}
      signInUrl="/giris"
      signUpUrl="/uye-ol"
      appearance={{ variables: { colorPrimary: "#17408b", fontFamily: "var(--font-bricolage), system-ui, sans-serif", borderRadius: "10px" } }}
    >
    <html lang="tr" className={font.variable}>
      <head>
        {/* Harita CSS'i ve betikleri yalnızca harita açılınca yüklenir (public/js/common.js: loadLeaflet). */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/style.css" />
        {/* Umami (kendi sunucumuz): çerezsiz sayfa görüntüleme sayımı. Arama metni ve süzgeçler (sorgu) gönderilmez. */}
        <script
          async
          src="https://umami-kips-u25134.vm.elestio.app/script.js"
          data-website-id="1bfa512d-0414-4c99-81c9-67e85b630893"
          data-domains="www.masatenisirehberi.xyz,masatenisirehberi.xyz"
          data-exclude-hash="true"
          data-exclude-search="true"
        />
        <ReklamBasi />
      </head>
      <body suppressHydrationWarning>
        {children}
        <CerezBandi />
      </body>
    </html>
    </ClerkProvider>
  );
}

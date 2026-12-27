import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  // Eski vercel.app adresi aynı yolla kalıcı olarak yeni alan adına gider.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "masatenisi-turkiye.vercel.app" }],
        destination: "https://www.masatenisirehberi.xyz/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

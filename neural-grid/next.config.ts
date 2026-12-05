import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Permette di aprire il dev server da altri dispositivi della rete locale
  // (es. telefono su http://192.168.1.23:3000). Senza questo Next 16 blocca
  // le risorse di sviluppo e la pagina resta ferma sul loader.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*'],
};

export default nextConfig;

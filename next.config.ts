import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bu uygulama tamamen girişli ve canlı veriyle çalışır; Cache Components /
  // Partial Prefetching kapalı tutulur (cookie okuyan sayfaları derlemeyi bozar).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { MetadataRoute } from "next";

// Telefonda "Ana ekrana ekle" yapıldığında uygulama gibi açılmasını sağlar.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Buggy Takip",
    short_name: "Buggy",
    description: "Shuttle buggy kullanım, şarj ve arıza takibi",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8fafc",
    theme_color: "#115091",
    lang: "tr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

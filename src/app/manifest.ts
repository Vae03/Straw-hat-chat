import type { MetadataRoute } from "next";

// Macht die Seite auf dem Handy als App installierbar („Zum Startbildschirm hinzufügen“).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Straw Hat Chat",
    short_name: "Straw Hat",
    description: "Der spoilerfreie Fan-Chat zu One Piece – inoffizielles Fan-Projekt.",
    start_url: "/",
    display: "standalone",
    background_color: "#071a33",
    theme_color: "#071a33",
    icons: [
      { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}

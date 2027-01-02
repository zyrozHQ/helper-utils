import type { MetadataRoute } from "next";

/** Lets browsers install the site as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HelperUtils",
    short_name: "HelperUtils",
    description: "Developer tools that run on your device, with or without a network.",
    start_url: "/workbench",
    display: "standalone",
    background_color: "#121319",
    theme_color: "#121319",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";
import { BRAND, PROMISE, TAGLINE } from "@/lib/brand";
import { readColors } from "@/lib/colors";
import { HOME } from "@/lib/next-path";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { ink } = await readColors();
  return {
    name: `${BRAND} | ${TAGLINE}`,
    short_name: BRAND,
    description: PROMISE,
    start_url: HOME,
    display: "standalone",
    background_color: ink,
    theme_color: ink,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

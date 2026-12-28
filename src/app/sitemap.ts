import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

const PAGES = ["", "/how-it-works", "/privacy", "/terms", "/removal"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE_URL}${path}` }));
}

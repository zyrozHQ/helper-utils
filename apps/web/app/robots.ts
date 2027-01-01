import type { MetadataRoute } from "next";
import { siteAddress } from "../src/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: siteAddress("/sitemap.xml") };
}

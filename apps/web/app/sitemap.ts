import type { MetadataRoute } from "next";
import { manifests } from "@helperutils/tools";
import { siteAddress } from "../src/lib/site";

/** The workbench, and every tool's own page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteAddress("/"), priority: 1 },
    ...manifests.map(({ id }) => ({ url: siteAddress(`/${id}`), priority: 0.8 })),
  ];
}

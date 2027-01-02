import type { MetadataRoute } from "next";
import { manifests } from "@helperutils/tools";
import { WORKBENCH_PATH, siteAddress, toolPath } from "../src/lib/site";

/** The workbench, and every tool's own page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteAddress("/"), priority: 1 },
    { url: siteAddress(WORKBENCH_PATH), priority: 0.9 },
    ...manifests.map(({ id }) => ({ url: siteAddress(toolPath(id)), priority: 0.8 })),
  ];
}

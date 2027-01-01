import type { Metadata } from "next";
import { defaultOptions, sampleFor } from "@helperutils/core";
import { loadTool } from "@helperutils/tools";
import { SiteFooter } from "../src/components/ui/site-footer";
import { Workbench } from "../src/features/workbench/workbench";

const FIRST_TOOL = "json-formatter";

// Only the workbench and the tool pages name their address, so a missing page names none.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "HelperUtils", url: "/" },
};

export default async function Home() {
  // Run on the sample while building, so the page arrives with a result in it.
  const tool = await loadTool(FIRST_TOOL);
  const options = defaultOptions(tool.manifest);
  const result = await tool.run(sampleFor(tool.manifest, options) ?? "", options);
  return (
    <>
      <Workbench firstTool={FIRST_TOOL} firstResult={result} />
      <SiteFooter />
    </>
  );
}

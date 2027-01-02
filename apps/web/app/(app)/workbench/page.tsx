import type { Metadata } from "next";
import { defaultOptions, sampleFor } from "@helperutils/core";
import { loadTool } from "@helperutils/tools";
import { SiteFooter } from "../../../src/components/ui/site-footer";
import { Workbench } from "../../../src/features/workbench/workbench";
import { WORKBENCH_PATH } from "../../../src/lib/site";

const FIRST_TOOL = "json-formatter";

export const metadata: Metadata = {
  title: "Workbench",
  description:
    "All HelperUtils tools in one place, in tabs and side by side, with a command bar. Runs in your browser, even offline.",
  alternates: { canonical: WORKBENCH_PATH },
  openGraph: { type: "website", siteName: "HelperUtils", url: WORKBENCH_PATH },
};

export default async function WorkbenchPage() {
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

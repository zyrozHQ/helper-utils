import { defaultOptions } from "@helperutils/core";
import { loadTool } from "@helperutils/tools";
import { SiteFooter } from "../src/components/ui/site-footer";
import { Workbench } from "../src/features/workbench/workbench";

const FIRST_TOOL = "json-formatter";

export default async function Home() {
  // Run on the sample while building, so the page arrives with a result in it.
  const tool = await loadTool(FIRST_TOOL);
  const result = await tool.run(tool.manifest.sample ?? "", defaultOptions(tool.manifest));
  return (
    <>
      <Workbench firstTool={FIRST_TOOL} firstResult={result} />
      <SiteFooter />
    </>
  );
}

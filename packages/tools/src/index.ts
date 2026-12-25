import type { Tool, ToolManifest } from "@helperutils/core";
import { manifest as jsonFormatter } from "./json/json-formatter/manifest.js";

export { catalog } from "./catalog.js";
export type { CatalogCategory } from "./catalog.js";

/**
 * Manifests of every tool, in catalog order. Each tool lives in
 * `src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}`; add its manifest here and its
 * plugin to `plugins`.
 */
export const manifests: readonly ToolManifest[] = [jsonFormatter];

/** Written out one by one, so a bundler gives each tool its own file. */
const plugins = new Map<string, () => Promise<{ default: Tool }>>([
  ["json-formatter", () => import("./json/json-formatter/run.js")],
]);

/** Loads the plugin of a tool. A page only downloads the tool it shows. */
export async function loadTool(id: string): Promise<Tool> {
  const load = plugins.get(id);
  if (!load) throw new Error(`No tool has the id "${id}"`);
  return (await load()).default;
}

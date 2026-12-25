import type { Tool, ToolManifest } from "@helperutils/core";
import { manifest as sqlFormatter } from "./code-formatters/sql-formatter/manifest.js";
import { manifest as curlToFetch } from "./code-generation/curl-to-fetch/manifest.js";
import { manifest as jsonToTypescript } from "./code-generation/json-to-typescript/manifest.js";
import { manifest as base64 } from "./encoding-decoding/base64-encode-decode/manifest.js";
import { manifest as htmlEntity } from "./encoding-decoding/html-entity-encode-decode/manifest.js";
import { manifest as url } from "./encoding-decoding/url-encode-decode/manifest.js";
import { manifest as jsonYaml } from "./format-converters/json-yaml/manifest.js";
import { manifest as jsonFormatter } from "./json/json-formatter/manifest.js";

export { catalog } from "./catalog.js";
export type { CatalogCategory } from "./catalog.js";

/**
 * Manifests of every tool, in catalog order. Each tool lives in
 * `src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}`; add its manifest here and its
 * plugin to `plugins`.
 */
export const manifests: readonly ToolManifest[] = [
  jsonFormatter,
  jsonYaml,
  jsonToTypescript,
  curlToFetch,
  sqlFormatter,
  base64,
  url,
  htmlEntity,
];

/** Written out one by one, so a bundler gives each tool its own file. */
const plugins = new Map<string, () => Promise<{ default: Tool }>>([
  ["json-formatter", () => import("./json/json-formatter/run.js")],
  ["json-yaml", () => import("./format-converters/json-yaml/run.js")],
  ["json-to-typescript", () => import("./code-generation/json-to-typescript/run.js")],
  ["curl-to-fetch", () => import("./code-generation/curl-to-fetch/run.js")],
  ["sql-formatter", () => import("./code-formatters/sql-formatter/run.js")],
  ["base64-encode-decode", () => import("./encoding-decoding/base64-encode-decode/run.js")],
  ["url-encode-decode", () => import("./encoding-decoding/url-encode-decode/run.js")],
  [
    "html-entity-encode-decode",
    () => import("./encoding-decoding/html-entity-encode-decode/run.js"),
  ],
]);

/** Loads the plugin of a tool. A page only downloads the tool it shows. */
export async function loadTool(id: string): Promise<Tool> {
  const load = plugins.get(id);
  if (!load) throw new Error(`No tool has the id "${id}"`);
  return (await load()).default;
}

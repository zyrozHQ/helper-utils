import type { Tool, ToolManifest } from "@helperutils/core";
import { manifest as jwtDecoder } from "./auth-tokens/jwt-decoder/manifest.js";
import { manifest as passwordGenerator } from "./auth-tokens/password-generator/manifest.js";
import { manifest as sqlFormatter } from "./code-formatters/sql-formatter/manifest.js";
import { manifest as curlToFetch } from "./code-generation/curl-to-fetch/manifest.js";
import { manifest as jsonToTypescript } from "./code-generation/json-to-typescript/manifest.js";
import { manifest as colorConverter } from "./color-design/color-converter/manifest.js";
import { manifest as cronExpressionBuilder } from "./date-time/cron-expression-builder/manifest.js";
import { manifest as unixTimestampConverter } from "./date-time/unix-timestamp-converter/manifest.js";
import { manifest as markdownEditorLivePreview } from "./docs-diagrams-math/markdown-editor-live-preview/manifest.js";
import { manifest as base64EncodeDecode } from "./encoding-decoding/base64-encode-decode/manifest.js";
import { manifest as htmlEntityEncodeDecode } from "./encoding-decoding/html-entity-encode-decode/manifest.js";
import { manifest as urlEncodeDecode } from "./encoding-decoding/url-encode-decode/manifest.js";
import { manifest as jsonYaml } from "./format-converters/json-to-yaml/manifest.js";
import { manifest as numberBaseConverter } from "./format-converters/number-base-converter/manifest.js";
import { manifest as qrCodeGeneratorReader } from "./generators/qr-code-generator-reader/manifest.js";
import { manifest as uuidV4Generator } from "./generators/uuid-v4-generator/manifest.js";
import { manifest as shaHashGenerator } from "./hashing-checksums/sha-hash-generator/manifest.js";
import { manifest as jsonFormatter } from "./json/json-formatter/manifest.js";
import { manifest as ipCidrSubnetCalculator } from "./network-dns/ip-cidr-subnet-calculator/manifest.js";
import { manifest as regexTester } from "./regex-diff-search/regex-tester/manifest.js";
import { manifest as textDiffChecker } from "./regex-diff-search/text-diff-checker/manifest.js";
import { manifest as caseConverter } from "./text-strings/case-converter/manifest.js";
import { manifest as loremIpsumGenerator } from "./text-strings/lorem-ipsum-generator/manifest.js";
import { manifest as wordCharacterCounter } from "./text-strings/word-character-counter/manifest.js";
import { manifest as httpStatusCodeReference } from "./web-http/http-status-code-reference/manifest.js";

export { catalog } from "./catalog.js";
export type { CatalogCategory } from "./catalog.js";
export { detect } from "./detect.js";
export type { Detection } from "./detect.js";
export { isPixels, writePixels } from "./lib/pixels.js";

/**
 * Manifests of every tool, in catalog order. Each tool lives in
 * `src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}`; add its manifest here and its
 * plugin to `plugins`.
 */
export const manifests: readonly ToolManifest[] = [
  jsonFormatter,
  jsonYaml,
  numberBaseConverter,
  jsonToTypescript,
  curlToFetch,
  sqlFormatter,
  base64EncodeDecode,
  urlEncodeDecode,
  htmlEntityEncodeDecode,
  shaHashGenerator,
  jwtDecoder,
  passwordGenerator,
  caseConverter,
  wordCharacterCounter,
  loremIpsumGenerator,
  regexTester,
  textDiffChecker,
  uuidV4Generator,
  qrCodeGeneratorReader,
  unixTimestampConverter,
  cronExpressionBuilder,
  httpStatusCodeReference,
  colorConverter,
  ipCidrSubnetCalculator,
  markdownEditorLivePreview,
];

/** Written out one by one, so a bundler gives each tool its own file. */
const plugins = new Map<string, () => Promise<{ default: Tool }>>([
  ["json-formatter", () => import("./json/json-formatter/run.js")],
  ["json-to-yaml", () => import("./format-converters/json-to-yaml/run.js")],
  ["number-base-converter", () => import("./format-converters/number-base-converter/run.js")],
  ["json-to-typescript", () => import("./code-generation/json-to-typescript/run.js")],
  ["curl-to-fetch", () => import("./code-generation/curl-to-fetch/run.js")],
  ["sql-formatter", () => import("./code-formatters/sql-formatter/run.js")],
  ["base64-encode-decode", () => import("./encoding-decoding/base64-encode-decode/run.js")],
  ["url-encode-decode", () => import("./encoding-decoding/url-encode-decode/run.js")],
  [
    "html-entity-encode-decode",
    () => import("./encoding-decoding/html-entity-encode-decode/run.js"),
  ],
  ["sha-hash-generator", () => import("./hashing-checksums/sha-hash-generator/run.js")],
  ["jwt-decoder", () => import("./auth-tokens/jwt-decoder/run.js")],
  ["password-generator", () => import("./auth-tokens/password-generator/run.js")],
  ["case-converter", () => import("./text-strings/case-converter/run.js")],
  ["word-character-counter", () => import("./text-strings/word-character-counter/run.js")],
  ["lorem-ipsum-generator", () => import("./text-strings/lorem-ipsum-generator/run.js")],
  ["regex-tester", () => import("./regex-diff-search/regex-tester/run.js")],
  ["text-diff-checker", () => import("./regex-diff-search/text-diff-checker/run.js")],
  ["uuid-v4-generator", () => import("./generators/uuid-v4-generator/run.js")],
  ["qr-code-generator-reader", () => import("./generators/qr-code-generator-reader/run.js")],
  ["unix-timestamp-converter", () => import("./date-time/unix-timestamp-converter/run.js")],
  ["cron-expression-builder", () => import("./date-time/cron-expression-builder/run.js")],
  ["http-status-code-reference", () => import("./web-http/http-status-code-reference/run.js")],
  ["color-converter", () => import("./color-design/color-converter/run.js")],
  ["ip-cidr-subnet-calculator", () => import("./network-dns/ip-cidr-subnet-calculator/run.js")],
  [
    "markdown-editor-live-preview",
    () => import("./docs-diagrams-math/markdown-editor-live-preview/run.js"),
  ],
]);

/** Loads the plugin of a tool. A page only downloads the tool it shows. */
export async function loadTool(id: string): Promise<Tool> {
  const load = plugins.get(id);
  if (!load) throw new Error(`No tool has the id "${id}"`);
  return (await load()).default;
}

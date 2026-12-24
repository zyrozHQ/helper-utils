import type { ToolManifest } from "@helperutils/core";

/**
 * Manifests of every tool, in catalog order. Each tool lives in
 * `src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}` and its manifest is added here.
 * Plugins (`run.ts`) are imported lazily by id so pages only load the tool they show.
 *
 * Empty until the first M1 tool is built.
 */
export const manifests: readonly ToolManifest[] = [];

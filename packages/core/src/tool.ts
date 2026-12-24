/**
 * A tool is a manifest (static, serializable metadata used for pages, search and detection)
 * plus a plugin (the pure function that does the work). Tools never touch the DOM or a
 * framework, so every entry point (website, extension, desktop, editor, CLI, API) can run them.
 */
export interface ToolManifest {
  /** Kebab-case id; also the website URL slug (`json-formatter` → `/json-formatter`). */
  id: string;
  name: string;
  /** One-line description, used for search results and SEO meta descriptions. */
  description: string;
  /** Catalog category id, e.g. `json`, `encoding`, `date-time` (see zyroz/docs/tools.md). */
  category: string;
  /** Extra search terms. */
  aliases?: readonly string[];
  /** Where the tool runs. v1 ships only local tools. */
  runtime: "local";
}

export type ToolResult<Output> = { ok: true; output: Output } | { ok: false; error: string };

export interface Tool<Input = string, Output = string> {
  manifest: ToolManifest;
  run(input: Input): ToolResult<Output> | Promise<ToolResult<Output>>;
}

const TOOL_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Returns true when `id` is a valid kebab-case tool id. */
export function isValidToolId(id: string): boolean {
  return TOOL_ID.test(id);
}

/** Identity helper that type-checks a tool definition and validates its id. */
export function defineTool<Input = string, Output = string>(
  tool: Tool<Input, Output>,
): Tool<Input, Output> {
  if (!isValidToolId(tool.manifest.id)) {
    throw new Error(`Invalid tool id "${tool.manifest.id}": use kebab-case (e.g. json-formatter)`);
  }
  return tool;
}

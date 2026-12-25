/** A setting the user picks from a fixed list, such as Format or Minify. */
export interface ToolOption {
  id: string;
  label: string;
  choices: readonly { value: string; label: string }[];
  /** The `value` of the choice used until the user picks another. */
  default: string;
}

/** The chosen value of every option, by option id. */
export type ToolOptionValues = Readonly<Record<string, string>>;

export interface ToolHelpSection {
  heading: string;
  text: string;
}

/** The input box of a tool: many lines of text, or one line for a short value. */
export interface ToolField {
  label: string;
  kind: "text" | "line";
}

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
  /** Catalog category id, e.g. `json`, `encoding-decoding`, `date-time` (see zyroz/docs/tools.md). */
  category: string;
  /** Extra search terms. */
  aliases?: readonly string[];
  /** Where the tool runs. v1 ships only local tools. */
  runtime: "local";
  options?: readonly ToolOption[];
  /** The input box, if it isn't many lines of text labelled "Input". */
  field?: ToolField;
  /** "generator": the tool has no input, and makes its result from its options alone. */
  layout?: "generator";
  /**
   * True if the result also depends on chance or on the clock, as for a password. Such a result
   * must not be made ahead of time, because every visitor would get the same one.
   */
  varies?: boolean;
  /** Input the tool starts with, so its page shows a result at once. */
  sample?: string;
  /** Text shown under the tool on its page. */
  help?: readonly ToolHelpSection[];
}

export type ToolResult<Output> =
  /** `note` is a short status line, e.g. "Valid JSON, 20 bytes". */
  | { ok: true; output: Output; note?: string }
  /** `error` is a plain sentence that says what is wrong and what to do. */
  | { ok: false; error: string };

export interface Tool<Input = string, Output = string> {
  manifest: ToolManifest;
  run(input: Input, options: ToolOptionValues): ToolResult<Output> | Promise<ToolResult<Output>>;
}

const TOOL_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Returns true when `id` is a valid kebab-case tool id. */
export function isValidToolId(id: string): boolean {
  return TOOL_ID.test(id);
}

/** The option values a tool starts with. */
export function defaultOptions(manifest: ToolManifest): ToolOptionValues {
  return Object.fromEntries((manifest.options ?? []).map((o) => [o.id, o.default]));
}

/** Identity helper that type-checks a tool definition and validates its id and options. */
export function defineTool<Input = string, Output = string>(
  tool: Tool<Input, Output>,
): Tool<Input, Output> {
  if (!isValidToolId(tool.manifest.id)) {
    throw new Error(`Invalid tool id "${tool.manifest.id}": use kebab-case (e.g. json-formatter)`);
  }
  const seen = new Set<string>();
  for (const option of tool.manifest.options ?? []) {
    const where = `option "${option.id}" of tool "${tool.manifest.id}"`;
    if (seen.has(option.id)) throw new Error(`Duplicate ${where}`);
    seen.add(option.id);
    if (option.choices.length === 0) throw new Error(`No choices for ${where}`);
    if (!option.choices.some((choice) => choice.value === option.default)) {
      throw new Error(`The default of ${where} is not one of its choices`);
    }
  }
  return tool;
}

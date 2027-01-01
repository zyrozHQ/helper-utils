/** One entry of an option's list. */
export interface ToolChoice {
  value: string;
  label: string;
  /**
   * Input that suits this choice better than the tool's `sample`, such as YAML for "YAML to
   * JSON" or Base64 for Decode. See `sampleFor`.
   */
  sample?: string;
}

/** A setting the user picks from a fixed list, such as Format or Minify. */
export interface ToolOption {
  id: string;
  label: string;
  choices: readonly ToolChoice[];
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
  /**
   * The input boxes, if not one box of text labelled "Input". A tool with several boxes gets
   * their texts as one string; see `joinInputs`.
   */
  fields?: readonly ToolField[];
  /**
   * True if some input could keep the tool busy without end, as a slow regex does. Such a tool
   * has to run where it can be stopped, away from the page.
   */
  canHang?: boolean;
  /** "generator": the tool has no input, and makes its result from its options alone. */
  layout?: "generator";
  /**
   * True if the result also depends on chance or on the clock, as for a password. Such a result
   * must not be made ahead of time, because every visitor would get the same one.
   */
  varies?: boolean;
  /** True if what goes in or comes out is often a secret. Its input is not remembered by default. */
  secret?: boolean;
  /**
   * Input the tool starts with, so its page shows a result at once. A choice can have its own
   * sample, for input of another kind; see `sampleFor`.
   */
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

/** Puts the texts of several input boxes in one string, so every tool takes one input. */
export function joinInputs(texts: readonly string[]): string {
  return texts.some((text) => text !== "") ? JSON.stringify(texts) : "";
}

/** The texts of `count` input boxes. Anything that `joinInputs` didn't make goes in the first. */
export function splitInputs(input: string, count: number): string[] {
  let texts: unknown;
  try {
    texts = JSON.parse(input);
  } catch {
    texts = undefined;
  }
  const isJoined =
    Array.isArray(texts) &&
    texts.length === count &&
    texts.every((text): text is string => typeof text === "string");
  return isJoined ? (texts as string[]) : [input, ...Array<string>(count - 1).fill("")];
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

/**
 * The sample that suits the chosen options: the sample of the first chosen choice that has one,
 * or else the tool's own `sample`.
 */
export function sampleFor(manifest: ToolManifest, options: ToolOptionValues): string | undefined {
  for (const option of manifest.options ?? []) {
    const value = options[option.id] ?? option.default;
    const sample = option.choices.find((choice) => choice.value === value)?.sample;
    if (sample !== undefined) return sample;
  }
  return manifest.sample;
}

/** True if `text` is one of the tool's samples, so the user has not typed it. */
export function isSample(manifest: ToolManifest, text: string): boolean {
  if (text === manifest.sample) return true;
  return (manifest.options ?? []).some((option) =>
    option.choices.some((choice) => choice.sample === text),
  );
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

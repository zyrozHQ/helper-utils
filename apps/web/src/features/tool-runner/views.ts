import type { ComponentType } from "react";
import type { ToolOptionValues } from "@helperutils/core";
import { ColorSwatch } from "../tool-views/color-swatch";
import { CronFields } from "../tool-views/cron-fields";
import { DiffLines } from "../tool-views/diff-lines";
import { MarkdownPreview } from "../tool-views/markdown-preview";
import { QrInput } from "../tool-views/qr-input";
import { QrResult } from "../tool-views/qr-result";
import { StatusList } from "../tool-views/status-list";
import type { InputProps } from "./input-box";

export interface ResultProps {
  output: string;
  /** The input this output was made from. */
  input: string;
  options: ToolOptionValues;
}

/** Tools whose input or result needs more than plain text. All others use the standard ones. */
export const inputViews: Record<string, ComponentType<InputProps> | undefined> = {
  "cron-expression-builder": CronFields,
  "qr-code-generator-reader": QrInput,
};

export const resultViews: Record<string, ComponentType<ResultProps> | undefined> = {
  "http-status-code-reference": StatusList,
  "text-diff-checker": DiffLines,
  "color-converter": ColorSwatch,
  "qr-code-generator-reader": QrResult,
  "markdown-editor-live-preview": MarkdownPreview,
};

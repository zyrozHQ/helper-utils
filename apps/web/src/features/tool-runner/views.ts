import type { ComponentType } from "react";
import { CronFields } from "../tool-views/cron-fields";
import { ColorSwatch } from "../tool-views/color-swatch";
import { DiffLines } from "../tool-views/diff-lines";
import { StatusList } from "../tool-views/status-list";
import type { InputProps } from "./input-box";

/** Tools whose input or result needs more than plain text. All others use the standard ones. */
export const inputViews: Record<string, ComponentType<InputProps> | undefined> = {
  "cron-expression-builder": CronFields,
};

export const resultViews: Record<string, ComponentType<{ output: string }> | undefined> = {
  "http-status-code-reference": StatusList,
  "text-diff-checker": DiffLines,
  "color-converter": ColorSwatch,
};

"use client";

import { useEffect, useRef } from "react";
import { isSample } from "@helperutils/core";
import type { ToolManifest, ToolOptionValues } from "@helperutils/core";
import { canKeep, keepsSecrets, saveToHistory } from "./history-store";
import { isSecret } from "./secret";

const PAUSE_MS = 1000;

/** Keeps `input` in the history once typing pauses. Pass undefined while there is nothing to keep. */
export function useRecordInput(
  manifest: ToolManifest,
  input: string | undefined,
  options: ToolOptionValues,
) {
  /** What was last kept from this box. */
  const last = useRef<string>(undefined);

  useEffect(() => {
    if (input === undefined) return;
    if (isSample(manifest, input) || !canKeep(input)) {
      last.current = undefined; // What comes next is a new text.
      return;
    }
    const entry = { tool: manifest.id, input, options, at: Date.now() };
    let isDone = false;
    const save = async () => {
      if (isDone) return;
      isDone = true;
      if (isSecret(entry) && !(await keepsSecrets())) return;
      const before = last.current;
      last.current = input;
      // Typing on, or deleting from the end, continues the same text instead of adding one.
      const continues =
        before !== undefined &&
        before !== input &&
        (input.startsWith(before) || before.startsWith(input));
      await saveToHistory(entry, continues ? before : undefined);
    };
    const quietly = () => void save().catch(() => {}); // No storage: no history.
    const onHide = () => document.visibilityState === "hidden" && quietly();
    const timer = setTimeout(quietly, PAUSE_MS);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [manifest, input, options]);
}

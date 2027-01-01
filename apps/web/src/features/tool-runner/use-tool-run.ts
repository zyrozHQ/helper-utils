"use client";

import { useEffect, useState } from "react";
import { defaultOptions, sampleFor } from "@helperutils/core";
import type { Tool, ToolManifest, ToolOptionValues, ToolResult } from "@helperutils/core";
import { loadTool } from "@helperutils/tools";
import { runInWorker } from "./run-in-worker";

/** Above this many characters, the tool waits for a pause in typing before it runs. */
const LARGE_INPUT = 100_000;
const PAUSE_MS = 250;

const NOTHING: ToolResult<string> = { ok: true, output: "" };

interface Run {
  input: string;
  options: ToolOptionValues;
  /** Counts the times the user asked for another result. */
  round: number;
  result: ToolResult<string>;
}

/**
 * Holds a tool's input and options, and runs the tool whenever they change. The tool's plugin
 * loads after the page appears; until then a tool page shows `initialResult`, made at build time.
 */
export function useToolRun(manifest: ToolManifest, initialResult?: ToolResult<string>) {
  const [input, setInput] = useState(() => sampleFor(manifest, defaultOptions(manifest)) ?? "");
  const [options, setOptions] = useState<ToolOptionValues>(() => defaultOptions(manifest));
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<Run | undefined>(
    () => initialResult && { input, options, round: 0, result: initialResult },
  );
  const [tool, setTool] = useState<Tool>();
  const [attempt, setAttempt] = useState(1);
  const [failedAttempt, setFailedAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    loadTool(manifest.id).then(
      (loaded) => current && setTool(loaded),
      () => current && setFailedAttempt(attempt),
    );
    return () => {
      current = false;
    };
  }, [manifest.id, attempt]);

  const upToDate = done?.input === input && done.options === options && done.round === round;

  useEffect(() => {
    if (!tool || upToDate) return;
    let current = true;
    const stop = new AbortController();
    const run = async () => {
      let result: ToolResult<string>;
      try {
        result = manifest.canHang
          ? await runInWorker(manifest.id, input, options, stop.signal)
          : await tool.run(input, options);
      } catch {
        result = {
          ok: false,
          error: "Something went wrong in this tool. Your input is unchanged.",
        };
      }
      if (current) setDone({ input, options, round, result });
    };
    const timer = input.length > LARGE_INPUT ? setTimeout(run, PAUSE_MS) : undefined;
    if (timer === undefined) void run();
    return () => {
      current = false; // A newer input or option has taken over.
      stop.abort();
      clearTimeout(timer);
    };
  }, [manifest, tool, input, options, round, upToDate]);

  const state: "ready" | "updating" | "load-failed" =
    failedAttempt === attempt ? "load-failed" : upToDate ? "ready" : "updating";

  return {
    input,
    setInput,
    options,
    setOption: (id: string, value: string) => setOptions((all) => ({ ...all, [id]: value })),
    result: done?.result ?? NOTHING,
    /** The input that `result` belongs to. It lags behind `input` while the tool works. */
    resultInput: done?.input ?? "",
    state,
    setOptions: (values: ToolOptionValues) => setOptions((all) => ({ ...all, ...values })),
    runAgain: () => setRound((n) => n + 1),
    /** Loading has failed, and has not worked since. */
    canRetry: failedAttempt > 0 && !tool,
    retry: () => setAttempt((n) => n + 1),
  };
}

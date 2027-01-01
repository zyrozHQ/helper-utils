import type { ToolOptionValues, ToolResult } from "@helperutils/core";
import type { WorkerRequest } from "./tool-worker";

/** How long a tool may work on one input, not counting the time to load it. */
const LIMIT_MS = 2000;

let idle: Worker | undefined;

/** Runs a tool in a worker, and stops it when it takes too long or `signal` says so. */
export function runInWorker(
  id: string,
  input: string,
  options: ToolOptionValues,
  signal: AbortSignal,
): Promise<ToolResult<string>> {
  const worker =
    idle ?? new Worker(new URL("./tool-worker.ts", import.meta.url), { type: "module" });
  idle = undefined;

  return new Promise<ToolResult<string>>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const events = new AbortController();
    const finish = (keep: boolean) => {
      clearTimeout(timer);
      events.abort();
      if (keep && !idle) idle = worker;
      else worker.terminate();
    };
    const on = { signal: events.signal };

    worker.addEventListener(
      "message",
      ({ data }: MessageEvent<"started" | ToolResult<string>>) => {
        if (data === "started") {
          timer = setTimeout(() => {
            finish(false);
            resolve({
              ok: false,
              error: "Stopped after 2 seconds, because this would take too long. Simplify it.",
            });
          }, LIMIT_MS);
        } else {
          finish(true);
          resolve(data);
        }
      },
      on,
    );
    worker.addEventListener(
      "error",
      () => {
        finish(false);
        reject(new Error("The tool's worker failed"));
      },
      on,
    );
    signal.addEventListener(
      "abort",
      () => {
        finish(false);
        reject(new Error("Replaced by a newer input"));
      },
      on,
    );
    worker.postMessage({ id, input, options } satisfies WorkerRequest);
  });
}

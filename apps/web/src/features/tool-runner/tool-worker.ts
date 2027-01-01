import type { ToolOptionValues } from "@helperutils/core";
import { loadTool } from "@helperutils/tools";

export interface WorkerRequest {
  id: string;
  input: string;
  options: ToolOptionValues;
}

/** Runs one tool away from the page. Says "started" once loaded, then sends the result. */
addEventListener("message", async ({ data }: MessageEvent<WorkerRequest>) => {
  const tool = await loadTool(data.id);
  postMessage("started");
  postMessage(await tool.run(data.input, data.options));
});

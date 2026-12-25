import type { ToolOptionValues } from "@helperutils/core";

export interface OpenRequest {
  id: string;
  input?: string;
  options?: ToolOptionValues;
}

/** Input on its way to a tool that isn't on the page yet. It never leaves this page's memory. */
let waiting: OpenRequest | undefined;
let workbench: ((id: string) => void) | undefined;
const tools = new Map<string, (request: OpenRequest) => void>();

/** Opens a tool in the workbench if it is on screen, and otherwise on the tool's own page. */
export function openTool(request: OpenRequest, goTo: (address: string) => void): void {
  waiting = request;
  if (workbench) workbench(request.id);
  else goTo(`/${request.id}`);
  tools.get(request.id)?.(request);
}

/** The workbench calls this to open tools itself. Returns the function that ends it. */
export function onOpenTool(open: (id: string) => void): () => void {
  workbench = open;
  return () => {
    if (workbench === open) workbench = undefined;
  };
}

/** A tool on screen calls this to get the input meant for it, now or later. */
export function onToolRequest(id: string, take: (request: OpenRequest) => void): () => void {
  const receive = (request: OpenRequest) => {
    waiting = undefined;
    take(request);
  };
  tools.set(id, receive);
  if (waiting?.id === id) receive(waiting);
  return () => {
    if (tools.get(id) === receive) tools.delete(id);
  };
}

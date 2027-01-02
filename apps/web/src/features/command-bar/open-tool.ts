import type { ToolOptionValues } from "@helperutils/core";
import { WORKBENCH_PATH, toolPath } from "../../lib/site";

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
  else goTo(toolPath(request.id));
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

/** What each tool on screen holds now, so it can go with the tool to another page. */
const states = new Map<string, () => OpenRequest>();
/** A tool the workbench should open once it is on screen. */
let forWorkbench: string | undefined;

/** A tool on screen calls this to let its input go with it. Returns the function that ends it. */
export function shareToolState(id: string, read: () => OpenRequest): () => void {
  states.set(id, read);
  return () => {
    if (states.get(id) === read) states.delete(id);
  };
}

/** Moves a tool, with its input and options, from its own page into the workbench. */
export function openInWorkbench(id: string, goTo: (address: string) => void): void {
  waiting = states.get(id)?.() ?? { id };
  forWorkbench = id;
  goTo(WORKBENCH_PATH);
}

/** Moves a tool, with its input and options, from the workbench to its own page. */
export function openOnPage(id: string, goTo: (address: string) => void): void {
  waiting = states.get(id)?.() ?? { id };
  goTo(toolPath(id));
}

/** The tool the workbench was asked to open, if any. Reading it changes nothing. */
export function workbenchRequest(): string | undefined {
  return forWorkbench;
}

/** The workbench calls this once it has opened the tool it was asked for. */
export function clearWorkbenchRequest(): void {
  forWorkbench = undefined;
}

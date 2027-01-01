import { isPixels } from "@helperutils/tools";
import type { ToolOptionValues } from "@helperutils/core";
import { openDeviceDb } from "../../lib/device-db";

export interface HistoryEntry {
  tool: string;
  input: string;
  options: ToolOptionValues;
  /** When it was last used, in milliseconds. */
  at: number;
}

/** The newest inputs are kept, and only ones of a reasonable size. */
const MOST_ENTRIES = 200;
const LONGEST_INPUT = 200_000;

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

/** Calls `listener` after each change in this window. Returns the function that ends it. */
export function onHistoryChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const canKeep = (input: string) =>
  input.trim() !== "" && input.length <= LONGEST_INPUT && !isPixels(input);

/** All entries, newest first. */
export async function readHistory(): Promise<HistoryEntry[]> {
  return (await (await openDeviceDb()).getAllFromIndex("history", "at")).reverse();
}

/** Keeps an input. `replaces` is an earlier state of the same text, which goes. */
export async function saveToHistory(entry: HistoryEntry, replaces?: string): Promise<void> {
  const change = (await openDeviceDb()).transaction("history", "readwrite");
  if (replaces !== undefined) void change.store.delete([entry.tool, replaces]);
  await change.store.put(entry); // The same input of the same tool is kept once.
  let surplus = (await change.store.count()) - MOST_ENTRIES;
  let oldest = surplus > 0 ? await change.store.index("at").openCursor() : null;
  while (oldest && surplus-- > 0) {
    await oldest.delete();
    oldest = await oldest.continue();
  }
  await change.done;
  tell();
}

export async function clearHistory(): Promise<void> {
  await (await openDeviceDb()).clear("history");
  tell();
}

/** Whether inputs that may hold secrets are kept too. They aren't unless the user asks for it. */
export async function keepsSecrets(): Promise<boolean> {
  return (await (await openDeviceDb()).get("settings", "keepSecrets")) === true;
}

/** Turning it off also removes the secrets that were kept. */
export async function setKeepsSecrets(
  keep: boolean,
  isSecret: (entry: HistoryEntry) => boolean,
): Promise<void> {
  const change = (await openDeviceDb()).transaction(["settings", "history"], "readwrite");
  await change.objectStore("settings").put(keep, "keepSecrets");
  if (!keep) {
    const history = change.objectStore("history");
    for (const entry of await history.getAll()) {
      if (isSecret(entry)) await history.delete([entry.tool, entry.input]);
    }
  }
  await change.done;
  tell();
}

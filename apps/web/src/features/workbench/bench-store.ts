import { openDeviceDb } from "../../lib/device-db";
import type { Session } from "./bench";

export async function readSession(): Promise<Session | undefined> {
  return (await openDeviceDb()).get("session", "last");
}

export async function saveSession({ tabs, active, isSplit, beside }: Session): Promise<void> {
  await (await openDeviceDb()).put("session", { tabs, active, isSplit, beside }, "last");
}

export async function readPins(): Promise<readonly string[]> {
  return (await (await openDeviceDb()).get("pins", "tools")) ?? [];
}

/** Changes one pin and gives them all. Another window's pins, saved in between, are kept. */
export async function savePin(id: string, isPinned: boolean): Promise<readonly string[]> {
  const change = (await openDeviceDb()).transaction("pins", "readwrite");
  const others = ((await change.store.get("tools")) ?? []).filter((pin) => pin !== id);
  const pins = isPinned ? [...others, id] : others;
  await change.store.put(pins, "tools");
  await change.done;
  return pins;
}

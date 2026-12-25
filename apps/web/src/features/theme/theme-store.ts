import { openDeviceDb } from "../../lib/device-db";
import type { Theme } from "../../lib/device-db";

export type { Theme };

export async function readTheme(): Promise<Theme | undefined> {
  const theme = await (await openDeviceDb()).get("settings", "theme");
  return theme === "dark" || theme === "light" ? theme : undefined;
}

export async function saveTheme(theme: Theme): Promise<void> {
  await (await openDeviceDb()).put("settings", theme, "theme");
}

import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

/** Waits until the theme is saved on the device, which takes a few milliseconds after a click. */
export async function expectStoredTheme(page: Page, theme: string) {
  const read = () =>
    page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("helperutils");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const get = open.result.transaction("settings").objectStore("settings").get("theme");
            get.onsuccess = () => {
              open.result.close();
              resolve(get.result);
            };
          };
        }),
    );
  await expect.poll(read).toBe(theme);
}

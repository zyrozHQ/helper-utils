import { openDB } from "idb";
import type { DBSchema, IDBPDatabase } from "idb";

import type { HistoryEntry } from "../features/history/history-store";
import type { Session } from "../features/workbench/bench";

export type Theme = "dark" | "light";

interface DeviceDb extends DBSchema {
  settings: { key: "theme" | "keepSecrets"; value: Theme | boolean };
  history: { key: [tool: string, input: string]; value: HistoryEntry; indexes: { at: number } };
  session: { key: "last"; value: Session };
  pins: { key: "tools"; value: readonly string[] };
}

let connection: Promise<IDBPDatabase<DeviceDb>> | undefined;

/**
 * The only place that opens the site's on-device database, so its version number lives here.
 * To add a store, raise the version and create the store in `upgrade`.
 */
export function openDeviceDb(): Promise<IDBPDatabase<DeviceDb>> {
  connection ??= connect().catch((error: unknown) => {
    connection = undefined; // Try again next time.
    throw error;
  });
  return connection;
}

async function connect(): Promise<IDBPDatabase<DeviceDb>> {
  const forget = () => {
    connection = undefined;
  };
  const db = await openDB<DeviceDb>("helperutils", 3, {
    upgrade(database, oldVersion) {
      if (oldVersion < 1) database.createObjectStore("settings");
      if (oldVersion < 2) {
        database.createObjectStore("session");
        database.createObjectStore("pins");
      }
      if (oldVersion < 3) {
        const history = database.createObjectStore("history", { keyPath: ["tool", "input"] });
        history.createIndex("at", "at");
      }
    },
    blocking() {
      // Another tab has a newer version of the site and needs to upgrade the database.
      forget();
      db.close();
    },
    terminated: forget,
  });
  return db;
}

import { openDB } from "idb";
import type { DBSchema, IDBPDatabase } from "idb";

export type Theme = "dark" | "light";

interface DeviceDb extends DBSchema {
  settings: { key: "theme"; value: Theme };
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
  const db = await openDB<DeviceDb>("helperutils", 1, {
    upgrade(database) {
      database.createObjectStore("settings");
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

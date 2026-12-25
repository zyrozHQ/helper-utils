"use client";

import { useEffect, useState } from "react";
import styles from "./app-update.module.css";

const HOUR_MS = 3_600_000;

/** Stores the site on the device, and offers a new version once it is stored too. */
export function AppUpdate() {
  const [waiting, setWaiting] = useState<ServiceWorker>();

  useEffect(() => {
    // `next dev` has no service worker, and a page that isn't secure can't have one.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let current = true;
    let registration: ServiceWorkerRegistration | undefined;
    let checkedAt = Date.now();

    /** Offers `worker` once it is installed, unless it is the very first one. */
    function follow(worker: ServiceWorker | null) {
      if (!worker) return;
      const check = () => {
        if (current && worker.state === "installed" && navigator.serviceWorker.controller) {
          setWaiting(worker);
        }
      };
      check();
      worker.addEventListener("statechange", check);
    }

    async function register() {
      registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      follow(registration.waiting ?? registration.installing);
      registration.addEventListener("updatefound", () => follow(registration?.installing ?? null));
    }
    // After the page has loaded, so that storing everything doesn't slow the page down.
    const start = () => void register().catch(() => {}); // Not allowed: the site works online.
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });

    // The workbench may stay open for days, so look for a new version when the user comes back.
    const onVisible = () => {
      if (document.visibilityState !== "visible" || Date.now() - checkedAt < HOUR_MS) return;
      checkedAt = Date.now();
      registration?.update().catch(() => {}); // No network now. Try again later.
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      current = false;
      removeEventListener("load", start);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (!waiting) return null;
  return (
    <div className={styles.update} role="status">
      <span>A new version is ready. What you typed in open tools will be reset.</span>
      <button
        type="button"
        onClick={() => {
          navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), {
            once: true,
          });
          waiting.postMessage({ type: "SKIP_WAITING" });
        }}
      >
        Update
      </button>
      <button type="button" onClick={() => setWaiting(undefined)}>
        Later
      </button>
    </div>
  );
}

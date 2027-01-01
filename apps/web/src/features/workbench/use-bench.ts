"use client";

import { useEffect, useRef, useState } from "react";
import { ToolRegistry } from "@helperutils/core";
import { manifests } from "@helperutils/tools";
import { clearWorkbenchRequest, workbenchRequest } from "../command-bar/open-tool";
import { firstBench, restore, show } from "./bench";
import type { Bench } from "./bench";
import { readPins, readSession, savePin, saveSession } from "./bench-store";

export const registry = new ToolRegistry(manifests);
const exists = (id: string) => registry.get(id) !== undefined;

/**
 * The open tools, which are remembered between visits if the device allows it. A tool sent from
 * its own page with "Open in workbench" is open and in front from the start.
 */
export function useBench(firstTool: string) {
  const [requested] = useState(() => {
    const id = workbenchRequest();
    return id !== undefined && exists(id) ? id : undefined;
  });
  const [bench, setBench] = useState(() =>
    requested ? show(firstBench(firstTool), requested) : firstBench(firstTool),
  );
  const [isRestored, setRestored] = useState(false);
  // A requested tool counts as the user's choice, so the remembered tabs join it.
  const touched = useRef(requested !== undefined);
  useEffect(() => clearWorkbenchRequest(), []);

  useEffect(() => {
    let current = true;
    readSession()
      .then((session) => {
        // A session without tools starts afresh, with the first tool.
        if (!current || !session?.tabs.some(exists)) return;
        setBench((now) => restore(session, exists, touched.current ? now : undefined));
      })
      .catch(() => {}) // No storage: the tabs last for this visit.
      .finally(() => current && setRestored(true));
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (isRestored) saveSession(bench).catch(() => {});
  }, [bench, isRestored]);

  function change(next: (bench: Bench) => Bench) {
    touched.current = true;
    setBench(next);
  }
  return [bench, change] as const;
}

export function usePins() {
  const [pins, setPins] = useState<readonly string[]>([]);
  useEffect(() => {
    let current = true;
    readPins().then(
      (stored) => current && setPins((now) => [...new Set([...stored.filter(exists), ...now])]),
      () => {},
    );
    return () => {
      current = false;
    };
  }, []);

  function setPinned(id: string, isPinned: boolean) {
    setPins((all) => [...all.filter((pin) => pin !== id), ...(isPinned ? [id] : [])]);
    savePin(id, isPinned).then(
      (stored) => setPins(stored.filter(exists)),
      () => {}, // No storage: the pin lasts for this visit.
    );
  }
  return [pins, setPinned] as const;
}

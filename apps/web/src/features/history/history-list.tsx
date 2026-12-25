"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { matchesSearch, splitInputs } from "@helperutils/core";
import { manifests } from "@helperutils/tools";
import type { OpenRequest } from "../command-bar/open-tool";
import {
  clearHistory,
  keepsSecrets,
  onHistoryChange,
  readHistory,
  setKeepsSecrets,
} from "./history-store";
import type { HistoryEntry } from "./history-store";
import styles from "./history-list.module.css";
import { isSecret } from "./secret";

const names = new Map(manifests.map(({ id, name }) => [id, name]));
const boxes = new Map(manifests.map(({ id, fields }) => [id, fields?.length ?? 1]));
const when = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });
const PREVIEW = 120;

function preview({ tool, input }: HistoryEntry): string {
  const count = boxes.get(tool) ?? 1;
  const text = count > 1 ? splitInputs(input, count).join(" | ") : input;
  return text.trimStart().slice(0, PREVIEW);
}

/** Recent inputs, newest first. One click opens the tool with that input again. */
export function HistoryList({ onOpen }: { onOpen: (request: OpenRequest) => void }) {
  const [entries, setEntries] = useState<readonly HistoryEntry[]>();
  const [isRefused, setRefused] = useState(false);
  const [keeps, setKeeps] = useState(false);
  const [filter, setFilter] = useState("");
  const query = useDeferredValue(filter.trim());

  useEffect(() => {
    let current = true;
    const refresh = () =>
      Promise.all([readHistory(), keepsSecrets()]).then(
        ([stored, secrets]) => {
          if (!current) return;
          setEntries(stored);
          setKeeps(secrets);
        },
        () => current && setRefused(true),
      );
    void refresh();
    const stop = onHistoryChange(refresh);
    return () => {
      current = false;
      stop();
    };
  }, []);

  const known = entries?.filter(({ tool }) => names.has(tool)) ?? [];
  const shown = known.filter(({ tool, input }) =>
    matchesSearch(query, [names.get(tool) ?? "", input]),
  );

  let message = "";
  if (isRefused) message = "This browser doesn't let the site keep anything on the device.";
  else if (entries && known.length === 0)
    message = "What you type or paste in a tool shows up here.";
  else if (entries && shown.length === 0) message = "Nothing in your history matches that.";

  return (
    <div className={styles.history}>
      <label className={styles.search}>
        <span className="visually-hidden">Search history</span>
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Search history"
        />
      </label>
      <p className={styles.note}>Kept on this device only.</p>
      <ul className={styles.entries}>
        {shown.map((entry) => (
          <li key={`${entry.tool} ${entry.input}`}>
            <button
              type="button"
              onClick={() => onOpen({ id: entry.tool, input: entry.input, options: entry.options })}
            >
              <strong>{names.get(entry.tool)}</strong>
              <code>{preview(entry)}</code>
              <time dateTime={new Date(entry.at).toISOString()}>{when.format(entry.at)}</time>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={styles.note}>
        {message}
      </p>
      <div className={styles.settings}>
        <label>
          <input
            type="checkbox"
            checked={keeps}
            disabled={isRefused || !entries}
            onChange={(event) => {
              const keep = event.target.checked;
              setKeeps(keep);
              setKeepsSecrets(keep, isSecret).catch(() => setRefused(true));
            }}
          />
          Keep JWTs too
        </label>
        <button
          type="button"
          disabled={known.length === 0}
          onClick={() => {
            if (confirm("Clear the whole history? This can't be undone.")) {
              clearHistory().catch(() => setRefused(true));
            }
          }}
        >
          Clear history
        </button>
      </div>
    </div>
  );
}

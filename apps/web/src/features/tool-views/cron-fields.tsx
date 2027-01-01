"use client";

import { useState } from "react";
import { InputBox } from "../tool-runner/input-box";
import type { InputProps } from "../tool-runner/input-box";
import styles from "./cron-fields.module.css";

const FIELDS = ["Minute", "Hour", "Day", "Month", "Weekday"];

const PRESETS = [
  ["*/5 * * * *", "Every 5 minutes"],
  ["0 * * * *", "Every hour"],
  ["0 9 * * *", "Every day at 09:00"],
  ["0 9 * * 1-5", "Weekdays at 09:00"],
  ["0 0 * * 0", "Sundays at midnight"],
  ["0 0 1 * *", "First day of the month"],
] as const;

/** The whole expression, the same expression as five boxes, and common schedules to start from. */
export function CronFields({ id, value, onChange }: InputProps) {
  // What is typed in one box. An empty box counts as * but must not turn into * under the cursor.
  const [draft, setDraft] = useState<{ index: number; text: string }>();
  const parts =
    value.trim() === "" || value.trim().startsWith("@") ? [] : value.trim().split(/\s+/);

  function change(index: number, typed: string) {
    const text = typed.replace(/\s/g, "");
    setDraft({ index, text });
    onChange(FIELDS.map((_, i) => (i === index ? text : parts[i]) || "*").join(" "));
  }

  return (
    <>
      <InputBox id={id} kind="line" value={value} onChange={onChange} />
      <div className={styles.fields}>
        {FIELDS.map((name, index) => (
          <label key={name}>
            <span>{name}</span>
            <input
              type="text"
              value={draft?.index === index ? draft.text : (parts[index] ?? "")}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              onChange={(event) => change(index, event.target.value)}
              onBlur={() => setDraft(undefined)}
            />
          </label>
        ))}
      </div>
      <div className={styles.presets} role="group" aria-label="Common schedules">
        {PRESETS.map(([expression, name]) => (
          <button key={expression} type="button" onClick={() => onChange(expression)}>
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

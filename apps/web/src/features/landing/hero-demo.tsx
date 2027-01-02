"use client";

import { useState } from "react";
import styles from "./landing.module.css";

/** What the Mac app's panel shows for a few things you might copy. */
const SAMPLES = [
  {
    tab: "JWT",
    tool: "JWT decoder",
    note: "Signed with HS256 · signature not checked",
    copied: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwicm9sZSI6ImFkbWluIn0.Qm9…",
    result: '{\n  "alg": "HS256",\n  "typ": "JWT"\n}\n{\n  "sub": "user_42",\n  "role": "admin"\n}',
  },
  {
    tab: "JSON",
    tool: "JSON formatter",
    note: "Valid JSON · 3 keys",
    copied: '{"service":"billing","replicas":3,"regions":["ap-south-1","eu-west-1"]}',
    result:
      '{\n  "service": "billing",\n  "replicas": 3,\n  "regions": [\n    "ap-south-1",\n    "eu-west-1"\n  ]\n}',
  },
  {
    tab: "Timestamp",
    tool: "Unix timestamp converter",
    note: "Read as seconds",
    copied: "1767225600",
    result:
      "Local     Thu, 1 Jan 2026, 05:30 IST\nUTC       Thu, 1 Jan 2026, 00:00\nISO       2026-01-01T00:00:00Z\nRelative  1 year ago",
  },
  {
    tab: "cURL",
    tool: "cURL → fetch",
    note: "POST · 1 header · JSON body",
    copied:
      'curl -X POST https://api.example.com/jobs -H "Content-Type: application/json" -d \'{"retry":true}\'',
    result:
      'await fetch("https://api.example.com/jobs", {\n  method: "POST",\n  headers: {\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({ retry: true })\n});',
  },
] as const;

export function HeroDemo() {
  const [picked, setPicked] = useState(0);
  const [copied, setCopied] = useState(false);
  const sample = SAMPLES[picked] ?? SAMPLES[0];
  return (
    <div className={styles.panel}>
      <div className={styles.panelBar}>
        <div role="group" aria-label="Example you copied" className={styles.tabs}>
          {SAMPLES.map(({ tab }, i) => (
            <button
              key={tab}
              type="button"
              className={styles.tab}
              aria-pressed={i === picked}
              onClick={() => {
                setPicked(i);
                setCopied(false);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className={styles.badge}>Mac app preview</span>
      </div>
      <div className={styles.panelBody}>
        <div className={styles.copied}>
          <p className={styles.label}>You copied</p>
          <div className={`${styles.mono} ${styles.copiedText}`}>{sample.copied}</div>
        </div>
        <div className={styles.answer}>
          <p className={styles.recognized}>Recognized: {sample.tool}</p>
          <pre className={`${styles.mono} ${styles.result}`}>{sample.result}</pre>
        </div>
      </div>
      <div className={styles.panelFoot}>
        <span>{sample.note}</span>
        <button
          type="button"
          className={styles.copyButton}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(sample.result);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy result"}
        </button>
      </div>
    </div>
  );
}

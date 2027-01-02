"use client";

import { useState } from "react";
import styles from "./landing.module.css";

const LANGUAGES = [
  {
    tab: "TypeScript",
    code: "interface Root {\n  service: string;\n  replicas: number;\n  regions: string[];\n}",
  },
  {
    tab: "Go",
    code: 'type Root struct {\n  Service  string   `json:"service"`\n  Replicas int      `json:"replicas"`\n  Regions  []string `json:"regions"`\n}',
  },
  {
    tab: "Rust",
    code: "#[derive(Serialize, Deserialize)]\nstruct Root {\n  service: String,\n  replicas: i64,\n  regions: Vec<String>,\n}",
  },
  {
    tab: "Swift",
    code: "struct Root: Codable {\n  let service: String\n  let replicas: Int\n  let regions: [String]\n}",
  },
] as const;

/** The types one API response gives in a few of the ten languages. */
export function TypeTabs() {
  const [picked, setPicked] = useState(0);
  return (
    <div className={styles.types}>
      <div role="group" aria-label="Language" className={styles.tabs}>
        {LANGUAGES.map(({ tab }, i) => (
          <button
            key={tab}
            type="button"
            className={styles.tab}
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
          >
            {tab}
          </button>
        ))}
      </div>
      <pre className={`${styles.mono} ${styles.example}`}>
        {(LANGUAGES[picked] ?? LANGUAGES[0]).code}
      </pre>
    </div>
  );
}

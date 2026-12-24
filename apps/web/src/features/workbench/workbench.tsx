"use client";

import { useEffect, useRef, useState } from "react";
import { ToolRegistry } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { manifests } from "@helperutils/tools";
import { onOpenTool } from "../command-bar/open-tool";
import { ToolRunner } from "../tool-runner/tool-runner";
import { ToolList } from "./tool-list";
import styles from "./workbench.module.css";

const registry = new ToolRegistry(manifests);

/**
 * The tool list, and the open tools in tabs. A tool is open once at most, so its id names its
 * tab. Tabs that aren't in front stay on the page, hidden, and keep their input.
 */
export function Workbench({
  firstTool,
  firstResult,
}: {
  firstTool: string;
  firstResult: ToolResult<string>;
}) {
  const [tabs, setTabs] = useState([firstTool]);
  const [active, setActive] = useState<string | undefined>(firstTool);
  const tabButtons = useRef(new Map<string, HTMLButtonElement>());

  function open(id: string) {
    setTabs((all) => (all.includes(id) ? all : [...all, id]));
    setActive(id);
  }

  useEffect(() => onOpenTool(open), []);

  function close(id: string) {
    const index = tabs.indexOf(id);
    const left = tabs.filter((tab) => tab !== id);
    const next = left[index] ?? left.at(-1);
    setTabs(left);
    if (id === active) setActive(next);
    // Keep the keyboard user's place: the close button they pressed is gone.
    if (next) tabButtons.current.get(next)?.focus();
  }

  return (
    <div className={styles.bench}>
      <ToolList activeId={active} onOpen={open} />
      <main className={styles.main}>
        <h1 className="visually-hidden">HelperUtils workbench</h1>
        {tabs.length > 0 && (
          <div role="group" aria-label="Open tools" className={styles.tabs}>
            {tabs.map((id) => {
              const name = registry.get(id)?.name;
              return (
                <div key={id} className={styles.tab} data-active={id === active}>
                  <button
                    type="button"
                    aria-pressed={id === active}
                    ref={(button) => {
                      if (button) tabButtons.current.set(id, button);
                      return () => void tabButtons.current.delete(id);
                    }}
                    onClick={() => setActive(id)}
                  >
                    {name}
                  </button>
                  <button type="button" aria-label={`Close ${name}`} onClick={() => close(id)}>
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {tabs.map((id) => {
          const manifest = registry.get(id);
          return (
            manifest && (
              <section
                key={id}
                aria-label={manifest.name}
                className={styles.panel}
                hidden={id !== active}
              >
                <ToolRunner
                  manifest={manifest}
                  title={manifest.name}
                  initialResult={id === firstTool ? firstResult : undefined}
                />
              </section>
            )
          );
        })}
        {tabs.length === 0 && (
          <div className={styles.empty}>
            <p>No tool is open</p>
            <p>Choose one from the list.</p>
          </div>
        )}
      </main>
    </div>
  );
}

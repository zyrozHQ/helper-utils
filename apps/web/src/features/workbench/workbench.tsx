"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ToolResult } from "@helperutils/core";
import { toolPath } from "../../lib/site";
import { onOpenTool, openOnPage, openTool } from "../command-bar/open-tool";
import { HistoryList } from "../history/history-list";
import { ToolRunner } from "../tool-runner/tool-runner";
import { close, show, toggleSplit } from "./bench";
import { ToolList } from "./tool-list";
import { registry, useBench, usePins } from "./use-bench";
import styles from "./workbench.module.css";

/**
 * The tool list, and the open tools in tabs. A tool is open once at most, so its id names its
 * tab. Tabs that aren't in front stay on the page, hidden, and keep their input. Two tools side
 * by side are in the order of their tabs, so that no panel ever has to move in the page.
 */
export function Workbench({
  firstTool,
  firstResult,
}: {
  firstTool: string;
  firstResult: ToolResult<string>;
}) {
  const [bench, change] = useBench(firstTool);
  const [pins, setPinned] = usePins();
  const { tabs, active, beside, isSplit, seen } = bench;
  const [showsHistory, setShowsHistory] = useState(false);
  /** On a phone the list and the history cover the tool, and this says if they do. */
  const [isSideOpen, setSideOpen] = useState(false);
  const side = useRef<HTMLElement>(null);
  const tabButtons = useRef(new Map<string, HTMLButtonElement>());

  function open(id: string) {
    change((now) => show(now, id));
    if (!isSideOpen) return;
    setSideOpen(false);
    // What was pressed is hidden now, so go on from the tool's tab.
    requestAnimationFrame(() => tabButtons.current.get(id)?.focus());
  }

  function toggleSide(history: boolean) {
    const opens = !isSideOpen || showsHistory !== history;
    setShowsHistory(history);
    setSideOpen(opens);
    if (opens) requestAnimationFrame(() => side.current?.focus());
  }

  const openFromBar = useEffectEvent(open);
  useEffect(() => onOpenTool((id) => openFromBar(id)), []);
  const router = useRouter();

  function closeTab(id: string) {
    // Keep the keyboard user's place: the close button they pressed is about to go.
    const next = close(bench, id).active;
    change((now) => close(now, id));
    if (next) tabButtons.current.get(next)?.focus();
  }

  return (
    <main className={styles.bench}>
      <h1 className="visually-hidden">HelperUtils workbench</h1>
      <section
        ref={side}
        className={styles.side}
        aria-label="Tools and history"
        data-open={isSideOpen}
        tabIndex={-1}
      >
        <div role="group" aria-label="Side panel" className={styles.views}>
          <button type="button" aria-pressed={!showsHistory} onClick={() => setShowsHistory(false)}>
            Tools
          </button>
          <button type="button" aria-pressed={showsHistory} onClick={() => setShowsHistory(true)}>
            History
          </button>
        </div>
        <ToolList activeId={active} pins={pins} isHidden={showsHistory} onOpen={open} />
        {showsHistory && <HistoryList onOpen={(request) => openTool(request, () => {})} />}
      </section>
      <div className={styles.main}>
        {tabs.length > 0 && (
          <div className={styles.strip}>
            <div role="group" aria-label="Open tools" className={styles.tabs}>
              {tabs.map((id) => {
                const name = registry.get(id)?.name;
                return (
                  <div
                    key={id}
                    className={styles.tab}
                    data-active={id === active}
                    data-beside={id === beside}
                  >
                    <button
                      type="button"
                      aria-pressed={id === active || id === beside}
                      ref={(button) => {
                        if (button) tabButtons.current.set(id, button);
                        return () => void tabButtons.current.delete(id);
                      }}
                      onClick={() => open(id)}
                    >
                      {name}
                    </button>
                    <button type="button" aria-label={`Close ${name}`} onClick={() => closeTab(id)}>
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                        <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className={styles.split}
              aria-label="Side by side"
              title="Side by side"
              aria-pressed={isSplit}
              onClick={() => change(toggleSplit)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
                <path d="M8 2.5v11" />
              </svg>
            </button>
          </div>
        )}
        <div className={styles.panels} data-split={isSplit}>
          {tabs.map((id) => {
            const manifest = registry.get(id);
            if (!manifest || !seen.includes(id)) return null;
            const isPinned = pins.includes(id);
            return (
              <section
                key={id}
                aria-label={manifest.name}
                className={styles.panel}
                hidden={id !== active && id !== beside}
                data-active={id === active}
                onFocusCapture={() => open(id)}
                onPointerDownCapture={() => open(id)}
              >
                <ToolRunner
                  manifest={manifest}
                  title={manifest.name}
                  titleAction={
                    <>
                      <Link
                        href={toolPath(id)}
                        className={styles.pin}
                        aria-label={`Open ${manifest.name} on its own page`}
                        title="Open on its own page"
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                          event.preventDefault();
                          openOnPage(id, (address) => router.push(address));
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M9.5 2.5h4v4M13.5 2.5 8 8M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        className={styles.pin}
                        aria-label={`Pin ${manifest.name}`}
                        title={isPinned ? "Unpin" : "Pin to the top of the list"}
                        aria-pressed={isPinned}
                        onClick={() => setPinned(id, !isPinned)}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M5.5 2h5l-.7 4.6 2.2 2.4H4l2.2-2.4zM8 9v5" />
                        </svg>
                      </button>
                    </>
                  }
                  initialResult={id === firstTool ? firstResult : undefined}
                />
              </section>
            );
          })}
          {tabs.length === 0 && (
            <div className={styles.empty}>
              <p>No tool is open</p>
              <p>Choose one from the list.</p>
            </div>
          )}
          {isSplit && beside === undefined && (
            <div className={styles.empty}>
              <p>Choose a second tool</p>
              <p>It opens here, from the list or the command bar.</p>
            </div>
          )}
        </div>
      </div>
      <div role="group" aria-label="Bottom bar" className={styles.bottom}>
        {[false, true].map((history) => (
          <button
            key={String(history)}
            type="button"
            aria-expanded={isSideOpen && showsHistory === history}
            onClick={() => toggleSide(history)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d={history ? "M10 5.5V10l3 2M3 10a7 7 0 1 0 2-5M3 3v3h3" : "M3 5h14M3 10h14M3 15h9"}
              />
            </svg>
            {history ? "History" : "Tools"}
          </button>
        ))}
      </div>
    </main>
  );
}

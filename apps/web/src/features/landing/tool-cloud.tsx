"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { findTools } from "./find-tools";
import type { CatalogTool } from "./find-tools";
import styles from "./landing.module.css";

export interface CloudWord {
  name: string;
  href?: string;
  style: CSSProperties;
}

export interface CloudRow {
  speed: number;
  words: CloudWord[];
}

interface Props {
  tools: readonly CatalogTool[];
  rows: readonly CloudRow[];
  /** Where a new tool is suggested. The idea goes after it, as the title. */
  suggestUrl: string;
}

const ARROW = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7 17L17 7" />
    <path d="M9 7h8v8" />
  </svg>
);

/** Every tool's name drifting past, with a search in the middle that opens the built ones. */
export function ToolCloud({ tools, rows, suggestUrl }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [shut, setShut] = useState(true);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const launch = useRef<HTMLAnchorElement>(null);
  const suggest = useRef<HTMLAnchorElement>(null);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // The rows move on their own, slower under the pointer, and can be dragged or scrolled sideways.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let pos = 0;
    let push = 0;
    let pace = 1;
    let over = false;
    let moved = 0;
    let drag: { x: number; t: number } | undefined;
    let last = performance.now();
    let frame = 0;
    const tracks = [...el.querySelectorAll<HTMLElement>("[data-track]")];
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      frame = requestAnimationFrame(tick);
      const rest = pausedRef.current || still.matches || drag !== undefined;
      pace += ((over ? 0.2 : 1) - pace) * Math.min(1, dt * 5);
      pos += (rest ? 0 : 34 * pace * dt) + push * dt;
      push *= Math.exp(-4 * dt);
      if (Math.abs(push) < 1) push = 0;
      tracks.forEach((track, i) => {
        const half = track.scrollWidth / 2;
        if (!half) return;
        const x = pos * Number(track.dataset.track) + i * 137;
        track.style.transform = `translate3d(${-(((x % half) + half) % half)}px, 0, 0)`;
      });
    };
    frame = requestAnimationFrame(tick);
    const on: Record<string, (event: Event) => void> = {
      pointerenter: () => (over = true),
      pointerleave: () => (over = false),
      pointerdown: (event) => {
        const e = event as PointerEvent;
        if (e.button) return;
        drag = { x: e.clientX, t: e.timeStamp };
        moved = 0;
        push = 0;
      },
      pointermove: (event) => {
        const e = event as PointerEvent;
        if (!drag) return;
        const dx = drag.x - e.clientX;
        const dt = Math.max(e.timeStamp - drag.t, 1);
        moved += Math.abs(dx);
        pos += dx;
        push = Math.max(-2400, Math.min(2400, (dx / dt) * 1000));
        drag = { x: e.clientX, t: e.timeStamp };
        if (moved > 6 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      },
      pointerup: () => {
        drag = undefined;
        if (still.matches) push = 0;
      },
      pointercancel: () => (drag = undefined),
      dragstart: (event) => event.preventDefault(),
      // A drag that ends on a name doesn't open it.
      click: (event) => {
        if (moved > 6) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      wheel: (event) => {
        const e = event as WheelEvent;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          pos += e.deltaX;
        }
      },
    };
    for (const [name, listen] of Object.entries(on)) {
      el.addEventListener(name, listen, { passive: false, capture: name === "click" });
    }
    return () => {
      cancelAnimationFrame(frame);
      for (const [name, listen] of Object.entries(on)) {
        el.removeEventListener(name, listen, { capture: name === "click" });
      }
    };
  }, []);

  const hits = findTools(tools, query);
  const selected = Math.min(active, Math.max(hits.length - 1, 0));
  const top = hits[selected]?.tool;
  const open = !shut && query.trim() !== "";
  const ghost =
    open && top && top.name.toLowerCase().startsWith(query.toLowerCase())
      ? top.name.slice(query.length)
      : "";
  const idea = query.trim();
  const suggestHref = `${suggestUrl}${encodeURIComponent(`Tool idea: ${hits.length > 0 ? "" : idea}`)}`;
  const optionId = (i: number) => `tool-hit-${i}`;

  function keys(event: React.KeyboardEvent<HTMLInputElement>) {
    const n = hits.length;
    const { selectionStart, selectionEnd } = event.currentTarget;
    const atEnd = selectionStart === query.length && selectionEnd === query.length;
    if (event.key === "ArrowDown" && n) {
      setActive((selected + 1) % n);
      setShut(false);
    } else if (event.key === "ArrowUp" && n) {
      setActive((selected + n - 1) % n);
      setShut(false);
    } else if (event.key === "ArrowRight" && ghost && atEnd && top) {
      setQuery(top.name);
      setActive(0);
    } else if (event.key === "Enter" && top?.href && launch.current) {
      launch.current.click();
    } else if (event.key === "Enter" && open && !n && suggest.current) {
      suggest.current.click();
    } else if (event.key === "Escape") {
      if (open) setShut(true);
      else {
        setQuery("");
        setActive(0);
      }
    } else return;
    event.preventDefault();
  }

  return (
    <>
      <div className={styles.cloudArea}>
        <div ref={stage} className={styles.field} aria-hidden="true">
          {rows.map((row, r) => (
            <div key={r} data-track={row.speed} className={styles.track}>
              {row.words.map((word, w) =>
                word.href ? (
                  <a
                    key={w}
                    className={styles.word}
                    href={word.href}
                    tabIndex={-1}
                    draggable={false}
                    style={word.style}
                  >
                    {word.name}
                  </a>
                ) : (
                  <span key={w} className={styles.word} style={word.style}>
                    {word.name}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
        <div className={styles.glow} aria-hidden="true" />
        <div className={styles.finder}>
          <div className={styles.bar}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="#a6abbd"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <div className={styles.query}>
              <div className={styles.ghost} aria-hidden="true">
                <span>{query}</span>
                {ghost}
              </div>
              <input
                className={styles.find}
                type="text"
                role="combobox"
                aria-label="Search the 250 tools"
                aria-autocomplete="both"
                aria-controls="tool-results"
                aria-expanded={open}
                aria-activedescendant={open && top ? optionId(selected) : undefined}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Search 250 tools"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                  setShut(false);
                }}
                onKeyDown={keys}
                onFocus={() => setShut(false)}
                onBlur={() => setShut(true)}
              />
            </div>
            {top?.href ? (
              <a
                ref={launch}
                className={styles.launch}
                href={top.href}
                aria-label={`Launch ${top.name}`}
              >
                Launch
                {ARROW}
              </a>
            ) : null}
          </div>
          {open ? (
            <div className={styles.results}>
              <div id="tool-results" role="listbox" aria-label="Matching tools">
                {hits.map(({ tool, marks }, i) => {
                  const on = i === selected;
                  const name = [...tool.name].map((letter, k) =>
                    marks.has(k) ? <b key={k}>{letter}</b> : letter,
                  );
                  const side = tool.href ? (on ? "Launch ↗" : tool.group) : "Coming in the Mac app";
                  const props = {
                    id: optionId(i),
                    role: "option",
                    "aria-selected": on,
                    className: styles.hit,
                    onMouseEnter: () => setActive(i),
                    onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
                  } as const;
                  return tool.href ? (
                    <a key={tool.name} {...props} href={tool.href} tabIndex={-1}>
                      <span className={styles.hitName}>{name}</span>
                      <span className={styles.hitSide}>{side}</span>
                    </a>
                  ) : (
                    <div key={tool.name} {...props} aria-disabled="true">
                      <span className={styles.hitName}>{name}</span>
                      <span className={styles.hitSide}>{side}</span>
                    </div>
                  );
                })}
              </div>
              {hits.length === 0 ? (
                <>
                  <p role="status" className={styles.none}>
                    No tool matches that yet.
                  </p>
                  <a
                    ref={suggest}
                    className={`${styles.hit} ${styles.suggestHit}`}
                    href={suggestHref}
                    target="_blank"
                    rel="noopener"
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    <span className={styles.hitName}>Suggest “{idea}” as a new tool</span>
                    {ARROW}
                  </a>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <div className={styles.under}>
        <span>Missing a tool?</span>
        <a
          className={`${styles.secondary} ${styles.small}`}
          href={suggestHref}
          target="_blank"
          rel="noopener"
        >
          Suggest a tool
          {ARROW}
        </a>
        <button type="button" className={styles.pause} onClick={() => setPaused(!paused)}>
          {paused ? "Resume movement" : "Pause movement"}
        </button>
      </div>
    </>
  );
}

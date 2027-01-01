"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ToolRegistry, searchTools } from "@helperutils/core";
import type { ToolManifest } from "@helperutils/core";
import { detect, manifests } from "@helperutils/tools";
import styles from "./command-bar.module.css";
import { openTool } from "./open-tool";
import type { OpenRequest } from "./open-tool";
import { OPEN_BAR } from "./shortcut";

const registry = new ToolRegistry(manifests);

interface Entry extends OpenRequest {
  manifest: ToolManifest;
}

/** Tools that fit what the text is, or else tools whose name matches it. */
function entriesFor(text: string): { kind?: string; entries: Entry[] } {
  const found = detect(text);
  if (found) {
    const entries = found.tools.flatMap(({ id, options }) => {
      const manifest = registry.get(id);
      return manifest ? [{ id, input: text.trim(), options, manifest }] : [];
    });
    return { kind: found.kind, entries };
  }
  return {
    entries: searchTools(manifests, text).map((manifest) => ({ id: manifest.id, manifest })),
  };
}

/** True if a paste on `target` goes into something the user types in. */
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !==
      null
  );
}

const noSubscription = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function CommandBar() {
  const router = useRouter();
  const listId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [selected, setSelected] = useState(0);
  const { kind, entries } = useMemo(() => entriesFor(text), [text]);
  const onMac = useSyncExternalStore(noSubscription, isMac, () => false);
  // An input box drops line breaks, so a pasted text is kept in `text` and shown on one line.
  const isPaste = /[\r\n]/.test(text) || text.length > 200;

  function change(next: string) {
    setText(next);
    setSelected(0);
  }

  function show() {
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  const answerShortcut = useEffectEvent(show);
  useEffect(() => {
    const flags = window as unknown as Record<string, boolean | undefined>;
    const answer = () => {
      flags[OPEN_BAR] = undefined;
      answerShortcut();
    };
    if (flags[OPEN_BAR]) answer();
    addEventListener(OPEN_BAR, answer);
    return () => removeEventListener(OPEN_BAR, answer);
  }, []);

  // A paste that no box takes opens the bar with the pasted text, which finds the right tool.
  const answerPaste = useEffectEvent((event: ClipboardEvent) => {
    if (dialog.current?.open || isTyping(event.target)) return;
    const pasted = event.clipboardData?.getData("text/plain") ?? "";
    if (pasted.trim() === "") return;
    event.preventDefault();
    change(pasted);
    show();
  });
  useEffect(() => {
    const answer = (event: ClipboardEvent) => answerPaste(event);
    addEventListener("paste", answer);
    return () => removeEventListener("paste", answer);
  }, []);

  function choose(entry: Entry | undefined) {
    if (!entry) return;
    dialog.current?.close();
    openTool({ id: entry.id, input: entry.input, options: entry.options }, router.push);
  }

  function move(to: number) {
    const next = (to + entries.length) % entries.length;
    setSelected(next);
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <>
      <button
        type="button"
        className={styles.open}
        onClick={show}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <circle cx="6" cy="6" r="4.2" />
          <path d="m9.2 9.2 3.3 3.3" />
        </svg>
        <span>Find a tool, or paste anything</span>
        <kbd>{onMac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Find a tool"
        // Not when it opens: someone who types at once would add to the old text.
        onClose={() => change("")}
        onClick={(event) => {
          // A click on the dialog itself, and not on something in it, is on the dark area around.
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className={styles.box}>
          <input
            type="text"
            role="combobox"
            aria-label="Find a tool, or paste anything"
            aria-expanded={entries.length > 0}
            aria-controls={listId}
            aria-activedescendant={entries.length > 0 ? `${listId}-${selected}` : undefined}
            aria-autocomplete="list"
            placeholder="Find a tool, or paste anything"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            value={isPaste ? text.slice(0, 200).replace(/\s+/g, " ") : text}
            onChange={(event) => change(event.target.value)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text/plain");
              const { selectionStart, selectionEnd, value } = event.currentTarget;
              const replacesAll = selectionEnd === value.length && selectionStart === 0;
              if (!replacesAll) return;
              event.preventDefault();
              change(pasted);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") move(selected + 1);
              else if (event.key === "ArrowUp") move(selected - 1);
              else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                choose(entries[selected]);
              } else return;
              event.preventDefault();
            }}
          />
          <p className={kind ? styles.kind : styles.hint} role="status">
            {kind
              ? `This looks like ${kind}`
              : entries.length === 0
                ? "No tool matches that yet. The list in the workbench shows what is planned."
                : text === ""
                  ? "Paste JSON, a JWT, a timestamp or other data to get the right tool"
                  : `${entries.length} ${entries.length === 1 ? "tool" : "tools"}`}
          </p>
          <ul id={listId} role="listbox" aria-label="Tools" className={styles.list}>
            {entries.map((entry, index) => (
              // The keyboard works through the input box, as for every combobox.
              <li
                key={entry.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === selected}
                onClick={() => choose(entry)}
                onPointerMove={() => setSelected(index)}
              >
                <strong>{entry.manifest.name}</strong>
                <span>{entry.manifest.description}</span>
              </li>
            ))}
          </ul>
          <p className={styles.keys}>
            <kbd>↑</kbd> <kbd>↓</kbd> to choose, <kbd>Enter</kbd> to open, <kbd>Esc</kbd> to close
          </p>
        </div>
      </dialog>
    </>
  );
}

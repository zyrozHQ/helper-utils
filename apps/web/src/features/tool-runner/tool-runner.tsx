"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { isSample, sampleFor } from "@helperutils/core";
import type { ToolManifest, ToolResult } from "@helperutils/core";
import { onToolRequest, shareToolState } from "../command-bar/open-tool";
import type { OpenRequest } from "../command-bar/open-tool";
import { useRecordInput } from "../history/use-record-input";
import { InputBox, InputBoxes } from "./input-box";
import { OptionControl } from "./option-control";
import styles from "./tool-runner.module.css";
import { useEarlyInput } from "./use-early-input";
import { useToolRun } from "./use-tool-run";
import { inputViews, resultViews } from "./views";

/** The most characters of a result to draw. Copy always takes all of it. */
const DRAWN = 200_000;
const ANNOUNCE_AFTER_MS = 500;
const COPIED_FOR_MS = 2000;

const noSubscription = () => () => {};

/**
 * The standard tool layout: the input above the result. A generator has no input, and a button
 * for another result instead. A tool page gives it `initialResult`,
 * made at build time. The workbench gives it `title`, and lets it fill its panel.
 */
export function ToolRunner({
  manifest,
  initialResult,
  title,
  titleAction,
}: {
  manifest: ToolManifest;
  initialResult?: ToolResult<string>;
  title?: string;
  /** A button beside the title. */
  titleAction?: ReactNode;
}) {
  const inputId = useId();
  const {
    input,
    setInput,
    options,
    setOption,
    setOptions,
    result,
    resultInput,
    state,
    runAgain,
    canRetry,
    retry,
  } = useToolRun(manifest, initialResult);
  const InputView = inputViews[manifest.id];
  const ResultView = resultViews[manifest.id];
  const fields = manifest.fields ?? [{ label: "Input", kind: "text" }];
  const single = fields.length === 1 ? fields[0] : undefined;
  const isGenerator = manifest.layout === "generator";
  /** The sample that suits the chosen options. */
  const sample = sampleFor(manifest, options);
  /** What the last Copy did, and for which result. */
  const [copy, setCopy] = useState<{ result: ToolResult<string>; ok: boolean }>();
  const [announcement, setAnnouncement] = useState("");
  const changed = useRef(false);
  const retried = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const resultBox = useRef<HTMLDivElement>(null);
  // False in the server's HTML, true once the page's scripts run.
  const ready = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  useEarlyInput(root, ready);

  const output = state !== "load-failed" && result.ok ? result.output : "";
  const canCopy = state === "ready" && output !== "";
  const copied = copy?.result === result ? copy : undefined;
  const isCut = output.length > DRAWN && copied?.ok !== false;

  const drawn = isCut ? output.slice(0, DRAWN) : output;

  let message: string;
  let isError = false;
  if (state === "load-failed") {
    message = "The tool could not load. Check your connection and try again.";
    isError = true;
  } else if (state === "updating") {
    message = "Updating";
  } else if (!result.ok) {
    message = result.error;
    isError = true;
  } else if (copied) {
    message = copied.ok ? "Copied" : "Copying was blocked. Select the result and copy it yourself.";
    isError = !copied.ok;
  } else if (output === "") {
    message = "Paste or type above to see the result.";
  } else {
    message = result.note ?? "";
  }

  // Screen readers hear the message once typing pauses, not on every key.
  useEffect(() => {
    // A page that has just opened stays silent, unless its tool can't load.
    if (state === "updating" || (!changed.current && state !== "load-failed")) return;
    const timer = setTimeout(() => setAnnouncement(message), ANNOUNCE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [message, state, input]);

  useEffect(() => {
    if (!copy?.ok) return;
    const timer = setTimeout(() => setCopy(undefined), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [copy]);

  const isWorthKeeping = state === "ready" && output !== "" && !isGenerator;
  useRecordInput(manifest, isWorthKeeping ? input : undefined, options);

  // Input that comes from the command bar or the history.
  const takeRequest = useEffectEvent(({ input: text, options: values }: OpenRequest) => {
    changed.current = true;
    if (text !== undefined && !isGenerator) setInput(text);
    if (values) setOptions(values);
    // The tool may only be on screen after the next drawing. On a phone this would open the
    // keyboard over the result.
    if (matchMedia("(pointer: fine)").matches) {
      requestAnimationFrame(() => {
        const find = (what: string) => root.current?.querySelector<HTMLElement>(what);
        (find("textarea, input") ?? find("button"))?.focus();
      });
    }
  });
  useEffect(() => onToolRequest(manifest.id, takeRequest), [manifest.id]);

  // What is in the tool now goes with it when it moves between its page and the workbench.
  const now = useRef({ input, options });
  useEffect(() => {
    now.current = { input, options };
  });
  useEffect(
    () =>
      shareToolState(manifest.id, () => ({
        id: manifest.id,
        ...(isGenerator ? {} : { input: now.current.input }),
        options: now.current.options,
      })),
    [manifest.id, isGenerator],
  );

  // Try again goes away once the tool has loaded, so the keyboard's place moves to the result.
  useEffect(() => {
    if (canRetry || !retried.current) return;
    retried.current = false;
    if (document.activeElement === document.body) resultBox.current?.focus();
  }, [canRetry]);

  function change(text: string) {
    changed.current = true;
    setInput(text);
  }

  async function copyResult() {
    changed.current = true;
    let ok = true;
    try {
      await navigator.clipboard.writeText(output); // Throws too when there is no clipboard.
    } catch {
      ok = false;
    }
    setCopy({ result, ok });
  }

  return (
    <div
      ref={root}
      className={title ? `${styles.runner} ${styles.fill}` : styles.runner}
      data-ready={ready}
    >
      <div className={styles.head}>
        {title && <h2 className={styles.title}>{title}</h2>}
        {titleAction}
        {manifest.options?.map((option) => (
          <OptionControl
            key={option.id}
            option={option}
            value={options[option.id] ?? option.default}
            showLabel={
              (manifest.options?.length ?? 0) > 1 || /^\d/.test(option.choices[0]?.label ?? "")
            }
            onChange={(value) => {
              changed.current = true;
              // An untouched sample gives way to the one that suits the new choice, so the
              // input and the result stay a matching example. Text the user gave is kept.
              if (isSample(manifest, input)) {
                const next = sampleFor(manifest, { ...options, [option.id]: value });
                if (next !== undefined) setInput(next);
              }
              setOption(option.id, value);
            }}
          />
        ))}
      </div>

      {!isGenerator && (
        <>
          <div className={styles.bar}>
            {single ? (
              <label htmlFor={inputId} className={styles.label}>
                {single.label}
              </label>
            ) : (
              <span className={styles.label}>Input</span>
            )}
            {sample !== undefined && (
              <button type="button" onClick={() => change(sample)}>
                Sample
              </button>
            )}
            <button type="button" onClick={() => change("")}>
              Clear
            </button>
          </div>
          {InputView ? (
            <InputView id={inputId} value={input} onChange={change} />
          ) : single ? (
            <InputBox id={inputId} kind={single.kind} value={input} onChange={change} />
          ) : (
            <InputBoxes id={inputId} fields={fields} value={input} onChange={change} />
          )}
        </>
      )}

      <div className={styles.bar}>
        <p data-testid="status" className={isError ? styles.error : styles.label}>
          {message}
        </p>
        {canRetry && (
          <button
            type="button"
            className={styles.retry}
            onClick={() => {
              retried.current = true;
              changed.current = true;
              retry();
            }}
          >
            Try again
          </button>
        )}
        {isGenerator && (
          <button
            type="button"
            onClick={() => {
              changed.current = true;
              runAgain();
            }}
          >
            Generate again
          </button>
        )}
        <button type="button" className={styles.primary} disabled={!canCopy} onClick={copyResult}>
          Copy
        </button>
      </div>
      {isCut && (
        <p className={styles.cut}>
          Showing the first {DRAWN.toLocaleString("en-US")} characters. Copy includes everything.
        </p>
      )}
      <div
        ref={resultBox}
        className={styles.result}
        role="region"
        aria-label={title ? `${title} result` : "Result"}
        tabIndex={0}
      >
        {ResultView && output !== "" ? (
          <ResultView output={output} input={resultInput} options={options} />
        ) : (
          drawn
        )}
      </div>
      <p role="status" className="visually-hidden">
        {announcement}
      </p>
    </div>
  );
}

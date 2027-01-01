"use client";

import { useEffect, useRef, useState } from "react";
import type { ResultProps } from "../tool-runner/views";
import styles from "./markdown-preview.module.css";

const COLORS = ["--bg", "--panel", "--line", "--text", "--muted", "--accent"];

/** An empty page that may show text and pictures from the text itself, and load nothing else. */
const PAGE = `<!doctype html><html lang="en"><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<base target="_blank"><title>Preview</title><style>
html{background:var(--panel)}
body{margin:0;padding:1px 0;color:var(--text);font:15px/1.6 system-ui,sans-serif;overflow-wrap:anywhere;overflow-y:hidden}
body>:first-child{margin-top:0}
a{color:var(--accent)}
code{font-family:ui-monospace,monospace;font-size:.9em}
:not(pre)>code{padding:2px 4px;background:var(--bg);border-radius:4px}
pre{padding:12px;background:var(--bg);border-radius:6px;white-space:pre-wrap}
blockquote{margin-inline:0;padding-left:14px;border-left:3px solid var(--line);color:var(--muted)}
table{border-collapse:collapse}
th,td{padding:6px 10px;border:1px solid var(--line);text-align:left}
hr{border:0;border-top:1px solid var(--line)}
img{max-width:100%}
li:has(>input){list-style:none;margin-left:-20px}
</style></head><body></body></html>`;

/**
 * The HTML in a frame of its own. Its sandbox has no "allow-scripts", so nothing in it can run
 * even if a tag got through, and this site's styles don't change how it looks.
 */
export function MarkdownPreview({ output, options }: ResultProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [isLoaded, setLoaded] = useState(false);
  const isPreview = options.view !== "html";

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!isPreview || !isLoaded || !frame.current || !page) return;
    const element = frame.current;
    page.body.innerHTML = output;

    const fit = () => (element.style.height = `${page.body.scrollHeight}px`);
    const paint = () => {
      const colors = getComputedStyle(document.documentElement);
      page.documentElement.style.colorScheme = colors.colorScheme;
      for (const name of COLORS) {
        page.documentElement.style.setProperty(name, colors.getPropertyValue(name));
      }
    };
    paint();
    fit();
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    let width = element.clientWidth;
    const size = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      fit();
    });
    size.observe(element);
    return () => {
      theme.disconnect();
      size.disconnect();
    };
  }, [output, isPreview, isLoaded]);

  // Set here and not in the markup, so that `load` can't come before this listens for it.
  useEffect(() => {
    if (isPreview && frame.current) frame.current.srcdoc = PAGE;
    return () => setLoaded(false);
  }, [isPreview]);

  if (!isPreview) return output;
  return (
    <iframe
      ref={frame}
      title="Preview"
      className={styles.frame}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      onLoad={(event) => setLoaded(event.currentTarget.srcdoc !== "")}
    />
  );
}

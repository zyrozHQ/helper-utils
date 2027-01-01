"use client";

import { useEffect, useRef, useState } from "react";
import { readTheme, saveTheme } from "./theme-store";
import type { Theme } from "./theme-store";

/** Dark is the default. The choice is kept on the device, or for this visit if it can't be. */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>("dark");
  const chosen = useRef(false);

  useEffect(() => {
    readTheme().then(
      (stored) => {
        if (stored && !chosen.current) setTheme(stored);
      },
      () => {}, // No storage: stay dark.
    );
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const other = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className="icon-button"
      aria-label={`Switch to ${other} theme`}
      onClick={() => {
        chosen.current = true;
        setTheme(other);
        saveTheme(other).catch(() => {}); // No storage: the choice lasts for this visit.
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="6.5" />
        <path d="M9 2.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
      </svg>
    </button>
  );
}

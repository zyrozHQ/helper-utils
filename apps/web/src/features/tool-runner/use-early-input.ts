"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";

type Box = HTMLTextAreaElement | HTMLInputElement;

/**
 * Keeps what someone types before the page's scripts start. React then puts back the text from
 * the server, so this notes the typed text first, and enters it again afterwards.
 */
export function useEarlyInput(root: RefObject<HTMLElement | null>, ready: boolean) {
  const [typed] = useState(() => (ready || typeof document === "undefined" ? [] : typedBoxes()));

  useEffect(() => {
    for (const { box, text } of typed) {
      if (!root.current?.contains(box) || box.value === text) continue;
      const type = box instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
      // React only notices a change made past its own version of `value`.
      Object.getOwnPropertyDescriptor(type.prototype, "value")?.set?.call(box, text);
      box.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, [root, typed]);
}

function typedBoxes() {
  const boxes = document.querySelectorAll<Box>("[data-ready=false] :is(textarea, input)");
  return [...boxes]
    .filter((box) => box.value !== box.defaultValue)
    .map((box) => ({ box, text: box.value }));
}

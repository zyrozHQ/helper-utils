"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { WORKBENCH_PATH } from "../../lib/site";
import { openInWorkbench } from "../command-bar/open-tool";

/** On a tool's own page: moves the tool, with what is in it, into the workbench. */
export function OpenInWorkbench({ id }: { id: string }) {
  const router = useRouter();
  return (
    <Link
      href={WORKBENCH_PATH}
      className="open-in-workbench"
      onClick={(event) => {
        // A click that asks for a new browser tab just opens the workbench there.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        openInWorkbench(id, (address) => router.push(address));
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
        <path d="M5.5 2.5v11" />
      </svg>
      Open in workbench
    </Link>
  );
}

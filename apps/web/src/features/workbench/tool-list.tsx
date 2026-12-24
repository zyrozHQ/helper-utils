"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import type { ToolManifest } from "@helperutils/core";
import { catalog, manifests } from "@helperutils/tools";
import styles from "./workbench.module.css";

const TOTAL = catalog.reduce((sum, category) => sum + category.tools.length, 0);
const byName = new Map(manifests.map((manifest) => [manifest.name, manifest]));

/** The catalog with built tools first in each category. */
const categories = catalog.map(({ id, name, tools }) => {
  const built = tools.flatMap((tool) => byName.get(tool) ?? []);
  return { id, name, count: tools.length, built, planned: tools.filter((t) => !byName.has(t)) };
});

function matches(filter: string, name: string, manifest?: ToolManifest): boolean {
  const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
  const text = [name, ...(manifest?.aliases ?? [])].join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
}

/** The full catalog by category. Tools that aren't built yet are marked "Planned". */
export function ToolList({
  activeId,
  onOpen,
}: {
  activeId?: string;
  onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState("");
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());
  const query = useDeferredValue(filter.trim());

  const shown = categories
    .map((category) => ({
      ...category,
      built: category.built.filter((manifest) => matches(query, manifest.name, manifest)),
      planned: category.planned.filter((name) => matches(query, name)),
    }))
    .filter(({ built, planned }) => built.length + planned.length > 0);

  function toggle(id: string) {
    const next = new Set(toggled);
    if (!next.delete(id)) next.add(id);
    setToggled(next);
  }

  return (
    <nav className={styles.side} aria-label="Tools">
      <label className={styles.filter}>
        <span>Tools</span>
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder={`Filter ${TOTAL.toLocaleString("en-US")} tools`}
        />
      </label>
      <div className={styles.tree}>
        {shown.map(({ id, name, count, built, planned }) => {
          // Categories with a built tool start open. A filter opens every category with a match.
          const open = query !== "" || built.length > 0 !== toggled.has(id);
          return (
            <section key={id}>
              <button
                type="button"
                className={styles.category}
                aria-expanded={open}
                disabled={query !== ""}
                onClick={() => toggle(id)}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d={open ? "M1.5 3.5 5 7l3.5-3.5" : "M3.5 1.5 7 5 3.5 8.5"} />
                </svg>
                <span>{name}</span>
                <small>{query === "" ? count : built.length + planned.length}</small>
              </button>
              {open && (
                <ul>
                  {built.map((manifest) => (
                    <li key={manifest.id}>
                      <Link
                        href={`/${manifest.id}`}
                        prefetch={false}
                        aria-current={manifest.id === activeId || undefined}
                        onClick={(event) => {
                          // A click that asks for a new browser tab still opens the tool's page.
                          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                          event.preventDefault();
                          onOpen(manifest.id);
                        }}
                      >
                        {manifest.name}
                      </Link>
                    </li>
                  ))}
                  {planned.map((tool) => (
                    <li key={tool} className={styles.planned}>
                      <span>{tool}</span>
                      <small>Planned</small>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
        {shown.length === 0 && <p className={styles.none}>No tool matches that.</p>}
      </div>
    </nav>
  );
}

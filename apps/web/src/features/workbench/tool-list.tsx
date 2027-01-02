"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { matchesSearch } from "@helperutils/core";
import type { ToolManifest } from "@helperutils/core";
import { catalog, manifests } from "@helperutils/tools";
import { toolPath } from "../../lib/site";
import styles from "./workbench.module.css";

const TOTAL = catalog.reduce((sum, category) => sum + category.tools.length, 0);
const byId = new Map(manifests.map((manifest) => [manifest.id, manifest]));
const byName = new Map(manifests.map((manifest) => [manifest.name, manifest]));

/** The catalog with built tools first in each category. */
const categories = catalog.map(({ id, name, tools }) => {
  const built = tools.flatMap((tool) => byName.get(tool) ?? []);
  return { id, name, count: tools.length, built, planned: tools.filter((t) => !byName.has(t)) };
});

function ToolLink({
  manifest,
  activeId,
  onOpen,
}: {
  manifest: ToolManifest;
  activeId?: string;
  onOpen: (id: string) => void;
}) {
  return (
    <li>
      <Link
        href={toolPath(manifest.id)}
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
  );
}

/** Pinned tools, then the full catalog by category. Tools that aren't built yet are marked "Planned". */
export function ToolList({
  activeId,
  pins,
  isHidden,
  onOpen,
}: {
  activeId?: string;
  /** The ids of the pinned tools, in the order they were pinned. */
  pins: readonly string[];
  isHidden: boolean;
  onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState("");
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());
  const query = useDeferredValue(filter.trim());

  const shown = categories
    .map((category) => ({
      ...category,
      built: category.built.filter((manifest) =>
        matchesSearch(query, [manifest.name, ...(manifest.aliases ?? [])]),
      ),
      planned: category.planned.filter((name) => matchesSearch(query, [name])),
    }))
    .filter(({ built, planned }) => built.length + planned.length > 0);

  function toggle(id: string) {
    const next = new Set(toggled);
    if (!next.delete(id)) next.add(id);
    setToggled(next);
  }

  return (
    <nav className={styles.view} aria-label="Tools" hidden={isHidden}>
      <label className={styles.filter}>
        <span className="visually-hidden">Tools</span>
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder={`Filter ${TOTAL.toLocaleString("en-US")} tools`}
        />
      </label>
      <div className={styles.tree}>
        {pins.length > 0 && query === "" && (
          <section aria-label="Pinned">
            <h2 className={styles.pinned}>Pinned</h2>
            <ul>
              {pins.map((id) => {
                const manifest = byId.get(id);
                return (
                  manifest && <ToolLink key={id} manifest={manifest} {...{ activeId, onOpen }} />
                );
              })}
            </ul>
          </section>
        )}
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
                    <ToolLink key={manifest.id} manifest={manifest} {...{ activeId, onOpen }} />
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

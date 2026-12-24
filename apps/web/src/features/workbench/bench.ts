/** Which tools are open, and which of them are on screen. */
export interface Bench {
  tabs: readonly string[];
  /** The tool that the list, the tabs and the command bar act on. */
  active?: string;
  isSplit: boolean;
  /** The second tool on screen while split. Missing while that side waits for a choice. */
  beside?: string;
  /** The tabs that were on screen before. Others load only when they are first shown. */
  seen: readonly string[];
}

/** The part that is remembered between visits. */
export type Session = Pick<Bench, "tabs" | "active" | "isSplit" | "beside">;

const withSeen = (bench: Bench): Bench => {
  const shown = [bench.active, bench.isSplit ? bench.beside : undefined];
  const added = shown.filter((id) => id !== undefined && !bench.seen.includes(id)) as string[];
  return added.length > 0 ? { ...bench, seen: [...bench.seen, ...added] } : bench;
};

export const firstBench = (id: string): Bench => ({
  tabs: [id],
  active: id,
  isSplit: false,
  seen: [id],
});

/** Opens a tool, or brings it to the front, in the place of the active one. */
export function show(bench: Bench, id: string): Bench {
  const { active, beside, isSplit } = bench;
  if (id === active) return bench;
  const tabs = bench.tabs.includes(id) ? bench.tabs : [...bench.tabs, id];
  // The other side becomes the active one, or gets its first tool.
  const swaps = isSplit && (beside === undefined || beside === id);
  return withSeen({ ...bench, tabs, active: id, beside: swaps ? active : beside });
}

export function close(bench: Bench, id: string): Bench {
  const index = bench.tabs.indexOf(id);
  const tabs = bench.tabs.filter((tab) => tab !== id);
  const seen = bench.seen.filter((tab) => tab !== id);
  let { active, beside } = bench;
  if (id === beside) beside = tabs.find((tab) => tab !== active);
  if (id === active) {
    const hidden = tabs.filter((tab) => tab !== beside);
    active = hidden.find((tab) => tabs.indexOf(tab) >= index) ?? hidden.at(-1) ?? beside;
    if (active === beside) beside = undefined;
  }
  return withSeen({ ...bench, tabs, seen, active, beside, isSplit: bench.isSplit && !!active });
}

/** Shows two tools side by side, or goes back to one. The next tab goes beside the active one. */
export function toggleSplit(bench: Bench): Bench {
  const { tabs, active, isSplit } = bench;
  if (isSplit) return { ...bench, isSplit: false, beside: undefined };
  const next = active === undefined ? 0 : tabs.indexOf(active) + 1;
  return withSeen({ ...bench, isSplit: true, beside: tabs[next] ?? tabs[next - 2] });
}

/**
 * The bench as it was left. Tools that no longer exist are dropped. Tools the user opened before
 * the session was read, which `opened` has, stay open and in front.
 */
export function restore(session: Session, exists: (id: string) => boolean, opened?: Bench): Bench {
  const known = session.tabs.filter(exists);
  const tabs = [...new Set([...known, ...(opened?.tabs ?? [])])];
  const active = [opened?.active, session.active, tabs[0]].find(
    (id) => id !== undefined && tabs.includes(id),
  );
  const isSplit = opened?.isSplit || session.isSplit;
  const beside = [opened?.beside, session.beside].find(
    (id) => id !== undefined && id !== active && tabs.includes(id),
  );
  return withSeen({
    tabs,
    active,
    isSplit: isSplit && active !== undefined,
    beside: isSplit ? beside : undefined,
    seen: opened?.seen ?? [],
  });
}

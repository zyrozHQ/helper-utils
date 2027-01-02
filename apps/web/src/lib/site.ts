/**
 * The address the site is served from, for canonical URLs, the sitemap and link previews. Set
 * NEXT_PUBLIC_SITE_URL when building for production; local builds use localhost.
 */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

/** Where the workbench is. */
export const WORKBENCH_PATH = "/workbench";

/** Where a tool's own page is. */
export function toolPath(id: string): string {
  return `/tools/${id}`;
}

/** The full address of a page of the site, such as `/json-formatter`. */
export function siteAddress(path: string): string {
  return new URL(path, SITE_URL).toString();
}

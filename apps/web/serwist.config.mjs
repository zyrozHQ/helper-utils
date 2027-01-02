// Runs after `next build`: makes public/sw.js, with a list of every file of that build in it.
import { serwist } from "@serwist/next/config";

const APP = ".next/server/app/";

export default serwist.withNextConfig(() => ({
  swSrc: "src/features/offline/sw.ts",
  swDest: "public/sw.js",
  // Scripts, styles, fonts and icons, the pages (added by default), and the data that Next.js
  // asks for instead of a page when a link is followed inside the app.
  globPatterns: [
    ".next/static/**/*.{js,css,woff2,ico,svg,png}",
    "public/*.png",
    `${APP}**/*.rsc`,
    `${APP}manifest.webmanifest.body`,
  ],
  // Not pages of their own: one missing file would stop the whole installation.
  globIgnores: [`${APP}**/_*`, `${APP}**/\\[*`],
  manifestTransforms: [
    (entries) => ({
      manifest: entries.map((entry) =>
        entry.url.startsWith(APP) && entry.url.endsWith(".body")
          ? { ...entry, url: `/${entry.url.slice(APP.length, -".body".length)}` }
          : entry,
      ),
      warnings: [],
    }),
  ],
}));

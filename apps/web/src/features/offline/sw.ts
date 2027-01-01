/// <reference lib="webworker" />
import { Serwist } from "serwist";
import type { PrecacheEntry, SerwistPlugin } from "serwist";

declare const self: ServiceWorkerGlobalScope & {
  /** Every file of this build. Filled in when the service worker is built. */
  __SW_MANIFEST: (PrecacheEntry | string)[];
};

/** Page data is listed as "/page.rsc", but the server gives it at "/page", for this header. */
const askForPageData: SerwistPlugin = {
  requestWillFetch: async ({ request }) => {
    const { pathname } = new URL(request.url);
    if (!pathname.endsWith(".rsc")) return request;
    const page = pathname === "/index.rsc" ? "/" : pathname.slice(0, -".rsc".length);
    return new Request(`${page}?_rsc=`, { headers: { rsc: "1" }, cache: "no-store" });
  },
};

/**
 * A worker takes its address from the response, and a stored response has lost the part after
 * "#", where Next.js puts the worker's settings. A new response has no address of its own, so
 * the browser keeps the one that was asked for.
 */
const keepWorkerAddress: SerwistPlugin = {
  // `request` is a copy that no longer says what it is for, so look at the event's own.
  cachedResponseWillBeUsed: async ({ event, cachedResponse }) =>
    cachedResponse && event instanceof FetchEvent && event.request.destination === "worker"
      ? new Response(cachedResponse.body, cachedResponse)
      : cachedResponse,
};

/**
 * Keeps the whole site on the device, so that it works without a network. A new version is
 * stored beside the old one, and takes over when the user agrees or when every window is closed.
 */
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: {
    cleanupOutdatedCaches: true,
    plugins: [askForPageData, keepWorkerAddress],
  },
  skipWaiting: false, // `AppUpdate` asks first, because an open page needs its own version.
  clientsClaim: true,
});

// A link inside the app asks for a page's data, at the page's address but with a header. It comes
// from the same build as the page that asks. Prefetches may fail: they only save time.
serwist.registerCapture(
  ({ request, url, sameOrigin }) =>
    sameOrigin &&
    request.headers.get("rsc") === "1" &&
    !request.headers.has("next-router-prefetch") &&
    serwist.getPrecacheKeyForUrl(dataAddress(url)) !== undefined,
  async ({ request, url }) => (await serwist.matchPrecache(dataAddress(url))) ?? fetch(request),
);

function dataAddress({ pathname }: URL): string {
  return `${pathname === "/" ? "/index" : pathname}.rsc`;
}

serwist.addEventListeners();

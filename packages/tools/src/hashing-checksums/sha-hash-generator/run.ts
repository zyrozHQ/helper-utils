import { defineTool } from "@helperutils/core";
import { bytesToBase64 } from "../../lib/bytes.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

export default defineTool({
  manifest,
  run: async (input, { algorithm = "SHA-256", encoding }) => {
    if (input === "") return { ok: true, output: "" };
    if (/\p{Surrogate}/u.test(input)) {
      return {
        ok: false,
        error: "This text holds half of a character, such as part of an emoji. Remove it.",
      };
    }
    if (!crypto.subtle) {
      return {
        ok: false,
        error: "Your browser only allows hashing on a secure page. Open this site with https.",
      };
    }
    const bytes = new TextEncoder().encode(input);
    const hash = new Uint8Array(await crypto.subtle.digest(algorithm, bytes));
    return {
      ok: true,
      output:
        encoding === "base64"
          ? bytesToBase64(hash)
          : [...hash].map((byte) => byte.toString(16).padStart(2, "0")).join(""),
      note: `${algorithm} of ${plural(bytes.length, "byte")}`,
    };
  },
});

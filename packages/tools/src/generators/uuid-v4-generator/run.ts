import { defineTool } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const MAX = 1000;

function uuid(): string {
  const words = crypto.getRandomValues(new Uint32Array(4));
  const hex = [...words].map((word) => word.toString(16).padStart(8, "0")).join("");
  // RFC 9562: the 13th digit is the version, and the 17th starts with the bits 10.
  const variant = ((parseInt(hex.charAt(16), 16) & 0b0011) | 0b1000).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20)}`;
}

export default defineTool({
  manifest,
  run: (_input, { count, style }) => {
    const total = Number(count);
    if (!Number.isInteger(total) || total < 1 || total > MAX) {
      return { ok: false, error: "Choose from 1 to 1,000 UUIDs." };
    }
    let output = Array.from({ length: total }, uuid).join("\n");
    if (style === "upper") output = output.toUpperCase();
    if (style === "plain") output = output.replace(/-/g, "");
    return { ok: true, output, note: plural(total, "UUID") };
  },
});

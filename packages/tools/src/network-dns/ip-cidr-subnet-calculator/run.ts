import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

/** Ranges with a special purpose, from the IANA registry. The first match wins. */
const SPECIAL: readonly [network: string, bits: number, name: string][] = [
  ["255.255.255.255", 32, "Broadcast to the local network"],
  ["0.0.0.0", 8, "This network (reserved)"],
  ["10.0.0.0", 8, "Private"],
  ["172.16.0.0", 12, "Private"],
  ["192.168.0.0", 16, "Private"],
  ["100.64.0.0", 10, "Shared by internet providers (CGNAT)"],
  ["127.0.0.0", 8, "This device (loopback)"],
  ["169.254.0.0", 16, "Link-local"],
  ["192.0.2.0", 24, "For documentation"],
  ["198.51.100.0", 24, "For documentation"],
  ["203.0.113.0", 24, "For documentation"],
  ["198.18.0.0", 15, "For network tests"],
  ["224.0.0.0", 4, "Multicast"],
  ["240.0.0.0", 4, "Reserved"],
];

/** The address as a number, or undefined if it isn't an IPv4 address. */
function toNumber(address: string): number | undefined {
  const parts = address.split(".");
  // "010" is 8 in some programs and 10 in others, so it isn't accepted.
  const valid =
    parts.length === 4 && parts.every((p) => /^(?:0|[1-9]\d{0,2})$/.test(p) && +p < 256);
  return valid ? parts.reduce((sum, part) => sum * 256 + Number(part), 0) : undefined;
}

const toAddress = (value: number) =>
  [24, 16, 8, 0].map((shift) => Math.floor(value / 2 ** shift) % 256).join(".");

/** The number of bits in a mask such as 255.255.252.0. Undefined if its ones aren't all first. */
function maskBits(mask: number): number | undefined {
  const bits = 32 - Math.log2(2 ** 32 - mask);
  return Number.isInteger(bits) ? bits : undefined;
}

function purposeOf(first: number, last: number): string {
  for (const [network, bits, name] of SPECIAL) {
    const start = toNumber(network) ?? 0;
    const end = start + 2 ** (32 - bits) - 1;
    if (first >= start && last <= end) return name;
    if (first <= end && last >= start) return "Mixed: only part of it is public";
  }
  return "Public";
}

function calculate(input: string): ToolResult<string> {
  const text = input.trim();
  if (text === "") return { ok: true, output: "" };
  if (/^[0-9a-f:]*:[0-9a-f:.]*(?:\/\d+)?$/i.test(text) && text.split(":").length > 2) {
    return { ok: false, error: "This is an IPv6 address. Only IPv4 is supported for now." };
  }
  const [ip = "", size = "32", ...rest] = text.split(/\s*\/\s*|\s+/);
  const address = toNumber(ip);
  if (address === undefined || rest.length > 0) {
    return {
      ok: false,
      error: `This isn't an IPv4 address: it needs four numbers from 0 to 255, such as 10.0.4.0/22.`,
    };
  }
  const mask = toNumber(size);
  let bits: number | undefined;
  if (mask !== undefined) {
    bits = maskBits(mask);
    if (bits === undefined) return { ok: false, error: `${size} isn't a valid subnet mask.` };
  } else if (/^\d{1,2}$/.test(size) && Number(size) <= 32) {
    bits = Number(size);
  } else {
    return { ok: false, error: `The part after the / has to be from 0 to 32, not ${size}.` };
  }

  const total = 2 ** (32 - bits);
  const first = address - (address % total);
  const last = first + total - 1;
  const hasEnds = bits <= 30; // A /31 and a /32 have no separate network and broadcast address.
  const usable = hasEnds ? total - 2 : total;
  const from = toAddress(hasEnds ? first + 1 : first);
  const to = toAddress(hasEnds ? last - 1 : last);
  const rows = [
    ["Network", `${toAddress(first)}/${bits}`],
    ["Usable range", from === to ? from : `${from} to ${to}`],
    ["Usable hosts", usable.toLocaleString("en-US")],
    ["Broadcast", hasEnds ? toAddress(last) : "none"],
    ["Subnet mask", toAddress(2 ** 32 - total)],
    ["Wildcard mask", toAddress(total - 1)],
    ["All addresses", total.toLocaleString("en-US")],
    ["Kind", purposeOf(first, last)],
  ];
  return {
    ok: true,
    output: rows.map(([name = "", value = ""]) => name.padEnd(15) + value).join("\n"),
    note:
      address === first
        ? plural(usable, "usable host")
        : `${ip} is in ${toAddress(first)}/${bits}, with ${plural(usable, "usable host")}`,
  };
}

export default defineTool({ manifest, run: (input) => calculate(input) });

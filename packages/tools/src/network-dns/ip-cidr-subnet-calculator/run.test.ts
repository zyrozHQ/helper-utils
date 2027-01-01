import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string) => tool.run(input, {});
const row = (input: string, name: string) =>
  new RegExp(`^${name} +(.*)$`, "m").exec((run(input) as { output: string }).output)?.[1];

describe("IP / CIDR subnet calculator", () => {
  it("shows everything about a network", () => {
    expect(run("10.0.4.17/22")).toEqual({
      ok: true,
      output: `Network        10.0.4.0/22
Usable range   10.0.4.1 to 10.0.7.254
Usable hosts   1,022
Broadcast      10.0.7.255
Subnet mask    255.255.252.0
Wildcard mask  0.0.3.255
All addresses  1,024
Kind           Private`,
      note: "10.0.4.17 is in 10.0.4.0/22, with 1,022 usable hosts",
    });
  });

  it.each([
    ["10.0.4.17 255.255.252.0", "10.0.4.0/22"],
    ["10.0.4.17/255.255.252.0", "10.0.4.0/22"],
    ["255.255.255.255/1", "128.0.0.0/1"],
    ["8.8.8.8", "8.8.8.8/32"],
    ["1.2.3.4 / 0", "0.0.0.0/0"],
    ["1.2.3.4 0.0.0.0", "0.0.0.0/0"],
  ])("reads %s", (input, network) => {
    expect(row(input, "Network")).toBe(network);
  });

  it("handles the smallest and the largest networks", () => {
    expect(row("192.0.2.4/31", "Usable range")).toBe("192.0.2.4 to 192.0.2.5");
    expect(row("192.0.2.4/31", "Usable hosts")).toBe("2");
    expect(row("192.0.2.4/32", "Usable range")).toBe("192.0.2.4");
    expect(row("192.0.2.4/30", "Usable hosts")).toBe("2");
    expect(row("0.0.0.0/0", "All addresses")).toBe("4,294,967,296");
    expect(row("0.0.0.0/0", "Subnet mask")).toBe("0.0.0.0");
  });

  it.each([
    ["8.8.8.8/24", "Public"],
    ["172.31.0.0/16", "Private"],
    ["172.32.0.0/16", "Public"],
    ["100.64.0.0/10", "Shared by internet providers (CGNAT)"],
    ["255.255.255.255", "Broadcast to the local network"],
    ["192.0.0.0/8", "Mixed: only part of it is public"],
  ])("knows what %s is for", (input, kind) => {
    expect(row(input, "Kind")).toBe(kind);
  });

  it.each([
    ["10.0.0.256", /needs four numbers from 0 to 255/],
    ["10.0.0", /needs four numbers/],
    ["010.0.0.1", /needs four numbers/],
    ["10.0.0.0/33", /from 0 to 32, not 33/],
    ["10.0.0.0 255.0.255.0", /255\.0\.255\.0 isn't a valid subnet mask/],
    ["2001:db8::/32", /IPv6/],
  ])("explains %s", (input, error) => {
    expect(run(input)).toEqual({ ok: false, error: expect.stringMatching(error) });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});

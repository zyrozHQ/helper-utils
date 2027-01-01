import { defineTool, splitInputs } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { diffLines } from "./diff.js";
import { manifest } from "./manifest.js";

const SIGNS = { same: " ", added: "+", removed: "-" };

export default defineTool({
  manifest,
  run: (input, { show, spaces }) => {
    if (input === "") return { ok: true, output: "" };
    const [before = "", after = ""] = splitInputs(input, 2);
    const split = (text: string) => (text === "" ? [] : text.split(/\r\n|\r|\n/));
    const oldLines = split(before);
    const newLines = split(after);
    const key = (line: string) => (spaces === "ignore" ? line.replace(/\s+/g, "") : line);
    const { changes, isExact } = diffLines(oldLines.map(key), newLines.map(key));

    const added = changes.filter(({ kind }) => kind === "added").length;
    const removed = changes.filter(({ kind }) => kind === "removed").length;
    if (added + removed === 0) {
      return {
        ok: true,
        output: "The two texts are the same.",
        note: before === after ? "No differences" : "Only spaces or line endings differ",
      };
    }
    const output = changes
      .filter(({ kind }) => show !== "changes" || kind !== "same")
      .map(({ kind, index }) => `${SIGNS[kind]} ${(kind === "added" ? newLines : oldLines)[index]}`)
      .join("\n");
    const note = `${plural(added, "line")} added, ${plural(removed, "line")} removed`;
    return {
      ok: true,
      output,
      note: isExact ? note : `${note}. The texts are very different, so this is a rough comparison`,
    };
  },
});

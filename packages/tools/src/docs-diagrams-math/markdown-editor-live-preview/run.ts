import { defineTool } from "@helperutils/core";
import MarkdownIt from "markdown-it";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

// `html: false` turns tags in the text into plain text, so no script can get through.
const markdown = new MarkdownIt({ html: false, linkify: true });

/** GitHub's task lists: "- [x] done" gets a checkbox. */
markdown.core.ruler.after("inline", "task-lists", (state) => {
  state.tokens.forEach((token, i) => {
    if (token.type !== "inline" || state.tokens[i - 2]?.type !== "list_item_open") return;
    const [first] = token.children ?? [];
    const box = first?.type === "text" ? /^\[([ xX])\] /.exec(first.content) : undefined;
    if (!first || !box) return;
    first.content = first.content.slice(box[0].length);
    const checkbox = new state.Token("task_checkbox", "input", 0);
    checkbox.meta = { isDone: box[1] !== " " };
    token.children?.unshift(checkbox);
  });
});
markdown.renderer.rules.task_checkbox = (tokens, i) => {
  const { isDone } = tokens[i]?.meta as { isDone: boolean };
  const name = isDone ? "Done" : "Not done";
  return `<input type="checkbox" aria-label="${name}" disabled${isDone ? " checked" : ""}> `;
};

export default defineTool({
  manifest,
  run: (input) => {
    if (input.trim() === "") return { ok: true, output: "" };
    const words = input.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
    return { ok: true, output: markdown.render(input), note: plural(words, "word") };
  },
});

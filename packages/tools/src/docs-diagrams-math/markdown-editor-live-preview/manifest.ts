import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "markdown-editor-live-preview",
  name: "Markdown editor & live preview",
  description: "Write Markdown and see how it looks as you type, or get its HTML.",
  category: "docs-diagrams-math",
  aliases: ["md", "readme editor", "markdown to html", "markdown viewer"],
  runtime: "local",
  canHang: true,
  fields: [{ label: "Markdown", kind: "text" }],
  options: [
    {
      id: "view",
      label: "View",
      choices: [
        { value: "preview", label: "Preview" },
        { value: "html", label: "HTML" },
      ],
      default: "preview",
    },
  ],
  sample: `# Release notes

HelperUtils now has **25 tools**. They run on *your device*.

- [x] JSON formatter
- [x] Markdown editor

| Tool | Shortcut |
| --- | --- |
| Command bar | \`Ctrl+K\` |

> Nothing you type is sent anywhere.

\`\`\`js
console.log("Hello");
\`\`\`
`,
  help: [
    {
      heading: "What is supported",
      text: "Standard Markdown (CommonMark), plus tables, strikethrough, task lists and links from plain addresses, as on GitHub.",
    },
    {
      heading: "HTML and scripts",
      text: "HTML tags in your text are shown as text, not run, so it is safe to preview Markdown from others.",
    },
    {
      heading: "Pictures from the web",
      text: "The preview doesn't load them, because that would tell another site what you are looking at. They stay in the HTML, which Copy gives you.",
    },
  ],
};

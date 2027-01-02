import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "json-to-yaml",
  name: "JSON ↔ YAML",
  description: "Convert JSON to YAML and YAML to JSON.",
  category: "format-converters",
  aliases: ["json to yaml", "yaml to json", "yml"],
  runtime: "local",
  options: [
    {
      id: "mode",
      label: "Direction",
      choices: [
        { value: "json-to-yaml", label: "JSON to YAML" },
        {
          value: "yaml-to-json",
          label: "YAML to JSON",
          sample:
            'service: billing\nreplicas: 3\nregions:\n  - ap-south-1\n  - eu-west-1\nenv:\n  DEBUG: "no"\n  RATE: 0.5\nnotes: null\n',
        },
      ],
      default: "json-to-yaml",
    },
  ],
  sample:
    '{"service":"billing","replicas":3,"regions":["ap-south-1","eu-west-1"],"env":{"DEBUG":"no","RATE":0.5},"notes":null}',
  help: [
    {
      heading: "Values keep their type",
      text: "Text that YAML would read as something else, such as no, 1.0 or 2026-01-01, is put in quotes. Large numbers are not rounded.",
    },
    {
      heading: "From YAML to JSON",
      text: "Anchors, aliases and merge keys are filled in. Comments are left out, because JSON has none. A file with several documents has to be converted one document at a time.",
    },
  ],
};

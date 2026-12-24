import { detect, manifests } from "@helperutils/tools";

const secretTools = new Set(manifests.filter(({ secret }) => secret).map(({ id }) => id));

/** True for the tools that handle secrets, and for their kind of data in any other tool. */
export const isSecret = ({ tool, input }: { tool: string; input: string }): boolean =>
  secretTools.has(tool) || (detect(input)?.tools.some(({ id }) => secretTools.has(id)) ?? false);

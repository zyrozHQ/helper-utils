import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "ip-cidr-subnet-calculator",
  name: "IP / CIDR subnet calculator",
  description: "See the range, mask and number of addresses of an IPv4 network.",
  category: "network-dns",
  aliases: ["subnet mask", "netmask", "cidr", "ip range", "network calculator"],
  runtime: "local",
  fields: [{ label: "IPv4 address or network", kind: "line" }],
  sample: "10.0.4.17/22",
  help: [
    {
      heading: "What you can type",
      text: "A network such as 10.0.4.0/22, an address with a mask such as 10.0.4.17 255.255.252.0, or one address.",
    },
    {
      heading: "Usable addresses",
      text: "The first address names the network and the last one is for broadcast, so hosts can't use them. A /31 is the exception: it has two addresses, for a link between two routers. Cloud providers keep a few more for themselves; AWS keeps five in each subnet.",
    },
  ],
};

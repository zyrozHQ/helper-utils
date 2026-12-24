import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "qr-code-generator-reader",
  name: "QR code generator & reader",
  description: "Make a QR code from text or a link, or read one from a picture.",
  category: "generators",
  aliases: ["qrcode", "scan qr", "qr decoder", "barcode"],
  runtime: "local",
  fields: [{ label: "Text or link", kind: "text" }],
  options: [
    {
      id: "correction",
      label: "Repairs up to",
      choices: [
        { value: "L", label: "7%" },
        { value: "M", label: "15%" },
        { value: "Q", label: "25%" },
        { value: "H", label: "30%" },
      ],
      default: "M",
    },
  ],
  sample: "https://github.com/zyrozHQ/helper-utils",
  help: [
    {
      heading: "Reading a code",
      text: "Choose a picture, or paste or drop one onto the box. It is read in your browser and not sent anywhere. Look at a link before you open it, because a QR code can lead anywhere.",
    },
    {
      heading: "What does it repair?",
      text: "A code can still be read when part of it is dirty or covered. This sets how much. More repair makes a denser code. 15% suits most uses; choose 30% to print it on something that gets worn.",
    },
    {
      heading: "It never expires",
      text: "The text is inside the code itself, with no link to this site in between, so it keeps working.",
    },
  ],
};

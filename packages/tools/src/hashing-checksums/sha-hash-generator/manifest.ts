import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "sha-hash-generator",
  name: "SHA-256 / SHA-512 hash generator",
  description: "Get the SHA-256 or SHA-512 hash of any text.",
  category: "hashing-checksums",
  aliases: ["sha256", "sha512", "sha2", "checksum", "digest"],
  runtime: "local",
  options: [
    {
      id: "algorithm",
      label: "Algorithm",
      choices: [
        { value: "SHA-256", label: "SHA-256" },
        { value: "SHA-512", label: "SHA-512" },
      ],
      default: "SHA-256",
    },
    {
      id: "encoding",
      label: "Written as",
      choices: [
        { value: "hex", label: "Hex" },
        { value: "base64", label: "Base64" },
      ],
      default: "hex",
    },
  ],
  sample: "Hello from HelperUtils",
  help: [
    {
      heading: "If your hash is different",
      text: "One extra character changes the whole hash. Look for a space or a line break at the end, and compare the number of bytes in the status line. Text is read as UTF-8.",
    },
    {
      heading: "Don't store passwords this way",
      text: "These hashes are fast to compute, so guesses are fast too. For passwords, use a slow hash such as bcrypt or Argon2.",
    },
  ],
};

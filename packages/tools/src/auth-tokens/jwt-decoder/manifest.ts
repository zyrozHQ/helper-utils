import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "jwt-decoder",
  name: "JWT decoder",
  description: "Read what is inside a JSON Web Token, and see when it expires.",
  category: "auth-tokens",
  aliases: ["json web token", "bearer token", "jws", "claims"],
  runtime: "local",
  secret: true,
  varies: true,
  options: [
    {
      id: "show",
      label: "Show",
      choices: [
        { value: "all", label: "Everything" },
        { value: "payload", label: "Payload" },
        { value: "header", label: "Header" },
      ],
      default: "all",
    },
  ],
  sample:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwibmFtZSI6IkFzaGEiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MjA4Mjc1ODQwMH0.CI74NrKUxSo5F66tXb6CNRgKseUUiYyKFAcqJT-qejc",
  help: [
    {
      heading: "The signature is not checked",
      text: "Decoding only shows what the token says. Anyone can make a token that says anything, so your server must check the signature with its key before trusting it.",
    },
    {
      heading: "Is it safe to paste a token here?",
      text: "The token is decoded in your browser and never sent anywhere. Still treat a token that hasn't expired like a password.",
    },
  ],
};

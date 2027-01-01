"use client";

import { isPixels } from "@helperutils/tools";
import type { ResultProps } from "../tool-runner/views";
import styles from "./qr.module.css";

const PNG_SIZE = 1024;

function save(address: string, name: string) {
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
}

async function savePng(svg: string) {
  const picture = new Image();
  picture.src = svg;
  await picture.decode();
  const canvas = document.createElement("canvas");
  canvas.width = PNG_SIZE;
  canvas.height = PNG_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  context.drawImage(picture, 0, 0, PNG_SIZE, PNG_SIZE);
  save(canvas.toDataURL("image/png"), "qr-code.png");
}

/** The code as a picture to save, or the text that was read from one. */
export function QrResult({ output, input }: ResultProps) {
  if (isPixels(input)) return output;
  const address = `data:image/svg+xml,${encodeURIComponent(output)}`;
  return (
    <div className={styles.code}>
      {/* eslint-disable-next-line @next/next/no-img-element -- made on the device, nothing to load */}
      <img src={address} alt={`QR code for: ${input}`} />
      <div>
        <button type="button" onClick={() => void savePng(address)}>
          Save as PNG
        </button>
        <button type="button" onClick={() => save(address, "qr-code.svg")}>
          Save as SVG
        </button>
      </div>
    </div>
  );
}

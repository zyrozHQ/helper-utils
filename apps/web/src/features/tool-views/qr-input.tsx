"use client";

import { useState } from "react";
import { isPixels, writePixels } from "@helperutils/tools";
import { InputBox } from "../tool-runner/input-box";
import type { InputProps } from "../tool-runner/input-box";
import styles from "./qr.module.css";

/** Larger pictures are made smaller first. A code is still sharp at this size. */
const MOST_PIXELS = 1200;

async function readPicture(file: File): Promise<string> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MOST_PIXELS / Math.max(picture.width, picture.height));
  const width = Math.max(1, Math.round(picture.width * scale));
  const height = Math.max(1, Math.round(picture.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff"; // Behind transparent pictures, which often hold a black code.
  context.fillRect(0, 0, width, height);
  context.drawImage(picture, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    const [red = 0, green = 0, blue = 0] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    gray[i] = red * 0.299 + green * 0.587 + blue * 0.114;
  }
  return writePixels({ width, height, gray });
}

/** A text box for making a code, which also takes a picture with a code to read. */
export function QrInput({ id, value, onChange }: InputProps) {
  const [name, setName] = useState("");
  const [failed, setFailed] = useState(false);
  const hasPicture = isPixels(value);

  /** Returns true if there was a picture to read. */
  function take(files: FileList | null): boolean {
    const file = [...(files ?? [])].find(({ type }) => type.startsWith("image/"));
    if (!file) return false;
    setFailed(false);
    readPicture(file).then(
      (pixels) => {
        setName(file.name);
        onChange(pixels);
      },
      () => setFailed(true),
    );
    return true;
  }

  return (
    <div
      className={styles.input}
      onPaste={(event) => take(event.clipboardData.files) && event.preventDefault()}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => take(event.dataTransfer.files) && event.preventDefault()}
    >
      <InputBox id={id} kind="text" value={hasPicture ? "" : value} onChange={onChange} />
      <div className={styles.file}>
        <label>
          <span>Read a QR code from a picture</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              take(event.target.files);
              event.target.value = ""; // So the same picture can be chosen again.
            }}
          />
        </label>
        <span role="status">
          {failed
            ? "This file can't be opened as a picture. Try a PNG or JPEG."
            : hasPicture && `Reading ${name}`}
        </span>
      </div>
    </div>
  );
}

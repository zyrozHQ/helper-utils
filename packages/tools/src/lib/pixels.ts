import { base64ToBytes, bytesToBase64 } from "./bytes.js";

/** A picture in shades of gray, one byte per pixel, row by row. */
export interface Pixels {
  width: number;
  height: number;
  gray: Uint8Array;
}

const FORMAT = /^pixels:(\d{1,5})x(\d{1,5}):/;

/** Puts a picture in a string, so a tool that reads pictures takes text like all others. */
export function writePixels({ width, height, gray }: Pixels): string {
  return `pixels:${width}x${height}:${bytesToBase64(gray)}`;
}

export const isPixels = (input: string): boolean => FORMAT.test(input);

/** Undefined if the text isn't a whole picture from `writePixels`. */
export function readPixels(input: string): Pixels | undefined {
  const match = FORMAT.exec(input);
  if (!match) return undefined;
  const [width, height] = [Number(match[1]), Number(match[2])];
  const gray = base64ToBytes(input.slice(match[0].length));
  return gray && width > 0 && gray.length === width * height ? { width, height, gray } : undefined;
}

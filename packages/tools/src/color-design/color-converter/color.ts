import { names } from "./names.js";

/** Red, green and blue from 0 to 1, where screens can show them, and opacity from 0 to 1. */
export interface Color {
  rgb: readonly [number, number, number];
  alpha: number;
}

type Three = [number, number, number];

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

// The numbers of the OKLab color space, as published by its author, Björn Ottosson.
export function rgbToOklch([r, g, b]: Color["rgb"]): Three {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bb);
  // Grays have no hue; what is left is rounding noise.
  if (chroma < 1e-4) return [lightness, 0, 0];
  return [lightness, chroma, ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

/** Not limited to what a screen can show, so values can fall outside 0 to 1. */
function oklchToRgb([lightness, chroma, hue]: Three): Three {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const bb = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * bb) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * bb) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * bb) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const isShowable = (rgb: Three) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Lowers the chroma, and keeps lightness and hue, until a normal screen can show the color. */
function fit([lightness, chroma, hue]: Three): { rgb: Three; isExact: boolean } {
  const wanted = oklchToRgb([lightness, chroma, hue]);
  let rgb = wanted;
  if (!isShowable(wanted)) {
    let [low, high] = [0, chroma];
    for (let i = 0; i < 30; i++) {
      const middle = (low + high) / 2;
      if (isShowable(oklchToRgb([lightness, middle, hue]))) low = middle;
      else high = middle;
    }
    rgb = oklchToRgb([lightness, low, hue]);
  }
  return { rgb: rgb.map((v) => clamp(v)) as Three, isExact: rgb === wanted };
}

function hslToRgb(hue: number, saturation: number, lightness: number): Three {
  const amount = saturation * Math.min(lightness, 1 - lightness);
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    return lightness - amount * clamp(Math.min(k - 3, 9 - k), -1, 1);
  };
  return [channel(0), channel(8), channel(4)];
}

function rgbToHsl([r, g, b]: Color["rgb"]): Three {
  const high = Math.max(r, g, b);
  const range = high - Math.min(r, g, b);
  const lightness = high - range / 2;
  if (range === 0) return [0, 0, lightness];
  let hue = high === r ? (g - b) / range : high === g ? (b - r) / range + 2 : (r - g) / range + 4;
  hue = (hue * 60 + 360) % 360;
  return [hue, range / (1 - Math.abs(2 * lightness - 1)), lightness];
}

function readHex(digits: string): Color {
  const long = digits.length <= 4 ? digits.replace(/./g, "$&$&") : digits;
  const [r = 0, g = 0, b = 0, a = 255] = (long.match(/../g) ?? []).map((pair) =>
    parseInt(pair, 16),
  );
  return { rgb: [r / 255, g / 255, b / 255], alpha: a / 255 };
}

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(%|deg|turn|rad)?$/;

/** A number of a color function. `percent` is what 100% stands for. */
function readNumber(text: string, percent: number): number | undefined {
  if (text === "none") return 0;
  const unit = NUMBER.exec(text)?.[1];
  if (!NUMBER.test(text)) return undefined;
  const value = parseFloat(text);
  if (unit === "%") return (value / 100) * percent;
  if (unit === "turn") return value * 360;
  return unit === "rad" ? (value * 180) / Math.PI : value;
}

/** `isExact` is false when the color was moved to the nearest one a normal screen can show. */
export function parseColor(input: string): (Color & { isExact: boolean }) | undefined {
  const text = input.trim().toLowerCase().replace(/;$/, "");
  const hex = names.get(text) ?? /^#?((?:[0-9a-f]{3,4}){1,2})$/.exec(text)?.[1];
  if (hex) return { ...readHex(hex), isExact: true };
  if (text === "transparent") return { rgb: [0, 0, 0], alpha: 0, isExact: true };

  // "147, 171, 255" on its own is RGB.
  const match = /^(?:(rgb|hsl|oklch)a?\()?\s*([^()]+?)\s*\)?$/.exec(text);
  const parts = match?.[2]?.split(/\s*[,/]\s*|\s+/) ?? [];
  const kind = match?.[1] ?? "rgb";
  if (parts.length < 3 || parts.length > 4 || (!match?.[1] && text.includes(")"))) return undefined;
  const scale = { rgb: [255, 255, 255], hsl: [360, 100, 100], oklch: [1, 0.4, 360] }[kind];
  const values = parts.map((part, i) => readNumber(part, scale?.[i] ?? 1));
  if (values.some((value) => value === undefined)) return undefined;
  const [first = 0, second = 0, third = 0, opacity = 1] = values as number[];
  const alpha = clamp(opacity);

  if (kind === "rgb") {
    const rgb = [first, second, third].map((v) => clamp(v / 255)) as Three;
    return { rgb, alpha, isExact: true };
  }
  const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
  if (kind === "hsl") {
    const rgb = hslToRgb(turn(first), clamp(second / 100), clamp(third / 100));
    return { rgb, alpha, isExact: true };
  }
  return { ...fit([clamp(first), Math.max(0, second), turn(third)]), alpha };
}

const round = (value: number, digits: number) => String(Number(value.toFixed(digits)));

/** The color in CSS, in each format. */
export function writeColor({ rgb, alpha }: Color): Record<"hex" | "rgb" | "hsl" | "oklch", string> {
  const bytes = rgb.map((v) => Math.round(v * 255));
  const hexOf = (byte: number) => byte.toString(16).padStart(2, "0");
  const [h, s, l] = rgbToHsl(rgb);
  const [lightness, chroma, hue] = rgbToOklch(rgb);
  const end = alpha < 1 ? ` / ${round(alpha, 3)}` : "";
  return {
    hex: `#${bytes.map(hexOf).join("")}${alpha < 1 ? hexOf(Math.round(alpha * 255)) : ""}`,
    rgb: `rgb(${bytes.join(" ")}${end})`,
    hsl: `hsl(${round(h, 1)} ${round(s * 100, 1)}% ${round(l * 100, 1)}%${end})`,
    oklch: `oklch(${round(lightness, 4)} ${round(chroma, 4)} ${round(hue, 2)}${end})`,
  };
}

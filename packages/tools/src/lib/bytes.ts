export function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  // In parts, because a function can't take millions of arguments.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/** Takes standard and URL-safe Base64, with or without padding. Undefined if it isn't Base64. */
export function base64ToBytes(base64: string): Uint8Array | undefined {
  const text = base64.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (!/^[A-Za-z0-9+/]*$/.test(text) || text.length % 4 === 1) return undefined;
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Undefined if the bytes aren't UTF-8 text. */
export function bytesToText(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

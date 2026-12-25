/**
 * The few Web APIs the tools may use. Browsers, Node, editors and extensions all have them.
 * Listed by hand, so that nothing else from the browser can slip into the tools.
 */
declare class TextEncoder {
  encode(text: string): Uint8Array<ArrayBuffer>;
}

declare class TextDecoder {
  constructor(encoding: "utf-8", options: { fatal: boolean; ignoreBOM: boolean });
  decode(bytes: Uint8Array): string;
}

declare function atob(base64: string): string;
declare function btoa(binary: string): string;

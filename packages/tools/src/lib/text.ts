/** "1 byte", "2,000 bytes". */
export function plural(count: number, word: string, words = `${word}s`): string {
  return `${count.toLocaleString("en-US")} ${count === 1 ? word : words}`;
}

/** Position in `text` as a character count from 1, so an emoji counts once. */
export function characterNumber(text: string, position: number): number {
  return [...text.slice(0, position)].length + 1;
}

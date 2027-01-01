/** A whole number from 0 up to but not including `max`, each as likely, from secure randomness. */
export function randomBelow(max: number): number {
  // Drop the top values that would make the first numbers more likely than the rest.
  const limit = 2 ** 32 - (2 ** 32 % max);
  const one = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(one);
    const value = one[0] ?? 0;
    if (value < limit) return value % max;
  }
}

export function pick<T>(items: ArrayLike<T>): T {
  return items[randomBelow(items.length)] as T;
}

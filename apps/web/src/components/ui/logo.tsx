/** The logo mark, from logo/favicon.svg. Always shown next to the name, so it is hidden from screen readers. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true">
      <path
        d="M15.4 83V16.1H28.6V46.6L26.7 46.7Q27.9 42.2 30.3 39.6Q32.8 36.9 36 35.8Q39.1 34.7 42.3 34.7Q50.5 34.7 55 39.3Q59.6 43.8 59.6 51.8V83H46.3V56.7Q46.3 51.2 44.4 48.7Q42.4 46.1 38.2 46.1Q33.4 46.1 31 49.6Q28.6 53.1 28.6 60.6V83Z"
        fill="var(--text)"
      />
      <circle cx="72.1" cy="74.5" r="8.5" fill="var(--orange)" />
    </svg>
  );
}

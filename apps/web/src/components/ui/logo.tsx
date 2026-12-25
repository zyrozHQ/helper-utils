/** The logo mark. Always shown next to the name, so it is hidden from screen readers. */
export function Logo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 4v16M19 4v16" stroke="var(--text)" />
      <path d="M5 15c7 0 7-6 14-6" stroke="var(--orange)" />
    </svg>
  );
}

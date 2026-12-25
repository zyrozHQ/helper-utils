import styles from "./diff-lines.module.css";

const KINDS: Record<string, string | undefined> = { "+": styles.added, "-": styles.removed };

/** Colors the lines of a diff. The + and - stay, so it reads without color too. */
export function DiffLines({ output }: { output: string }) {
  return output.split("\n").map((line, index) => (
    <div key={index} className={KINDS[line.charAt(0)]}>
      {line || " "}
    </div>
  ));
}

import styles from "./status-list.module.css";

/** Shows each "404 Not Found" with its meaning as an entry of a list. */
export function StatusList({ output }: { output: string }) {
  return (
    <dl className={styles.list}>
      {output.split("\n\n").map((entry) => {
        const [title = "", meaning] = entry.split("\n");
        return (
          <div key={title}>
            <dt>
              <span>{title.slice(0, 3)}</span> {title.slice(4)}
            </dt>
            <dd>{meaning}</dd>
          </div>
        );
      })}
    </dl>
  );
}

import styles from "./color-swatch.module.css";

/** Shows the color above its values. */
export function ColorSwatch({ output }: { output: string }) {
  const color = /#[0-9a-f]{6,8}/.exec(output)?.[0] ?? output;
  return (
    <>
      <div className={styles.back}>
        <div data-testid="swatch" className={styles.color} style={{ background: color }} />
      </div>
      {output}
    </>
  );
}

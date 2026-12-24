import type { ToolField } from "@helperutils/core";
import styles from "./tool-runner.module.css";

export interface InputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function InputBox({ kind, value, onChange, id }: InputProps & Pick<ToolField, "kind">) {
  const shared = {
    id,
    value,
    spellCheck: false,
    autoCapitalize: "off",
    autoComplete: "off",
    placeholder: kind === "line" ? "Type here" : "Paste or type here",
  };
  return kind === "line" ? (
    <input
      {...shared}
      type="text"
      className={`${styles.input} ${styles.line}`}
      onChange={(event) => onChange(event.target.value)}
    />
  ) : (
    <textarea
      {...shared}
      className={styles.input}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

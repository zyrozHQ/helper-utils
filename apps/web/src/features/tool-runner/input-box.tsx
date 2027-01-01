import { joinInputs, splitInputs } from "@helperutils/core";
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

/** Several boxes. Boxes of text share a row when there is room. */
export function InputBoxes({
  id,
  fields,
  value,
  onChange,
}: InputProps & { fields: readonly ToolField[] }) {
  const texts = splitInputs(value, fields.length);
  return (
    <div className={styles.boxes}>
      {fields.map(({ label, kind }, index) => (
        <div key={label} data-kind={kind}>
          <label htmlFor={`${id}-${index}`}>{label}</label>
          <InputBox
            id={`${id}-${index}`}
            kind={kind}
            value={texts[index] ?? ""}
            onChange={(text) => onChange(joinInputs(texts.with(index, text)))}
          />
        </div>
      ))}
    </div>
  );
}

import type { ToolOption } from "@helperutils/core";
import styles from "./tool-runner.module.css";

/** More choices than this go in a menu, because a row of buttons would be too long. */
const MOST_BUTTONS = 4;

export function OptionControl({
  option: { label, choices },
  value,
  onChange,
}: {
  option: ToolOption;
  value: string;
  onChange: (value: string) => void;
}) {
  if (choices.length > MOST_BUTTONS) {
    return (
      <label className={styles.menu}>
        <span>{label}</span>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {choices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div role="group" aria-label={label} className={styles.options}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          className={styles.choice}
          aria-pressed={value === choice.value}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}

import { Icon } from "@/components/Icon";
import s from "./screens.module.css";

export function Avatar({ initial, bg, size = 56, font = 21 }: { initial: string; bg: string; size?: number; font?: number }) {
  return (
    <div className={s.avatar} style={{ width: size, height: size, background: bg, fontSize: font }} aria-hidden="true">
      {initial}
    </div>
  );
}

export function Stars({ value, max = 5, size = 15 }: { value: number; max?: number; size?: number }) {
  return (
    <span className={s.row} style={{ gap: 2 }} aria-label={`${value} من ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Icon
          key={i}
          name="star"
          size={size}
          filled={i < value}
          style={{ color: i < value ? "var(--gold)" : "#B9D6E6" }}
        />
      ))}
    </span>
  );
}

export function Toggle({
  on,
  label,
  hint,
  onChange,
}: {
  on: boolean;
  label: string;
  hint: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className={s.toggleRow}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={`${s.toggle} ${on ? s.toggleOn : ""}`.trim()}
        onClick={() => onChange(!on)}
      >
        <span className={s.toggleKnob} />
      </button>
      <div className={s.toggleText}>
        <b>{label}</b>
        <span className={s.boxSub}>{hint}</span>
      </div>
    </div>
  );
}

export function badgeFor(matchScore: number, reviewing: boolean): { text: string; className: string } {
  if (reviewing) return { text: "قيد المراجعة", className: s.chipAmber ?? "" };
  if (matchScore >= 95) return { text: "مناسب جدًا", className: s.chipM ?? "" };
  return { text: "مرشح مميز", className: s.chipL ?? "" };
}

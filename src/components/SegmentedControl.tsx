/**
 * SegmentedControl — Design System §04 (owner: Galiah). 2–4 options.
 * Used for the language toggle, calendar type and workspace language.
 */
export function SegmentedControl<T extends string>({ options, value, onChange, label, block }: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  block?: boolean;
}) {
  return (
    <div className={`seg ${block ? "block" : ""}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="label" onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

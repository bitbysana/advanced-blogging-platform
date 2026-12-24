import "./Chips.scss";

interface Chip {
  value: string;
  label: string;
}

interface ChipsProps {
  label: string;
  value: string;
  chips: Chip[];
  onChange: (value: string) => void;
}

export default function Chips({ label, value, chips, onChange }: ChipsProps) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {chips.map((chip) => (
        <button
          key={chip.value}
          type="button"
          className="chip"
          aria-pressed={chip.value === value}
          onClick={() => onChange(chip.value)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}

import { cn } from "tailwind-variants";

interface TimeColumnsProps {
  hour: number | null;
  minute: number | null;
  /** Distance between the minutes listed. */
  minuteStep: number;
  onChange: (time: { hour: number; minute: number }) => void;
}

const HOURS = Array.from({ length: 24 }, (_, index) => index);

function Column({
  values,
  selected,
  onPick,
  label,
}: {
  values: number[];
  selected: number | null;
  onPick: (value: number) => void;
  label: string;
}) {
  return (
    <ul
      aria-label={label}
      className="flex max-h-60 flex-col gap-0.5 overflow-y-auto pr-1"
    >
      {values.map((value) => (
        <li key={value}>
          <button
            type="button"
            aria-pressed={value === selected}
            onClick={() => onPick(value)}
            className={cn(
              "hover:bg-accent w-11 rounded-md py-1.5 text-center font-mono text-sm tabular-nums transition-colors",
              value === selected &&
                "bg-primary text-primary-foreground hover:bg-primary font-semibold",
            )}
          >
            {String(value).padStart(2, "0")}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Two scrollable lists, hours and minutes. */
export function TimeColumns({
  hour,
  minute,
  minuteStep,
  onChange,
}: TimeColumnsProps) {
  const minutes = Array.from(
    { length: Math.ceil(60 / minuteStep) },
    (_, index) => index * minuteStep,
  );

  return (
    <div className="flex gap-1">
      <Column
        values={HOURS}
        selected={hour}
        label="Hours"
        onPick={(next) => onChange({ hour: next, minute: minute ?? 0 })}
      />
      <Column
        values={minutes}
        selected={minute}
        label="Minutes"
        onPick={(next) => onChange({ hour: hour ?? 0, minute: next })}
      />
    </div>
  );
}

import { CalendarIcon, ClockIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { enUS, ptBR } from "react-day-picker/locale";
import { cn } from "tailwind-variants";

import { Button } from "../button";
import { Calendar } from "../calendar";
import { Popover } from "../popover";
import { TimeColumns } from "./components/time-columns";
import {
  type DatePickerMode,
  displayDateValue,
  formatDateValue,
  parseDateValue,
} from "./utils/date-value";

export type { DatePickerMode } from "./utils/date-value";

const TEXTS = {
  "pt-BR": {
    date: "Escolha a data",
    datetime: "Escolha data e hora",
    time: "Escolha a hora",
    today: "Hoje",
    clear: "Limpar",
    calendar: ptBR,
  },
  en: {
    date: "Pick a date",
    datetime: "Pick date and time",
    time: "Pick a time",
    today: "Today",
    clear: "Clear",
    calendar: enUS,
  },
} as const;

/** Props of the {@link DatePicker}. */
export interface DatePickerProps {
  /**
   * What the user picks: a day (`YYYY-MM-DD`), a day and a time (`YYYY-MM-DDTHH:mm`, local time, no time zone) or only a time (`HH:mm`).
   * @defaultValue "date"
   */
  mode?: DatePickerMode;
  /** The stored value, in the format of the `mode`. `null` or empty: nothing picked. */
  value: string | null | undefined;
  /** Called with the new value in the format of the `mode`, or `null` when it is cleared. */
  onChange: (value: string | null) => void;
  /** Earliest day that can be picked, as `YYYY-MM-DD`. */
  min?: string;
  /** Latest day that can be picked, as `YYYY-MM-DD`. */
  max?: string;
  /**
   * Distance between the minutes listed, in the modes with a time.
   * @defaultValue 5
   */
  minuteStep?: number;
  /**
   * Language of the texts and of the month and weekday names.
   * @defaultValue "pt-BR"
   */
  locale?: keyof typeof TEXTS;
  /** Text shown while nothing is picked. The default depends on the `mode` and the `locale`. */
  placeholder?: string;
  /**
   * Shows a button that clears the value.
   * @defaultValue false
   */
  clearable?: boolean;
  disabled?: boolean;
  /** Id of the button, so a label can point at it. */
  id?: string;
  /** Classes of the button that opens the picker. */
  className?: string;
  onBlur?: () => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/**
 * A date, date and time, or time input with a calendar popup, the same in every browser. It stores plain strings (see `mode`), so the value goes to the form and to the API as it is.
 *
 * @param props - See {@link DatePickerProps}.
 * @example
 * <DatePicker mode="datetime" value={value} onChange={setValue} min="2026-01-01" clearable />
 */
export function DatePicker({
  mode = "date",
  value,
  onChange,
  min,
  max,
  minuteStep = 5,
  locale = "pt-BR",
  placeholder,
  clearable = false,
  disabled,
  id,
  className,
  onBlur,
  ...aria
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const texts = TEXTS[locale];
  const parts = parseDateValue(value, mode);
  const display = displayDateValue(value, mode, locale);
  const hasTime = mode !== "date";
  const Icon = mode === "time" ? ClockIcon : CalendarIcon;
  const minDate = parseDateValue(min, "date").date ?? undefined;
  const maxDate = parseDateValue(max, "date").date ?? undefined;

  function pickDay(date: Date | undefined) {
    if (!date) {
      return;
    }

    onChange(formatDateValue({ ...parts, date }, mode));

    if (mode === "date") {
      setIsOpen(false);
    }
  }

  function pickTime(time: { hour: number; minute: number }) {
    onChange(
      formatDateValue(
        {
          ...parts,
          date: parts.date ?? (mode === "time" ? null : new Date()),
          ...time,
        },
        mode,
      ),
    );
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (!open) {
          onBlur?.();
        }
      }}
    >
      <div className="relative w-full">
        <Popover.trigger
          disabled={disabled}
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              className={cn(
                "w-full justify-start gap-2 font-normal",
                !display && "text-muted-foreground",
                clearable && !!display && "pr-9",
                className,
              )}
              {...aria}
            />
          }
        >
          <Icon className="text-muted-foreground size-4 shrink-0" />
          <span className="truncate">
            {display || placeholder || texts[mode]}
          </span>
        </Popover.trigger>
        {clearable && display && !disabled ? (
          <button
            type="button"
            aria-label={texts.clear}
            onClick={() => onChange(null)}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5"
          >
            <XIcon className="size-4" />
          </button>
        ) : null}
      </div>
      <Popover.content align="start" className="w-auto p-0">
        <div className="flex">
          {mode === "time" ? null : (
            <div className="flex flex-col">
              <Calendar
                mode="single"
                locale={texts.calendar}
                selected={parts.date ?? undefined}
                defaultMonth={parts.date ?? undefined}
                onSelect={pickDay}
                disabled={[
                  ...(minDate ? [{ before: minDate }] : []),
                  ...(maxDate ? [{ after: maxDate }] : []),
                ]}
              />
              <div className="border-border flex justify-between border-t px-3 py-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => pickDay(new Date())}
                >
                  {texts.today}
                </Button>
              </div>
            </div>
          )}
          {hasTime ? (
            <div
              className={cn(
                "p-3",
                mode === "datetime" && "border-border border-l",
              )}
            >
              <TimeColumns
                hour={parts.hour}
                minute={parts.minute}
                minuteStep={minuteStep}
                onChange={pickTime}
              />
            </div>
          ) : null}
        </div>
      </Popover.content>
    </Popover>
  );
}

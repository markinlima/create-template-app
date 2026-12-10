/** What the picker lets the user choose: a day, a day and a time, or only a time. */
export type DatePickerMode = "date" | "datetime" | "time";

const pad = (value: number) => String(value).padStart(2, "0");

/** The parts of a stored value. Each is `null` when the value does not have it. */
export interface DateValueParts {
  date: Date | null;
  hour: number | null;
  minute: number | null;
}

/**
 * Splits a stored value: `YYYY-MM-DD` (date), `YYYY-MM-DDTHH:mm` (datetime) or `HH:mm` (time).
 * A value that does not match the mode is read as empty.
 */
export function parseDateValue(
  value: string | null | undefined,
  mode: DatePickerMode,
): DateValueParts {
  const empty = { date: null, hour: null, minute: null };

  if (!value) {
    return empty;
  }

  const match =
    mode === "time"
      ? /^(\d{2}):(\d{2})$/.exec(value)
      : /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);

  if (!match) {
    return empty;
  }

  if (mode === "time") {
    return { date: null, hour: Number(match[1]), minute: Number(match[2]) };
  }

  return {
    // NOTE: local midnight, so the day never shifts with the time zone
    date: new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
    hour: match[4] === undefined ? null : Number(match[4]),
    minute: match[5] === undefined ? null : Number(match[5]),
  };
}

/** Builds the stored value from its parts, or `null` while a part the mode needs is missing. */
export function formatDateValue(
  { date, hour, minute }: DateValueParts,
  mode: DatePickerMode,
) {
  if (mode === "time") {
    return hour === null || minute === null
      ? null
      : `${pad(hour)}:${pad(minute)}`;
  }

  if (!date) {
    return null;
  }

  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  if (mode === "date") {
    return day;
  }

  return `${day}T${pad(hour ?? 0)}:${pad(minute ?? 0)}`;
}

/** The text shown on the button for a stored value, in the given locale. Empty when there is no value. */
export function displayDateValue(
  value: string | null | undefined,
  mode: DatePickerMode,
  locale: string,
) {
  const { date, hour, minute } = parseDateValue(value, mode);
  const time =
    hour === null || minute === null ? "" : `${pad(hour)}:${pad(minute)}`;

  if (mode === "time") {
    return time;
  }

  if (!date) {
    return "";
  }

  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
    date,
  );

  return mode === "datetime" ? `${day} · ${time || "00:00"}` : day;
}

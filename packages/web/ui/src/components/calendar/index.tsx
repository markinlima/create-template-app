import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "tailwind-variants";

/** Props of the {@link Calendar}: those of `react-day-picker`. */
export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/**
 * A month calendar with the styles of the lib, built on `react-day-picker`. It looks the same in every browser, unlike the native date input.
 *
 * @param props - See {@link CalendarProps}. `mode`, `selected` and `onSelect` pick the dates.
 * @defaultValue showOutsideDays true
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        root: "w-fit",
        months: "relative flex flex-col gap-4",
        month: "flex flex-col gap-3",
        month_caption: "flex h-8 items-center justify-center px-8",
        caption_label: "text-sm font-medium first-letter:uppercase",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous:
          "text-muted-foreground hover:bg-accent hover:text-foreground inline-flex size-8 items-center justify-center rounded-md transition-colors disabled:opacity-40",
        button_next:
          "text-muted-foreground hover:bg-accent hover:text-foreground inline-flex size-8 items-center justify-center rounded-md transition-colors disabled:opacity-40",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday:
          "text-muted-foreground w-9 text-center text-[0.7rem] font-medium uppercase",
        week: "mt-1 flex w-full",
        day: "relative size-9 p-0 text-center text-sm",
        day_button:
          "hover:bg-accent focus-visible:ring-ring/50 inline-flex size-9 items-center justify-center rounded-md font-mono tabular-nums transition-colors outline-none focus-visible:ring-2",
        selected:
          "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:font-semibold",
        today: "[&>button]:border-primary/60 [&>button]:border",
        outside: "text-muted-foreground/40",
        disabled: "pointer-events-none opacity-30",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName }) =>
          orientation === "left" ? (
            <ChevronLeftIcon className={cn("size-4", chevronClassName)} />
          ) : (
            <ChevronRightIcon className={cn("size-4", chevronClassName)} />
          ),
      }}
      {...props}
    />
  );
}

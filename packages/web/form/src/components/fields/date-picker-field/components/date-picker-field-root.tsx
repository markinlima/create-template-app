import { DatePicker, type DatePickerProps } from "@web/ui/date-picker";

import { useFieldContext } from "../../../../contexts/app-form-context";
import { useFieldAria } from "../../../../hooks/use-field-aria";

/** Props of the date picker field: those of the {@link DatePicker}, except the ones the field controls. */
export type DatePickerFieldProps = Omit<
  DatePickerProps,
  "value" | "onChange" | "onBlur" | "id" | "aria-invalid" | "aria-describedby"
>;

/**
 * A date, date and time, or time input with a calendar popup, bound to the field. The field holds a plain string:
 * `YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` or `HH:mm`, depending on `mode`.
 *
 * @param props - See {@link DatePickerFieldProps}.
 * @example
 * <form.AppField name="dueDate">{(field) => <field.DatePickerField mode="date" min="2026-01-01" />}</form.AppField>
 */
export function DatePickerFieldRoot(props: DatePickerFieldProps) {
  const field = useFieldContext<string | null>();
  const { id, invalidProps } = useFieldAria();

  return (
    <DatePicker
      {...props}
      id={id}
      value={field.state.value}
      onChange={(value) => field.handleChange(value ?? "")}
      onBlur={field.handleBlur}
      {...invalidProps}
    />
  );
}

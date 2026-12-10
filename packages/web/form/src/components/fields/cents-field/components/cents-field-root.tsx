import type { ComponentProps, KeyboardEvent } from "react";

import { beautifyCents } from "@web/shared/utils";
import { Input } from "@web/ui/input";

import { useFieldContext } from "../../../../contexts/app-form-context";
import { useFieldAria } from "../../../../hooks/use-field-aria";
import type { FieldControlOwnedProps } from "../../../../types/field-control-props";
import { digitsToCents } from "../utils/digits-to-cents";

/** Props of the CentsField: those of cents (an integer) as a currency input, except the ones the field controls. */
export type CentsFieldProps = Omit<
  ComponentProps<typeof Input>,
  FieldControlOwnedProps | "type" | "onKeyDown" | "inputMode"
> & {
  /**
   * Lowest value, in cents. Typing and the arrow keys never go below it.
   * @defaultValue 0
   */
  min?: number;
  /** Highest value, in cents. Typing and the arrow keys never go above it. */
  max?: number;
  /**
   * How much the arrow keys move the value, in cents.
   * @defaultValue 100
   */
  step?: number;
};

/**
 * An amount in cents, written like on a bank terminal: the input always shows the formatted value (`1999` → `R$ 19,99`) and each digit
 * typed enters from the right, so there is no separate preview and nothing to type but digits.
 *
 * @param props - See {@link CentsFieldProps}.
 */
export function CentsFieldRoot({
  min = 0,
  max,
  step = 100,
  placeholder = beautifyCents(0),
  ...props
}: CentsFieldProps) {
  const field = useFieldContext<number | null>();
  const { id, invalidProps } = useFieldAria();
  const value = field.state.value;

  function clamp(cents: number) {
    const atLeastMin = Math.max(cents, min);

    return max === undefined ? atLeastMin : Math.min(atLeastMin, max);
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }

    event.preventDefault();
    field.handleChange(
      clamp((value || 0) + (event.key === "ArrowUp" ? step : -step)),
    );
  }

  return (
    <Input
      {...props}
      id={id}
      name={field.name}
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      onBlur={field.handleBlur}
      onChange={(event) =>
        field.handleChange(clamp(digitsToCents(event.target.value)))
      }
      onKeyDown={handleKey}
      type="text"
      value={value ? beautifyCents(value) : ""}
      {...invalidProps}
    />
  );
}

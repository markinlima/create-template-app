import { MinusIcon, PlusIcon } from "lucide-react";
import type {
  ComponentProps,
  KeyboardEvent,
  ReactNode,
  WheelEvent,
} from "react";
import { cn } from "tailwind-variants";

import { Button } from "@web/ui/button";
import { Input } from "@web/ui/input";

import { useFieldContext } from "../../../../contexts/app-form-context";
import { useFieldAria } from "../../../../hooks/use-field-aria";
import type { FieldControlOwnedProps } from "../../../../types/field-control-props";
import { stepNumber } from "../utils/step-number";

/** Props of the NumberField: those of a numeric input, except the ones the field controls. */
export type NumberFieldProps = Omit<
  ComponentProps<typeof Input>,
  FieldControlOwnedProps | "type" | "onKeyDown" | "onWheel"
> & {
  /**
   * Lowest value. Typing, the arrow keys, the wheel and the buttons never go below it.
   * @defaultValue 0
   */
  min?: number;
  /**
   * Highest value. The HTML `max` attribute gets it, and the plus button stops at it. Typing is not clamped to it.
   */
  max?: number;
  /**
   * How much the arrow keys, the wheel and the buttons move the value.
   * @defaultValue 1
   */
  step?: number;
  /**
   * Shows a minus and a plus button around the value, each one moving it by `step`.
   * @defaultValue false
   */
  stepper?: boolean;
  /** Text shown after the value inside the box of the stepper, e.g. a unit like `MB`. Only with `stepper`. */
  suffix?: ReactNode;
};

/**
 * A numeric input. The arrow keys and the wheel step the value by `step` (1 by default), and the value never goes below `min`.
 * With `stepper`, the minus and plus buttons step it the same way, inside a box with an optional `suffix`.
 *
 * @param props - See {@link NumberFieldProps}.
 */
export function NumberFieldRoot({
  min = 0,
  max,
  step = 1,
  stepper = false,
  suffix,
  ...props
}: NumberFieldProps) {
  const field = useFieldContext<number | null>();
  const { id, invalidProps } = useFieldAria();

  const currentValue = field.state.value ?? 0;
  const canGoDown = currentValue > min;
  const canGoUp = max === undefined || currentValue < max;

  function handleChange(inputValue: string) {
    let value: number = Number(inputValue);

    if (Number.isNaN(value)) {
      value = 0;
    }

    if (value < min) {
      value = min;
    }

    field.handleChange(value);
  }

  function move(direction: 1 | -1) {
    field.handleChange(
      stepNumber({ current: currentValue, direction, step, min }),
    );
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault();

    if (event.deltaY < 0) {
      move(1);
    } else if (event.deltaY > 0) {
      move(-1);
    }
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === "ArrowUp") {
      move(1);
    } else if (event.key === "ArrowDown") {
      move(-1);
    }
  }

  const input = (
    <Input
      min={min}
      max={max}
      {...props}
      id={id}
      name={field.name}
      onBlur={field.handleBlur}
      onChange={(e) => handleChange(e.target.value)}
      onKeyDown={handleKey}
      onWheel={handleWheel}
      type="text"
      value={field.state.value?.toString() || ""}
      {...invalidProps}
    />
  );

  if (!stepper) {
    return input;
  }

  return (
    <div className="flex items-center gap-4">
      <Button
        raised
        variant="primary"
        size="icon"
        type="button"
        aria-label="Diminuir"
        disabled={!canGoDown}
        onClick={() => move(-1)}
      >
        <MinusIcon className="h-4 w-4" />
      </Button>

      <div
        className={cn(
          "bg-background flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 shadow-xs",
        )}
      >
        {input}
        {!!suffix && (
          <span className="text-muted-foreground text-xs font-bold tracking-wider uppercase">
            {suffix}
          </span>
        )}
      </div>

      <Button
        raised
        variant="primary"
        size="icon"
        type="button"
        aria-label="Aumentar"
        disabled={!canGoUp}
        onClick={() => move(1)}
      >
        <PlusIcon className="h-4 w-4" />
      </Button>
    </div>
  );
}

export interface StepNumberOptions {
  /** The value before the step. */
  current: number;
  /** `1` to go up, `-1` to go down. */
  direction: 1 | -1;
  /** How much one step moves the value. */
  step: number;
  /** The value never goes below it. */
  min: number;
}

/**
 * The value after one step of a number field (arrow key or wheel), never below the minimum.
 *
 * @param options - See {@link StepNumberOptions}.
 * @returns The new value.
 */
export function stepNumber({
  current,
  direction,
  step,
  min,
}: StepNumberOptions) {
  return Math.max(min, current + direction * step);
}

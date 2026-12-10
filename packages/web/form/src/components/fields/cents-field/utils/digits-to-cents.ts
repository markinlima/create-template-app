/** The most digits an amount keeps: 12 digits are R$ 9.999.999.999,99, far from the limit of a safe integer. */
const MAX_DIGITS = 12;

/**
 * Reads the digits of a typed text as an amount in cents, the way a bank terminal does: `"R$ 19,99"` and `"1999"` are both `1999`,
 * and deleting the last character drops the last digit.
 *
 * @param text - What is in the input: anything, only its digits count.
 * @returns The amount in cents; `0` when the text has no digits.
 */
export function digitsToCents(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, MAX_DIGITS);

  return digits === "" ? 0 : Number(digits);
}

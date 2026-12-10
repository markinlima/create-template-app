/** Turns a date into the value of an `<input type="datetime-local">` (`2030-01-31T14:30`, in the browser's time zone), optionally moved by `offsetInHours`. */
export function toLocalInputValue(date: Date, offsetInHours = 0) {
	const shifted = new Date(date.getTime() + offsetInHours * 60 * 60 * 1000);
	const local = new Date(shifted.getTime() - shifted.getTimezoneOffset() * 60 * 1000);

	return local.toISOString().slice(0, 16);
}

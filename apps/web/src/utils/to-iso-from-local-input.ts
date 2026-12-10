/** Turns the value of an `<input type="datetime-local">` (`2030-01-31T14:30`, in the browser's time zone) into an ISO date. An empty or invalid value is `undefined`. */
export function toIsoFromLocalInput(value: string) {
	const date = new Date(value);

	return value && !Number.isNaN(date.getTime()) ? date.toISOString() : undefined;
}

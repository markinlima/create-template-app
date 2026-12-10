import { useEffect, useState } from "react";

/** A value that follows `value` only after it stops changing for `delayInMs`, so typing does not fire a request for each key. */
export function useDebouncedValue<T>(value: T, delayInMs = 300) {
	const [debounced, setDebounced] = useState(value);

	useEffect(() => {
		const timeout = setTimeout(() => setDebounced(value), delayInMs);

		return () => clearTimeout(timeout);
	}, [value, delayInMs]);

	return debounced;
}

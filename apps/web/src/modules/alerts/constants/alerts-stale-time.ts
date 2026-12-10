/** Time, in ms, the alerts are read again after. The API caches them for seconds, so a longer wait here only delays a new notice for a user who keeps the app open. @defaultValue 300000 */
export const ALERTS_STALE_TIME_IN_MS = 5 * 60_000;

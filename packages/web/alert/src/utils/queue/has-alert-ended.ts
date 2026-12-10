import type { AlertItem } from "../../types/alert-item";
import type { AlertContentBase } from "../../types/content/alert-content";

/** Whether the alert has an `endsAt` that is not after `now`. An alert with no end, or one that is not a valid date, has not ended. */
export function hasAlertEnded(alert: AlertItem<AlertContentBase>, now: Date) {
  const endsAt = alert.endsAt ? Date.parse(alert.endsAt) : Number.NaN;

  return !Number.isNaN(endsAt) && endsAt <= now.getTime();
}

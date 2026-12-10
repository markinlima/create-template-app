import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/pt-br";

dayjs.extend(relativeTime);
dayjs.extend(localizedFormat);
dayjs.locale("pt-br");

/** `dayjs` with the `relativeTime` and `localizedFormat` plugins and the `pt-br` locale already set. */
export { dayjs };

import { isAxiosError } from "axios";

import { toast } from "@web/toast";

import { m } from "@/gen/i18n/paraglide/messages";

const NON_TOAST_ERROR_STATUSES = [401, 403, 404, 422];

export function toastErrorHandler(error: Error) {
	if (!isAxiosError(error)) {
		return;
	}

	const errorMessage = error.response?.data.message ?? m.common_unexpected_error();
	const status = error.response?.status ?? 500;

	if (NON_TOAST_ERROR_STATUSES.includes(status)) {
		return;
	}

	const title = m.common_error_status({ status });

	toast.error({ title, description: errorMessage });
}

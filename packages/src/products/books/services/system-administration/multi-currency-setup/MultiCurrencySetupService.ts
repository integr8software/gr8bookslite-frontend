import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { MultiCurrencyFetchedRate } from "@gr8books/frontend/products/books/types/system-administration/multi-currency-setup/MultiCurrencySetupTypes";

export async function FetchMultiCurrencyRates(baseCurrencyCode: string) {
	const response = await ApiClient.get<MultiCurrencyFetchedRate[]>(
		"/api/exchange-rates",
		{
			baseURL: "",
			headers: { "Cache-Control": "no-store" },
			params: { base: baseCurrencyCode },
		},
	);

	return response.data;
}

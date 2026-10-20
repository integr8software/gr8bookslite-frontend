import { ApiClient } from "@/app/src/shared/services/api/ApiClient";
import type { MultiCurrencyFetchedRate } from "@/app/src/products/books/types/system-administration/multi-currency-setup/MultiCurrencySetupTypes";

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

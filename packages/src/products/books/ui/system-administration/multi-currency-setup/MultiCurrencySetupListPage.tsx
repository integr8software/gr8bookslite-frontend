"use client";

import { Settings } from "lucide-react";
import { DefaultWantedCurrencyCode } from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { useMultiCurrencySetupListPage } from "@gr8books/frontend/products/books/hooks/system-administration/multi-currency-setup/useMultiCurrencySetupListPage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
	ModuleTableFilterSelect,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { MultiCurrencySetupTable } from "@gr8books/frontend/products/books/ui/system-administration/multi-currency-setup/MultiCurrencySetupTable";

export function MultiCurrencySetupListPage() {
	const page = useMultiCurrencySetupListPage();

	function handleBaseCurrencyChange(value: string) {
		page.setPreferredBaseCurrencyCode(value);

		const nextWantedCode =
			page.enabledCurrencies.find((currency) => currency.code !== value)
				?.code ?? DefaultWantedCurrencyCode;

		page.setWantedCurrencyCode(nextWantedCode);
	}

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Multi-Currency Setup"
				description="Manage currencies and daily BSP reference exchange rates from one screen."
				eyebrow={
					<>
						<Settings className="h-3.5 w-3.5" aria-hidden="true" />
						Administrative settings
					</>
				}
			/>

			<MultiCurrencySetupTable
				isLoading={page.isLoading}
				lastSyncedAt={page.lastSyncedAt}
				records={page.filteredRecords}
				toolbar={
					<ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,2fr)_minmax(13rem,1fr)]">
						<ModuleTableSearch
							label="Search currencies"
							value={page.query}
							onChange={page.setQuery}
							placeholder="Search by currency, rate, or symbol"
						/>
						<ModuleTableFilterSelect
							label="Base Currency"
							value={page.preferredBaseCurrencyCode}
							options={page.enabledCurrencies.map((currency) => ({
								label: `${currency.code} - ${currency.name}`,
								value: currency.code,
							}))}
							onChange={handleBaseCurrencyChange}
						/>
					</ModuleTableToolbar>
				}
			/>
		</section>
	);
}

import { useMemo } from "react";
import type { ServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import { createServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceSetupData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useServiceInvoiceServices } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

/** Chart accounts for the Service Invoice journal, resolved from master data for the given customer. */
export function useServiceInvoiceAccountContext(partyCode: string): ServiceInvoiceAccountContext {
	const postingAccountsQuery = usePostingAccountLookup();
	const outputVatAccountGroups = useTaxDefaultAccountOptionGroups("output-sales");
	const partyRecords = usePartiesStore((state) => state.records);
	const services = useServiceInvoiceServices();

	return useMemo(
		() =>
			createServiceInvoiceAccountContext({
				outputVatOptions: outputVatAccountGroups.data?.flatMap((group) => group.options) ?? [],
				party: partyRecords.find((party) => party.partyCodeNo === partyCode),
				postingAccounts: postingAccountsQuery.data ?? [],
				services,
			}),
		[outputVatAccountGroups.data, partyCode, partyRecords, postingAccountsQuery.data, services],
	);
}

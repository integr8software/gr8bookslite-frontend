import { useMemo } from "react";
import {
	findPostingAccountByTitle,
	findTaxDefaultAccount,
	resolveSalesInvoiceReceivableAccount,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import type { ServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useServiceInvoiceServices } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

/** Chart accounts for the Service Invoice journal, resolved from master data for the given customer. */
export function useServiceInvoiceAccountContext(partyCode: string): ServiceInvoiceAccountContext {
	const postingAccountsQuery = usePostingAccountLookup();
	const outputVatAccountGroups = useTaxDefaultAccountOptionGroups("output-sales");
	const partyRecords = usePartyManagementStore((state) => state.records);
	const services = useServiceInvoiceServices();

	return useMemo(() => {
		const postingAccounts = postingAccountsQuery.data ?? [];
		const revenueByService = new Map(
			services
				.filter((service) => service.revenueAccountCode)
				.map((service) => [
					service.serviceName.trim().toLowerCase(),
					{ accountCode: service.revenueAccountCode, accountTitle: service.revenueAccountTitle || service.revenueAccountCode },
				]),
		);
		const defaultRevenue = findPostingAccountByTitle(postingAccounts, "Service Revenue");

		return {
			accountsReceivable: resolveSalesInvoiceReceivableAccount(
				partyRecords.find((party) => party.partyCodeNo === partyCode)?.defaultReceivableAccount,
				postingAccounts,
			),
			outputVat:
				findTaxDefaultAccount(outputVatAccountGroups.data?.flatMap((group) => group.options) ?? []) ??
				findPostingAccountByTitle(postingAccounts, "Output VAT"),
			salesDiscount:
				findPostingAccountByTitle(postingAccounts, "Sales Discount - Trade") ??
				findPostingAccountByTitle(postingAccounts, "Sales Discount"),
			revenueAccountFor: (line) => revenueByService.get(line.description.trim().toLowerCase()) ?? defaultRevenue,
		};
	}, [outputVatAccountGroups.data, partyCode, partyRecords, postingAccountsQuery.data, services]);
}

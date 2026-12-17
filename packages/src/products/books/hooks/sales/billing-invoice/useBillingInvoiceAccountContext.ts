import { useMemo } from "react";
import {
	findTaxDefaultAccount,
	resolveSalesInvoiceReceivableAccount,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import type { BillingInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useServiceInvoiceServices } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

/**
 * Chart accounts for the Billing Invoice journal, resolved from master data for the given customer:
 * the customer's default receivable, the Tax Maintenance output VAT, Sales Discount, and the Services
 * Maintenance revenue account of a line whose description names a service (else Service Revenue).
 */
export function useBillingInvoiceAccountContext(partyCode: string): BillingInvoiceAccountContext {
	const postingAccountsQuery = usePostingAccountLookup();
	const outputVatAccountGroups = useTaxDefaultAccountOptionGroups("output-sales");
	const partyRecords = usePartiesStore((state) => state.records);
	const services = useServiceInvoiceServices();

	return useMemo(() => {
		const postingAccounts = postingAccountsQuery.data ?? [];
		const revenueByService = new Map(
			// Purchase services have no revenue account; only sales services post revenue.
			services.flatMap((service) =>
				service.revenueAccountCode
					? [
							[
								service.serviceName.trim().toLowerCase(),
								{ accountCode: service.revenueAccountCode, accountTitle: service.revenueAccountTitle || service.revenueAccountCode },
							] as const,
						]
					: [],
			),
		);

		return {
			accountsReceivable: resolveSalesInvoiceReceivableAccount(
				partyRecords.find((party) => party.partyCodeNo === partyCode)?.defaultReceivableAccount,
				postingAccounts,
			),
			outputVat:
				findTaxDefaultAccount(outputVatAccountGroups.data?.flatMap((group) => group.options) ?? []),
			// No title guesses: unconfigured accounts are left for the user to pick.
			salesDiscount: undefined,
			revenueAccountFor: (line) => revenueByService.get(line.description.trim().toLowerCase()),
		};
	}, [outputVatAccountGroups.data, partyCode, partyRecords, postingAccountsQuery.data, services]);
}

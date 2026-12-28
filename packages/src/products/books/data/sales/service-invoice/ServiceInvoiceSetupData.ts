import {
	findTaxDefaultAccount,
	resolveSalesInvoiceReceivableAccount,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import type { ServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";

type ServiceInvoiceRevenueService = {
	revenueAccountCode?: string | null;
	revenueAccountTitle?: string | null;
	serviceName: string;
};

/** Journal accounts for a customer, from master data. Shared by the form and the list upload. */
export function createServiceInvoiceAccountContext({
	outputVatOptions,
	party,
	postingAccounts,
	services,
}: {
	outputVatOptions: TaxDefaultAccountOption[];
	party?: Pick<PartyInformationRecord, "defaultReceivableAccount">;
	postingAccounts: Parameters<typeof resolveSalesInvoiceReceivableAccount>[1];
	services: ServiceInvoiceRevenueService[];
}): ServiceInvoiceAccountContext {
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
		accountsReceivable: resolveSalesInvoiceReceivableAccount(party?.defaultReceivableAccount, postingAccounts),
		outputVat: findTaxDefaultAccount(outputVatOptions),
		// No title guesses: unconfigured accounts are left for the user to pick.
		salesDiscount: undefined,
		revenueAccountFor: (line) => revenueByService.get(line.description.trim().toLowerCase()),
	};
}

export type ServiceInvoicePartyEwt = {
	/** The customer has a Default Sales CWT, but its rate is still loading or is no longer active. */
	isUnavailable: boolean;
	/** False while the customer record is unknown; saved line amounts are then left as they are. */
	isResolved: boolean;
	/** Default Sales CWT rate of the customer, in percent. Undefined when the customer has none. */
	rate?: number;
};

/** Withholding tax rate maintained on the customer. Shared by the form and the list upload. */
export function resolveServiceInvoicePartyEwt(
	party: Pick<PartyInformationRecord, "defaultSalesCwtTaxSourceKey">,
	cwtOptions: TaxDefaultAccountOption[],
): ServiceInvoicePartyEwt {
	if (!party.defaultSalesCwtTaxSourceKey) return { isResolved: true, isUnavailable: false };

	const tax = cwtOptions.find((option) => option.sourceKey === party.defaultSalesCwtTaxSourceKey && option.status === "ACTIVE");
	const rate = Number(tax?.taxRate?.trim().replace(/%$/, ""));
	return tax && Number.isFinite(rate) && rate >= 0
		? { isResolved: true, isUnavailable: false, rate }
		: { isResolved: false, isUnavailable: true };
}

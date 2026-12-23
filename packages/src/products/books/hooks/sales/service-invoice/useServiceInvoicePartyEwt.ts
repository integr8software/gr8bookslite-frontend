import { useMemo } from "react";
import { resolveServiceInvoicePartyEwt, type ServiceInvoicePartyEwt } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceSetupData";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

/** Withholding tax rate maintained on the customer (Parties > Tax Information > Default Sales CWT). */
export function useServiceInvoicePartyEwt(partyCode: string): ServiceInvoicePartyEwt {
	const cwtTaxGroups = useTaxDefaultAccountOptionGroups("sales-cwt");
	const partyRecords = usePartiesStore((state) => state.records);
	const isLoadingParties = usePartiesStore((state) => state.isLoading);

	return useMemo(() => {
		if (!partyCode) return { isResolved: true, isUnavailable: false };
		const party = partyRecords.find((record) => record.partyCodeNo === partyCode);
		if (!party) return { isResolved: false, isUnavailable: isLoadingParties };
		return resolveServiceInvoicePartyEwt(party, cwtTaxGroups.data?.flatMap((group) => group.options) ?? []);
	}, [cwtTaxGroups.data, isLoadingParties, partyCode, partyRecords]);
}

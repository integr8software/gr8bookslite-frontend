import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	createServiceInvoiceUploadDrafts,
	saveServiceInvoiceUploadDrafts,
	ServiceInvoiceUploadFields,
	type ServiceInvoiceUploadResult,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import { createServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceSetupData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useServiceInvoiceImportSource } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceImportSource";
import { useServiceInvoiceServicesState } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import { fetchTermOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsApi";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterQueryKeys";
import { createServiceInvoice, fetchServiceInvoiceNumberSuggestion } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceApi";
import { ServiceInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceQueryKeys";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { getApiErrorMessage, isUnknownApiOutcome } from "@gr8books/frontend/shared/utils/error.util";

/** List upload: turns one spreadsheet into several draft Service Invoices. */
export function useServiceInvoiceUpload() {
	const queryClient = useQueryClient();
	const branchUnitId = useAppStore((state) => state.activeBranchId);
	const companyId = useAppStore((state) => state.activeCompanyId);
	const source = useServiceInvoiceImportSource(ServiceInvoiceUploadFields);
	const [results, setResults] = useState<Record<string, ServiceInvoiceUploadResult>>({});
	const [isSaving, setIsSaving] = useState(false);

	const parties = usePartiesStore((state) => state.records);
	const areSetupPartiesLoading = usePartiesStore((state) => state.isLoading);
	const servicesState = useServiceInvoiceServicesState();
	const postingAccountsQuery = usePostingAccountLookup();
	const outputVatQuery = useTaxDefaultAccountOptionGroups("output-sales");
	const cwtQuery = useTaxDefaultAccountOptionGroups("sales-cwt");
	const termsQuery = useQuery({ queryFn: () => fetchTermOptions(), queryKey: PaymentTermsQueryKeys.options(), retry: false, staleTime: 5 * 60 * 1000 });
	const centersQuery = useQuery({ queryFn: fetchResponsibilityCenters, queryKey: ResponsibilityCenterQueryKeys.centers(), retry: false, staleTime: 5 * 60 * 1000 });
	const numberQuery = useQuery({
		enabled: companyId !== null && branchUnitId !== null,
		queryFn: () => fetchServiceInvoiceNumberSuggestion(branchUnitId),
		queryKey: ServiceInvoiceQueryKeys.numberSuggestion(companyId, branchUnitId),
		retry: false,
	});

	const setupQueries = [postingAccountsQuery, outputVatQuery, cwtQuery, termsQuery, centersQuery, numberQuery];
	const isSetupReady = !areSetupPartiesLoading && servicesState.isReady && setupQueries.every((query) => query.data !== undefined);
	const isSetupError = servicesState.isError || setupQueries.some((query) => query.isError && query.data === undefined);
	const isManualNumbering = numberQuery.data?.inputMode.toUpperCase() === "MANUAL";

	const drafts = useMemo(() => {
		if (!source.isReady || !isSetupReady) return [];
		const outputVatOptions = outputVatQuery.data?.flatMap((group) => group.options) ?? [];
		return createServiceInvoiceUploadDrafts(source.rows, source.mapping, {
			createAccountContext: (party) =>
				createServiceInvoiceAccountContext({ outputVatOptions, party, postingAccounts: postingAccountsQuery.data ?? [], services: servicesState.services }),
			cwtOptions: cwtQuery.data?.flatMap((group) => group.options) ?? [],
			isManualNumbering,
			parties,
			responsibilityCenters: (centersQuery.data?.centers ?? [])
				.filter((center) => center.status === "Active")
				.map((center) => ({ name: center.name, value: center.code })),
			services: servicesState.services,
			terms: termsQuery.data?.terms ?? [],
		});
	}, [centersQuery.data, cwtQuery.data, isManualNumbering, isSetupReady, outputVatQuery.data, parties, postingAccountsQuery.data, servicesState.services, source.isReady, source.mapping, source.rows, termsQuery.data]);

	const savedCount = drafts.filter((draft) => results[draft.key]?.status === "saved").length;
	const hasUnknownResult = drafts.some((draft) => results[draft.key]?.status === "unknown");
	const pendingCount = drafts.filter((draft) => draft.values && !["saved", "unknown"].includes(results[draft.key]?.status ?? "")).length;
	const errorCount = drafts.filter((draft) => draft.errors.length > 0).length;

	async function save() {
		if (isSaving || errorCount > 0 || hasUnknownResult || branchUnitId === null) return;
		setIsSaving(true);
		try {
			await saveServiceInvoiceUploadDrafts(drafts, results, {
				describeError: (error) => getApiErrorMessage(error, "Unable to save this invoice."),
				isUnknownOutcome: isUnknownApiOutcome,
				onResult: (key, result) => setResults((current) => ({ ...current, [key]: result })),
				save: (values) => createServiceInvoice(values, branchUnitId),
			});
		} finally {
			setIsSaving(false);
			void queryClient.invalidateQueries({ queryKey: ServiceInvoiceQueryKeys.all(companyId, branchUnitId) });
		}
	}

	return {
		/** After the first save the table is locked, so saved groups cannot change or be sent again. */
		isLocked: isSaving || Object.keys(results).length > 0,
		drafts,
		errorCount,
		hasUnknownResult,
		isManualNumbering,
		isSaving,
		isSetupError,
		isSetupReady,
		pendingCount,
		results,
		save,
		savedCount,
		source,
		/** The user checked the list and the invoice with an unknown result is not there. */
		allowRetry: (key: string) => setResults((current) => ({ ...current, [key]: { status: "failed", message: "Ready to retry." } })),
		/** The user checked the list and the invoice with an unknown result was saved. */
		markSaved: (key: string) => setResults((current) => ({ ...current, [key]: { status: "saved" } })),
	};
}

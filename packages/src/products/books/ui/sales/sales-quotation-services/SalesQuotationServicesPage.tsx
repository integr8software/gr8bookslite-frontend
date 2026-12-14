"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, ClipboardList, Edit3, FileText, Plus, ReceiptText, Save, Search } from "lucide-react";
import { SalesQuotationServicesApprovedStatus, SalesQuotationServicesHref, SalesQuotationServicesStatusFilterOptions, SalesQuotationServicesTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/sales/sales-quotation-services/SalesQuotationServicesConstants";
import {
	createSalesQuotationServicesFormValues,
	createSalesQuotationServicesLineEntry,
	createSalesQuotationServicesRecord,
	getInitialSalesQuotationServices,
	getNextSalesQuotationServicesNumber,
	writeSalesQuotationServices,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation-services/SalesQuotationServicesData";
import type { BillingInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import type {
	SalesQuotationServicesFormValues,
	SalesQuotationServicesRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation-services/SalesQuotationServicesTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { SalesQuotationServicesDetailsForm } from "@gr8books/frontend/products/books/ui/sales/sales-quotation-services/SalesQuotationServicesDetailsForm";
import { useSalesQuotationServicesListPage } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation-services/useSalesQuotationServicesListPage";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableActionLink, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { SalesQuotationServicesMetrics } from "@gr8books/frontend/products/books/ui/sales/sales-quotation-services/SalesQuotationServicesMetrics";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { useServiceInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoice";
import { useServiceInvoiceLinkedReceipts } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceLinkedReceipts";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/provisional-receipt/ProvisionalReceiptConstants";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup, useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { ReportPreviewAction, ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { calculateBillingInvoiceTotals, createBlankBillingInvoiceLineEntry } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { SalesQuotationEntrySection } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationEntrySection";
import { emptySalesQuotationItem, getSalesQuotationItemUpdates } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { useSalesQuotationServiceOptions } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation-services/useSalesQuotationServiceOptions";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { getMissingQuotationServiceMessage, quotationLineHasService } from "@gr8books/frontend/products/books/validations/sales/sales-quotation-services/SalesQuotationServicesValidation";
import { useDiscountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscounts";
import { DiscountsStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import { getSalesQuotationItemEwtAmount, getSalesQuotationItemGrossAmount, recalculateSalesQuotationItem } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { createSalesQuotationServices as createPersistedServiceQuotation, fetchSalesQuotationServices, fetchSalesQuotationServicesById, updateSalesQuotationServices as updatePersistedServiceQuotation } from "@gr8books/frontend/products/books/services/sales/sales-quotation-services/SalesQuotationServicesApi";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { getModuleTransactionNumberSetup, getNextModuleTransactionNumberPreview } from "@gr8books/frontend/products/books/data/system-administration/transaction-number-setup/TransactionNumberSetupData";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function SalesQuotationServicesPage() {
	const pathname = usePathname();
	return pathname === SalesQuotationServicesHref ? <SalesQuotationServicesListPage /> : <SalesQuotationServicesActionPage />;
}

function SalesQuotationServicesListPage() {
	const page = useSalesQuotationServicesListPage();

	return <section className="grid gap-5">
		<ModuleHeader variant="panel" titleAs="h1" title="Service Quotation" description="Prepare customer quotations with detailed service billing entries." eyebrow={<><FileText className="h-3.5 w-3.5" aria-hidden="true" />Sales</>} actions={<Link href={`${SalesQuotationServicesHref}/add`} className={moduleHeaderActionClassNames.primary}><Plus className="h-4 w-4" aria-hidden="true" />Start New Service Quotation</Link>} />
		<SalesQuotationServicesMetrics records={page.records} />
		<ModuleTable
			emptyDescription="Try a different quotation number, party, project, date, amount, or status."
			emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No service quotations matched"
			minWidthClassName="min-w-[82rem]"
			pageSizeOptions={[5, 10, 15, 20, 25, 50]}
			paginationLabel="entries"
			paginationStorageKey={SalesQuotationServicesTablePaginationStorageKey}
			table={page.table}
			tableTitle="Service quotation transactions"
			toolbar={<ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]"><ModuleTableSearch label="Search Service Quotations" value={page.query} onChange={page.setQuery} placeholder="Search by quotation no., party, project, or status" /><DateRangePicker label="Date Range" value={page.dateRange} onChange={page.setDateRange} /><AmountRangePicker label="Amount" value={page.amountRange} onChange={page.setAmountRange} /><ModuleTableFilterSelect label="Status" value={page.statusFilter} options={SalesQuotationServicesStatusFilterOptions} onChange={(value) => page.setStatusFilter(value as typeof page.statusFilter)} /><ModuleTableResetButton onClick={page.resetFilters} /></ModuleTableToolbar>}
			renderRow={({ id, original }) => <SalesQuotationServicesTableRow key={id} record={original} />}
		/>
	</section>;
}

function SalesQuotationServicesTableRow({ record }: { record: SalesQuotationServicesRecord }) {
	return <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
		<td className="px-4 py-4 font-semibold text-skyblue">{record.formValues.transNo}</td>
		<td className="px-4 py-4">{record.formValues.prDate}</td>
		<td className="px-4 py-4">{record.formValues.partyName || "—"}</td>
		<td className="px-4 py-4">{record.formValues.projectName || "—"}</td>
		<td className="px-4 py-4 text-right font-semibold text-darknavy">{record.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
		<td className="px-4 py-4"><span className="inline-flex rounded-md bg-skyblue/15 px-2.5 py-1 text-xs font-semibold text-darknavy">{record.formValues.status}</span></td>
		<td className="px-4 py-4 text-center"><ModuleTableActions className="justify-center"><ModuleTableActionLink href={`${SalesQuotationServicesHref}/view/${record.id}`} label={`View ${record.formValues.transNo}`} variant="view" />{record.formValues.status !== SalesQuotationServicesApprovedStatus ? <ModuleTableActionLink href={`${SalesQuotationServicesHref}/edit/${record.id}`} label={`Edit ${record.formValues.transNo}`} variant="edit" /> : null}</ModuleTableActions></td>
	</tr>;
}

function SalesQuotationServicesActionPage() {
	const params = useParams<{ recordId?: string }>();
	const pathname = usePathname();
	const router = useRouter();
	const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
	const mode = pathname.includes("/view/") ? "view" : pathname.includes("/edit/") ? "edit" : "add";
	const [records, setRecords] = useState<SalesQuotationServicesRecord[]>([]);
	const [loadedRecord, setLoadedRecord] = useState<SalesQuotationServicesRecord | null>(null);
	const isApproved = loadedRecord?.formValues.status === SalesQuotationServicesApprovedStatus;
	const isReadonly = mode === "view" || isApproved;
	const [values, setValues] = useState<SalesQuotationServicesFormValues>(createSalesQuotationServicesFormValues);
	const serviceInvoices = useServiceInvoiceStore((state) => state.invoices);
	const linkedServiceInvoice = serviceInvoices.find((invoice) => invoice.referenceNo === values.transNo);
	const linkedReceipts = useServiceInvoiceLinkedReceipts(linkedServiceInvoice?.transactionNo ?? "");
	const [lineEntries, setLineEntries] = useState<BillingInvoiceLineEntry[]>([createSalesQuotationServicesLineEntry()]);
	const [lineError, setLineError] = useState("");
	const partyStore = usePartiesStore();
	const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
	const projectStore = useProjectMaintenanceStore();
	const projectQuery = useProjectMaintenanceLookup();
	const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const [cwtEnabled, setCwtEnabled] = useState(false);
	const activeBranchId = useAppStore((state) => state.activeBranchId);
	const serviceOptions = useSalesQuotationServiceOptions();
	const { discounts } = useDiscountsStore();
	const discountOptions = useMemo(() => discounts.filter((discount) => discount.type === "Sales" && discount.status === DiscountsStatuses.Active), [discounts]);
	const quotationItems = useMemo(() => lineEntries.map((entry) => billingLineToQuotationItem(entry, serviceOptions)), [lineEntries, serviceOptions]);

	useEffect(() => {
		let isActive = true;
		const stored = getInitialSalesQuotationServices();
		let nextSequence = Number(getNextSalesQuotationServicesNumber(stored).match(/(\d+)$/)?.[1] ?? 1);
		let didNormalizeRecords = false;
		const normalizedRecords = stored.map((record) => {
			if (record.formValues.transNo?.trim()) return record;
			didNormalizeRecords = true;
			const transNo = `SQSTMP-${String(nextSequence++).padStart(5, "0")}`;
			return { ...record, formValues: { ...record.formValues, transNo } };
		});
		if (didNormalizeRecords) writeSalesQuotationServices(normalizedRecords);
		setRecords(normalizedRecords);
		void fetchSalesQuotationServices().then((remoteRecords) => {
			if (!isActive) return;
			const selected = recordId ? remoteRecords.find((record) => record.id === recordId) ?? normalizedRecords.find((record) => record.id === recordId) ?? null : null;
			// Saved records (numeric ids) come from the backend only; a cached copy the backend no longer has is dropped.
			const localDrafts = normalizedRecords.filter((record) => !/^\d+$/.test(record.id) && !remoteRecords.some((remote) => remote.id === record.id));
			const nextRecords = [...remoteRecords, ...localDrafts];
			writeSalesQuotationServices(nextRecords);
			setRecords(nextRecords);
			setLoadedRecord(selected);
			if (selected) { setValues(selected.formValues); setLineEntries(selected.lineEntries); }
		}).catch(() => {
			if (!isActive) return;
			const selected = recordId ? normalizedRecords.find((record) => record.id === recordId) ?? null : null;
			setLoadedRecord(selected);
			if (selected) { setValues(selected.formValues); setLineEntries(selected.lineEntries); }
		});
		return () => { isActive = false; };
	}, [mode, recordId]);

	// Add-mode number preview comes from Transaction Number Setup (module SQS), like Sales Invoice; never from browser cache.
	const numberSetups = useTransactionNumberSetupStore().setups;
	const transactionNumberPreview = getNextModuleTransactionNumberPreview(getModuleTransactionNumberSetup(numberSetups, "SQS", activeBranchId));
	const lastAppliedPreviewRef = useRef("");
	useEffect(() => {
		if (mode !== "add" || !transactionNumberPreview) return;
		const previousPreview = lastAppliedPreviewRef.current;
		lastAppliedPreviewRef.current = transactionNumberPreview;
		setValues((current) => (!current.transNo || current.transNo === previousPreview ? { ...current, transNo: transactionNumberPreview } : current));
	}, [mode, transactionNumberPreview]);

	useEffect(() => {
		if (mode === "edit" && isApproved && recordId) router.replace(`${SalesQuotationServicesHref}/view/${recordId}`);
	}, [isApproved, mode, recordId, router]);

	const title = mode === "add" ? "Add Service Quotation" : `${isReadonly ? "View" : "Edit"} Service Quotation | ${values.transNo}`;
	const isMissing = mode !== "add" && !loadedRecord;
	const headerReference = useMemo(() => values.transNo, [values.transNo]);
	const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
		const options = partyStore.records
			.filter((party) => party.status === PartyInformationActiveStatus && party.partyCodeNo.trim())
			.map((party) => ({ label: party.partyCodeNo, name: getPartyDisplayName(party), selectedDetails: party.partyCodeNo, value: party.partyCodeNo }));
		if (values.partyCode && !options.some((option) => option.value === values.partyCode)) {
			options.unshift({ label: values.partyCode, name: values.partyName || values.partyCode, selectedDetails: values.partyCode, value: values.partyCode });
		}
		return options;
	}, [partyStore.records, values.partyCode, values.partyName]);
	const projectOptions = useMemo(
		() => createProjectNameLookupOptions({ currentProjectCode: values.projectCode, currentProjectName: values.projectName, options: projectQuery.data ?? [] }),
		[projectQuery.data, values.projectCode, values.projectName],
	);
	const totals = useMemo(() => calculateBillingInvoiceTotals(lineEntries), [lineEntries]);

	function updateField<TKey extends keyof SalesQuotationServicesFormValues>(key: TKey, value: SalesQuotationServicesFormValues[TKey]) { if (!isReadonly) setValues((current) => ({ ...current, [key]: value })); }
	function selectParty(partyCode: string, partyName?: string, createdParty?: Parameters<typeof getPartyDisplayName>[0]) {
		const party = createdParty ?? partyStore.records.find((record) => record.partyCodeNo === partyCode);
		const address = party?.addresses.find((item) => item.isBilling) ?? party?.addresses.find((item) => item.isDefault) ?? party?.address;
		updateField("partyCode", partyCode);
		updateField("partyName", party ? getPartyDisplayName(party) : partyName || partyCode);
		updateField("partyAddress", address ? [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region].map((part) => part.trim()).filter(Boolean).join(", ") : "");
		updateField("contactPerson", party?.contactPerson.trim() ?? "");
		updateField("contactNo", party?.contactNo.trim() ?? "");
	}
	function selectProject(projectName: string) {
		updateField("projectName", projectName);
		updateField("projectCode", projectOptions.find((option) => option.value === projectName)?.label ?? "");
	}
	async function save(navigateToView = true) {
		if (mode !== "add" && !loadedRecord) { toast.error("Wait for the Service Quotation to load before saving."); return null; }
		if (loadedRecord?.formValues.status === SalesQuotationServicesApprovedStatus) { toast.error("Approved Service Quotations are read-only."); return null; }
		const missingServiceMessage = getMissingQuotationServiceMessage(lineEntries);
		setLineError(missingServiceMessage);
		if (missingServiceMessage) { toast.error(missingServiceMessage); return null; }
		if (!values.partyName.trim() || !lineEntries.some((entry) => entry.itemName.trim() || entry.itemNo.trim())) { toast.error("Enter a customer and at least one service before saving."); return null; }
		if (activeBranchId == null) { toast.error("Select an active branch before saving the Service Quotation."); return null; }
		const savedValues = { ...values, transNo: values.transNo.trim() || transactionNumberPreview };
		setValues(savedValues);
		// Lines without a service have no amount at this point, so they are empty rows.
		const savedLineEntries = lineEntries.filter(quotationLineHasService);
		setLineEntries(savedLineEntries);
		const draft = createSalesQuotationServicesRecord(savedValues, savedLineEntries, loadedRecord?.id);
		try {
			const next = loadedRecord && /^\d+$/.test(loadedRecord.id)
				? await updatePersistedServiceQuotation(draft, activeBranchId)
				: await createPersistedServiceQuotation(draft, activeBranchId);
			const nextRecords = [next, ...records.filter((record) => record.id !== next.id)];
			writeSalesQuotationServices(nextRecords);
			setRecords(nextRecords);
			setLoadedRecord(next);
			setValues(next.formValues);
			if (navigateToView) router.push(`${SalesQuotationServicesHref}/view/${next.id}`);
			return next;
		} catch (error) {
			toast.error(getApiErrorMessage(error, "Unable to save the Service Quotation."));
			return null;
		}
	}

	async function continueToServiceInvoice() {
		if (linkedServiceInvoice) { router.push(`${ServiceInvoiceHref}/view/${linkedServiceInvoice.id}`); return; }
		const quotation = isReadonly || values.status === "For Approval" ? loadedRecord : await save(false);
		if (!quotation) return;
		const nextStepHref = `${ServiceInvoiceHref}/add?sourceServiceQuotationId=${encodeURIComponent(quotation.id)}&sourceServiceQuotationNo=${encodeURIComponent(quotation.formValues.transNo)}`;
		if (quotation.formValues.status === SalesQuotationServicesApprovedStatus) { router.push(nextStepHref); return; }
		if (quotation.formValues.status === "Disapproved") {
			toast.error("This Service Quotation was disapproved. Update and resubmit it for approval before creating the Service Invoice.");
			return;
		}
		// Draft and For Approval both go to Approval Management, matching the Sales Quotation → Sales Order flow.
		showApprovalRequiredToast({ moduleCode: "SQS", moduleLabel: "Service Quotation", documentNo: quotation.formValues.transNo, referenceId: quotation.id, returnTo: nextStepHref, navigate: router.push });
	}

	if (isMissing) return <section className="grid gap-5"><ModuleHeader variant="panel" titleAs="h1" title="Service Quotation Not Found" description="The selected service quotation could not be found." actions={<Link href={SalesQuotationServicesHref} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" />List</Link>} /></section>;

	return <section className="grid gap-5">
		<ModuleHeader variant="panel" titleAs="h1" title={title} description={mode === "view" ? "Review customer, service, tax, and quotation details." : "Capture customer, service, and quotation details."} eyebrow={<><ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />Sales document</>} actions={<>
			<Link href={SalesQuotationServicesHref} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" />List</Link>
			<ReportPreviewAction onPreview={() => setIsPreviewOpen(true)} />
			{mode === "view" ? !isApproved ? <Link href={`${SalesQuotationServicesHref}/edit/${loadedRecord?.id ?? ""}`} className={moduleHeaderActionClassNames.primary}><Edit3 className="h-4 w-4" aria-hidden="true" />Edit</Link> : null : isReadonly ? null : <button type="button" onClick={() => void save()} className={moduleHeaderActionClassNames.primary}><Save className="h-4 w-4" aria-hidden="true" />Save</button>}
		</>} />
		<ModuleTransactionTracker currentStep="SQS" label="Service quotation workflow" onStepClick={(step) => {
			if (step.code === "SVI") void continueToServiceInvoice();
			else if (["CR", "OR", "AR", "PVR"].includes(step.code) && linkedServiceInvoice) {
				const receipts = linkedReceipts[step.code as "CR" | "OR" | "AR" | "PVR"];
				const receipt = receipts.find((candidate) => candidate.status !== "Posted") ?? receipts[0];
				if (receipt) router.push(`${{ CR: CollectionReceiptHref, OR: OfficialReceiptHref, AR: AcknowledgementReceiptHref, PVR: ProvisionalReceiptHref }[step.code as "CR" | "OR" | "AR" | "PVR"]}/view/${receipt.id}`);
				else router.push(`${ServiceInvoiceHref}/view/${linkedServiceInvoice.id}`);
			}
			else if (step.href && step.code === "SQS") router.push(step.href);
		}} steps={[
			{ code: "SQS", label: "Service Quotation", documentNo: values.transNo, href: loadedRecord ? `${SalesQuotationServicesHref}/view/${loadedRecord.id}` : undefined },
			{ code: "SVI", label: "Service Invoice", documentNo: linkedServiceInvoice?.transactionNo, href: linkedServiceInvoice ? `${ServiceInvoiceHref}/view/${linkedServiceInvoice.id}` : undefined },
			{ code: "RECEIPTS", label: "Receipts", documentNo: "Choose", dropdownItems: (["CR", "OR", "AR", "PVR"] as const).map((code) => {
				const receipts = linkedReceipts[code];
				const receipt = receipts.find((candidate) => candidate.status !== "Posted") ?? receipts[0];
				const baseHref = { CR: CollectionReceiptHref, OR: OfficialReceiptHref, AR: AcknowledgementReceiptHref, PVR: ProvisionalReceiptHref }[code];
				const label = { CR: "Collection Receipt", OR: "Official Receipt", AR: "Acknowledgement Receipt", PVR: "Provisional Receipt" }[code];
				return receipt
					? { type: "link" as const, icon: ReceiptText, label: `${label} · ${receipt.receiptNo}`, href: `${baseHref}/view/${receipt.id}` }
					: { type: "button" as const, icon: ReceiptText, label, onSelect: () => {
						if (linkedServiceInvoice) router.push(`${ServiceInvoiceHref}/view/${linkedServiceInvoice.id}`);
						else void continueToServiceInvoice();
					} };
			}) },
		]} />
		<SalesQuotationServicesDetailsForm isReadonly={isReadonly} isTransactionNumberReadonly={false} partyOptions={partyOptions} values={values} onAddParty={!isReadonly && partyStore.permissions.canCreate ? () => setIsPartyDrawerOpen(true) : undefined} onSelectParty={(code, name) => selectParty(code, name)} projectOptions={projectOptions} projectEmptyMessage={projectQuery.isLoading ? "Loading Project Name options..." : "No Project Name options found."} onOpenProjectLookup={() => void projectQuery.refetch()} onAddProject={!isReadonly && projectStore.permissions.canCreate ? () => setIsProjectDrawerOpen(true) : undefined} onSelectProject={selectProject} onUpdateField={updateField} />
		<TransactionSection number={3} title="Quotation Services" collapsible flush>
			<SalesQuotationEntrySection error={lineError || undefined} title="Services" requiredItemType="Services" itemSource="services" isReadonly={isReadonly} isCwtRateFromParty={false} cwtEnabled={cwtEnabled} itemOptions={serviceOptions} discountOptions={discountOptions} rows={quotationItems} onCwtEnabledChange={setCwtEnabled} onRowsChange={(rows) => { setLineError(""); setLineEntries(rows.map((row) => quotationItemToBillingLine(row, serviceOptions))); }} />
		</TransactionSection>
		<TransactionTotalsSummary customizationKey="service-quotation:visible-totals" title="Service Quotation Totals" rows={[
			{ label: "Service Quantity", value: lineEntries.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0).toLocaleString("en-US", { maximumFractionDigits: 6 }) },
			{ label: "Gross Amount", value: formatQuotationMoney(totals.grossAmount - totals.vatAmount, values.currency) },
			...(totals.discountAmount > 0 ? [{ label: "Discount", value: formatQuotationMoney(-totals.discountAmount, values.currency) }] : []),
			{ label: "Net of VAT", value: formatQuotationMoney(totals.netAmount, values.currency) },
			{ label: "VAT", value: formatQuotationMoney(totals.vatAmount, values.currency) },
		]} totalLabel="Total Service Quotation Amount" totalValue={formatQuotationMoney(totals.grossAmount, values.currency)} />
		<TransactionSection number={4} title="Attachments, Approval & Audit" collapsible flush>
			<ModuleApprovalAuditPanel isUnsaved={!loadedRecord} compact layout="three-column" attachments={<TransactionFileAttachmentFields attachments={values.attachments} inputId="service-quotation-attachments" inputName="service-quotation-attachments" isReadonly={isReadonly} compact uploadTitle="Attach Service Quotation Files" onAttachmentsChange={(attachments) => updateField("attachments", attachments)} />} />
		</TransactionSection>
		{isPartyDrawerOpen ? <PartiesDrawer isOpen isPending={partyStore.isMutating} records={partyStore.records} suggestedPartyType="Customer" onAddRecord={partyStore.addRecord} onClose={() => setIsPartyDrawerOpen(false)} onCreateParty={(party) => { selectParty(party.partyCodeNo, getPartyDisplayName(party), party); setIsPartyDrawerOpen(false); }} /> : null}
		<ProjectMaintenanceDrawer isOpen={!isReadonly && isProjectDrawerOpen} mode="add" onClose={() => setIsProjectDrawerOpen(false)} onSaved={(project) => { updateField("projectCode", project.projectCode); updateField("projectName", project.projectName); }} />
		<ReportPreviewDrawer isOpen={isPreviewOpen} eyebrow="Sales document" title="Service Quotation Preview" description="Review the customer, service, and amount details before printing." onClose={() => setIsPreviewOpen(false)}>
			<article className="mx-auto min-h-[760px] w-[min(100%,800px)] bg-white p-8 text-slate-900 shadow-sm sm:p-12">
				<header className="border-b-2 border-slate-800 pb-5 text-center"><h2 className="text-2xl font-bold uppercase tracking-wide">Service Quotation</h2><p className="mt-2 text-sm">{values.transNo} · {values.prDate}</p></header>
				<div className="grid gap-6 py-6 sm:grid-cols-2"><div><h3 className="text-xs font-bold uppercase text-slate-500">Customer</h3><p className="mt-1 font-semibold">{values.partyName || "—"}</p><p className="text-sm">{values.partyAddress || "—"}</p></div><div><h3 className="text-xs font-bold uppercase text-slate-500">Project / Reference</h3><p className="mt-1">{values.projectName || "—"}</p><p className="text-sm">{values.referenceNo || "—"}</p></div></div>
				<table className="w-full border-collapse text-sm"><thead><tr className="border-y border-slate-300 text-left"><th className="py-2">Service</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Rate</th><th className="py-2 text-right">Amount</th></tr></thead><tbody>{lineEntries.filter((entry) => entry.itemName || entry.itemNo).map((entry) => <tr key={entry.id} className="border-b border-slate-200"><td className="py-2">{entry.itemName || entry.itemNo}<div className="text-xs text-slate-500">{entry.description}</div></td><td className="py-2 text-right">{entry.quantity}</td><td className="py-2 text-right">{entry.amount}</td><td className="py-2 text-right">{entry.grossAmount}</td></tr>)}</tbody></table>
				<div className="ml-auto mt-6 grid max-w-xs grid-cols-2 gap-x-6 gap-y-2 text-sm"><span>Currency</span><span className="text-right">{values.currency}</span><span>VAT</span><span className="text-right">{formatQuotationMoney(totals.vatAmount, values.currency)}</span><strong className="border-t pt-2">Total</strong><strong className="border-t pt-2 text-right">{formatQuotationMoney(totals.grossAmount, values.currency)}</strong></div>
				{values.remarks ? <div className="mt-8 border-t pt-4"><h3 className="text-xs font-bold uppercase text-slate-500">Remarks</h3><p className="mt-1 text-sm">{values.remarks}</p></div> : null}
			</article>
		</ReportPreviewDrawer>
	</section>;
}

function formatQuotationMoney(amount: number, currency: string) {
	return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "PHP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(amount) ? amount : 0);
}

/** Services options have no code, so blank codes/names must never match. */
function findQuotationService(services: ItemRecord[], code: string, name: string) {
	const trimmedCode = code.trim();
	const trimmedName = name.trim().toLowerCase();
	return services.find((service) =>
		(trimmedCode !== "" && service.code === trimmedCode) || (trimmedName !== "" && service.name.trim().toLowerCase() === trimmedName));
}

function billingLineToQuotationItem(entry: BillingInvoiceLineEntry, services: ItemRecord[]): SalesQuotationItem {
	const match = findQuotationService(services, entry.itemNo, entry.itemName);
	const quantity = parseLineNumber(entry.quantity, 1);
	const price = parseLineNumber(entry.amount);
	const discountAmount = parseLineNumber(entry.discountAmount);
	const discountPercent = parseLineNumber(entry.discountPercent);
	return recalculateSalesQuotationItem({
		...emptySalesQuotationItem,
		id: entry.id,
		itemId: match?.id ?? "",
		itemCode: entry.itemNo,
		itemName: entry.itemName,
		barcode: "",
		quantity,
		uom: match?.uom ?? "PC",
		itemPrice: price,
		vatable: entry.vatable === "False" ? "False" : "True",
		vatInclusive: entry.vatInclusive === "True" ? "True" : "False",
		vatType: entry.vatType,
		ewtRate: parseLineNumber(entry.ewtType),
		ewtAmount: parseLineNumber(entry.ewtAmount),
		discountMaintenanceId: entry.discountMaintenanceId,
		discountValueType: entry.discountValueType ?? (discountPercent > 0 ? "Percentage" : "Fixed"),
		discountPercent,
		discountAmount,
		responsibilityCenter: entry.responsibilityCenter,
		itemCategory: match?.category ?? "",
	});
}

function quotationItemToBillingLine(item: SalesQuotationItem, services: ItemRecord[]): BillingInvoiceLineEntry {
	const service = services.find((candidate) => Boolean(item.itemId) && candidate.id === item.itemId) ?? findQuotationService(services, item.itemCode, item.itemName);
	const amount = item.itemPrice;
	const netAmount = amount * item.quantity;
	const grossAmount = getSalesQuotationItemGrossAmount(item);
	const netOfVatAmount = Math.max(netAmount - item.discountAmount - (item.vatInclusive === "True" ? item.vatAmount : 0), 0);
	return createBlankBillingInvoiceLineEntry({
		id: item.id,
		itemNo: item.itemCode,
		itemName: item.itemName,
		description: service?.description ?? "",
		discountMaintenanceId: item.discountMaintenanceId,
		discountValueType: item.discountValueType,
		amount: amount.toFixed(2),
		quantity: item.quantity.toString(),
		netAmount: netAmount.toFixed(2),
		vatAmount: item.vatAmount.toFixed(2),
		ewtAmount: getSalesQuotationItemEwtAmount(item).toFixed(2),
		ewtType: String(item.ewtRate ?? 0),
		discountPercent: item.discountPercent ? String(item.discountPercent) : "",
		discountAmount: item.discountAmount.toFixed(2),
		grossAfterDiscount: Math.max(netAmount - item.discountAmount, 0).toFixed(2),
		netOfVatAmount: netOfVatAmount.toFixed(2),
		grossAmount: grossAmount.toFixed(2),
		vatType: item.vatType,
		vatable: item.vatable,
		vatInclusive: item.vatInclusive,
		withEwt: Number(item.ewtRate) > 0 ? "True" : "False",
		responsibilityCenter: item.responsibilityCenter,
	});
}

function parseLineNumber(value: string, fallback = 0) {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : fallback;
}

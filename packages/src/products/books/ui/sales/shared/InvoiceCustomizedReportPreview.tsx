"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import {
	createInvoiceCustomizedReportData,
	type InvoiceCustomizedReportValues,
	type InvoiceReportAdditions,
} from "@gr8books/frontend/products/books/data/sales/shared/InvoiceCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type InvoiceCustomizedReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: InvoiceCustomizedReportValues;
	/** Customized Reports module code, e.g. "SI". */
	moduleCode: string;
	/** Customized Reports report id, e.g. "sales-sales-invoice". */
	reportId: string;
	/** Display name, e.g. "Sales Invoice". */
	label: string;
	className?: string;
	/** Bindings that only this module prints. */
	getAdditions?: (company?: WorkspaceCompanyRecord) => InvoiceReportAdditions;
};

/** Print Preview for Sales Invoice, Billing Invoice, and Service Invoice, rendered from the module's Customized Reports layout. */
export function InvoiceCustomizedReportPreview({
	isOpen,
	onClose,
	values,
	moduleCode,
	reportId,
	label,
	className,
	getAdditions,
}: InvoiceCustomizedReportPreviewProps) {
	const branchUnitId = useAppStore((state) => state.activeBranchId);
	const companyId = useAppStore((state) => state.activeCompanyId);
	const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
	const currentLayout = useCurrentCustomizedReportLayout(moduleCode, reportId, isOpen, branchUnitId, companyId);
	const additions = getAdditions?.(company);
	const data = createInvoiceCustomizedReportData(values, label.toUpperCase(), company, additions);
	const isSaved = currentLayout.status === "saved";

	return (
		<ReportPreviewDrawer
			className={className}
			isOpen={isOpen}
			eyebrow="Sales"
			title={`${label} Preview`}
			description="Preview the report using its Customized Reports layout."
			onClose={onClose}
			onGeneratePdf={isSaved ? () => {
				void openCustomizedReportPdf(currentLayout.layout, data, values.documentNo || `${moduleCode}-draft`)
					.catch((error: unknown) => toast.error(getApiErrorMessage(error, `Unable to generate the ${label.toLowerCase()} PDF.`)));
			} : undefined}
		>
			{isSaved ? (
				<iframe
					title={`Customized ${label.toLowerCase()} preview for ${values.documentNo || "draft"}`}
					srcDoc={createCustomizedReportPreviewHtml(currentLayout.layout, data)}
					height={getCustomizedReportPreviewHeight(currentLayout.layout, Math.max(data.items.length, additions?.previewRowCount ?? 0))}
					scrolling="no"
					className="w-full rounded-lg border border-darknavy/10 bg-slate-100"
				/>
			) : (
				<p className="p-6 text-sm text-darknavy">Loading the Customized Reports layout…</p>
			)}
		</ReportPreviewDrawer>
	);
}

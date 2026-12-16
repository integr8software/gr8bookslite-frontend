"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import {
	createReceiptCustomizedReportData,
	type ReceiptCustomizedReportValues,
} from "@gr8books/frontend/products/books/data/cash-receipts/shared/ReceiptCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type ReceiptCustomizedReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: ReceiptCustomizedReportValues;
	receiptAmount: number;
	/** Customized Reports module code, e.g. "OR". */
	moduleCode: string;
	/** Customized Reports report id, e.g. "cash-receipts-official-receipt". */
	reportId: string;
	/** Display name, e.g. "Official Receipt". */
	label: string;
	className?: string;
};

/** Print Preview for OR, CR, AR, and Provisional Receipt, rendered from the module's Customized Reports layout. */
export function ReceiptCustomizedReportPreview({
	isOpen,
	onClose,
	values,
	receiptAmount,
	moduleCode,
	reportId,
	label,
	className,
}: ReceiptCustomizedReportPreviewProps) {
	const branchUnitId = useAppStore((state) => state.activeBranchId);
	const companyId = useAppStore((state) => state.activeCompanyId);
	const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
	const currentLayout = useCurrentCustomizedReportLayout(moduleCode, reportId, isOpen, branchUnitId, companyId);
	const data = createReceiptCustomizedReportData(values, receiptAmount, label.toUpperCase(), company);
	const isSaved = currentLayout.status === "saved";

	return (
		<ReportPreviewDrawer
			className={className}
			isOpen={isOpen}
			eyebrow="Cash receipt"
			title={`${label} Preview`}
			description="Preview the report using its Customized Reports layout."
			onClose={onClose}
			onGeneratePdf={isSaved ? () => {
				void openCustomizedReportPdf(currentLayout.layout, data, values.receiptNo || `${moduleCode}-draft`)
					.catch((error: unknown) => toast.error(getApiErrorMessage(error, `Unable to generate the ${label.toLowerCase()} PDF.`)));
			} : undefined}
		>
			{isSaved ? (
				<iframe
					title={`Customized ${label.toLowerCase()} preview for ${values.receiptNo || "draft"}`}
					srcDoc={createCustomizedReportPreviewHtml(currentLayout.layout, data)}
					height={getCustomizedReportPreviewHeight(currentLayout.layout, data.items.length)}
					scrolling="no"
					className="w-full rounded-lg border border-darknavy/10 bg-slate-100"
				/>
			) : (
				<p className="p-6 text-sm text-darknavy">Loading the Customized Reports layout…</p>
			)}
		</ReportPreviewDrawer>
	);
}

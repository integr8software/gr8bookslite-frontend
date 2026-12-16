"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import {
	createInventoryCustomizedReportData,
	type InventoryCustomizedReportValues,
} from "@gr8books/frontend/products/books/data/inventory/shared/InventoryCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type InventoryCustomizedReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: InventoryCustomizedReportValues;
	/** Customized Reports module code, e.g. "RR". */
	moduleCode: string;
	/** Customized Reports report id, e.g. "inventory-receiving-report". */
	reportId: string;
	/** Display name, e.g. "Receiving Report". */
	label: string;
	className?: string;
};

/** Print Preview for the inventory documents (RR, GR, INC, MR, PL, GI, DR), rendered from the module's Customized Reports layout. */
export function InventoryCustomizedReportPreview({
	isOpen,
	onClose,
	values,
	moduleCode,
	reportId,
	label,
	className,
}: InventoryCustomizedReportPreviewProps) {
	const branchUnitId = useAppStore((state) => state.activeBranchId);
	const companyId = useAppStore((state) => state.activeCompanyId);
	const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
	const currentLayout = useCurrentCustomizedReportLayout(moduleCode, reportId, isOpen, branchUnitId, companyId);
	const data = createInventoryCustomizedReportData(values, company);
	const isSaved = currentLayout.status === "saved";

	return (
		<ReportPreviewDrawer
			className={className}
			isOpen={isOpen}
			eyebrow="Inventory"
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

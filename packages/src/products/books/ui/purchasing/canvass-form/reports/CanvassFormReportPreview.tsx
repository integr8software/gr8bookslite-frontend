"use client";

import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { createCanvassFormCustomizedReportData } from "@gr8books/frontend/products/books/data/purchasing/canvass-form/CanvassFormCustomizedReportData";
import { useCurrentCustomizedReportLayout } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCurrentCustomizedReportLayout";
import { createCustomizedReportPreviewHtml, getCustomizedReportPreviewHeight, openCustomizedReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportRuntime";
import type { CanvassFormRecord } from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type CanvassFormReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	record: CanvassFormRecord;
};

/** Canvass Form Print Preview, rendered from the CF Customized Reports layout. */
export function CanvassFormReportPreview({
	isOpen,
	onClose,
	record,
}: CanvassFormReportPreviewProps) {
	const branchUnitId = useAppStore((state) => state.activeBranchId);
	const companyId = useAppStore((state) => state.activeCompanyId);
	const company = useWorkspaceCompanyRecord(companyId ? String(companyId) : undefined).data;
	const currentLayout = useCurrentCustomizedReportLayout("CF", "purchasing-canvass-form", isOpen, branchUnitId, companyId);
	const data = createCanvassFormCustomizedReportData(record, company);
	const isSaved = currentLayout.status === "saved";

	return (
		<ReportPreviewDrawer
			isOpen={isOpen}
			eyebrow="Purchasing document"
			title="Canvass Form Preview"
			description="Preview the report using its Customized Reports layout."
			onClose={onClose}
			onGeneratePdf={isSaved ? () => {
				void openCustomizedReportPdf(currentLayout.layout, data, record.transNo || "CF-draft")
					.catch((error: unknown) => toast.error(getApiErrorMessage(error, "Unable to generate the canvass form PDF.")));
			} : undefined}
		>
			{isSaved ? (
				<iframe
					title={`Customized canvass form preview for ${record.transNo || "draft"}`}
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

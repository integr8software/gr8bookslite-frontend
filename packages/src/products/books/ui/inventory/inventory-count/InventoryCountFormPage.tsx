"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardList, History, Save } from "lucide-react";
import { InventoryCountHref } from "@gr8books/frontend/products/books/constants/inventory/inventory-count/InventoryCountConstants";
import {
	getInventoryCountTitle,
	useInventoryCountFormPage,
} from "@gr8books/frontend/products/books/hooks/inventory/inventory-count/useInventoryCountFormPage";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { openInventoryCountPdf } from "./InventoryCountPdf";
import { InventoryCountHeaderFields } from "./InventoryCountHeaderFields";
import { InventoryCountItemsTable } from "./InventoryCountItemsTable";
import { InventoryCountReportPreview } from "./InventoryCountReportPreview";
import { InventoryCountUploadHistoryDialog } from "./InventoryCountUploadHistoryDialog";

export function InventoryCountFormPage() {
	const page = useInventoryCountFormPage();

	return (
		<>
			<form className="grid gap-5" onSubmit={page.handleSubmit}>
				<ModuleHeader
					variant="panel"
					titleAs="h1"
					title={getInventoryCountTitle(page.mode, page.values.countNo)}
					description={
						page.mode === "view"
							? "Review inventory count details, counted quantities, and variances."
							: "Complete warehouse count details and item quantities before saving."
					}
					eyebrow={
						<>
							<ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
							Inventory Count
						</>
					}
					actions={
						<div className="flex flex-wrap gap-2">
							<Link
								href={InventoryCountHref}
								className={moduleHeaderActionClassNames.secondary}
							>
								<ArrowLeft className="h-4 w-4" aria-hidden="true" />
								Back
							</Link>
							<ReportPreviewAction
								onPreview={() => page.setIsReportPreviewOpen(true)}
							/>
							<button
								type="button"
								className={moduleHeaderActionClassNames.secondary}
								onClick={() => page.setIsUploadHistoryDialogOpen(true)}
							>
								<History className="h-4 w-4" aria-hidden="true" />
								Upload Count History
							</button>
							{!page.isReadonly ? (
								<>
									<TransactionCopyFromDropdown
										records={page.copyFromRecords}
										sources={["Sales Order", "Job Order"]}
										onApply={page.copyFromSourceTransactions}
									/>
									<button
										type="submit"
										className={moduleHeaderActionClassNames.primary}
									>
										<Save className="h-4 w-4" aria-hidden="true" />
										Save
									</button>
								</>
							) : null}
						</div>
					}
				/>

				<InventoryCountHeaderFields
					isReadonly={page.isReadonly}
					values={page.values}
					onChange={page.updateField}
				/>

				<InventoryCountItemsTable
					isReadonly={page.isReadonly}
					rows={page.values.lines}
					onRowsChange={page.updateLines}
				/>
			</form>
			<InventoryCountReportPreview
				isOpen={page.isReportPreviewOpen}
				values={page.values}
				onClose={() => page.setIsReportPreviewOpen(false)}
				onPrint={() => openInventoryCountPdf(page.values)}
			/>
			<InventoryCountUploadHistoryDialog
				isOpen={page.isUploadHistoryDialogOpen}
				rows={page.values.uploadHistory}
				onClose={() => page.setIsUploadHistoryDialogOpen(false)}
			/>
		</>
	);
}

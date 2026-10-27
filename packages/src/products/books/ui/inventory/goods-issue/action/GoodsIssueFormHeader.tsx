import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import { GoodsIssueHref } from "@gr8books/frontend/products/books/constants/inventory/goods-issue/GoodsIssueConstants";
import type {
	GoodsIssueActionMode,
	GoodsIssueFormHeaderProps,
} from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

export function GoodsIssueFormHeader({
	copyFromRecords,
	mode,
	onCopyFromMaterialRequest,
	onPreview,
	onSubmit,
	values,
}: GoodsIssueFormHeaderProps) {
	const title =
		mode === "view"
			? `View Goods Issue | ${values.transactionNo}`
			: mode === "edit"
				? `Edit Goods Issue | ${values.transactionNo}`
				: "Add Goods Issue";

	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			eyebrow={values.transactionType || "Goods Issue"}
			title={title}
			description={
				mode === "view"
					? "Review transaction, warehouse, references, and issued item entries."
					: "Complete transaction, warehouse, Party Code, references, and issued item entries before saving."
			}
			actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
			actions={
				<GoodsIssueHeaderActions
					copyFromRecords={copyFromRecords}
					mode={mode}
					onCopyFromMaterialRequest={onCopyFromMaterialRequest}
					onPreview={onPreview}
					onSubmit={onSubmit}
				/>
			}
		/>
	);
}

function GoodsIssueHeaderActions({
	copyFromRecords,
	mode,
	onCopyFromMaterialRequest,
	onPreview,
	onSubmit,
}: {
	copyFromRecords: AppCopyFromRecord[];
	mode: GoodsIssueActionMode;
	onCopyFromMaterialRequest: (recordIds: string[]) => void;
	onPreview: () => void;
	onSubmit: () => void;
}) {
	const overflowItems = createOverflowItems(onSubmit);

	return (
		<>
			<Link href={GoodsIssueHref} className={moduleHeaderActionClassNames.secondary}>
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Back
			</Link>
			<ReportPreviewAction onPreview={onPreview} />
			{mode === "view" ? null : (
				<>
					<TransactionCopyFromDropdown
						records={copyFromRecords}
						sources={[
							"Receiving Report",
							"Material Request",
							"Inventory Count",
							"Job Order",
						]}
						onApply={onCopyFromMaterialRequest}
					/>
					<div className="flex lg:hidden">
						<ModuleActionMenu
							className="[&>button]:h-10 [&>button]:w-10"
							items={overflowItems}
							label="Goods Issue actions"
						/>
					</div>
					<div className="hidden items-center gap-2 lg:flex">
						<Link
							href={GoodsIssueHref}
							className={moduleHeaderActionClassNames.secondary}
						>
							<X className="h-4 w-4" aria-hidden="true" />
							Cancel
						</Link>
						<button
							type="button"
							onClick={onSubmit}
							className={moduleHeaderActionClassNames.primary}
						>
							<Save className="h-4 w-4" aria-hidden="true" />
							Save
						</button>
					</div>
				</>
			)}
		</>
	);
}

function createOverflowItems(onSubmit: () => void): ModuleActionMenuItem[] {
	return [
		{ href: GoodsIssueHref, icon: X, label: "Cancel", type: "link" },
		{
			icon: Save,
			label: "Save",
			onSelect: onSubmit,
			tone: "primary",
			type: "button",
		},
	];
}

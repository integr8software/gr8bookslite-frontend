import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import type {
	DeliveryReceiptActionMode,
	DeliveryReceiptFormHeaderProps,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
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

export function DeliveryReceiptFormHeader({
	copyFromRecords,
	mode,
	onCopyFrom,
	onPreview,
	onSubmit,
	values,
}: DeliveryReceiptFormHeaderProps) {
	const title =
		mode === "view"
			? `View Delivery Receipt | ${values.transactionNo}`
			: mode === "edit"
				? `Edit Delivery Receipt | ${values.transactionNo}`
				: "Add Delivery Receipt";

	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			eyebrow="Delivery Receipt"
			title={title}
			description={
				mode === "view"
					? "Review delivery details, customer billing, vehicle information, and item entries."
					: "Complete Party Code details, delivery information, vehicle information, and item entries before saving."
			}
			actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
			actions={
				<DeliveryReceiptHeaderActions
					copyFromRecords={copyFromRecords}
					mode={mode}
					onCopyFrom={onCopyFrom}
					onPreview={onPreview}
					onSubmit={onSubmit}
				/>
			}
		/>
	);
}

function DeliveryReceiptHeaderActions({
	copyFromRecords,
	mode,
	onCopyFrom,
	onPreview,
	onSubmit,
}: {
	copyFromRecords: AppCopyFromRecord[];
	mode: DeliveryReceiptActionMode;
	onCopyFrom: (recordIds: string[]) => void;
	onPreview: () => void;
	onSubmit: () => void;
}) {
	const overflowItems = createOverflowItems(onSubmit);

	return (
		<>
			<Link
				href={DeliveryReceiptHref}
				className={moduleHeaderActionClassNames.secondary}
			>
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Back
			</Link>
			<ReportPreviewAction onPreview={onPreview} />
			{mode === "view" ? null : (
				<>
					<TransactionCopyFromDropdown
						records={copyFromRecords}
						sources={["Sales Order", "Pick List"]}
						restrictToSameParty
						onApply={onCopyFrom}
					/>
					<div className="flex lg:hidden">
						<ModuleActionMenu
							className="[&>button]:h-10 [&>button]:w-10"
							items={overflowItems}
							label="Delivery Receipt actions"
						/>
					</div>
					<div className="hidden items-center gap-2 lg:flex">
						<Link
							href={DeliveryReceiptHref}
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
		{
			href: DeliveryReceiptHref,
			icon: X,
			label: "Cancel",
			type: "link",
		},
		{
			icon: Save,
			label: "Save",
			onSelect: onSubmit,
			tone: "primary",
			type: "button",
		},
	];
}

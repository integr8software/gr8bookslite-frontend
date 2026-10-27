import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import { BillingHref } from "@gr8books/frontend/products/books/constants/sales/billing/BillingConstants";
import type {
	BillingActionMode,
	BillingFormValues,
} from "@gr8books/frontend/products/books/types/sales/billing/BillingTypes";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
	TransactionCopyFromDropdown,
	type AppCopyFromRecord,
} from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

type BillingFormHeaderProps = {
	mode: BillingActionMode;
	recordId?: string;
	onPreview: () => void;
	values: BillingFormValues;
	onSubmit: () => void;
};

export function BillingFormHeader({
	mode,
	recordId,
	onPreview,
	onSubmit,
	values,
}: BillingFormHeaderProps) {
	const title =
		mode === "view"
			? `View Billing | ${values.transactionNo}`
			: mode === "edit"
				? `Edit Billing | ${values.transactionNo}`
				: "Add Billing";

	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			eyebrow={values.referenceNo || "Billing"}
			title={title}
			description={
				mode === "view"
					? "Review customer billing details, taxes, and billing line entries."
					: "Complete customer details, billing references, taxes, and billing entries before saving."
			}
			actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
			actions={
				<BillingHeaderActions
					mode={mode}
					recordId={recordId}
					onPreview={onPreview}
					onSubmit={onSubmit}
				/>
			}
		/>
	);
}

function BillingHeaderActions({
	mode,
	recordId,
	onPreview,
	onSubmit,
}: {
	mode: BillingActionMode;
	recordId?: string;
	onPreview: () => void;
	onSubmit: () => void;
}) {
	const overflowItems = createOverflowItems(onSubmit);

	return (
		<>
			{mode === "view" ? (
				<ModuleTransactionViewActions
					backHref={BillingHref}
					onPreview={onPreview}
					editHref={recordId ? `${BillingHref}/edit/${recordId}` : undefined}
				/>
			) : (
				<>
					<Link
						href={BillingHref}
						className={moduleHeaderActionClassNames.secondary}
					>
						<ArrowLeft className="h-4 w-4" aria-hidden="true" />
						Back
					</Link>
					<ReportPreviewAction onPreview={onPreview} />
					<TransactionCopyFromDropdown
						records={BillingCopyFromRecords}
						sources={["SQ"]}
						onApply={() => undefined}
					/>
					<div className="flex lg:hidden">
						<ModuleActionMenu
							className="[&>button]:h-10 [&>button]:w-10"
							items={overflowItems}
							label="Billing actions"
						/>
					</div>
					<div className="hidden items-center gap-2 lg:flex">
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
			href: BillingHref,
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

const BillingCopyFromRecords: AppCopyFromRecord[] = [];

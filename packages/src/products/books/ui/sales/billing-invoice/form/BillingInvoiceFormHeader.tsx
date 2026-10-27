import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { BillingInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import type {
	BillingInvoiceActionMode,
	BillingInvoiceFormValues,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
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

type BillingInvoiceFormHeaderProps = {
	mode: BillingInvoiceActionMode;
	onPreview: () => void;
	onSaveDraft: () => void;
	values: BillingInvoiceFormValues;
	onSubmit: () => void;
};

export function BillingInvoiceFormHeader({
	mode,
	onPreview,
	onSaveDraft,
	onSubmit,
	values,
}: BillingInvoiceFormHeaderProps) {
	const title =
		mode === "view"
			? `View Billing Invoice | ${values.transactionNo}`
			: mode === "edit"
				? `Edit Billing Invoice | ${values.transactionNo}`
				: "Add Billing Invoice";

	return (
		<ModuleHeader
			variant="panel"
			titleAs="h1"
			eyebrow={values.referenceNo || "Billing Invoice"}
			title={title}
			description={
				mode === "view"
					? "Review customer billing details, taxes, shipment references, and line entries."
					: "Complete customer details, billing references, shipment details, taxes, and line entries before saving."
			}
			actionsClassName="items-center justify-start gap-2 sm:shrink-0 sm:justify-end [&>a]:shrink-0 [&>button]:shrink-0"
			actions={
				<BillingInvoiceHeaderActions
					mode={mode}
					onPreview={onPreview}
					onSaveDraft={onSaveDraft}
					onSubmit={onSubmit}
				/>
			}
		/>
	);
}

function BillingInvoiceHeaderActions({
	mode,
	onPreview,
	onSaveDraft,
	onSubmit,
}: {
	mode: BillingInvoiceActionMode;
	onPreview: () => void;
	onSaveDraft: () => void;
	onSubmit: () => void;
}) {
	const overflowItems = createOverflowItems(onSubmit, onSaveDraft);

	return (
		<>
			<Link
				href={BillingInvoiceHref}
				className={moduleHeaderActionClassNames.secondary}
			>
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Back
			</Link>
			<ReportPreviewAction onPreview={onPreview} />
			{mode === "view" ? null : (
				<>
					<TransactionCopyFromDropdown
						records={BillingInvoiceCopyFromRecords}
						sources={["Sales Quotation"]}
						onApply={() => undefined}
					/>
					<div className="flex lg:hidden">
						<ModuleActionMenu
							className="[&>button]:h-10 [&>button]:w-10"
							items={overflowItems}
							label="Billing Invoice actions"
						/>
					</div>
					<div className="hidden items-center gap-2 lg:flex">
						<button type="button" onClick={onSaveDraft} className={moduleHeaderActionClassNames.secondary}>
							<Save className="h-4 w-4" aria-hidden="true" />
							Save As Draft
						</button>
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

function createOverflowItems(onSubmit: () => void, onSaveDraft: () => void): ModuleActionMenuItem[] {
	return [
		{ icon: Save, label: "Save As Draft", onSelect: onSaveDraft, type: "button" },
		{
			icon: Save,
			label: "Save",
			onSelect: onSubmit,
			tone: "primary",
			type: "button",
		},
	];
}

const BillingInvoiceCopyFromRecords: AppCopyFromRecord[] = [];

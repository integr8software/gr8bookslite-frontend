import { Ban, CheckCircle2, Edit3, Eye, ThumbsDown, Undo2 } from "lucide-react";
import { useState } from "react";
import {
	BillingInvoiceActiveStatus,
	BillingInvoicePostedStatus,
	BillingInvoiceCancelledStatus,
	BillingInvoiceClosedStatus,
	BillingInvoiceDisapprovedStatus,
	BillingInvoiceDraftStatus,
	BillingInvoiceHref,
	BillingInvoicePendingStatus,
} from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import type {
	BillingInvoiceRecord,
	BillingInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function BillingInvoiceRecordActions({
	onUpdateStatus,
	record,
}: {
	onUpdateStatus: (
		record: BillingInvoiceRecord,
		status: BillingInvoiceStatus,
	) => void;
	record: BillingInvoiceRecord;
}) {
	const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
	const isPosted = record.status === BillingInvoicePostedStatus;
	const isDisapproved = record.status === BillingInvoiceDisapprovedStatus;
	const isCancelled = record.status === BillingInvoiceCancelledStatus;
	const canEdit = canEditBillingInvoiceStatus(record.status);
	const postLabel = isPosted ? "Undo Posted" : "Post";
	const disapproveLabel = isDisapproved ? "Undo Disapproved" : "Disapprove";
	const cancelLabel = isCancelled ? "Uncancelled" : "Cancel";
	const undoStatus = BillingInvoiceActiveStatus;
	const cancelStatus = isCancelled
		? BillingInvoiceDraftStatus
		: BillingInvoiceCancelledStatus;
	const overflowItems: ModuleActionMenuItem[] = [
		{
			disabled: !canPostBillingInvoiceStatus(record.status),
			icon: isPosted ? Undo2 : CheckCircle2,
			label: postLabel,
			onSelect: () =>
				onUpdateStatus(
					record,
					isPosted ? undoStatus : BillingInvoicePostedStatus,
				),
			type: "button",
		},
		{
			disabled: !canDisapproveBillingInvoiceStatus(record.status),
			icon: isDisapproved ? Undo2 : ThumbsDown,
			label: disapproveLabel,
			onSelect: () =>
				onUpdateStatus(
					record,
					isDisapproved ? undoStatus : BillingInvoiceDisapprovedStatus,
				),
			tone: isDisapproved ? "default" : "danger",
			type: "button",
		},
		{
			disabled: !canCancelBillingInvoiceStatus(record.status),
			icon: isCancelled ? Undo2 : Ban,
			label: cancelLabel,
			onSelect: () => setIsCancelDialogOpen(true),
			tone: isCancelled ? "default" : "danger",
			type: "button",
		},
	];

	return (
		<>
			<ModuleTableActions className="!justify-center">
				<ModuleTableActionLink
					href={`${BillingInvoiceHref}/view/${record.id}`}
					icon={Eye}
					label={`View billing invoice ${record.transactionNo}`}
					title="View"
					variant="view"
				/>
				{canEdit ? (
					<ModuleTableActionLink
						href={`${BillingInvoiceHref}/edit/${record.id}`}
						icon={Edit3}
						label={`Edit billing invoice ${record.transactionNo}`}
						title="Edit"
						variant="edit"
					/>
				) : (
					<ModuleTableActionButton
						disabled
						icon={Edit3}
						label={`Edit billing invoice ${record.transactionNo}`}
						title="Edit"
						variant="edit"
					/>
				)}
				<ModuleActionMenu
					className="[&>button]:h-9 [&>button]:w-9"
					items={overflowItems}
					label={`More actions for billing invoice ${record.transactionNo}`}
				/>
			</ModuleTableActions>
			<AppDialog
				confirmLabel={cancelLabel}
				description={`This will mark billing invoice ${record.transactionNo} as ${cancelStatus}.`}
				iconTone={isCancelled ? "question" : "error"}
				isOpen={isCancelDialogOpen}
				title={`${cancelLabel} billing invoice?`}
				tone={isCancelled ? "success" : "danger"}
				onCancel={() => setIsCancelDialogOpen(false)}
				onConfirm={() => {
					onUpdateStatus(record, cancelStatus);
					setIsCancelDialogOpen(false);
				}}
			/>
		</>
	);
}

function canEditBillingInvoiceStatus(status: BillingInvoiceStatus) {
	return (
		status === BillingInvoiceActiveStatus ||
		status === BillingInvoiceDraftStatus ||
		status === BillingInvoicePendingStatus
	);
}

function canPostBillingInvoiceStatus(status: BillingInvoiceStatus) {
	return (
		status === BillingInvoiceActiveStatus ||
		status === BillingInvoiceDraftStatus ||
		status === BillingInvoicePendingStatus ||
		status === BillingInvoicePostedStatus
	);
}

function canDisapproveBillingInvoiceStatus(status: BillingInvoiceStatus) {
	return (
		status === BillingInvoiceActiveStatus ||
		status === BillingInvoiceDraftStatus ||
		status === BillingInvoicePendingStatus ||
		status === BillingInvoiceDisapprovedStatus
	);
}

function canCancelBillingInvoiceStatus(status: BillingInvoiceStatus) {
	return status !== BillingInvoiceClosedStatus;
}


import { Ban, CheckCircle2, Edit3, Eye, RotateCcw, ThumbsDown, Undo2 } from "lucide-react";
import {
	DeliveryReceiptHref,
	DeliveryReceiptStatuses,
} from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import type {
	DeliveryReceiptRecord,
	DeliveryReceiptStatus,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function DeliveryReceiptRecordActions({
	onReverse,
	onUpdateStatus,
	record,
}: {
	onReverse: (record: DeliveryReceiptRecord) => void;
	onUpdateStatus: (
		record: DeliveryReceiptRecord,
		status: DeliveryReceiptStatus,
	) => void;
	record: DeliveryReceiptRecord;
}) {
	const isPosted = record.status === DeliveryReceiptStatuses.posted;
	const isDisapproved = record.status === DeliveryReceiptStatuses.disapproved;
	const isCancelled = record.status === DeliveryReceiptStatuses.cancelled;
	// A reversed DR is final: no re-post, uncancel, or edit (the backend rejects them too).
	const isReversed = isCancelled && Boolean(record.formValues?.reversal);
	const canEdit = canEditDeliveryReceiptStatus(record.status);
	const undoStatus: DeliveryReceiptStatus = DeliveryReceiptStatuses.draft;
	const cancelStatus: DeliveryReceiptStatus = isCancelled
		? DeliveryReceiptStatuses.draft
		: DeliveryReceiptStatuses.cancelled;
	const overflowItems: ModuleActionMenuItem[] = [
		isPosted
			? {
					icon: RotateCcw,
					label: "Reverse",
					onSelect: () => onReverse(record),
					tone: "danger",
					type: "button",
				}
			: {
					disabled: isReversed || !canPostDeliveryReceiptStatus(record.status),
					icon: CheckCircle2,
					label: "Post",
					onSelect: () => onUpdateStatus(record, DeliveryReceiptStatuses.posted),
					type: "button",
				},
		{
			disabled: isReversed || !canDisapproveDeliveryReceiptStatus(record.status),
			icon: isDisapproved ? Undo2 : ThumbsDown,
			label: isDisapproved ? "Undo Disapproved" : "Disapprove",
			onSelect: () =>
				onUpdateStatus(
					record,
					isDisapproved ? undoStatus : DeliveryReceiptStatuses.disapproved,
				),
			tone: isDisapproved ? "default" : "danger",
			type: "button",
		},
		{
			disabled: isReversed || !canCancelDeliveryReceiptStatus(record.status),
			icon: isCancelled ? Undo2 : Ban,
			label: isReversed ? "Reversed" : isCancelled ? "Uncancelled" : "Cancel",
			onSelect: () => onUpdateStatus(record, cancelStatus),
			tone: isCancelled ? "default" : "danger",
			type: "button",
		},
	];

	return (
		<ModuleTableActions className="!justify-center">
			<ModuleTableActionLink
				href={`${DeliveryReceiptHref}/view/${record.id}`}
				icon={Eye}
				label={`View delivery receipt ${record.transactionNo}`}
				title="View"
				variant="view"
			/>
			{canEdit ? (
				<ModuleTableActionLink
					href={`${DeliveryReceiptHref}/edit/${record.id}`}
					icon={Edit3}
					label={`Edit delivery receipt ${record.transactionNo}`}
					title="Edit"
					variant="edit"
				/>
			) : (
				<ModuleTableActionButton
					disabled
					icon={Edit3}
					label={`Edit delivery receipt ${record.transactionNo}`}
					title="Edit"
					variant="edit"
				/>
			)}
			<ModuleActionMenu
				className="[&>button]:h-9 [&>button]:w-9"
				items={overflowItems}
				label={`More actions for delivery receipt ${record.transactionNo}`}
			/>
		</ModuleTableActions>
	);
}

// Editing a posted DR sends it back to approval (the backend blocks it once a Sales Invoice uses it).
function canEditDeliveryReceiptStatus(status: DeliveryReceiptStatus) {
	return (
		status === DeliveryReceiptStatuses.draft ||
		status === DeliveryReceiptStatuses.forApproval ||
		status === DeliveryReceiptStatuses.posted
	);
}

function canPostDeliveryReceiptStatus(status: DeliveryReceiptStatus) {
	return (
		status === DeliveryReceiptStatuses.draft ||
		status === DeliveryReceiptStatuses.forApproval ||
		status === DeliveryReceiptStatuses.posted
	);
}

function canDisapproveDeliveryReceiptStatus(status: DeliveryReceiptStatus) {
	return (
		status === DeliveryReceiptStatuses.draft ||
		status === DeliveryReceiptStatuses.forApproval ||
		status === DeliveryReceiptStatuses.disapproved
	);
}

function canCancelDeliveryReceiptStatus(status: DeliveryReceiptStatus) {
	return status !== DeliveryReceiptStatuses.posted;
}

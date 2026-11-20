"use client";

import { useState } from "react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { validateDeliveryReceiptReversalReason } from "@gr8books/frontend/products/books/validations/inventory/delivery-receipt/DeliveryReceiptValidation";

/**
 * Confirms the one-time reversal of a posted DR. The reason is required and saved in the audit trail.
 * Render with `key={receipt?.id}` so the reason resets for each receipt.
 */
export function DeliveryReceiptReverseDialog({
	receipt,
	onCancel,
	onConfirm,
}: {
	receipt: DeliveryReceiptRecord | null;
	onCancel: () => void;
	onConfirm: (reason: string) => Promise<void>;
}) {
	const [reason, setReason] = useState("");
	const [touched, setTouched] = useState(false);
	const reasonError = validateDeliveryReceiptReversalReason(reason);
	const salesOrderNo = receipt?.formValues?.soNo || receipt?.referenceNo || "";

	return (
		<AppDialog
			isOpen={Boolean(receipt)}
			tone="danger"
			maxWidthClassName="max-w-lg"
			title={`Reverse Delivery Receipt ${receipt?.transactionNo ?? ""}`.trim()}
			description={
				salesOrderNo
					? `Reversing restores the delivered qty to Sales Order ${salesOrderNo} and returns the stock. The DR becomes Cancelled. This cannot be undone.`
					: "Reversing returns the delivered stock. The DR becomes Cancelled. This cannot be undone."
			}
			confirmLabel="Reverse"
			pendingLabel="Reversing..."
			cancelLabel="Keep posted"
			closeOnBackdrop={false}
			isConfirmDisabled={Boolean(reasonError)}
			onCancel={onCancel}
			onConfirm={async () => {
				setTouched(true);
				if (!reasonError) await onConfirm(reason.trim());
			}}
			content={
				<div className="grid gap-2 text-sm text-darknavy">
					<label className="grid gap-1 font-medium" htmlFor="delivery-receipt-reversal-reason">
						Reason for reversal *
						<textarea
							id="delivery-receipt-reversal-reason"
							className="min-h-20 rounded border border-darknavy/20 px-3 py-2 font-normal"
							maxLength={500}
							value={reason}
							onBlur={() => setTouched(true)}
							onChange={(event) => setReason(event.target.value)}
							placeholder="e.g. Customer returned the goods"
						/>
					</label>
					{touched && reasonError ? <p className="text-xs text-coralpink">{reasonError}</p> : null}
				</div>
			}
		/>
	);
}

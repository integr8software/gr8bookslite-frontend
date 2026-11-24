"use client";

import { useState } from "react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { validateSalesInvoiceVoidReason } from "@gr8books/frontend/products/books/validations/sales/sales-invoice/SalesInvoiceValidation";

/**
 * Voids an issued Sales Invoice. The reason is required and kept in the void audit; the SI No is never reused.
 * Render with `key={invoice?.id}` so the reason resets for each invoice.
 */
export function SalesInvoiceVoidDialog({
	invoice,
	onCancel,
	onConfirm,
}: {
	invoice: SalesInvoiceRecord | null;
	onCancel: () => void;
	onConfirm: (reason: string) => Promise<void>;
}) {
	const [reason, setReason] = useState("");
	const [touched, setTouched] = useState(false);
	const reasonError = validateSalesInvoiceVoidReason(reason);

	return (
		<AppDialog
			isOpen={Boolean(invoice)}
			tone="danger"
			maxWidthClassName="max-w-lg"
			title={`Void Sales Invoice ${invoice?.invoiceNo ?? ""}`.trim()}
			description="The invoice becomes Cancelled and its SI No stays issued (it is never reused). The reason is saved in the audit trail."
			confirmLabel="Void"
			pendingLabel="Voiding..."
			cancelLabel="Keep invoice"
			closeOnBackdrop={false}
			isConfirmDisabled={Boolean(reasonError)}
			onCancel={onCancel}
			onConfirm={async () => {
				setTouched(true);
				if (!reasonError) await onConfirm(reason.trim());
			}}
			content={
				<div className="grid gap-2 text-sm text-darknavy">
					<label className="grid gap-1 font-medium" htmlFor="sales-invoice-void-reason">
						Reason for voiding *
						<textarea
							id="sales-invoice-void-reason"
							className="min-h-20 rounded border border-darknavy/20 px-3 py-2 font-normal"
							maxLength={500}
							value={reason}
							onBlur={() => setTouched(true)}
							onChange={(event) => setReason(event.target.value)}
							placeholder="e.g. Wrong customer"
						/>
					</label>
					{touched && reasonError ? <p className="text-xs text-coralpink">{reasonError}</p> : null}
				</div>
			}
		/>
	);
}

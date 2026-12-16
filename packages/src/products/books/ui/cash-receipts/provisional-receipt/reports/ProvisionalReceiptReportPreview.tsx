"use client";

import { calculateProvisionalReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/provisional-receipt/ProvisionalReceiptData";
import type { ProvisionalReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipts/provisional-receipt/ProvisionalReceiptTypes";
import { ReceiptCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/shared/ReceiptCustomizedReportPreview";

type ProvisionalReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: ProvisionalReceiptFormValues;
};

export function ProvisionalReceiptReportPreview({ isOpen, onClose, values }: ProvisionalReceiptReportPreviewProps) {
	const totals = calculateProvisionalReceiptTotals(values.lineEntries);

	return (
		<ReceiptCustomizedReportPreview
			className="provisional-receipt-report-preview-drawer"
			isOpen={isOpen}
			onClose={onClose}
			values={values}
			receiptAmount={Math.max(totals.credit, totals.debit)}
			moduleCode="PVR"
			reportId="cash-receipts-provisional-receipt"
			label="Provisional Receipt"
		/>
	);
}

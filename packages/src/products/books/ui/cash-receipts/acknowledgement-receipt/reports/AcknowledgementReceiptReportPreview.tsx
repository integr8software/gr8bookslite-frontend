"use client";

import { calculateAcknowledgementReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import type { AcknowledgementReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { ReceiptCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/shared/ReceiptCustomizedReportPreview";

type AcknowledgementReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: AcknowledgementReceiptFormValues;
};

export function AcknowledgementReceiptReportPreview({ isOpen, onClose, values }: AcknowledgementReceiptReportPreviewProps) {
	const totals = calculateAcknowledgementReceiptTotals(values.lineEntries);

	return (
		<ReceiptCustomizedReportPreview
			className="acknowledgement-receipt-report-preview-drawer"
			isOpen={isOpen}
			onClose={onClose}
			values={values}
			receiptAmount={Math.max(totals.credit, totals.debit)}
			moduleCode="AR"
			reportId="cash-receipts-acknowledgement-receipt"
			label="Acknowledgement Receipt"
		/>
	);
}

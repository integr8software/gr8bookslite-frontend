"use client";

import { calculateOfficialReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import type { OfficialReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";
import { ReceiptCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/shared/ReceiptCustomizedReportPreview";

type OfficialReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: OfficialReceiptFormValues;
};

export function OfficialReceiptReportPreview({ isOpen, onClose, values }: OfficialReceiptReportPreviewProps) {
	const totals = calculateOfficialReceiptTotals(values.lineEntries);

	return (
		<ReceiptCustomizedReportPreview
			className="official-receipt-report-preview-drawer"
			isOpen={isOpen}
			onClose={onClose}
			values={values}
			receiptAmount={Math.max(totals.credit, totals.debit)}
			moduleCode="OR"
			reportId="cash-receipts-official-receipt"
			label="Official Receipt"
		/>
	);
}

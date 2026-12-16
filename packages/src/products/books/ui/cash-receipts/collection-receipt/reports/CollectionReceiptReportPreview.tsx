"use client";

import { calculateCollectionReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import type { CollectionReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { ReceiptCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/shared/ReceiptCustomizedReportPreview";

type CollectionReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: CollectionReceiptFormValues;
};

export function CollectionReceiptReportPreview({ isOpen, onClose, values }: CollectionReceiptReportPreviewProps) {
	const totals = calculateCollectionReceiptTotals(values.lineEntries);

	return (
		<ReceiptCustomizedReportPreview
			className="collection-receipt-report-preview-drawer"
			isOpen={isOpen}
			onClose={onClose}
			values={values}
			receiptAmount={Math.max(totals.credit, totals.debit)}
			moduleCode="CR"
			reportId="cash-receipts-collection-receipt"
			label="Collection Receipt"
		/>
	);
}

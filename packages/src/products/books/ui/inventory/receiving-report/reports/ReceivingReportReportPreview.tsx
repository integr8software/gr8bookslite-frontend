"use client";

import { createReceivingReportReportValues } from "@gr8books/frontend/products/books/data/inventory/receiving-report/ReceivingReportCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export type ReceivingReportReportLine = {
	id: string;
	barcode: string;
	description: string;
	uom: string;
	cost: string;
	poQty: string;
	rrQty: string;
	grossAmount: string;
	vatAmount: string;
	ewtAmount: string;
	netAmount: string;
};

export type ReceivingReportReportValues = {
	address: string;
	contactNo: string;
	deliveryDate: string;
	drNo: string;
	documentDate: string;
	lines: ReceivingReportReportLine[];
	poNo: string;
	prNo: string;
	transNo: string;
	vceCode: string;
	vceName: string;
};

export type ReceivingReportReportTotals = {
	ewtAmount: number;
	grossAmount: number;
	netAmount: number;
	vatAmount: number;
};

type ReceivingReportReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	totals: ReceivingReportReportTotals;
	values: ReceivingReportReportValues;
};

/** Receiving Report Print Preview, rendered from the RR Customized Reports layout. */
export function ReceivingReportReportPreview({
	isOpen,
	onClose,
	totals,
	values,
}: ReceivingReportReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			className="receiving-report-preview-drawer"
			isOpen={isOpen}
			onClose={onClose}
			values={createReceivingReportReportValues(values, totals)}
			moduleCode="RR"
			reportId="inventory-receiving-report"
			label="Receiving Report"
		/>
	);
}

/** Row and format helpers below are still used by the legacy pdfMake Receiving Report (`ReceivingReportPdf.ts`). */
export function createReceivingReportReportRows(values: ReceivingReportReportValues) {
	return values.lines
		.filter((line) =>
			[
				line.barcode,
				line.description,
				line.uom,
				line.cost,
				line.poQty,
				line.rrQty,
				line.grossAmount,
				line.vatAmount,
				line.netAmount,
			].some((value) => value.trim()),
		)
		.map((line) => ({
			barcode: line.barcode,
			description: line.description,
			uom: line.uom,
			cost: formatReportAmount(line.cost),
			poQty: formatReportQuantity(line.poQty),
			rrQty: formatReportQuantity(line.rrQty),
			grossAmount: formatReportAmount(line.grossAmount),
			vatAmount: formatReportAmount(line.vatAmount),
			netAmount: formatReportAmount(line.netAmount),
		}));
}

export function formatReportDate(value: string) {
	if (!value) {
		return "";
	}

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return new Intl.DateTimeFormat("en-US", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	}).format(date);
}

export function formatReportCode(value: string) {
	const numeric = value.replace(/\D/g, "");

	return numeric ? numeric.slice(-6).padStart(6, "0") : "000400";
}

export function formatReportNumberAmount(value: number) {
	return new Intl.NumberFormat("en-US", {
		maximumFractionDigits: 2,
		minimumFractionDigits: 2,
	}).format(Number.isFinite(value) ? value : 0);
}

function formatReportAmount(value: string) {
	return formatReportNumberAmount(parseMoneyNumberInput(value));
}

function formatReportQuantity(value: string) {
	return formatReportNumberAmount(parseMoneyNumberInput(value));
}

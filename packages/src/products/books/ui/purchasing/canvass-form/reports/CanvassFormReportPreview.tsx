"use client";

import {
	formatCanvassFormAmount,
	formatCanvassFormDate,
	getCanvassFormTotal,
	normalizeCanvassFormItem,
} from "@gr8books/frontend/products/books/data/purchasing/canvass-form/CanvassFormData";
import type { CanvassFormRecord } from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import { ReportCompanyHeader } from "@gr8books/frontend/shared/ui/reports/ReportCompanyHeader";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { openCanvassFormPdf } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/reports/CanvassFormPdf";

type CanvassFormReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	record: CanvassFormRecord;
};

export function CanvassFormReportPreview({
	isOpen,
	onClose,
	record,
}: CanvassFormReportPreviewProps) {
	return (
		<ReportPreviewDrawer
			isOpen={isOpen}
			eyebrow="Purchasing document"
			title="Print Preview"
			description="Review the printable canvass form layout."
			onClose={onClose}
			onGeneratePdf={() => openCanvassFormPdf(record)}
		>
			<CanvassFormReportDocument record={record} />
		</ReportPreviewDrawer>
	);
}

export function CanvassFormReportDocument({ record }: { record: CanvassFormRecord }) {
	return (
		<div className="overflow-x-auto bg-white p-4">
			<div className="mx-auto w-230 bg-white p-4 text-[12px] text-black">
				<div className="border border-black">
					<ReportCompanyHeader paddingClassName="p-4" />
					<div className="grid grid-cols-[1fr_220px] items-end border-t border-black px-3 py-2">
						<div className="text-2xl font-black uppercase leading-none">
							CANVASS FORM
						</div>
						<div className="text-right font-bold">
							<p>Document Date: {formatCanvassFormDate(record.documentDate)}</p>
							<p>Trans No.: {record.transNo}</p>
							{record.prNo ? <p>PR No.: {record.prNo}</p> : null}
							{record.poNo ? <p>PO No.: {record.poNo}</p> : null}
						</div>
					</div>
					<div className="grid grid-cols-2 border-t border-black">
						<InfoCell label="Requested By" value={record.requestedBy} />
						<InfoCell label="Required Before" value={formatCanvassFormDate(record.requiredBefore)} />
						<InfoCell label="Terms of Payment" value={record.termsOfPayment} />
						<InfoCell label="Currency" value={record.currency} />
						<InfoCell label="Status" value={record.status} />
						{record.prNo ? <InfoCell label="PR No." value={record.prNo} /> : null}
						{record.poNo ? <InfoCell label="PO No." value={record.poNo} /> : null}
					</div>
					<div className="min-h-14 border-t border-black px-1 py-1">
						<span className="font-bold">Remarks:</span> {record.remarks}
					</div>
					<table className="w-full border-collapse text-[10px]">
						<thead>
							<tr>
								{[
									"PR No.",
									"Item Code",
									"Description",
									"UOM",
									"Qty",
									"MOQ",
									"VAT Inc.",
									"VAT Ex.",
									"Supplier 1",
									"Cost 1",
									"Supplier 2",
									"Cost 2",
									"Supplier 3",
									"Cost 3",
									"Supplier 4",
									"Cost 4",
									"Selected",
									"Total",
								].map((header) => (
									<th key={header} className="border border-black px-1 py-1 text-left font-bold">
										{header}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{record.items.map((item) => {
								const normalized = normalizeCanvassFormItem(item);
								return (
									<tr key={item.id}>
										<td className="border border-black px-1 py-1">{item.prNo}</td>
										<td className="border border-black px-1 py-1">{item.itemCode}</td>
										<td className="border border-black px-1 py-1">{item.description}</td>
										<td className="border border-black px-1 py-1">{item.uom}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.quantity)}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.minimumOrderQuantity)}</td>
										<td className="border border-black px-1 py-1">{item.vatInclusive}</td>
										<td className="border border-black px-1 py-1">{item.vatExclusive}</td>
										<td className="border border-black px-1 py-1">{item.supplierName1}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.unitCost1)}</td>
										<td className="border border-black px-1 py-1">{item.supplierName2}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.unitCost2)}</td>
										<td className="border border-black px-1 py-1">{item.supplierName3}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.unitCost3)}</td>
										<td className="border border-black px-1 py-1">{item.supplierName4}</td>
										<td className="border border-black px-1 py-1 text-right">{formatCanvassFormAmount(item.unitCost4)}</td>
										<td className="border border-black px-1 py-1">{item.selectedSupplier}</td>
										<td className="border border-black px-1 py-1 text-right font-bold">{formatCanvassFormAmount(normalized.totalCost)}</td>
									</tr>
								);
							})}
						</tbody>
						<tfoot>
							<tr>
								<td colSpan={17} className="border border-black px-1 py-1 text-right font-bold">
									Total:
								</td>
								<td className="border border-black px-1 py-1 text-right font-bold">
									{formatCanvassFormAmount(getCanvassFormTotal(record))}
								</td>
							</tr>
						</tfoot>
					</table>
					<div className="grid grid-cols-3 border-t border-black">
						<SignatureCell label="Prepared by" />
						<SignatureCell label="Checked by" />
						<SignatureCell label="Approved by" />
					</div>
				</div>
			</div>
		</div>
	);
}

function InfoCell({ label, value }: { label: string; value: string }) {
	return (
		<div className="border-r border-b border-black px-1 py-1">
			<span className="font-bold">{label}:</span> {value}
		</div>
	);
}

function SignatureCell({ label }: { label: string }) {
	return <div className="min-h-16 border-r border-black px-1 py-1">{label}:</div>;
}

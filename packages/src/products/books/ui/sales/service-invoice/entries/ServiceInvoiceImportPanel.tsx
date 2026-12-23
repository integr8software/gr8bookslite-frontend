"use client";

import { useMemo, useState } from "react";
import { Upload } from "lucide-react";
import {
	createServiceInvoiceImportedLines,
	ServiceInvoiceLineImportFields,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import { useServiceInvoiceImportSource } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceImportSource";
import { useServiceInvoiceServicesState } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import type { ServiceInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ServiceInvoiceImportSourceFields } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceImportSourceFields";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";

type ServiceInvoiceImportPanelProps = {
	responsibilityCenterOptions: AppAdvancedDropdownOption[];
	onImport: (lines: ServiceInvoiceLineEntry[]) => void;
};

/** Import button of the Service Details table. */
export function ServiceInvoiceImportPanel(props: ServiceInvoiceImportPanelProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setIsOpen(true)} />
			{isOpen ? <ServiceInvoiceImportDialog {...props} onClose={() => setIsOpen(false)} /> : null}
		</>
	);
}

function ServiceInvoiceImportDialog({ onClose, onImport, responsibilityCenterOptions }: ServiceInvoiceImportPanelProps & { onClose: () => void }) {
	const source = useServiceInvoiceImportSource(ServiceInvoiceLineImportFields);
	const { isError, isReady: areServicesReady, services } = useServiceInvoiceServicesState();
	const preview = useMemo(
		() =>
			source.isReady && areServicesReady
				? createServiceInvoiceImportedLines(source.rows, source.mapping, { responsibilityCenters: responsibilityCenterOptions, services })
				: [],
		[areServicesReady, responsibilityCenterOptions, services, source.isReady, source.mapping, source.rows],
	);
	const lines = preview.flatMap(({ line }) => (line ? [line] : []));
	const errorCount = preview.length - lines.length;

	return (
		<ModuleResizableDialog
			isOpen
			closeLabel="Close service details import"
			title="Import Service Details"
			titleId="service-invoice-import-title"
			description="Upload a file or paste spreadsheet cells, check the columns, then review the lines."
			normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]"
			bodyClassName="overflow-y-auto"
			onClose={onClose}
		>
			<div className="grid gap-3 p-2 text-xs">
				<ServiceInvoiceImportSourceFields fields={ServiceInvoiceLineImportFields} source={source} />
				{source.isReady && !areServicesReady ? <p role="status">{isError ? "Unable to load Services. Close this window and try again." : "Loading Services..."}</p> : null}
				{preview.length > 0 ? (
					<section className="grid gap-2" aria-label="Import preview">
						<div className="flex items-center justify-between">
							<h3 className="font-semibold">Preview</h3>
							<span>{lines.length} ready · {errorCount} with errors</span>
						</div>
						<div className="max-h-72 overflow-auto rounded border border-slate-300">
							<table className="min-w-full border-collapse text-left">
								<thead className="sticky top-0 bg-slate-100">
									<tr>{["Row", "Service", "Particulars", "Amount", "Qty", "Discount", "VAT", "Net Amount", "Validation"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr>
								</thead>
								<tbody>
									{preview.map(({ cells, errors, line, row }) => (
										<tr key={row} className={line ? "" : "bg-red-50"}>
											{[row, cells.service, cells.particulars, cells.amount, cells.quantity, line?.discountAmount, line?.vatAmount, line?.grossAmount].map((value, index) => (
												<td key={index} className="border-b px-2 py-1.5">{value || "—"}</td>
											))}
											<td className="border-b px-2 py-1.5">{errors.join(" ") || "Ready"}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
						{errorCount > 0 ? <p className="text-red-700">Correct the rows with errors in the box above, or delete them, before importing.</p> : null}
					</section>
				) : null}
				<div className="flex justify-end border-t pt-3">
					<button
						type="button"
						disabled={!lines.length || errorCount > 0}
						className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
						onClick={() => {
							onImport(lines);
							onClose();
						}}
					>
						Import {lines.length || ""} {lines.length === 1 ? "line" : "lines"}
					</button>
				</div>
			</div>
		</ModuleResizableDialog>
	);
}

"use client";

import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { createCsv } from "@gr8books/frontend/shared/utils/csv.util";
import { useSalesInvoiceNumberRegister } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoiceNumberRegister";
import type { SalesInvoiceNumberRegisterRow } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

const headerClassName = "sticky top-0 border border-skyblue/20 bg-skyblue/14 px-3 py-2 text-left font-semibold";
const cellClassName = "border border-darknavy/10 px-3 py-2 align-top";

function formatDateTime(value: string | null) {
	return value ? new Date(value).toLocaleString() : "-";
}

function downloadRegisterCsv(rows: SalesInvoiceNumberRegisterRow[], gaps: string[]) {
	const csv = createCsv([
		["SI No", "Date", "Customer", "Status", "Issued", "Voided", "Voided By", "Reason"],
		...rows.map((row) => [
			row.transactionNo,
			row.invoiceDate,
			row.customerName,
			row.status,
			row.issuedAt,
			row.voidedAt ?? "",
			row.voidedBy ?? "",
			row.voidReason ?? "",
		]),
		...gaps.map((gap) => [gap, "", "", "Gap (not issued)", "", "", "", ""]),
	]);
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = "sales-invoice-number-register.csv";
	link.click();
	URL.revokeObjectURL(url);
}

/** Read-only register of issued and voided SI numbers for the active branch, with gaps flagged. */
export function SalesInvoiceNumberRegisterDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
	const register = useSalesInvoiceNumberRegister(isOpen);
	const rows = register.data?.rows ?? [];
	const gaps = register.data?.gaps ?? [];

	return (
		<AppDialog
			isOpen={isOpen}
			iconTone={false}
			maxWidthClassName="max-w-5xl"
			title="SI Number Register"
			description="Every issued Sales Invoice number in this branch, including voided ones. Numbers are never reused."
			confirmLabel="Export CSV"
			cancelLabel="Close"
			isConfirmDisabled={rows.length === 0}
			onCancel={onClose}
			onConfirm={async () => downloadRegisterCsv(rows, gaps)}
			content={
				<div className="grid gap-3 text-sm text-darknavy">
					{register.isLoading ? <p className="text-darknavy/60">Loading register...</p> : null}
					{register.isError ? <p className="text-coralpink">Could not load the SI number register.</p> : null}
					{gaps.length > 0 ? (
						<div role="status" className="rounded border border-citron/60 bg-citron/15 px-3 py-2">
							<p className="font-semibold">Gaps in the series ({gaps.length})</p>
							<p className="mt-1 break-words text-xs">{gaps.join(", ")}</p>
						</div>
					) : null}
					{!register.isLoading && !register.isError && rows.length === 0 ? (
						<p className="text-darknavy/60">No SI numbers have been issued in this branch yet.</p>
					) : null}
					{rows.length > 0 ? (
						<div className="max-h-[50vh] overflow-auto">
							<table className="w-full min-w-[52rem] border-separate border-spacing-0">
								<thead>
									<tr>
										{["SI No", "Date", "Customer", "Status", "Issued", "Voided by", "Reason"].map((label) => (
											<th key={label} className={headerClassName}>
												{label}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{rows.map((row) => (
										<tr key={row.id}>
											<td className={`${cellClassName} font-semibold`}>{row.transactionNo}</td>
											<td className={cellClassName}>{row.invoiceDate}</td>
											<td className={cellClassName}>{row.customerName}</td>
											<td className={cellClassName}>
												<span className={row.status === "Voided" ? "font-semibold text-coralpink" : ""}>{row.status}</span>
											</td>
											<td className={cellClassName}>{formatDateTime(row.issuedAt)}</td>
											<td className={cellClassName}>
												{row.voidedBy ?? "-"}
												{row.voidedAt ? <span className="block text-xs text-darknavy/60">{formatDateTime(row.voidedAt)}</span> : null}
											</td>
											<td className={cellClassName}>{row.voidReason ?? "-"}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : null}
				</div>
			}
		/>
	);
}

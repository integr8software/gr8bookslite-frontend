"use client";

import toast from "react-hot-toast";
import {
	createServiceInvoiceUploadTemplateRows,
	ServiceInvoiceUploadFields,
	type ServiceInvoiceUploadDraft,
	type ServiceInvoiceUploadResult,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import { useServiceInvoiceUpload } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceUpload";
import { ServiceInvoiceImportSourceFields } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceImportSourceFields";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { createXlsxWorkbook } from "@gr8books/frontend/shared/services/export/ModuleTableExportExcel";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { formatServiceInvoiceAmount } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";

const PreviewHeaders = ["Group", "Customer", "SVI Date", "Lines", "VAT", "EWT", "Total", "Status"];

/** Uploads one spreadsheet as several draft Service Invoices. Mount it only while it is open. */
export function ServiceInvoiceUploadDialog({ onClose }: { onClose: () => void }) {
	const upload = useServiceInvoiceUpload();

	async function downloadTemplate() {
		try {
			const buffer = await createXlsxWorkbook(createServiceInvoiceUploadTemplateRows(upload.isManualNumbering), "Service Invoice Upload");
			downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "service-invoice-upload-template.xlsx");
		} catch {
			toast.error("Unable to create the template.");
		}
	}

	return (
		<ModuleResizableDialog
			isOpen
			isBusy={upload.isSaving}
			closeLabel="Close service invoice upload"
			title="Upload Service Invoices"
			titleId="service-invoice-upload-title"
			description="One row is one service line. Rows with the same Invoice Group become one draft invoice in PHP."
			normalClassName="h-[calc(100dvh-2rem)] max-h-[50rem] max-w-[84rem]"
			bodyClassName="overflow-y-auto"
			onClose={onClose}
		>
			<div className="grid gap-3 p-2 text-xs">
				<div>
					<button type="button" disabled={!upload.isSetupReady} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => void downloadTemplate()}>
						Download template
					</button>
				</div>
				<ServiceInvoiceImportSourceFields disabled={upload.isLocked} fields={ServiceInvoiceUploadFields} source={upload.source} />
				{!upload.isSetupReady ? (
					<p role="status" className={upload.isSetupError ? "text-red-700" : ""}>
						{upload.isSetupError ? "Unable to load the setup records needed to check the file. Close this window and try again." : "Loading customers, services, and accounts..."}
					</p>
				) : null}
				{upload.drafts.length > 0 ? (
					<section className="grid gap-2" aria-label="Upload preview">
						<div className="flex items-center justify-between">
							<h3 className="font-semibold">Preview</h3>
							<span role="status">{upload.drafts.length} invoices · {upload.errorCount} with errors · {upload.savedCount} saved</span>
						</div>
						<div className="max-h-80 overflow-auto rounded border border-slate-300">
							<table className="min-w-full border-collapse text-left">
								<thead className="sticky top-0 bg-slate-100">
									<tr>{PreviewHeaders.map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr>
								</thead>
								<tbody>
									{upload.drafts.map((draft) => (
										<UploadPreviewRow key={draft.key} draft={draft} result={upload.results[draft.key]} onAllowRetry={upload.allowRetry} onMarkSaved={upload.markSaved} />
									))}
								</tbody>
							</table>
						</div>
						{upload.errorCount > 0 ? <p className="text-red-700">Correct the rows with errors in the box above, or delete them, before saving.</p> : null}
					</section>
				) : null}
				<div className="flex justify-end gap-2 border-t pt-3">
					<button type="button" disabled={upload.isSaving} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={onClose}>Close</button>
					<button
						type="button"
						disabled={upload.isSaving || upload.errorCount > 0 || upload.hasUnknownResult || upload.pendingCount === 0}
						className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
						onClick={() => void upload.save()}
					>
						{upload.isSaving ? "Saving..." : `${upload.isLocked ? "Retry" : "Save"} ${upload.pendingCount} ${upload.pendingCount === 1 ? "draft" : "drafts"}`}
					</button>
				</div>
			</div>
		</ModuleResizableDialog>
	);
}

function UploadPreviewRow({
	draft,
	onAllowRetry,
	onMarkSaved,
	result,
}: {
	draft: ServiceInvoiceUploadDraft;
	onAllowRetry: (key: string) => void;
	onMarkSaved: (key: string) => void;
	result?: ServiceInvoiceUploadResult;
}) {
	const { values } = draft;
	const money = (value?: string) => (value === undefined ? "—" : formatServiceInvoiceAmount(Number(value)));
	const hasProblem = draft.errors.length > 0 || result?.status === "failed" || result?.status === "unknown";

	return (
		<tr className={hasProblem ? "bg-red-50" : result?.status === "saved" ? "bg-emerald-50" : ""}>
			{[draft.group || "—", draft.customerName || "—", values?.documentDate ?? "—", draft.lineCount, money(values?.vatAmount), money(values?.ewtAmount), money(values?.grossAmount)].map((value, index) => (
				<td key={index} className="border-b px-2 py-1.5 align-top">{value}</td>
			))}
			<td className="border-b px-2 py-1.5 align-top">
				{draft.errors.length > 0 ? <ul>{draft.errors.map((error) => <li key={error}>{error}</li>)}</ul> : <span>{getResultLabel(result)}</span>}
				{result?.status === "unknown" ? (
					<div className="mt-1 flex flex-wrap gap-2">
						<button type="button" className="rounded border bg-white px-2 py-1" onClick={() => onMarkSaved(draft.key)}>It is in the list</button>
						<button type="button" className="rounded border bg-white px-2 py-1" onClick={() => onAllowRetry(draft.key)}>It is not in the list</button>
					</div>
				) : null}
				{!result && draft.warnings.map((warning) => <p key={warning} className="text-amber-700">{warning}</p>)}
			</td>
		</tr>
	);
}

function getResultLabel(result?: ServiceInvoiceUploadResult) {
	if (!result) return "Ready";
	if (result.status === "saving") return "Saving...";
	if (result.status === "saved") return `Saved as draft${result.transactionNo ? ` ${result.transactionNo}` : ""}`;
	if (result.status === "failed") return result.message || "Not saved";
	return `${result.message ?? ""} The server did not confirm this invoice. Check the Service Invoice list before continuing.`.trim();
}

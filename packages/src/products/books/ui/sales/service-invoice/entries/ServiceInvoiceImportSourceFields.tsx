import type { ServiceInvoiceImportField } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import type { ServiceInvoiceImportSource } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceImportSource";

/** File picker, paste box, and column mapping shared by the line import and the list upload. */
export function ServiceInvoiceImportSourceFields({
	disabled = false,
	fields,
	source,
}: {
	disabled?: boolean;
	fields: ServiceInvoiceImportField[];
	source: ServiceInvoiceImportSource;
}) {
	return (
		<fieldset disabled={disabled} className="grid gap-3 disabled:opacity-60">
			<label className="font-medium">
				Upload XLSX, CSV, or TSV{" "}
				<input
					type="file"
					accept=".xlsx,.csv,.tsv,.txt"
					onChange={(event) => {
						const file = event.target.files?.[0];
						// Lets the same file be chosen again after it is corrected.
						event.target.value = "";
						if (file) void source.readFile(file);
					}}
				/>
			</label>
			<textarea
				aria-label="Paste spreadsheet rows"
				className="min-h-28 w-full rounded border p-2 font-mono"
				placeholder="Or paste cells copied from Excel, including the header row"
				value={source.text}
				wrap="off"
				onChange={(event) => source.setText(event.target.value)}
			/>
			{source.rows.length > 0 ? (
				<div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
					{fields.map((field) => (
						<label key={field.id} className="grid gap-1 font-medium">
							{field.label}
							{field.isRequired ? " *" : ""}
							<select
								className="rounded border bg-white p-1.5"
								value={source.mapping[field.id] ?? -1}
								onChange={(event) => source.setColumn(field.id, Number(event.target.value))}
							>
								<option value={-1}>Not mapped</option>
								{(source.rows[0] ?? []).map((cell, index) => (
									<option key={index} value={index}>{cell || `Column ${index + 1}`}</option>
								))}
							</select>
						</label>
					))}
				</div>
			) : null}
			{source.error ? <p role="alert" className="text-red-700">{source.error}</p> : null}
		</fieldset>
	);
}

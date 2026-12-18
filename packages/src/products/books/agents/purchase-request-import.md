# Purchase Request detail import

The detail grid offers **Import Details** in add and edit mode. It accepts pasted spreadsheet rows or CSV/TSV files, suggests column mappings from known header names, and can request AI suggestions through `POST /purchasing/purchase-request/import/analyze`. The request sends only headers. Users can change each mapping before preview. Like Sales Quotation, the dialog can save a browser-local mapping together with its uploaded rows, apply it to a new upload, or reload the saved rows.

Preview matches uploaded names or codes to active item and service options already loaded by the Purchase Request form. Goods and Assets use items; Services use service maintenance; Goods & Services may use either. Ambiguous or unmatched rows, invalid quantities or costs, and unknown responsibility centers block import. Users can remove rows or confirm an offered match. Import appends validated rows and replaces only the initial blank detail row. The grid's bulk clipboard shortcuts and multi-cell paste handler are disabled for Purchase Request details.

The existing attachment OCR flow remains separate: it maps uploaded source documents and retains source-document traceability. Detail imports do not alter the transaction header or attachments.

# Receipt detail imports

Official, collection, acknowledgement, and provisional receipts use `OfficialReceiptDetailImportPanel` in their collection detail grid. The panel accepts the receipt module code and label, plus the receipt-specific line factory. Each module stores its upload mappings under its own browser storage key.

The import preview matches Collection Type against active Collection Type Maintenance options, Party Name against party records, and Responsibility Center against active centers. A blank Excel Party Name may use the party in No. 1 Customer Information. An unmatched nonblank Excel party needs an explicit selection. Only validated rows are appended to existing detail rows.

AI header mapping calls the shared disbursement-voucher analysis endpoint with `OR`, `CR`, `AR`, or `PVR`. `PVR` is the Provisional Receipt permission scope; `PR` is Purchase Request. Receipt fields are Collection Type, Party Name, Gross Receipt, Particulars, Reference, and Responsibility Center.

Verification: frontend TypeScript and targeted ESLint; `OfficialReceiptImportData.test.mjs`; backend receipt header mapping Jest cases.

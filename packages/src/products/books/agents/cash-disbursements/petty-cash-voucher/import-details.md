# Petty Cash Voucher detail import

Implemented on 23 November 2026. Petty Cash Details uses the Disbursement Voucher upload, header mapping, saved upload, validation preview, and party suggestion panel with module scope `PCV`. It matches active Disbursement Type Maintenance options. Each matched Supplier/Payee supplies the PCV tax defaults and responsibility center; the No. 1 header party remains the custodian and is not substituted for a blank detail supplier.

Blank Excel suppliers may be imported as editable detail rows. PCV submission still requires each row's supplier. Imported reference text is retained in the detail remarks field and does not create a source document link.

Verification: frontend TypeScript and targeted ESLint, backend TypeScript and targeted ESLint, and the shared header mapping Jest spec. Browser upload and submit with real maintenance data remain unverified.

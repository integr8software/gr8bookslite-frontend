# Request for Payment database

Tables: `requests_for_payment` (header) and `request_for_payment_details` (lines). Prisma models: `RequestForPayment` and `RequestForPaymentDetail` in `gr8bookslite-backend/prisma/books/models/accounting.prisma`.

## RequestForPaymentDetail

| Group | Columns | Notes |
|---|---|---|
| Identity | `id`, `request_for_payment_id`, `company_id`, `branch_unit_id`, `line_number` | Unique per request and line number |
| Line | `date`, `particulars`, `remarks` | |
| Reference | `ref_type`, `ref_number` | Not shown as columns. Set from the source on copied lines |
| Source | `source_module`, `source_record_id`, `source_detail_id`, `source_*_snapshot` | Check constraint: all set or all null. Unique per request and source line |
| Responsibility center | `responsibility_center_id`, `responsibility_center_code_snapshot`, `responsibility_center_snapshot` | |
| Supplier/payee | `party_id`, `party_code_snapshot`, `party_name_snapshot` | Added 25 November 2026 |
| Disbursement type | `disbursement_type_id` (default account), `disbursement_type_snapshot`, `disbursement_account_id` (chart account), `account_code_snapshot`, `account_title_snapshot` | Added 25 November 2026 |
| VAT | `vat_type_id` (tax), `vat_percent`, `vat_amount`, `net_of_vat_amount` | Added 25 November 2026 |
| EWT | `atc_id` (tax), `atc_treatment`, `atc_percent`, `atc_amount` | `atc_id` added 25 November 2026 |
| Amounts | `amount` (entered), `gross_amount`, `total_amount` (Net Amount Payable) | |

All new foreign keys use `ON DELETE SET NULL`. The snapshots keep the printed values after the master record changes.

## Migration

`gr8bookslite-backend/prisma/books/migrations/20261125120000_request_for_payment_detail_tax_fields/migration.sql` only adds columns, indexes and foreign keys. It also sets `net_of_vat_amount = gross_amount` on existing lines, because those lines carried no VAT. Existing lines get no supplier, disbursement type or tax references.

**Unverified Assumption:** the migration has not been applied to any database yet.

## Identity and relational constraints

- Both the source identity check and the unique source-line index (migration `20261027120000_request_for_payment_copy_sources`) are unchanged.
- `party_id`, `disbursement_type_id`, `vat_type_id` and `atc_id` are resolved within the company on the server. The client cannot point a line at another company's records.

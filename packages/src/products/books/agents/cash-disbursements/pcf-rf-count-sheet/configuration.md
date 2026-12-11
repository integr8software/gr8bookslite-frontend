# PCF/RF Count Sheet configuration

- Denominations: `currency_denominations` rows per currency (PHP seeded). The form falls back to `PcfRfCountSheetFallbackDenominations` in `packages/src/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants.ts` only if the reference cannot be loaded.
- Numbering: numbering-only modules `PCCS` (petty cash) and `RFCS` (revolving fund), company/branch transaction numbering (temporary on Draft, final on Submit), both registered in `TransactionNumberRecordSources`.
- There are no fund defaults: the authorized fund amount is entered on each sheet.
- OCR: module code `PRCS` in OCR Maintenance (scan-and-store, no auto-fill).

# PCF/RF Count Sheet configuration

- Denominations: `currency_denominations` rows per currency (PHP seeded). The form falls back to `PcfRfCountSheetFallbackDenominations` in `packages/src/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants.ts` only if the reference cannot be loaded.
- Numbering: module `PRCS` company/branch transaction numbering (temporary on Draft, final on Submit); `PRCS` is registered in `TransactionNumberRecordSources`.
- Fund name/code defaults (`PCF-001` / `RF-001`) and the 5,000 authorized amount are editable defaults, not a fund master (see suggestions in [known issues](known-issues.md)).

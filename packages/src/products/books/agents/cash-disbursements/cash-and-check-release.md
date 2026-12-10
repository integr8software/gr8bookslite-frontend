# Cash and Check Release (CCR)

**Confirmed Correct (user decision 2026-12-02).**

- **Module.** Cash and Check Release, module code `CCR`, route `/books/cash-disbursements/cash-and-check-release`. It replaces Payment / Check Release (`CHKR`, `payment-and-check-release`).
- **Rows.**
  - One row per Posted or Closed Cash Voucher (Type: Cash, statuses Unreleased / Released).
  - One row per check of a Posted or Closed Disbursement Voucher (Type: Check, statuses Unreleased / Released / Cleared / Cancelled).
- **Cash Release.**
  - A posted CV moves its Cash Advance (release date, liquidation), fund (received funding or replenishment) and Request for Payment (Closed) forward only once its cash is released, the same as DV checks. Undoing the release moves them back.
  - Correcting or undoing a release needs a reason. Cash has no Clear or Cancel: to void the cash, cancel the CV.
  - No journal entry is written.
- **Where to release.**
  - The CV view header menu and the CV list row menu (Release Cash, Correct Cash Release, Undo Cash Release), shown only when `canRelease` (CV Update).
  - The CCR list (CCR Update).
  - CV → JV asks to release the cash first, and a reimbursement CV asks right after it is posted (`useCashVoucherCashRelease.releaseForJournal`).
- **Clear is kept** for checks, because fund encashment depends on it. It stays in the backend `DisbursementVoucherCheckReleaseService.applyStatus`, so a future Bank Reconciliation module can call it.
- **Files.**
  - `packages/src/products/books/{constants,hooks,services,ui}/cash-disbursements/cash-and-check-release/`
  - `hooks/cash-disbursements/cash-voucher/useCashVoucherCashRelease.ts`
  - `data/cash-disbursements/cash-voucher/CashVoucherCashReleaseData.ts`
  - `ui/cash-disbursements/cash-voucher/action/CashVoucherCashReleaseMenu.tsx`
  - The dialog is the shared `DisbursementVoucherCheckStatusDialog` with `cashVoucherNo`.
- **Backend.** See `gr8bookslite-backend` `docs/modules/cash-disbursements/cash-advance/CASH_ADVANCE_DOCUMENTATION.md` ("Cash release gate") and `docs/modules/cash-disbursements/pcf-rf-count-sheet/PCF_RF_COUNT_SHEET_DOCUMENTATION.md`.

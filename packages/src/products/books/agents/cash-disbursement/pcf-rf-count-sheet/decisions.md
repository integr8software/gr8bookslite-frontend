# PCF/RF Count Sheet decisions

| Decision (2026-11-22) | Reason |
| --- | --- |
| Rename Count Sheet to PCF/RF Count Sheet everywhere, including code `PRCS` and tables | Module is in development; one canonical identity. Legacy codes/keys/routes are mapped. |
| Custodian is an employee party (default: party linked to the logged-in user) | Checks and vouchers are matched to a party, not a typed name. |
| Checks come from Disbursement Vouchers only | Cash Vouchers allow only Cash; checks are issued through DVs. |
| Release is recorded on the DV check, in a separate table keyed by DV + check number | Single-check DVs keep the check in header `paymentDetails`, so detail-line fields would miss them. |
| Manual check entry replaced by pulled checks | Unreleased checks must come from vouchers; old manual rows stay readable. |
| Checks/vouchers built by the server; frozen on Submit | Backend filtering; a submitted count is evidence at a point in time. |
| (2026-11-23) Currency denominations stay system-wide reference data per currency | Denominations belong to the currency, not the company; company copies would duplicate and drift. Deactivate globally with `isActive`. |
| (2026-11-23) Fund master `PRFM` removed before the merge; authorized amount entered on the sheet | Requested by the user: the count sheet must not depend on a configured fund. **Superseded 2026-11-27:** the user reintroduced a required fund master (`FUND`, see `packages/src/products/books/agents/financial-maintenance/fund-maintenance/README.md`). The count sheet moves to it in phase 5 of that plan; until then it still uses the entered amount. |
| (2026-11-23) Independent numbering per fund type through numbering-only modules `PCCS` and `RFCS` | Reuses the numbering framework without a schema change; the numbers share the company-wide unique sheet number. |
| (2026-11-23) Custodian defaults to the logged-in user and stays editable | User decision; the server validates the party's company. |
| (2026-11-23) Responsibility center optional; attachments with OCR scan-and-store | Same as PCV, RF and CA; nothing is auto-filled from a scan. |
| (2026-11-23) Normal approval setup like other modules, signatories removed | Requested by the user: statuses DRAFT/FOR_APPROVAL/SAVED/DISAPPROVED/CANCELLED, approval through Approval Management, Submitted sheets locked. |
| (2026-11-23) Same fund + date is a warning, not a block | A second count on the same day can be legitimate (surprise count, recount). |
| (2026-11-24) List shows the active branch only; new sheets are numbered and saved under the active branch | User decision. Before, the list ignored the branch and every new sheet went to the first active unit (head office). Edit keeps the sheet's stored branch. |
| (2026-11-24) List columns are fixed width, not resizable | User request after the list froze; order, visibility and sorting are still saved per user. |
| (2026-11-24) Default list columns: Sheet No., Date and Time (count date + time), Fund Type, Custodian, Actual Fund, Status, Actions | User decision; the other columns stay available in the column picker. |

## Fund-based imprest count (2026-11-28, user)

- **Fund:** the form picks an active or suspended fund of the sheet's type (`FundVoucherFields`, no balance line). Custodian and responsibility center come from the fund and are read-only. Authorized Fund Amount is read-only from `GET sources`.
- **Sources:** one query `PcfRfCountSheetQueryKeys.sources(fundId, countDate, countTime)` calls `fetchPcfRfCountSheetSources`. It refetches when the fund, date or time changes; the server pulls again on save.
- **Checks:** unreleased checks are shown only. A released check gets an On Hand checkbox; the payload sends `onHandCheckKeys` (`dvId:CHECKNO`).
- **Formula:** total fund accounted for = cash + outstanding vouchers + checks on hand; over/(short) = accounted for − authorized; Count Result Balanced, Shortage or Overage (`computePcfRfCountSheetTotals`). The print layout summary follows it.
- **List counters:** Count Sheets, Balanced, Shortage, Overage, For Approval. A legacy sheet without `countResult` uses the sign of over/(short).

## 2026-11-28 — Settled discrepancies and closing funds

Counts use the cutoff-specific `settlementAdjustmentAmount` snapshot in addition to authorized allocation, so a later count does not recognize a settled shortage/overage twice. Approved snapshots stay unchanged. The form and standard report show prior posted settlements and the reconciliation basis. Fund options include FOR_CLOSURE for closure counts; PCR/RFR also permit selecting closing funds for final replenishment. Fund selectors follow the active branch.

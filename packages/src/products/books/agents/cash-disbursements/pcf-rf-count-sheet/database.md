# PCF/RF Count Sheet database

Books schema, `gr8bookslite-backend/prisma/books/models/accounting.prisma`. Migration `20261122100000_pcf_rf_count_sheet` renamed the tables in place (data kept).

| Model / table | Notes |
| --- | --- |
| `PcfRfCountSheet` / `pcf_rf_count_sheets` (was `petty_cash_count_sheets`) | Header. `fundType` PETTY_CASH/REVOLVING_FUND (fixed at creation; numbered by `PCCS`/`RFCS`); `custodianPartyId` FK to Party plus `custodianCodeSnapshot`/`custodianNameSnapshot` (migration `20261123120000_pcf_rf_count_sheet_custodian_snapshots`, renamed from `custodian_name`); optional `responsibilityCenterId` with code/name snapshots; `attachments`; entered `authorizedFundAmount`; `countTime` default `08:00`; `totalUnreleasedChecks` (was `total_checks_on_hand`, values kept); status enum `PcfRfCountSheetStatus` (DRAFT, FOR_APPROVAL, SAVED, DISAPPROVED, CANCELLED). The typed fund, fund code, location and counted-by columns were dropped after copying their values into `remarks`. |
| `PcfRfCountSheetDenomination` / `pcf_rf_count_sheet_denominations` | `denomination`, `kind` BILL/COIN (null on older rows), whole-number `quantity`, server-computed `amount`. |
| `PcfRfCountSheetCheck` / `pcf_rf_count_sheet_checks` | Unreleased check snapshot: `dvId`, `dvNo`, `bankName`, `payeeName`, `checkNo`, `checkDate`, `amount`. Older manual rows keep `bankPayee`. |
| `PcfRfCountSheetVoucher` / `pcf_rf_count_sheet_vouchers` | Outstanding voucher snapshot: `sourceModule` PCV/RF, `pcvId` (source id for either), `pcvNo`, `pcvDate`, `payee`, `particulars`, `amount`. Older rows keep `payeeParticulars`. |
| `CurrencyDenomination` / `currency_denominations` | Available denominations per currency (seeded PHP: bills 1000-20, coins 20-0.01). Other countries are added as rows. |
| `DisbursementVoucherCheckRelease` / `disbursement_voucher_check_releases` | One row per DV check number: `status` RELEASED/UNRELEASED, `releasedAt`, `releasedTo`, `releasedByUserId`, `remarks`, `lastCorrectionReason`. No row = unreleased. |

The core migration `20261122100000_pcf_rf_count_sheet_module_code` renamed module/permission code `CS` to `PRCS` and the sidebar key in place, so role grants and numbering setups keep their ids.

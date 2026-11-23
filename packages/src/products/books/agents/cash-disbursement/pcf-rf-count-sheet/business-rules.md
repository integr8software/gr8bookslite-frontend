# PCF/RF Count Sheet rules and validation

- **Fund type** is chosen from the New menu (Petty Cash or Revolving Fund) and cannot change after creation.
- **Fund** is required and comes from PCF/RF Fund Maintenance (`PRFM`, route `/books/financial-maintenance/pcf-rf-fund`). Only active funds of the sheet's type are offered; a sheet keeps its own fund even if the fund is later deactivated. Fund code, name and authorized amount are snapshots taken by the server on every editable save. There is no typed `PCF-001`/`RF-001` and no 5,000 default any more.
- **Custodian** is an employee party. It defaults to the fund's custodian, otherwise to the party linked to the logged-in user, and can be changed while the sheet is editable.
- **Location** defaults to the fund's location and can be changed.
- **Count Time** is a time picker (24-hour `HH:mm`). Older text such as `2:00 PM` is converted by the migration and when read.
- **Same fund, same date**: when the fund already has a For Approval or Saved sheet on the count date, the form shows a warning and Submit asks for confirmation. It never blocks.
- **Signatories** are not typed. The report's Prepared By is the creator, Approved By is the approver, and Witnessed By is left blank for a wet signature.
- **Denominations** come from `currency_denominations` for the company base currency, grouped Bills then Coins. Quantity is a whole number from 0; amount = denomination x quantity, recomputed by the server. Denominations are system-wide reference data per currency, not company maintenance (decision 2026-11-23).
- **Unreleased Checks** are pulled, never typed: DV status POSTED or CLOSED (cancelled = void; draft, for approval and disapproved excluded), DV payee = custodian, check not RELEASED. Single-check DVs use the header check; multi-check DVs list each line check number.
- **Outstanding vouchers**: PCVs (petty cash) or RFs (revolving fund) of the custodian with status Saved or Closed, excluding only those held by a replenishment in For Approval, Saved or Closed.
- **Refresh**: the form re-pulls on Refresh and when the window regains focus. The server re-pulls on every editable save and freezes the lists on submit.
- **Check release** is recorded on the DV (see [accounting](accounting.md)); the count sheet only reads it.

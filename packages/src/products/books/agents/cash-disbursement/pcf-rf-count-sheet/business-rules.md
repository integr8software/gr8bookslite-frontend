# PCF/RF Count Sheet rules and validation

- **Fund type** is chosen from the New menu (Petty Cash or Revolving Fund) and can be switched on the form until the first save; it is fixed afterwards. Each type has its own number sequence: `PCCS` (Petty Cash Count Sheet) and `RFCS` (Revolving Fund Count Sheet).
- **Fund, Fund Code, Location and Counted By** were removed (2026-11-23). Their columns are dropped; on older sheets the migration first appends the typed values to Remarks ("Legacy count details: ..."), so they still show and print there.
- **Authorized Fund Amount** is entered in Reconciliation. A draft may keep zero; submitting needs an amount greater than zero (checked by the form and by the server).
- **Responsibility Center** is optional and uses the shared lookup. Add Responsibility Center appears only for users who may create centers. The code and name are snapshotted; an inactive center the sheet already uses is kept.
- **Custodian** is an employee party. It defaults to the party linked to the logged-in user (the server applies the same default when none is sent) and can be changed while the sheet is editable. The server accepts only a party of the active company.
- **Date of Count / Time of Count** record when the physical cash count took place. Time of Count is a time picker (24-hour `HH:mm`); a new sheet starts at 8:00 AM (`08:00`, the same as the database default) and an entered time is never replaced. Older text such as `2:00 PM` is converted by the migration and when read.
- **Status** of a new, unsaved sheet is **Open** (a form-only status, as in Petty Cash Voucher). The first save makes it Draft, or For Approval/Saved when submitted.
- **Same custodian, same date**: when the custodian already has a For Approval or Saved sheet of the same fund type on the count date, the form shows a warning and Submit asks for confirmation. It never blocks.
- **Signatories** are not typed. The report's Prepared By is the creator, Approved By is the approver, and Witnessed By is left blank for a wet signature.
- **Denominations** come from `currency_denominations` for the company base currency, grouped Bills then Coins. Quantity is a whole number from 0; amount = denomination x quantity, recomputed by the server. Denominations are system-wide reference data per currency, not company maintenance (decision 2026-11-23).
- **Unreleased Checks** are pulled, never typed: DV status POSTED or CLOSED (cancelled = void; draft, for approval and disapproved excluded), DV payee = custodian, check not RELEASED. Single-check DVs use the header check; multi-check DVs list each line check number.
- **Outstanding vouchers**: PCVs (petty cash) or RFs (revolving fund) of the custodian with status Saved or Closed, excluding only those held by a replenishment in For Approval, Saved or Closed.
- **Refresh**: the form re-pulls on Refresh and when the window regains focus. The server re-pulls on every editable save and freezes the lists on submit.
- **Check release** is recorded on the DV (see [accounting](accounting.md)); the count sheet only reads it.

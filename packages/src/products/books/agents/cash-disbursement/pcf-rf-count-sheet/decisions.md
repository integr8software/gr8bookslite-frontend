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
| (2026-11-23) One PCF/RF fund master (`PRFM`) with a fund type | Replaces typed fund codes and the 5,000 default; the sheet snapshots code, name and authorized amount. |
| (2026-11-23) Normal approval setup like other modules, signatories removed | Requested by the user: statuses DRAFT/FOR_APPROVAL/SAVED/DISAPPROVED/CANCELLED, approval through Approval Management, Submitted sheets locked. |
| (2026-11-23) Same fund + date is a warning, not a block | A second count on the same day can be legitimate (surprise count, recount). |

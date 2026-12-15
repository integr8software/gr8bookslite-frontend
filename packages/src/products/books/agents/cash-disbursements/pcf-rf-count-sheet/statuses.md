# PCF/RF Count Sheet statuses

Approval-aware, like Revolving Fund (since 2026-11-23). API codes and labels:

| Code | Label | Editable | Reached by |
| --- | --- | --- | --- |
| `DRAFT` | Draft | Yes | New sheet, Save As Draft, Recall, Reopen |
| `FOR_APPROVAL` | For Approval | No | Submit when PRCS has an active approval rule with approvers |
| `SAVED` | Saved | No | Approval in Approval Management, or Submit when PRCS has no active approval rule |
| `DISAPPROVED` | Disapproved | Yes | Disapproval in Approval Management |
| `CANCELLED` | Cancelled | No | Cancel |

- Draft uses a temporary sheet number. The first submit assigns the final number; a recalled or disapproved sheet keeps it.
- Every save of an editable sheet re-pulls unreleased checks and outstanding vouchers. Once submitted, the snapshot is frozen.
- View-page actions (`PATCH :id/status`): Recall to Draft (For Approval, Disapproved), Reopen as Draft (Saved, approval off only), Cancel (For Approval, Saved, Disapproved), Uncancel (Cancelled, approval off only). Approve and disapprove go through Approval Management (also on the view page for the current approver).
- Only Drafts can be deleted.
- Rows saved before 2026-11-23: `Submitted` became `SAVED` and `Draft` became `DRAFT` (backend migration `20261123100000_pcf_rf_funds_and_count_sheet_approval`).

DV check release status (per DV check): `UNRELEASED` (default, no row) and `RELEASED`.

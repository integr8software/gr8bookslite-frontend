# Gr8Books Neo — Transaction Actions and Status Rules

This guide explains what each action does, when it is allowed, and what happens to related transactions. These are intended application rules. Permissions, accounting periods, and each document's business rules still apply.

**Current scope:** Cancellation and backward approval transitions are available only for eligible unposted records. Posted records remain read-only; posted correction workflows are deferred.

## 1. Understand the actions

| Action | What it does |
| --- | --- |
| **Discard Changes** | Removes unsaved form edits. Keeps the saved record. |
| **Delete Draft** | Soft-deletes an eligible saved draft. |
| **Return to Draft** | Withdraws a submitted transaction so it can be edited and submitted again. |
| **Approve** | Accepts the transaction. May also post it if automatic posting is enabled. |
| **Disapprove** | Rejects the submission and records the reason. |
| **Undo Approval** | Returns an approved, unposted transaction to For Approval. |
| **Undo Disapproval** | Returns a disapproved transaction to For Approval for another review. |
| **Cancel** | Stops an eligible saved, unposted transaction. |

**Revert** is a general description, not a recommended button label. Use the specific action name: Return to Draft, Undo Approval, or Undo Disapproval.

**Saved** means the record exists in the database. It does not necessarily mean Approved or Posted. If approval automatically posts a transaction, apply the Posted rules immediately.

## 2. Quick decision table

Every “Allowed” below is subject to permission, no blocking active downstream use, and the relevant period and business checks. More restrictive conditions take priority: an approved document that is already paid follows the paid/settled rules.

| Transaction / Situation | Revert | Cancel | Proper Action |
| --- | --- | --- | --- |
| **Draft** | Not applicable | Use Delete Draft | Discard Changes for unsaved edits; Delete Draft for the saved draft |
| **For Approval** | Allowed: Return to Draft | Allowed when eligible | Return to Draft to edit; Cancel to stop the transaction |
| **Approved but NOT Posted** | Allowed: Undo Approval | Allowed when eligible | Undo Approval → For Approval; then Return to Draft if editing is needed |
| **Disapproved and NOT Posted** | Allowed: Return to Draft or Undo Disapproval | Allowed when eligible | Return to Draft to correct; Undo Disapproval to request another review |
| **Posted, no active downstream transaction** | Not available | Not available for now | Keep the posted record unchanged |
| **Posted + used by an active downstream transaction** | Not available | Not available | Keep the posted record and its active links unchanged |
| **Paid / Settled / Cleared** | Not available | Not available | Keep the record unchanged; payment correction is outside current scope |
| **Closed Accounting Period** | Blocked for changes affecting the closed period | Blocked for changes affecting the closed period | Reject the action; correction is outside current scope |
| **BIR / fiscal document already issued** | Not available through ordinary actions | Not available through ordinary Cancel | Requires a separately implemented document correction procedure |

Draft deletion is deliberately named **Delete Draft**, rather than Cancel, to distinguish it from cancellation of a submitted or posted transaction. Fiscal-document procedures are defined separately; this table is an application policy, not a complete BIR compliance specification.

## 3. Draft and unsaved changes

### Discard Changes

Official, Acknowledgement, and Collection Receipt add/edit forms preserve unsaved local drafts by company, branch, mode, and record. Back saves the local draft; returning to the form restores it. Discard clears the local draft and restores the initial add form or the latest loaded/saved edit values. A successful server save, including Save As Draft, clears the local draft. The server Draft status and local unsaved draft are separate.

- Enable only when there are unsaved changes.
- For an existing record, restore the latest successfully loaded or saved values.
- For a new unsaved record, restore the initial defaults.
- Reset edited details, accounting entries, validation messages, temporary attachment selections, and undo/redo history.
- Preserve saved attachments, saved rows, status, and audit history.
- After a successful save, refresh the saved snapshot using the server's response.
- Place **Discard Changes** in the footer before **Return**.
- If triggered by Back or Return, continue navigation after confirmation. A clean form needs no prompt.
- Disable while a save or upload is running. Clean up only uncommitted temporary uploads.

**Confirmation:** “Discard Changes?”

**Message:** “Your unsaved changes will be discarded. Saved information will remain unchanged.”

**Buttons:** Keep Editing / Discard Changes

### Delete Draft

Allow only when the saved record is Draft, the user has permission, and there are no blocking dependencies or committed effects.

Soft-delete the record using `deletedAt`, `deletedBy`, and an optional reason. Keep its transaction number, details, attachments, and audit history. Do not reuse its number. Release any explicit draft reservations as part of deletion.

Remove it from normal lists and copy-from choices. Block editing, submission, and posting through normal endpoints. Return to the list only after server success.

**Confirmation:** “Delete Petty Cash Voucher Draft?”

**Message:** “This saved draft will be deleted and removed from the active draft list.”

**Buttons:** Keep Draft / Delete Draft

Use the relevant document name for other transactions. Keep Delete Draft in the saved record's action menu; save or discard current edits before deleting.

## 4. For Approval behavior

A For Approval transaction has been submitted for review. Its business fields are read-only until it returns to Draft.

| Action | Result |
| --- | --- |
| Approve | Moves to Approved; also Posted if automatic posting applies |
| Disapprove | Moves to Disapproved and records the rejection reason |
| Return to Draft | Moves to Draft so the owner can edit and resubmit |
| Cancel | Moves to Cancelled when cancellation checks pass |

### Return to Draft

1. Check permission, current status, version, and active downstream use.
2. Confirm the withdrawal.
3. Stop outstanding approval tasks for the current submission.
4. Change status to Draft and record who returned it and when.
5. Keep the transaction number, saved data, attachments, and previous approval history.
6. Allow editing. On resubmission, start a new approval cycle using the current approval rules.

Release submission-only reservations when returning to Draft, unless the module explicitly keeps reservations for drafts. This action withdraws the submission; it does not delete the record.

**Confirmation:** “Return Petty Cash Voucher to Draft?”

**Message:** “This transaction will be withdrawn from approval so you can edit and submit it again.”

**Buttons:** Keep For Approval / Return to Draft

## 5. Approved behavior

Approved means accepted by the required approvers. Check whether it is also Posted before showing available actions.

### Approved but not Posted

- Keep business fields read-only.
- Allow posting through the configured workflow.
- Allow **Undo Approval** only with permission and no blocking dependencies or committed effects.
- Undo Approval moves the transaction to **For Approval** and records the reason.
- To edit: **Approved → Undo Approval → For Approval → Return to Draft → Draft**.
- Allow Cancel only when all cancellation checks pass.
- Do not delete an Approved record as a draft.

Undo Approval invalidates the current approval decision while retaining its history. The next approval cycle must not silently reuse approvals that were undone.

### Approved and Posted

- Apply the Posted rules, even if the screen displays only “Approved.”
- Disable ordinary Undo Approval and Return to Draft.
- Disable Cancel for now, even when there is no active downstream transaction.
- Do not remove original ledger entries or change only the status to undo posting.

For modules where Approve automatically posts, the unposted Undo Approval path is unavailable after successful approval.

## 6. Disapproved behavior

Disapproved means the submission was rejected. It remains a saved record with its rejection history.

- Require a rejection reason and display it to the user.
- Keep business fields read-only until Return to Draft.
- Stop pending approval tasks for the rejected submission.
- Do not post, pay, or offer a Disapproved document as a normal copy-from source.
- Recommended default: release submission-only source reservations on disapproval. If the module explicitly retains a reservation, it continues to block the source until released.

| Action | When to use it | Result |
| --- | --- | --- |
| Return to Draft | The transaction needs corrections | Draft; edit and submit a new approval cycle |
| Undo Disapproval | Rejection was mistaken; data needs no editing | For Approval; begin a new review cycle |
| Cancel | The transaction is no longer needed | Cancelled, if eligible |
| Delete Draft | Only after returning to Draft and passing deletion checks | Soft-deleted Draft |

Record who performed Return to Draft or Undo Disapproval, when, and why. Keep the original rejection reason and decision history. Revalidate source availability before resubmission or Undo Disapproval; another transaction may have used a released reservation.

Disapproval must not change an already posted transaction. If a legacy Disapproved record has posted effects, block backward status actions and Cancel; correction is outside current scope.

## 7. Cancel

Allow cancellation only when:

1. The user has permission and the persisted status supports Cancel.
2. The transaction is **not Posted** and has no committed ledger, payment, settlement, or stock effects.
3. No active downstream transaction consumes or reserves this document.
4. Period rules allow the operation.
5. Its upstream consumption or reservations can be released safely.

Mark the eligible document Cancelled and release its upstream allocations in the same database transaction. Keep the original record, transaction number, attachments, and relationship history.

A Posted transaction cannot be cancelled for now. Do not change only its status, delete its postings, or release its source allocations. This remains true even when it has no downstream transaction.

**Confirmation:** “Cancel Petty Cash Voucher?”

**Message:** “This transaction will be marked Cancelled and removed from active processing.”

**Buttons:** Keep Transaction / Cancel Transaction

**Blocked message:** “Cannot cancel: this transaction is already posted.”

## 8. Related transactions and Copy From

**Active downstream transaction** means a later document that currently consumes or reserves an amount or quantity from this document.

A simple copy of text or form values does not lock the original unless it creates a consuming business relationship.

| Related record | Blocks source cancellation? |
| --- | --- |
| Unsaved form | No |
| Draft without reservation | No; check availability again on submission |
| Draft with explicit reservation | Yes, until released |
| Saved active / For Approval / Approved / Posted | Yes, while its consuming link is active |
| Disapproved | Only if consumption or reservation remains active |
| Cancelled | No after all required effects and allocations are released |
| Deleted Draft | No after any reservations are released |

Do not decide availability from status alone. A Cancelled record with unresolved effects must not release a source prematurely.

**Available amount = eligible source amount − active consumed amount − active reserved amount.**

Use quantities for quantity-based documents. Do not count the same allocation as both reserved and consumed.

A partially consumed source may still be copied for its remaining balance, if partial copying is supported. Any active consumption blocks cancellation of the entire source.

### Petty cash example

This example assumes PCV and PCR are Saved **but not Posted**, and CV/DV was cancelled before posting. If any record is Posted, its Cancel action is blocked.

The intermediate replenishment document is called **PCR** here. If your “PCF” is a distinct document, apply the same dependency rules using its actual name.

**PCV → PCR → CV/DV**

| Document | Status | Can cancel? | Can be copied from? |
| --- | --- | --- | --- |
| PCV | Saved | No: active PCR uses it | No for the amount already used by PCR |
| PCR | Saved | Yes if its only CV/DV is fully cancelled and released, and other checks pass | Yes for its released available balance |
| CV/DV | Cancelled | Already cancelled | No |

Cancelling CV/DV releases PCR's balance. It does not release the PCV amount still consumed by PCR.

To cancel the whole chain:

1. Cancel the eligible unposted CV/DV and release its PCR allocation.
2. Cancel PCR and release its PCV allocation.
3. Cancel PCV if all remaining checks pass.

If there are several downstream documents, resolve every blocking consumer. Cancelling one restores only its allocated balance.

### Uncancel

Uncancel requires separate permission and eligibility checks. Recheck the source and atomically reacquire allocations before restoring the record. Reject if another transaction has already consumed the released balance. Only previously cancelled unposted records are eligible. Restore an allowed unposted status; do not post automatically through Uncancel.

## 9. Implementation rules

### Frontend

- Use separate handlers for Discard Changes, Delete Draft, Return to Draft, Undo Approval, Undo Disapproval, and Cancel.
- Display actions according to status, posting state, and permissions.
- Explain disabled actions, for example: “Cannot cancel: this transaction is used by PCR-001.”
- Save or discard unsaved edits before a saved-record status action.
- Prevent repeated clicks during a request. Keep the current view and show the reason when the server rejects an action.
- Refresh status, posting state, version, and source availability after success.

### Backend

For every saved-record action:

1. Resolve the authenticated user and tenant on the server.
2. Check permission, persisted status, posting state, expected version, dependencies, period, and business effects.
3. Use shared locking or conditional updates to prevent competing copy-from, submit, approve, cancel, and delete operations from committing inconsistent results.
4. Commit status changes, allocation changes, and audit events together.
5. Return authoritative updated values.

Reject Cancel when committed payment, settlement, stock, or ledger effects exist, even if the displayed status suggests the record is unposted.

Keep deletion metadata separate from cancellation metadata. Keep source/target references and allocated amounts or quantities even after release. Record actor, timestamp, reason, prior/new status, and affected source/target links. Use server-generated actor and time values.

Repeated requests must not create duplicate audit events or release a balance twice. Reject stale versions with a clear conflict message.

Exclude deleted and cancelled records from normal copy-from sources. Retain them in authorized history. Discard Changes changes only local unsaved form state and does not need a persisted business audit event.

## 10. Acceptance checklist

- [ ] Discard Changes restores the latest saved values without changing the record.
- [ ] Delete Draft only soft-deletes eligible Draft records and preserves numbers and history.
- [ ] For Approval can return to Draft; pending approval tasks stop.
- [ ] Resubmitting a returned Draft starts a new approval cycle.
- [ ] Approved but unposted can Undo Approval to For Approval when eligible.
- [ ] Approved and Posted cannot use ordinary Undo Approval or Return to Draft.
- [ ] Disapproved shows a reason and can Return to Draft or Undo Disapproval when eligible.
- [ ] Released reservations are revalidated before renewed submission or review.
- [ ] Posted Cancel is unavailable in the UI and rejected by the backend, even without downstream use.
- [ ] Records with committed business effects cannot be cancelled by changing status alone.
- [ ] Active downstream consumption blocks whole-document cancellation.
- [ ] Cancelled downstream documents release only their own resolved allocations.
- [ ] In an unposted PCV → PCR → cancelled CV/DV chain, PCR's balance can be reused while PCV remains consumed by PCR.
- [ ] Concurrent actions cannot double-use or double-release a source balance.
- [ ] Uncancel fails when released availability has been used elsewhere.
- [ ] All saved-record changes enforce tenant scope, permissions, versions, and audit history.

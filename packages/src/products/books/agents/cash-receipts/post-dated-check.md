# Post Dated Check

Route: `/books/cash-receipts/post-dated-check`. Module code: `PDCW`. API: `/cash-receipts/post-dated-check`. The backend contract is in the `gr8bookslite-backend` checkout under `docs/modules/`.

The registry records custody of customer checks for one branch. Posted means custody is confirmed. It creates no journal and does not change invoices, receipts, deposits, or reconciliation. `referenceNo` is manual text. Do not add Copy From until real invoice selection is in scope.

## Layout

- Follow Collection Receipt and Bank Deposit. Registry and Check Monitoring use the shared `ModuleTable`, with columns in `PostDatedCheckConstants.ts` and table instances in `usePostDatedCheckOverviewPage.ts`. Root `AGENTS.md` both retires `ModuleTable` and requires it for dense lists. This module follows its siblings until they migrate.
- Both tables hide the audit columns by default and save column preferences under separate keys, as Official Receipt does. Check Monitoring also hides Reference No. and Release No., and fits its default columns to the container.
- Each tab has its own query, enabled only while the tab is open. Refresh, sync time, and errors follow the open tab. Returning to the browser window does not refetch, because the API returns full lists.
- The add, edit, and view pages use numbered `TransactionSection` panels. Lodgment rows and release selection both use `ModuleDataEntry`.
- `ModuleDataEntryReadonlyCell` blanks text that reads as zero. Pass check numbers and references as elements so a value such as `0000` stays visible.
- `ModuleDataEntryMoneyCell` reports its value on blur even when nothing changed. Ignore unchanged amounts so validation errors stay visible.

## Form

- Save As Draft (Update As Draft on Edit) creates or updates the draft. Save (Update on Edit) saves first, then submits. Discard restores the last saved values. If only the submission fails, the saved draft is kept and the next save updates it. If the active company or branch changes after the save, the submit request is not sent and the draft stays in its original branch.
- The add, edit, and view pages read permissions from `GET /permissions?branchUnitId=`, cached by company and branch. The overview uses the permissions in the open tab's response.
- Only Approval Management approves, disapproves, or returns a registry. With no matching `PDCW` rule, submission posts directly.
- The save dialog reads `useApprovalSubmissionPreview`. When the user is the only remaining approver, it offers Save and Approve, which submits and then records the approval through `ApproveOwnApprovalStep`. Save alone leaves the registry For Approval. The list row action only submits, so `PDCW` is in `ManualApprovalModuleCodes`; without it, the dialog text would promise an approval that is not recorded. Both dialogs warn that a posted registry cannot be changed.
- Auto numbering previews a temporary number. The draft keeps a temporary number until it is posted, when the server issues the final one. Manual numbering can be edited while the registry is a draft.
- Party Name lists active customers from the module API. For a release, it also lists inactive customers with checks on hand. Add Party Name needs the party create permission. A new party that is not an active, verified customer is saved but not selected.
- Status shows Open until the first save.
- Lodgment rows are validated in `PostDatedCheckValidation.ts`: valid dates, positive amounts with at most two decimals, and no repeated check number. The check number comparison ignores letter case (by converting to uppercase, as the backend does) and repeated spaces.
- Limits match the backend: a registry total of 35,000,000,000,000.00 and 500 checks, for lodgments and releases; 80 characters for the PDC number; 120 characters each for bank, check number, and reference.
- Suggested check numbers use `BigInt` so long numeric suffixes keep every digit and leading zero.
- A release selects whole checks and sends only `sourceDetailId`. Pass the draft as `excludeRegistryId` so the checks it holds stay selectable. Never make released check details editable.
- The form is keyed by company, branch, mode, and record. Editing starts from a fresh response, and later refetches do not replace user input.

## Check Monitoring

`GET /monitoring?branchUnitId=` returns one row per line of a posted lodgment, with the audit fields of that lodgment. `releaseId` is set only by a posted release, so a pending release stays On Hand. `PostDatedCheckMonitoringData.ts` adds the maturity and status.

| Status | Days to maturity |
| --- | --- |
| Matured | 0 or less |
| Due Soon | 1 to 7 |
| Not Yet Due | 8 or more |

On Hand covers all three. Total is On Hand plus Released. Dates use the Manila business date and are rechecked on refocus and every minute.

## Reference Information

Section 3 of the form. A release lists the lodgments its selected checks came from. A posted lodgment lists the posted releases that returned its checks. Other registries show "No linked references". The rows come from the branch list response by `sourceDetailId` (`PostDatedCheckReferenceData.ts`); nothing extra is saved. The manual `referenceNo` text is not a link and is not listed.

## Spotlight tutorial

There are three tours in `PostDatedCheckSpotlightTutorialData.ts`: `registry`, `monitoring`, and `form` (add and edit). Each opens once per browser and replays from the topbar Sparkles button. Steps whose target is not on the page are left out.

## Limitations

- The API returns full lists. Both tables paginate in the browser.
- There is no version check on drafts. If two users edit the same draft, the last save wins.

## Form layout and attachments

- The form follows Cash Voucher: Registry Information shows two fields per row when the panel is wide enough, the No. column is 48px, and the entry table has column settings. Only Reference No. can be hidden. There is no Totals Summary section; the table keeps its Total row.
- Attachments are saved with the registry as base64, up to 5 MB per file and 10 MB in total. An update sends them only when they changed; without them the backend keeps the saved files. A scan still running at save time is stored as failed and can be retried. The list response has no attachments, so read them from the single record.
- OCR runs for Lodgment only. `PostDatedCheckOcrMapper.ts` adds one row per scanned check from fields that pass the OCR confidence threshold. It never overwrites an existing row. Removing the document removes its row until the registry is saved. After a save, rows have database IDs, so removing a saved scan keeps its row, and saved scans do not add rows again.

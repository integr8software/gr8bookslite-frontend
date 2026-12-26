# Post Dated Check Workflow

**Scope:** how the module works for users, and how to test it\
**Module:** Cash Receipts > Post Dated Check (`PDCW`), `/books/cash-receipts/post-dated-check`\
**Checked against source:** 26 December 2026

Related documents:

- API, reservations, and approval internals: `docs/modules/cash-receipts/post-dated-check/POST_DATED_CHECK_DOCUMENTATION.md` in `gr8bookslite-backend`
- Frontend implementation notes: `packages/src/products/books/agents/cash-receipts/post-dated-check.md`

## 1. Purpose

The module records which customer checks a branch is holding, when they mature, and which ones were handed back. It tracks custody only. It creates no journal entry and does not change invoices, receipts, deposits, or bank reconciliation.

| Term | Meaning |
| --- | --- |
| Registry | One Post Dated Check document. It belongs to one branch and one customer and has 1 to 500 checks. |
| Lodgment | A registry that receives checks from a customer. |
| Release | A registry that hands whole checks back to the same customer. |
| On hand | A check on a posted lodgment that has no posted release. |
| Maturity | The check date compared with today's date in Manila. |

## 2. Workflow

```mermaid
flowchart TD
    A[Create lodgment draft] --> B[Submit]
    B --> C{Approval rule matches the total?}
    C -->|No| D[Posted: checks are on hand]
    C -->|Yes| E[For Approval]
    E -->|Final approval| D
    E -->|Returned| A
    E -->|Disapproved| F[Disapproved: checks are freed]
    A -->|Cancel| G[Cancelled: checks are freed]
    D --> H[Create release draft and select checks]
    H --> I[Submit, with the same approval steps]
    I --> J[Posted: checks are released]
```

| Status | Meaning | Allowed next |
| --- | --- | --- |
| Open | Shown on a new form before the first save. It is not stored. | Save As Draft, Save |
| Draft | Saved and editable. Its checks are already reserved. | Edit, Submit, Cancel |
| For Approval | Waiting for an approver. | Approve, disapprove, or return, in Approval Management only |
| Posted | Custody is confirmed. | None. It cannot be edited, cancelled, or reversed. |
| Disapproved | Final. Its checks are freed. | None |
| Cancelled | A cancelled draft. Its checks are freed. | None |

## 3. Record a lodgment

1. Select the branch, then **Start New Post Dated Check**.
2. Select **Party Name**. Only active, verified customers are listed. **Add Party Name** appears for users who can create parties.
3. Check **PDC No.** and **PDC Date**, and keep **Type** as Lodgment. These two fields appear as Registry No. and Registry Date in the list.
4. Add one row for each check. A new row copies the previous bank and suggests the next check number. Always compare it with the actual check.
5. Select **Save** to save and submit, or **Save As Draft** from its menu to finish later. On an existing draft, the buttons are **Update** and **Update As Draft**. **Discard** removes unsaved changes.

Save and Update save the draft first, then submit it. If only the submission fails, the draft is kept.

The confirmation says whether approval is needed. If you are the only remaining approver, it also offers **Save and Approve**, which posts the registry in one step. **Save** leaves it For Approval. **Submit for Approval** in the list only submits.

| Field | Rule |
| --- | --- |
| PDC No. | Automatic, or typed when numbering is Manual (up to 80 characters, without `TMP-`). In automatic mode a draft has a temporary number and gets its final number when posted. |
| Check Date | Required. Past dates are accepted. |
| Bank, Check Number | Required, up to 120 characters each. Leading zeros are kept. |
| Reference No. | Optional text, up to 120 characters. It is not linked to an invoice. |
| Amount | Greater than zero, with at most two decimals. The registry total cannot exceed 35,000,000,000,000.00. |
| Remarks | Optional, up to 500 characters. |

**Duplicate checks:** a check number cannot repeat within one registry, even for another bank. The same customer, bank, and check number also cannot be active in two registries of the company, including in another branch. Letter case and repeated spaces are ignored.

## 4. Release checks

1. Create a new registry, select the customer, and set **Type** to Release.
2. Select the checks to hand back. The list shows checks from posted lodgments of the same branch and customer that no other active release holds.
3. Select **Save**.

Check details cannot be changed, and a check cannot be partly released. A check stays on hand while its release is a draft or waiting for approval. After the release is posted, the same check can be lodged again in a new registry.

**Reference Information** on a release lists the lodgments its checks came from. On a posted lodgment it lists the posted releases that returned its checks. Each row opens the related registry in a new tab.

## 5. Registry tab

- **Cards:** Total, Posted, For Approval, Draft, Disapproved, and Cancelled. Selecting a card filters the table.
- **Search:** registry number, party, remarks, bank, check number, and reference.
- **Filters:** registry date range, total amount, type, and status.
- **Row actions:** View is always available. Edit is enabled only for drafts and only with permission. Submit for Approval and Cancel appear only for drafts and only with permission.

## 6. Check Monitoring tab

Each row is one check from a posted lodgment.

| Card | Checks included |
| --- | --- |
| Total | All checks: On Hand plus Released |
| On Hand | Not Yet Due plus Due Soon plus Matured |
| Not Yet Due | Check date is 8 or more days away |
| Due Soon | Check date is 1 to 7 days away |
| Matured | Check date is today or earlier |
| Released | On a posted release |

- Each card shows the number of checks and their total amount. Selecting a card filters the table; selecting it again shows all checks. The tab opens on On Hand.
- **Search:** lodgment number, release number, party, bank, check number, and reference.
- **Default columns:** Lodgment No., Party Name, Bank, Check No., Check Date, Days to Maturity, Amount, and Status.
- **Hidden columns:** Reference No., Release No., Created By, Date Created, Updated By, and Date Modified. The last four come from the lodgment.
- Lodgment No. and Release No. open the related registry.

## 7. Loading, refresh, and columns

- Each tab loads only its own data, each time it is opened. Returning to the browser window does not reload it.
- The refresh button clears the search, filters, and sorting of the open tab, then reloads that tab only.
- In **Columns**, Show All shows every column and Default restores the original columns and order. Choices are saved per user and company, separately for each tab.

## 8. Access and approval

| Permission | Allows |
| --- | --- |
| View | Open the list, monitoring, and records |
| Create | Add a registry |
| Update | Edit and submit a draft |
| Cancel | Cancel a draft |

- Company admins and super admins have all of these. Other users also need access to the branch.
- If no approval rule matches the total, submitting posts the registry immediately.
- An approver also needs access to the registry's branch. If no approver on the path has it, the registry stays For Approval until the workflow or the branch access is corrected.
- Saved records show their approval history and audit trail in **Approval & Audit**.

## 9. Test scenarios

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Save a lodgment draft with two checks | Status is Draft; the checks are not in Check Monitoring |
| 2 | Submit it with no matching approval rule | Status is Posted; both checks appear as on hand |
| 3 | Submit a lodgment that matches an approval rule | Status is For Approval; its checks appear in Check Monitoring only after final approval |
| 4 | Repeat a check number in one registry | The row shows an error and the registry is not saved |
| 5 | Lodge a check that is active in another registry, including another branch | Saving is rejected with a message |
| 6 | Cancel a draft, then lodge the same check again | The new lodgment is saved |
| 7 | Use check dates of today, 1, 7, and 8 days ahead | Matured, Due Soon, Due Soon, Not Yet Due |
| 8 | Save a release draft for one check | The check stays on hand and cannot be selected in another release |
| 9 | Post that release | The check becomes Released; the customer's other checks stay on hand |
| 10 | Compare the six cards | On Hand + Released = Total; Not Yet Due + Due Soon + Matured = On Hand |
| 11 | Switch tabs and refresh with the browser network panel open | Only the open tab's list is requested |
| 12 | Use Show All, then Default, change a column, and reload | Show All has 14 columns in Check Monitoring, Default has 8, and the last choice is kept |
| 13 | Save a registry when you are the only approver | Save leaves it For Approval; Save and Approve posts it |
| 14 | Sign in without the Update permission | Edit and Submit are not available |

## 10. Limitations

- There is no Deposited, Cleared, or Bounced status. A check that was deposited still shows as on hand until a release is posted.
- A posted registry cannot be corrected or reversed.
- Lists are loaded in full and paged in the browser.
- If two users edit the same draft, the last save wins.

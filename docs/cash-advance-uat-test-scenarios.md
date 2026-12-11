# Cash Advance: test data and detailed UAT steps

Prepared for Integr8 Books on 5 November 2026. Checked against the current frontend and backend source. These are manual test instructions and proposed sample data; the records have not been created in a database and these scenarios have not been executed in a browser.

## 1. Scenarios and expected outcome

Compare actual employee payments with the **posted release**. Cash Advance liquidation JVs suppress withholding, so gross expenses equal the employee payment. The main scenarios below use zero VAT.

| Test ID | Scenario | Requested / released | Actual expenses | Money still to move | Expected outcome after JV posting |
| --- | --- | ---: | ---: | --- | --- |
| CA-EXACT-01 | Exact Cash Advance | PHP 10,000.00 | PHP 10,000.00 | None | Exact; Settled |
| CA-INSUFF-01 | Insufficient Cash Advance | PHP 10,000.00 | PHP 12,500.00 | Company reimburses employee PHP 2,500.00 | For Reimbursement |
| CA-EXCESS-01 | Excessive Cash Advance / unused advance | PHP 10,000.00 | PHP 8,000.00 | Employee returns PHP 2,000.00 | For Refund |

“Insufficient” means the advance was insufficient for the actual expenses. “Excessive” means the advance exceeded the actual expenses. The screen may describe these as **Over Liquidated** and **Under Liquidation**, respectively.

Current document flow:

1. Create and approve/save the Cash Advance (CA).
2. Create and post a Cash Voucher (CV) or Disbursement Voucher (DV) copied from the CA to release the cash.
3. Create and post a Journal Voucher (JV) copied from that release voucher, adding the actual expenses.
4. If needed, post a reimbursement CV/DV or a refund Acknowledgement Receipt (AR), Collection Receipt (CR), or Official Receipt (OR).
5. Reconcile the CA, related documents, and posted journals.

The main tests below use CV for release and reimbursement, and AR for refunds. Repeat with the other supported document types after the main tests pass.

## 2. Preparation

### Environment and access

1. Use a test company and test branch with an open accounting period. Keep the same company and branch throughout each case.
2. Have a preparer with create/view/update access to CA, CV, JV, and AR. Have the configured approver(s) available for modules that require approval. Use separate users where the approval configuration requires them.
3. Record the approval configuration for each module. Saving may send a document for approval or post it directly, depending on its configuration. Verify the final posted status and journal rather than treating a successful save as proof of payment.
4. Use PHP and exchange rate 1.00 on every document. Use 5 November 2026 for the sample transaction dates only if the period is open; otherwise use an open-period date consistently.
5. Choose an active Cash payment method. If using a bank payment instead, complete all bank/check/transfer fields required by that method and use the corresponding configured bank account.
6. Check CA policies and employee limits. Each employee should have no conflicting open CA and enough available limit for a PHP 10,000.00 request. Use three employees to avoid one case being blocked by another employee's unsettled advance.
7. Use an active seven-day Liquidation Term for the sample employees if available. With a 5 November CA date and a term of seven calendar days, verify the calculated due date is 12 November 2026. If the environment uses another term, record and verify that term's calculated date. A term-controlled Due Date is read-only; do not assume it can be typed over.

### Master data to prepare or select

The names below are sample data. Select equivalent existing records where practical. Account names are descriptions of their roles: always use the actual configured posting accounts and maintenance mappings in your test company.

| Record | Sample value | Required setup |
| --- | --- | --- |
| Employee for exact case | UAT Ana Reyes | Active Employee; employee advance account, employee advance Disbursement Type, employee payable account, liquidation term, sufficient CA limit |
| Employee for insufficient case | UAT Ben Santos | Same setup; payable account is required to generate and pay the PHP 2,500.00 excess |
| Employee for excessive case | UAT Carla Cruz | Same setup; refund must credit this employee's advance account |
| Expense party | UAT Field Services Supplier | Active party usable in JV expense rows; use zero-tax defaults for the three baseline cases |
| Advance Disbursement Type | Existing employee advance type | Maps to the configured employee advance posting account |
| Expense selections | Existing transport, meals, and supplies expense types | Each maps to the intended posting expense account in JV Account Name lookup |
| Cash account / method | Existing test cash posting account / Cash | CV credits cash; AR debits cash |
| Refund collection setup | Existing collection selection for employee advance returns | Where required by AR entry, maps to the employee advance account, not income |

For each baseline JV expense row, use no VAT. Verify VAT Amount is zero and WHT Treatment, ATC, and WHT Amount are absent from both the grid and its column settings.

### Data to enter

Let the system generate CA/CV/JV/AR numbers where numbering is automatic. The test IDs below belong in Remarks, Particulars, evidence references, and your execution log; they are not mandatory transaction numbers.

| Field | CA-EXACT-01 | CA-INSUFF-01 | CA-EXCESS-01 |
| --- | --- | --- | --- |
| Requestor Name | UAT Ana Reyes | UAT Ben Santos | UAT Carla Cruz |
| CA detail Employee Name | UAT Ana Reyes | UAT Ben Santos | UAT Carla Cruz |
| CA detail Cash Advance Amount | 10,000.00 | 10,000.00 | 10,000.00 |
| CA Remarks | CA-EXACT-01: field visit advance | CA-INSUFF-01: field visit advance | CA-EXCESS-01: field visit advance |
| Transport expense | 4,000.00 | 5,000.00 | 3,000.00 |
| Meals expense | 3,000.00 | 4,000.00 | 2,500.00 |
| Supplies expense | 3,000.00 | 3,500.00 | 2,500.00 |
| Total actual expenses | 10,000.00 | 12,500.00 | 8,000.00 |
| Expense evidence references | EXACT-TR-001 / EXACT-ML-001 / EXACT-SP-001 | INSUFF-TR-001 / INSUFF-ML-001 / INSUFF-SP-001 | EXCESS-TR-001 / EXCESS-ML-001 / EXCESS-SP-001 |

Use one employee detail row per CA. Keep Requestor Name and the detail employee the same for these tests. Use an existing responsibility center/project if required, and keep those selections consistent. Prepare three sample expense receipts per case with the corresponding amounts and references. Mark any fabricated supporting documents as UAT samples.

## 3. CA-EXACT-01: Exact Cash Advance

Goal: release PHP 10,000.00, liquidate PHP 10,000.00, and finish with no refund or reimbursement.

| Step | Detailed action | Expected result |
| --- | --- | --- |
| 1 | Open Books > Cash Disbursement > Cash Advance and add a new CA. Select UAT Ana Reyes in Requestor Name. Enter the CA date, PHP, rate 1.00, Cash payment method, and the exact-case Remarks above. | Employee defaults load; currency, rate, and dates are correct. |
| 2 | In the detail grid, keep one Employee Name row for UAT Ana Reyes. Select/verify the configured employee advance Disbursement Type. Enter Cash Advance Amount 10,000.00. Complete required responsibility center/project fields. | CA total is 10,000.00. The mapped account is the employee advance account. |
| 3 | Use the Save menu > Save As Draft. Reopen the record and record its actual CA number. | Values persist. Released Amount and Liquidated Amount remain 0.00. |
| 4 | Edit the draft and use Update to submit/save it. Confirm the dialog and complete the configured CA approvals. | CA is approved/eligible for release; the derived display can show For Release. Approval alone leaves Released Amount at 0.00. |
| 5 | Open Cash Voucher > Add. Use Copy From > Cash Advance and select this CA. Copy only this CA for 10,000.00. | Employee, CA reference, source allocation, advance account, PHP, and rate 1.00 are populated. |
| 6 | Verify Cash payment method, the configured cash credit account, date, and Remarks. Save the CV as draft first. Reopen the CA in another tab or refresh it. | The pending CV is visible/reserves its source. Released Amount remains 0.00 until posting. |
| 7 | Submit/approve/post the release CV according to its configured workflow. Record its number and inspect its posted accounting entries. | CV is Posted. Debit employee advance 10,000.00; credit cash 10,000.00. Debits equal credits. |
| 8 | Refresh/reopen the CA and expand Release and Settlement Summary. | Requested and Approved = 10,000.00; Released = 10,000.00; Remaining to Release = 0.00; Liquidated = 0.00; Unliquidated = 10,000.00. |
| 9 | Open General Journal > Journal Voucher > Add. Use Copy From > Cash Advance Disbursement and select this CA. Alternatively, use the release's JV workflow link. | The picker shows 10,000.00 under Total Released Amount and Unliquidated Balance. JV retains the selected CV-to-CA source relationship and copied advance-clearing information. |
| 10 | In JV Transaction Details, use the editable row added by Copy From for the first expense and use Add Entry for the other two. Select the sample supplier and the mapped transport/meals/supplies Account Name selections. Enter gross amounts 4,000.00 / 3,000.00 / 3,000.00, the case references and Particulars, and no VAT. Leave the copied CV source rows intact. | The three expense rows total 10,000.00. Copied source amounts are not counted again as expenses. VAT and withholding are zero. |
| 11 | Expand Journal Voucher Totals and Accounting Entries. Review the generated accounting; do not manually duplicate the advance-clearing line. | Total = 10,000.00. Expense debits = 10,000.00; employee advance credit = 10,000.00; no employee payable; balanced journal. |
| 12 | Save the JV as draft. Refresh the CA before posting the JV. | Liquidated Amount is still 0.00. A draft JV does not settle the CA. |
| 13 | Submit/approve/post the JV. Record its number and verify the posted journal. | JV is Posted with the expected accounting and source linkage. |
| 14 | Reopen the posted JV and CA; expand the totals and settlement sections. | Liquidated = 10,000.00; outcome Exact; settlement Settled; display Liquidated. Refund Outstanding, Additional Reimbursement, and Settlement Balance = 0.00. No refund/reimbursement action is offered. |
| 15 | Follow the linked CA/CV/JV references, refresh the pages, and inspect approval/audit history. Compare the employee advance ledger for this case. | References open the correct documents; values remain correct; posting/approval history is retained. Advance debit 10,000.00 less liquidation credit 10,000.00 = 0.00. |

**Pass:** One CA, one posted release CV, and one posted liquidation JV; released and liquidated both 10,000.00; no settlement cash document; employee advance balance for the case is zero.

## 4. CA-INSUFF-01: Insufficient Cash Advance

Goal: release PHP 10,000.00, liquidate PHP 12,500.00, and reimburse the employee PHP 2,500.00.

| Step | Detailed action | Expected result |
| --- | --- | --- |
| 1 | Add a Cash Advance for UAT Ben Santos using the insufficient-case data. Set PHP, rate 1.00, Cash payment method, date, and Remarks. In the sole employee detail row enter 10,000.00 and verify the advance Disbursement Type. | Request total = 10,000.00; employee and advance account are correct. |
| 2 | Save As Draft, reopen to verify the data, then Update/submit and complete the configured approvals. Record the CA number. | CA is approved for release. Released Amount remains 0.00. |
| 3 | Add a Cash Voucher. Use Copy From > Cash Advance to copy this CA for 10,000.00. Verify the employee, reference, PHP/rate, date, Cash method, and cash credit account. | CV is linked as an advance release, with no unrelated source records. |
| 4 | Save/submit and complete CV approval/posting. Inspect the posted journal and record the CV number. | Debit employee advance 10,000.00; credit cash 10,000.00. CA Released = 10,000.00 and Remaining to Release = 0.00. |
| 5 | Add a Journal Voucher and use Copy From > Cash Advance Disbursement. Select this CA. | JV identifies one eligible release that belongs to UAT Ben Santos's CA. |
| 6 | Add three JV expense detail rows: transport 5,000.00; meals 4,000.00; supplies 3,500.00. Select the sample supplier, appropriate mapped expense selections, Particulars and evidence references. Set no VAT. | Actual expense total = 12,500.00. Taxes = 0.00. |
| 7 | Review the generated Accounting Entries. Verify the employee payable account comes from UAT Ben Santos's configured account. | Expense debits = 12,500.00; employee advance credit = 10,000.00; employee payable credit = 2,500.00. No excess credit is forced into the advance account. |
| 8 | Save the JV as draft and check the CA. Then submit/approve/post the JV, record its number, and inspect the posted journal. | Draft has no liquidation effect. After posting, the correct balanced journal is effective. |
| 9 | Reopen the CA and posted JV; expand their totals/settlement sections. | Released = 10,000.00; Liquidated = 12,500.00; Unliquidated = 0.00; Additional Reimbursement = 2,500.00; Settlement Balance = 2,500.00; display Over Liquidated; settlement For Reimbursement. |
| 10 | Use the posted JV reimbursement action for a Check Voucher, or Cash Voucher > Add > Copy From > Cash Advance Reimbursement. Choose the liquidation JV for this CA. | Employee, JV reference and View link, configured employee payable debit account, PHP/rate, Remarks/Particulars, and remaining reimbursement 2,500.00 populate. |
| 11 | Verify amount 2,500.00, date, Cash payment method, cash credit account, and reimbursement Remarks. Save as draft. Refresh the CA. | Pending reimbursement is visible. Reimbursed remains 0.00 and reimbursement outstanding remains 2,500.00; another reimbursement action is suppressed while this voucher is pending. |
| 12 | Submit/approve/post the reimbursement CV and record its number. Inspect its journal. | Debit employee payable 2,500.00; credit cash 2,500.00. It does not record expenses again. |
| 13 | Refresh/reopen the CA and linked documents. | Reimbursed/Settled Amount = 2,500.00; reimbursement outstanding = 0.00; Settlement Balance = 0.00; settlement Settled; display Liquidated. Released stays 10,000.00 and Liquidated stays 12,500.00. |
| 14 | Review employee advance/payable ledger movements, references, and approval/audit history. Attempt to find this CA again under reimbursement Copy From. | Advance balance = 0.00; employee payable balance = 0.00; no further reimbursement is available. References and history identify the correct documents. |

**Pass:** One CA, one posted release CV, one posted liquidation JV, and one posted reimbursement CV. Net company cash outflow = 12,500.00. Both employee advance and payable balances for the case are zero.

## 5. CA-EXCESS-01: Excessive Cash Advance / refund of unused cash

Goal: release PHP 10,000.00, liquidate PHP 8,000.00, and receive PHP 2,000.00 back from the employee.

| Step | Detailed action | Expected result |
| --- | --- | --- |
| 1 | Add a Cash Advance for UAT Carla Cruz using the excessive-case data. Set PHP, rate 1.00, Cash payment method, date, and Remarks. In the sole employee detail row enter 10,000.00 and verify the advance Disbursement Type. | Request total = 10,000.00; employee and advance account are correct. |
| 2 | Save As Draft, reopen to verify the values, then Update/submit and complete configured approvals. Record the CA number. | CA is approved for release; Released Amount is still 0.00. |
| 3 | Add a Cash Voucher. Use Copy From > Cash Advance to select this CA for 10,000.00. Verify employee, reference, date, currency/rate, Cash method, and cash credit account. | CV is linked as this CA's advance release. |
| 4 | Submit/approve/post the release CV. Record its number and inspect the journal. | Debit employee advance 10,000.00; credit cash 10,000.00. CA Released = 10,000.00; Remaining to Release = 0.00. |
| 5 | Add a Journal Voucher and select this CA in Copy From > Cash Advance Disbursement. | JV preserves the correct selected CV-to-CA source relationship. |
| 6 | Add three actual expense rows: transport 3,000.00; meals 2,500.00; supplies 2,500.00. Select the supplier and mapped expense Account Name selections. Enter the references and Particulars and use no VAT. | Actual expenses total 8,000.00 and taxes are 0.00. The JV workflow previews the 2,000.00 unused advance and shows only receipt modules allowed by CA settings and permissions. Clicking a receipt confirms JV submission; receipt Add opens only if the JV posts immediately. |
| 7 | Review Journal Voucher Totals and Accounting Entries. | Total = 8,000.00. Expense debits = 8,000.00; employee advance credit = 8,000.00. There is no employee payable and no cash-return entry in this JV. |
| 8 | Save as draft, verify no liquidation effect, then submit/approve/post the JV. Record its number and inspect the posted journal. | Posted JV liquidates 8,000.00 and leaves an employee advance receivable of 2,000.00. |
| 9 | Reopen the CA and posted JV and expand their totals/settlement sections. | Released = 10,000.00; Liquidated = 8,000.00; Refund Outstanding = 2,000.00; Settlement Balance = 2,000.00; display Under Liquidation; settlement For Refund. The allowed receipt steps in the JV workflow now link to return receipt Add pages. |
| 10 | Select Return unused advance through Acknowledgement Receipt. Alternatively, open AR > Add and Copy From > Cash Advance Refund, choosing this CA. | Party Name is UAT Carla Cruz; CA reference, refund source link, PHP/rate, employee advance credit account, and refund 2,000.00 populate. |
| 11 | Verify date, Cash payment method, cash debit account, refund amount 2,000.00, and Remarks. Keep the copied CA reference and refund relationship. Review the accounting. | Debit cash 2,000.00; credit employee advance 2,000.00. The refund does not credit sales or other income. |
| 12 | Save the AR as draft and refresh the CA. | Pending return receipt is visible. Refunded/Settled Amount remains 0.00; Refund Outstanding remains 2,000.00; another return action is suppressed while the receipt is pending. |
| 13 | Submit/approve/post the AR, record its number, and inspect its posted journal. | Cash return is effective only after receipt posting and valid journal evidence. |
| 14 | Refresh/reopen the CA and the posted JV. | Refunded/Settled Amount = 2,000.00; Refund Outstanding and Settlement Balance = 0.00; settlement Settled; display Liquidated. Released remains 10,000.00; Liquidated remains 8,000.00. |
| 15 | Inspect the employee advance ledger, document links, and approval/audit history. Check refund Copy From again. | Advance debit 10,000.00 less JV credit 8,000.00 less AR credit 2,000.00 = 0.00. No further refund is available; linked documents and history are correct. |

**Pass:** One CA, one posted release CV, one posted liquidation JV, and one posted refund AR. Net company cash outflow = 8,000.00. Employee advance balance for the case is zero.

The summary's **Unliquidated Amount** is calculated as Released minus Liquidated, with a minimum of zero. In this case it can remain **2,000.00 even after refund**, because the refund is recorded separately from expenses. Verify zero **Refund Outstanding / Settlement Balance** and the posted advance ledger to confirm settlement; do not add the returned cash to Liquidated Amount.

## 6. Expected accounting and final balances

These entries describe the baseline tests with no taxes. Substitute the configured accounts; employee clearing lines must identify the correct employee even when the expense lines identify a supplier.

| Event | Exact | Insufficient | Excessive |
| --- | --- | --- | --- |
| Release CV | Dr advance 10,000; Cr cash 10,000 | Dr advance 10,000; Cr cash 10,000 | Dr advance 10,000; Cr cash 10,000 |
| Liquidation JV | Dr expenses 10,000; Cr advance 10,000 | Dr expenses 12,500; Cr advance 10,000; Cr employee payable 2,500 | Dr expenses 8,000; Cr advance 8,000 |
| Settlement document | None | CV: Dr employee payable 2,500; Cr cash 2,500 | AR: Dr cash 2,000; Cr advance 2,000 |
| Final advance balance for case | 0.00 | 0.00 | 0.00 |
| Final payable balance for case | 0.00 | 0.00 | 0.00 |
| Final net cash outflow | 10,000.00 | 12,500.00 | 8,000.00 |

After settlement, the financial **outcome** remains Exact / For Reimbursement / For Refund according to the expense-versus-release comparison. The **settlement status** becomes Settled and the overall display becomes Liquidated. Additional Reimbursement can continue showing the original 2,500.00 requirement after payment; verify the remaining reimbursement/Settlement Balance is zero.

## 7. Partial settlement and validation tests

Use fresh copies of the relevant scenario so these checks do not alter the three main results. Cancel/disapprove abandoned drafts through normal module actions before continuing.

| ID | Steps and data | Expected result |
| --- | --- | --- |
| CA-PART-REIMB | Repeat insufficient case through posted JV. Copy a reimbursement CV for only 1,000.00 and post it. Refresh CA. Copy/post a second CV for the remaining 1,500.00. | First: Partially Reimbursed; outstanding 1,500.00. Second: Settled; reimbursed total 2,500.00; outstanding 0.00. |
| CA-PART-REFUND | Repeat excessive case through posted JV. Copy an AR refund for 750.00 and post it. Refresh CA. Copy/post a second AR for 1,250.00. | First: Partially Refunded; outstanding 1,250.00. Second: Settled; refunded total 2,000.00; outstanding 0.00. |
| CA-NO-POST | Save a release CV, liquidation JV, and later settlement document as drafts at their respective stages. Refresh the CA at each stage. | Drafts reserve their sources where applicable but do not increase Released, Liquidated, Refunded, or Reimbursed. |
| CA-DUP-RELEASE | Save a release CV draft for the full 10,000.00. In another new CV attempt to copy the same full CA. | The reserved amount cannot be allocated twice. Cancelling the draft restores availability. |
| CA-DUP-JV | Save a liquidation JV draft using the full remaining release source. In another JV attempt to copy the same release. | The reserved source cannot be fully copied twice. A source can reappear only for an allowed remaining balance; cancelled/disapproved JVs do not reserve it. |
| CA-OVER-REFUND | With 2,000.00 refund due, copy a refund receipt and attempt to enter 2,000.01. | Save/post is rejected; no over-refund or negative remaining settlement balance. |
| CA-OVER-REIMB | With 2,500.00 reimbursement due, copy a reimbursement voucher and attempt to enter 2,500.01. | Save/post is rejected; no overpayment. |
| CA-PENDING-SETTLE | Leave a copied refund or reimbursement document in draft. Attempt another for the same outstanding amount from a second tab. | Pending document is shown; another document cannot reserve/pay the same balance. |
| CA-WRONG-EMPLOYEE | On a fresh copied settlement draft, attempt to replace the employee with another employee. | UI prevents the change or backend rejects the employee mismatch. Employee-specific errors should identify Party Name. |
| CA-WRONG-CONTEXT | On separate drafts, attempt a different branch, currency, or exchange rate from the CA. | Copy filters or validation prevent a mismatched settlement. |
| CA-PREMATURE | Before posting the liquidation JV, look for refund/reimbursement candidates. | Final settlement is unavailable. Posting a release alone does not authorize a return/reimbursement calculation. |
| CA-PENDING-JV | After an under-liquidation JV, create a permitted further JV for the remaining source and leave it pending. Attempt refund settlement. | Pending liquidation must be posted or cancelled before settlement. |
| CA-REFUND-TYPE | With multiple refund destinations disabled, post a partial AR refund then try the remainder through CR/OR. Repeat with the setting enabled on a fresh case. | Disabled: remaining refund stays with AR. Enabled: another supported receipt type may settle only the remaining amount. |
| CA-PERMISSIONS | Sign in with a user lacking create or approval permission for the relevant module and attempt the action. | Unauthorized action is unavailable or rejected; no financial change. |
| CA-RELOAD | Refresh each posted document and reopen from the list and linked references. | Saved amounts, statuses, accounting, employee, and source links persist. |

### Release and document alternatives

1. Repeat the main cases using DV for release. Copy that DV into the liquidation JV. For the insufficient case, also test reimbursement through DV.
2. Repeat the excessive case on fresh CAs with CR and OR refunds. Each must credit the configured employee advance account and debit cash/bank; none should record the employee return as revenue.
3. For a partial-release case, leave Payment Method blank so both voucher types are eligible, request 10,000.00, and post one CV release for 6,000.00. Return to the CA View page and use the release step's actions menu to create a DV release for the remaining 4,000.00. Post it. From the posted CV View page, continue to JV; in Combined mode the new JV must copy both CV and DV references, with separate advance-credit lines and one CA settlement calculation. After only the first release/JV, final settlement must not be ready.
4. In Copy From > Cash Advance Disbursement, verify that a CA with two eligible releases shows one row with their combined released amount. Applying it must copy both releases into one JV, with separate CV/DV references and advance-credit lines. Post the balanced JV and verify that the CA counts the JV's expense once and reduces each release's available balance by its own cleared amount.
5. In Cash Advance Module Settings, switch Journal Voucher release handling to Separate for the test branch. The same CA remains one row in Copy From; Apply prompts for one eligible CV or DV. Save one JV, then create another for the remaining release. A multi-release JV submission must be rejected by the backend in this mode. Restore Combined and verify Apply again copies all eligible releases into one JV.
6. If testing cancellation of an unreleased remainder, use the authorized settlement operation in the test environment. Do not assume a button is present in the current CA page.

### Party withholding defaults during liquidation

Repeat with PHP 5,000 released and PHP 5,600 in expenses. Select a vendor with 12% Input VAT and an EWT default. Verify PHP 600 Input VAT, PHP 5,600 net payable, and no withholding credit. Save and reopen the draft, then post and verify PHP 5,000 cleared from Employee Advance and PHP 600 due to the employee. Repeat with both CV and DV as the release source. Open a standalone JV with the same vendor and verify that its withholding defaults still apply.

## 8. Closure and screen availability

With **Auto Close Cash Advance** enabled, verify **Closed** after the final posted JV for exact liquidation, the final refund for an unused balance, or the final reimbursement for an overspent advance. With Auto Close disabled, verify the request stays open and **Close Cash Advance** appears in the Release and Settlement Summary once reconciliation passes. In either mode, verify that incomplete liquidation, release commitment, or settlement keeps the request open.

If an expected workflow shortcut is absent, open the destination module and use its Copy From source as instructed above. Log the missing shortcut separately. If the CA still cannot be selected after checking approval, branch, employee, limits, and existing reservations, record the step as blocked and capture the message; do not manually type a reference as a substitute for the source link.

## 9. Execution log

| Test ID | Tester / date | Actual CA no. | Release CV/DV no. | JV no. | Refund/reimbursement no. | Actual final balance | Pass / Fail / Blocked | Evidence / issue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CA-EXACT-01 | | | | | N/A | | | |
| CA-INSUFF-01 | | | | | | | | |
| CA-EXCESS-01 | | | | | | | | |

Capture the approved CA, posted release journal, posted JV details and accounting, settlement journal if any, final CA summary, linked references, and relevant approval/audit history. A case passes only when the stored documents, posted journals, and final balances agree. Record an environment/configuration block separately from a confirmed application defect.

## 10. Source references

Source paths are relative to each repository. This guide uses the current source rather than treating the older process-workflow proposal as evidence of the current UI.

- Frontend: `packages/src/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceActionPage.tsx`, `CashAdvanceActionHeader.tsx`, `CashAdvanceDetailsFields.tsx`, and `CashAdvanceReleaseSection.tsx`.
- Frontend: `packages/src/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage.ts`, `data/general-journal/journal-voucher/JournalVoucherData.ts`, and `ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable.tsx` under the same Books source root.
- Frontend: Cash Voucher Copy From constants and Acknowledgement Receipt form/copy-source handling under the corresponding Books module folders.
- Backend: `src/books/cash-disbursements/cash-advance/cash-advance-settlement.service.ts`, `cash-advance-settlement.util.ts`, and `cash-advance.controller.ts`; JV source reservation in `src/books/general-journal/journal-voucher/journal-voucher.service.ts`.

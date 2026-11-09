# Insufficient Cash Advance: step-by-step test and sample data

Prepared for Integr8 Books on 6 November 2026. This guide covers only an insufficient cash advance: the employee spends more than the cash released, so the company reimburses the difference. The steps were checked against the current source; no database records were created and no browser test was executed.

## Test case CA-INSUFF-01

| Item | Sample value |
| --- | --- |
| Employee / Requestor | UAT Ben Santos |
| Requested and approved advance | PHP 10,000.00 |
| Posted cash release | PHP 10,000.00 |
| Actual expenses | PHP 12,500.00 |
| Company reimbursement to employee | PHP 2,500.00 |
| Currency / Exchange Rate | PHP / 1.00 |
| Transaction date | 6 November 2026, if the accounting period is open |

Calculation: **PHP 12,500.00 actual expenses - PHP 10,000.00 released = PHP 2,500.00 reimbursement.**

Document sequence: **Cash Advance → release Cash Voucher → liquidation Journal Voucher → reimbursement Cash Voucher → close Cash Advance.** The two Cash Vouchers serve different purposes. Use the actual generated document numbers throughout.

## 1. Prepare the test environment and master data

1. Select a test company and branch with an open accounting period. Use the same company, branch, currency and exchange rate on every document. If 6 November 2026 is outside the open period, use an allowed date consistently.
2. Ensure the preparer can create and view Cash Advance, Cash Voucher and Journal Voucher records. Have the configured approvers available. Saving a draft or sending a document for approval does not prove that cash has been released or that liquidation has posted.
3. Open **Party Management**. Reuse a suitable test employee, or add **UAT Ben Santos**, select the **Employee** party type, complete required fields and make the record Active.
4. In the employee's **Accounting Information**, configure:

   | Field | Value to select |
   | --- | --- |
   | Default Employee Advance Disbursement Type | Existing type mapped to the employee advance posting account |
   | Default Employee Payable Account | Existing employee payable posting account for the excess expenses |
   | Cash Advance Limit | For example, 20,000.00; available limit must be at least 10,000.00 |
   | Liquidation Terms | Existing seven-calendar-day term, if available |
   | Default Responsibility Center | Existing test center, if required |

5. Save the employee. Ensure there is no conflicting open Cash Advance under the company's policy. A limit of 20,000.00 alone does not guarantee availability when other advances exist.
6. Select or create an active test expense party named **UAT Field Services Supplier**, completing the required Party Management fields. Use existing expense selections for Transport, Meals and Supplies that map to their intended posting accounts. Select an existing **Cash** payment method and its configured cash posting account.
7. Prepare three sample expense receipts, clearly marked as UAT samples:

   | Expense | Amount (PHP) | Sample receipt reference | Particulars |
   | --- | ---: | --- | --- |
   | Transport | 5,000.00 | INSUFF-TR-001 | CA-INSUFF-01: field visit transport |
   | Meals | 4,000.00 | INSUFF-ML-001 | CA-INSUFF-01: field visit meals |
   | Supplies | 3,500.00 | INSUFF-SP-001 | CA-INSUFF-01: field visit supplies |
   | **Total** | **12,500.00** | | |

Use the company's actual configured accounts; the account descriptions in this guide are roles, not account codes to create or type. This baseline uses zero VAT and zero withholding. Verify those amounts remain zero even if the selected party or expense selection supplies tax defaults.

## 2. Create and approve the PHP 10,000.00 Cash Advance

1. Open **Books → Cash Disbursement → Cash Advance → Add**.
2. Enter the header data:

   | Field | Value |
   | --- | --- |
   | Requestor Name | UAT Ben Santos |
   | CA Date | 6 November 2026, or the selected open-period date |
   | Currency | PHP |
   | Exchange Rate | 1.00 |
   | Payment Method | Cash |
   | Remarks | CA-INSUFF-01: field visit advance |
   | Project Name | Existing test project, if needed |
   | Date Needed | An allowed date/time within the configured request window |

3. Verify **Liquidation Term** and **Due Date**. With a seven-calendar-day term and CA Date of 6 November, the expected due date is 13 November 2026. A term-controlled due date is read-only; if another term applies, verify its calculated date.
4. Keep one employee detail row:

   | Field | Value |
   | --- | --- |
   | Employee Name | UAT Ben Santos |
   | Disbursement Type | Configured employee advance type |
   | Cash Advance Amount | 10,000.00 |
   | Responsibility Center | Existing test center, if required |
   | Particulars | CA-INSUFF-01: advance for field visit expenses |

5. Verify the request total is **10,000.00**. Use **Save → Save As Draft**, confirm and reopen the saved record to check that the data persists. Record the actual CA number.
6. Edit the draft, use **Update** to submit/save and confirm the action. Complete the configured approvals. If approval amounts are enabled, approve the employee row for the full **10,000.00**.
7. Reopen the CA. Verify it is eligible for release. **Released Amount must still be 0.00** because approval alone does not release cash. Approved Amount is displayed only when approval amounts are enabled.

## 3. Release PHP 10,000.00 through Cash Voucher

1. Open **Books → Cash Disbursement → Cash Voucher → Add**.
2. Use **Copy From → Cash Advance** and select the CA created in Step 2. Copy the full **10,000.00**.
3. Verify the copied employee is **UAT Ben Santos**, the reference is the correct CA, the debit account is the configured employee advance account and the source link is retained.
4. Verify the date, **PHP**, rate **1.00**, **Cash** payment method and configured cash credit account. Enter Remarks: **CA-INSUFF-01: release of cash advance**.
5. Save as draft and record the release CV number. Refresh the CA: the pending source may be reserved, but **Released Amount remains 0.00**.
6. Submit and complete the CV's configured approval/posting process. Verify the CV is **Posted** and inspect its posted journal:

   | Account | Debit (PHP) | Credit (PHP) |
   | --- | ---: | ---: |
   | Employee Advance — UAT Ben Santos | 10,000.00 | 0.00 |
   | Cash | 0.00 | 10,000.00 |

7. Refresh the CA and expand **Release and Settlement Summary**. Expect **Released Amount = 10,000.00**, **Remaining to Release = 0.00**, **Liquidated Amount = 0.00** and **Unliquidated Amount = 10,000.00**.

## 4. Liquidate PHP 12,500.00 through Journal Voucher

1. Open **Books → General Journal → Journal Voucher → Add**.
2. Use **Copy From** to select the **posted release Cash Voucher** from Step 3. Preserve the copied CV-to-CA relationship and advance-clearing row.
3. Enter the date and Remarks: **CA-INSUFF-01: liquidation of field visit expenses**. Verify PHP and rate 1.00.
4. In **Transaction Details**, use **Add Entry** for the three actual expenses in Step 1: Transport **5,000.00**, Meals **4,000.00** and Supplies **3,500.00**. Select the test supplier in Party Name and the corresponding mapped expense selection in Account Name. Enter the receipt references and Particulars. Show Reference No through the column settings if hidden.
5. Use the supported zero-VAT selection and **WHT Treatment = None**; leave EWT unselected and verify VAT Amount and WHT Amount are both **0.00**. Attach supporting receipts if the screen provides attachment controls; otherwise retain them with the test evidence.
6. Expand the JV totals and **Accounting Entries**. The expense total must be **12,500.00**. Verify the generated journal below; do not add another advance-clearing or employee payable row manually:

   | Account | Debit (PHP) | Credit (PHP) |
   | --- | ---: | ---: |
   | Transport Expense | 5,000.00 | 0.00 |
   | Meals Expense | 4,000.00 | 0.00 |
   | Supplies Expense | 3,500.00 | 0.00 |
   | Employee Advance — UAT Ben Santos | 0.00 | 10,000.00 |
   | Employee Payable — UAT Ben Santos | 0.00 | 2,500.00 |
   | **Total** | **12,500.00** | **12,500.00** |

7. Save as draft and record the JV number. Refresh the CA: **Liquidated Amount remains 0.00** while the JV is draft.
8. Submit and complete the configured JV approvals/posting. Verify **Posted** status and the balanced posted journal.
9. Reopen the CA. Expect **Released = 10,000.00**, **Liquidated = 12,500.00**, **Unliquidated = 0.00**, **Additional Reimbursement = 2,500.00**, **Settled Amount = 0.00** and **Settlement Balance = 2,500.00**. Reimbursement outstanding must be **2,500.00**. The derived display can show **Over Liquidated**, with settlement **For Reimbursement**.

## 5. Reimburse the employee PHP 2,500.00

1. In the CA's **Release and Settlement Summary**, click **Reimburse through CV**. Alternatively, open **Cash Voucher → Add → Copy From → Cash Advance Reimbursement** and select this CA.
2. Verify **UAT Ben Santos**, the liquidation JV reference `JV:<JVNo>` and View link, PHP/rate 1.00 and the remaining reimbursement **2,500.00**. Particulars must match the JV Remarks. Keep the reimbursement source link populated by Copy From. This zero-withholding example uses gross equal to net payment. With Inclusive EWT, reimbursement is based on gross less withholding, less the release.
3. Verify the debit account is the configured **employee payable account**. Select Cash and the configured cash credit account. Enter the date and Remarks: **CA-INSUFF-01: reimbursement of excess expenses**.
4. Save as draft and record this second CV number. Refresh the CA: reimbursement outstanding remains **2,500.00**, Settled Amount remains **0.00** and the screen indicates a reimbursement voucher is in progress.
5. Submit and complete the configured CV approval/posting process. Verify **Posted** status and the journal:

   | Account | Debit (PHP) | Credit (PHP) |
   | --- | ---: | ---: |
   | Employee Payable — UAT Ben Santos | 2,500.00 | 0.00 |
   | Cash | 0.00 | 2,500.00 |

6. Refresh/reopen the CA. Verify:

   | Check | Expected result |
   | --- | --- |
   | Released Amount | 10,000.00 |
   | Liquidated Amount | 12,500.00 |
   | Unliquidated Amount | 0.00 |
   | Settled Amount | 2,500.00 |
   | Reimbursement outstanding | 0.00; outstanding message/action disappears |
   | Settlement Balance | 0.00 |
   | Settlement status | Settled |
   | Derived display before closure | Liquidated |

The current summary's **Additional Reimbursement** row describes the total excess expenses and can remain **2,500.00 after payment**. Use **Settled Amount = 2,500.00** and **Settlement Balance = 0.00** to confirm that the reimbursement has been paid. The reimbursement does not increase Released Amount to 12,500.00 or record the expenses again.

## 6. Reconcile and close the Cash Advance

1. Follow the linked CA, release CV, JV and reimbursement CV. Confirm each reference opens the correct document and each financial document has a valid posted journal.
2. Check the employee balances for this case:
   - Employee Advance: debit 10,000.00 from the release less credit 10,000.00 from liquidation = **0.00**.
   - Employee Payable: credit 2,500.00 from liquidation less debit 2,500.00 from reimbursement = **0.00**.
   - Total company cash outflow: 10,000.00 release + 2,500.00 reimbursement = **12,500.00**.
3. From the CA **View** page, expand **Release and Settlement Summary** and click **Close Cash Advance** when available. Use an account with Cash Advance update permission and complete any confirmation shown.
4. Refresh the record. Verify **Closed** status and the closure history. The CA should no longer count toward the employee's active Cash Advances. With the sample limit of 20,000.00 and no other active advances, the available limit should return to 20,000.00.

**Pass criteria:** one CA, two posted CVs and one posted JV; actual expenses 12,500.00; reimbursement paid 2,500.00; settlement balance and both employee clearing balances zero; CA closed.

## Troubleshooting during this test

| Observation | Check before continuing |
| --- | --- |
| CA cannot be saved/submitted | Employee selection, available limit, concurrent-request policy, required details and allowed Date Needed window |
| CA missing from release Copy From | Approval completed, approved amount 10,000.00, same company/branch and no existing voucher reserving the release |
| Release CV missing from JV Copy From | CV posted, correct source/company/branch and no other JV reserving or consuming this release |
| Missing/blank Employee Payable account in JV | Employee's Default Employee Payable Account in Party Management |
| JV fails to balance | Exactly three expense rows totaling 12,500.00, zero taxes and preserved copied advance credit of 10,000.00 |
| Reimburse through CV is unavailable | JV posted, positive reimbursement outstanding, CV create permission and no pending reimbursement voucher or classification warning |
| Settlement does not change after saving | Draft/pending documents are not effective; verify posting, posted journal and source link, then refresh |
| Close Cash Advance is unavailable | Reconcile final liquidation, full release, settlement balance, pending documents and update permission |

Record unexpected results as defects instead of changing the expected amounts to match them.

## Execution record

| Evidence | Actual result |
| --- | --- |
| Tester / execution date | |
| Test company / branch | |
| Employee Party Name | |
| CA number | |
| Release CV number | |
| Liquidation JV number | |
| Reimbursement CV number | |
| Final settlement balance | |
| Employee advance / payable balances | |
| Closed status and history | |
| Screenshots / posted journal references | |
| Pass / Fail and defect details | |

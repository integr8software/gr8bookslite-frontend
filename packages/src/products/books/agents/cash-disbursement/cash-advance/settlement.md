# Cash Advance settlement display and regression checks

The Cash Advance list displays `settlementOutstanding`. The detail page reads the settlement endpoint, and the posted Journal Voucher view uses the same Cash Advance settlement actions. Keep all three surfaces tied to the backend response.

New and edited liquidation JVs suppress withholding even when the selected party has a withholding default. The withholding examples below describe historical posted journals.

- Settlement uses the actual net employee payment after withholding, evidenced by the posted employee advance and payable credits. For PHP 2,500.00 gross expenses with PHP 31.25 Inclusive EWT against PHP 2,000.00 released, show **PHP 468.75 due** across the three surfaces. Paying PHP 468.75 settles it completely.
- For insufficient advances, open the posted liquidation JV from the Cash Advance and use **Create Reimbursement Check Voucher**. The DV picker displays the liquidation JV number. Copy From creates one debit row for the full reimbursement to the configured Employee Payable account. The check credits the bank for the same amount.
- Gross expenses, withholding and net liquidation are displayed separately. Refunds use release less net employee payment. Reimbursements use net employee payment less release. Subtract only effective posted settlements. With PHP 5,000 released, PHP 5,500 gross and PHP 49.10 Inclusive EWT, copy one PHP 450.90 debit to Due to Employees and a matching payment credit. Never add a withholding offset or inflate the employee payment.
- CV/DV reimbursement copies the configured employee payable disbursement type, JV Remarks into Particulars, and reference `JV:<JVNo>`. The internal settlement ID is retained for linking, separate from its display. Copy From and final approval both enforce the net outstanding amount. Correct old gross reimbursement drafts by recopying or editing them. Posted overpayments require reconciliation.
- The calculation, payment guard, accounting example, and backend test evidence are maintained in `gr8bookslite-backend/docs/modules/cash-disbursement/cash-advance/CASH_ADVANCE_DOCUMENTATION.md`.

The Cash Advance UAT checklist in `docs/cash-advance-uat-test-scenarios.md` covers the broader workflow. The backend tests verify calculation and guard behavior. Browser coverage across the list, detail, and JV settlement views remains open.

- Cash Advance Refund Copy From in AR, CR and OR inherits the qualifying posted liquidation JV Remarks in the picker, receipt header and Particulars. The shared CashAdvanceApi refund mapper preserves that text, including multiline remarks, and generates a fallback only when the JV Remarks are blank. Refund source numbers and links continue to identify the CA.

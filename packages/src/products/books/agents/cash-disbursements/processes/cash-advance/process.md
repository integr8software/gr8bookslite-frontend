# Cash Advance business process

## Purpose and participants

Fund an employee business activity, account for the actual spending, recover unused money or pay the supported excess, and reconcile the employee advance. This document describes business work and handoffs. Application events/state/source attribution are in [workflows.md](workflows.md); technical contracts are in `packages/src/products/books/agents/cash-disbursements/cash-advance/README.md`.

Participants are the requesting employee, authorized encoder, configured approver, payment/receipt preparer and accounting reviewer. These are operating responsibilities, not a claim that every duty or segregation is enforced by the application. Use configured module permissions/approvers; typed names are not authorization.

## Start conditions and records

Have a business purpose/estimate, employee identity, company/branch, desired funding date, currency and configured advance/payable accounts. Request policy, limits, terms and approval routing come from existing settings. Retain the CA, posted release vouchers, supplier expense evidence, liquidation JV and any return/reimbursement document. The inspected CA attachment form is not durable evidence storage.

## Actual procedure

| Stage | Responsible participant and work | Handoff / completion evidence |
| --- | --- | --- |
| Establish need | Employee/encoder identifies purpose, estimated amount and Date Needed, selects company/branch and employee details | CA draft reflects the request; no cash movement is claimed |
| Obtain authorization | Configured approver reviews request and, when enabled, approves bounded employee-row amounts | Approved authorization distinct from requested history; disapproved/corrected request returns for work |
| Release funding | Payment preparer prepares CV/DV from approved Employee Advance and completes the actual supported payment | Posted voucher and matching cash/bank/employee-advance journal; installments tracked against authorization |
| Account for expenditure | Employee provides supplier/expense evidence; JV preparer records actual eligible spending against released sources | Posted balanced liquidation JV with employee advance/payable attribution; a draft/preview is insufficient |
| Determine settlement | Reviewer compares net employee spending with effective release after final readiness | Exact: no further cash; underspend: return due; overspend: employee reimbursement due |
| Return unused funds | Employee returns money; receipt preparer uses enabled AR/CR/OR destination | Posted receipt/journal credits employee advance and evidences cash/bank return |
| Pay supported excess | Payment preparer copies qualifying posted JV into reimbursement CV or Check DV | Net payable amount paid once; posted journal clears Employee Payable; reimbursement is not a fresh release |
| Reconcile and close | Reviewer resolves unreleased commitment, pending documents and outstanding balances; authorized user closes or Auto Close runs | Zero reconciled advance/payable balances, complete commitment and no pending/unlinked evidence; CA Closed |

## Decision and exception handling

A PHP5,000 release with PHP4,500 net spending requires PHP500 return; PHP5,500 net spending requires PHP500 reimbursement. Historical posted withholding cases use actual net employee funding, not gross expenses. Accounting entries and historical PHP450.90/PHP468.75 fixtures remain with the CA module. These examples do not set tax policy.

Do not mark the process complete because the request is approved, money is reserved in a draft, a report previews successfully, or expense gross equals release. Pending documents must be posted/cancelled through their owning controls. A supported unreleased remainder can be explicitly cancelled without a cash journal. Historical overpayment needs accounting reconciliation, not a larger new payment. Reopen Closed only when reconciliation fails.

The request UI supports several employee rows but current explicit settlement requires one matching employee detail; confirm the restriction before organizing a multiemployee case. Missing durable attachments, basic CRUD permission asymmetry and historical terminology are documented module issues. No new expense eligibility, spending threshold or approval policy is invented here.

## End condition and business checks

The evidence chain agrees after reload: authorized amount, actual release, posted net liquidation, return/reimbursement, remaining employee accounts and closure. Verify the same outstanding on CA list, CA View and posted JV actions. Process QA scenarios and actual verification limits are in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.

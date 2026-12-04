# Revolving Fund business process

## Purpose and participants

Account for revolving-fund expenditure, prepare/pay supported replenishment and reconcile physical count findings. This describes business work and completion evidence. System events and state are separate in [workflows.md](workflows.md); RF, RFR and PCF/RF Count Sheet own their technical contracts.

Participants are requestor/custodian, expense encoder, configured approver, replenishment/payment preparer and counter/reviewer. These labels explain responsibilities; the code does not establish every duty/segregation. RF records expenditure evidence. Each RF and RFR belongs to a fund in Fund Maintenance (`fundId`). The fund balance (`GET fund-maintenance/:id/balance`, backend `FundBalanceService`) is computed from the fund's establishment and increase payments (CV/DV that copy the fund), approved Existing Fund openings, approved RF/RFR, fund returns (OR/AR/CR), and approved count sheet retentions. A new fund stays Pending until its establishment payment is received; only an Active fund pays new RFs. No recurring fund reset was verified.

## Start conditions and records

Identify company/branch, requestor/custodian, suppliers, expense dates/particulars, currency/rate and configured disbursement/tax accounts. Keep supporting receipts, RF details, RFR, posted CV/DV/journal and PCF/RF Count Sheet/findings. No verified rolling fund-size limit, mandatory replenishment frequency or durable attachment storage is assumed.

## Actual procedure

| Stage | Responsible participant and work | Handoff / completion evidence |
| --- | --- | --- |
| Record spending | Encoder records requestor/custodian and supplier expenditure with gross/VAT/EWT/net cash | RF evidence with separate supplier and header identities |
| Review spending | Configured approver reviews submission, or approval-disabled flow saves | Saved RF eligible for replenishment; no RF-owned GL posting |
| Prepare replenishment | RFR preparer selects supported remaining RF amounts and carries supplier/custodian/account/tax details | RFR consolidation; inspect current mixed-party/multi-supplier validation conflicts before relying on acceptance |
| Review replenishment | Reviewer/approver compares evidence and gross/net cash, source availability, party/branch/currency | Saved RFR becomes payment source; reservation is not restored cash |
| Complete payment | Payment preparer copies RFR into CV/DV and completes supported disbursement | Posted destination journal and actual payment evidence; no duplicate use across CV/DV |
| Perform count | Counter uses the Revolving Fund PCF/RF Count Sheet with physical denominations; unreleased DV checks and outstanding RFs are pulled for the custodian; enters the authorized amount | Count record/report and variance; no automatic replenishment or adjustment journal |
| Investigate/reconcile | Reviewer resolves evidence/payment/count differences using supported owner controls | Reconciled evidence chain, explicitly reviewed remaining findings |

Counting is a separate business activity, not a verified prerequisite enforced by RF/RFR. A posted status alone does not prove actual physical money transfer.

## Practical checks and exceptions

RF gross and actual supplier cash differ when withholding applies. Preserve source tax treatment and identities; do not pay gross instead of net. Partial replenishment must respect both gross and net source amounts. Same currency does not establish matching source rate in the current validators.

The RFR UI allows mixed parties and multiple supplier details, canonical backend checks can reject these, and raw RF numbers can skip those checks. These are unresolved implementation conflicts, not alternative approved processes. Do not choose a same-party or duplicate-reference policy by analogy with Petty Cash. Record the restriction and obtain the actual business decision before a production fix.

Correct downstream documents before changing used RF/RFR. Status-change protection can differ from availability after disapproval. PCF/RF Count Sheet lists the custodian's Saved/Closed RFs not held by a For Approval/Saved/Closed RFR (K8 resolved 2026-11-22). Its implemented variance sign convention requires policy confirmation. Do not silently adjust posted journals or auto-clear differences.

## End condition and business checks

RF source details, RFR gross/net, posted CV/DV payment and journal agree, with PCF/RF Count Sheet differences explicitly reviewed. No RF/RFR automatic Closed transition or CA-style refund/reimbursement settlement was verified. See `packages/src/products/books/agents/cash-disbursement/revolving-fund/README.md`, `packages/src/products/books/agents/cash-disbursement/revolving-fund-replenishment/README.md`, `packages/src/products/books/agents/cash-disbursement/pcf-rf-count-sheet/README.md` and process testing.

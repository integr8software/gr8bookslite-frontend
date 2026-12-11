# Petty Cash business process

## Purpose and participants

Account for petty-cash expenditure, preserve supplier/custodian evidence, prepare and pay supported replenishment, and review the physical fund count. This is the operating procedure; application events and handoffs are in [workflows.md](workflows.md). PCV, PCR and PCF/RF Count Sheet have separate technical module guides.

Participants are the custodian/requestor, expense encoder, configured approver, replenishment preparer, payment preparer and counter/reviewer. These are operating responsibilities; the code does not prove all assignments or segregation are enforced. Initial fund establishment and physical payment outside the recorded evidence require their own authorized accounting context; PCV creation does not automatically establish a fund.

## Start conditions and records

Identify the company/branch, responsible custodian, suppliers, dates, purpose/particulars, transaction currency and appropriate configured disbursement/tax accounts. Keep expense receipts/evidence, PCVs, PCR, posted CV/DV/journal and count findings. Selected file attachments in these forms do not currently prove durable storage. No verified fund-size cap or mandatory count-before-replenishment is inferred.

## Actual procedure

| Stage | Responsible participant and work | Handoff / completion evidence |
| --- | --- | --- |
| Record expenditure | Encoder records the custodian/requestor and each supplier expense, particulars, gross, VAT/EWT and actual cash released | PCV records expense evidence; several supplier rows can belong to one PCV |
| Review evidence | Configured approver reviews submitted PCV, or approval-disabled flow saves it | Saved PCV is eligible evidence, not a GL payment |
| Assemble replenishment | PCR preparer selects supported remaining PCV amounts and preserves source custodian/supplier/account/tax metadata | PCR consolidates evidence; mixed PCV custodians and repeated supplier-detail references are supported |
| Review replenishment | Reviewer/approver verifies gross versus net supplier cash and source details | Saved PCR eligible for CV/DV; draft reservations are not money restored |
| Pay replenishment | Payment preparer copies PCR into CV/DV and completes supported payment | Posted payment and matching expense/tax/cash/bank journal; actual cash restored is net payment |
| Count and review fund | Counter records denominations; unreleased DV checks and outstanding PCVs are pulled for the custodian; enters authorized amount and findings with the appropriate fund type | Saved/Submitted PCF/RF Count Sheet and reviewed variance; no automatic adjustment or replenishment |
| Resolve differences | Reviewer investigates missing/duplicate evidence, payment differences or physical count variance | Supported correction/adjustment belongs to its owning accounting document; no automatic balancing entry |

Counting is a separate activity and is not a verified system-enforced prerequisite for replenishment. This table does not assert that posting a voucher itself proves a physical cash handover.

## Practical checks and exceptions

Separate gross expense, VAT, withholding liability and supplier cash. A gross PHP1,120 example with VAT120 and EWT20 has supplier cash1,100; paying gross would overstate cash. A PCR can contain several supplier rows from one source and can combine different custodians while keeping each source identity. Header payee is not every source supplier.

Before treating payment as complete, compare PCR net amounts with actual CV/DV and posted journal and inspect active reservations across both voucher types. Current raw-PCV reference handling can bypass source-allocation validation; verify availability/evidence rather than relying on successful save as proof. This known defect is not an approved exception to source limits.

Correct downstream documents before changing used source evidence. Cancelled/disapproved usage and availability predicates differ. Never delete or silently change evidence behind posted payment. PCF/RF Count Sheet unreimbursed lookup is not a remaining-balance query and its voucher subtraction formula needs policy clarification; review actual findings without inventing an adjustment.

## End condition and business checks

Expense evidence, PCV supplier/custodian details, replenishment gross/net, actual payment and posted journal reconcile; count differences remain explicitly recorded and reviewed. No automatic PCV/PCR Closed transition was verified. Completion here is evidence reconciliation, not an invented status. See `packages/src/products/books/agents/cash-disbursements/petty-cash-voucher/README.md`, `packages/src/products/books/agents/cash-disbursements/petty-cash-replenishment/README.md`, `packages/src/products/books/agents/cash-disbursements/pcf-rf-count-sheet/README.md` and process testing.

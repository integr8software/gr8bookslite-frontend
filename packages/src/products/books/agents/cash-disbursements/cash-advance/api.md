# Cash Advance API

## Cash Advance API

Base: `/cash-disbursements/cash-advance`. Controller: `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/cash-advance.controller.ts`.

| Route | Contract |
| --- | --- |
| GET base / GET `/:id` | Request list/detail. List uses `data` records and adds display status, liquidation/settlement state, manual-close eligibility and settlement outstanding from summary |
| POST base / PUT `/:id` | `cash-advance.dto.ts`: dates, requestor, branch, default disbursement type/account, currency/rate, term/project/bank, employee `items`; CA amounts/rate are string-oriented, unlike fund DTO numeric values |
| PATCH `/:id/status` | State change; closing through this route is rejected |
| POST `/:id/submit-approval` | Submit existing request through approval-aware status logic |
| DELETE `/:id` | Eligible unposted Draft soft deletion |
| GET `/copy-from/candidates` | Employee Advance release candidates for CV/DV |
| GET `/:id/approval-history`, GET `/:id/audit-trail`, POST `/:id/view` | History and view audit |
| GET `/:id/settlement` | Decimal-string balances, effective/pending documents, status/readiness, permitted next actions |
| GET `/settlement/candidates?purpose=REFUND&documentType=AR` | Qualifying refund candidates; reimbursement uses `purpose=REIMBURSEMENT` and CV/DV destination |
| GET `/settlement/voucher-source?documentType=JV&documentId=<id>` | Resolve unique owning CA from CV/DV/JV, or null |
| GET `/settlement/receipt-source?documentType=AR&documentId=<id>` | Resolve CA through saved receipt settlement link, or null |
| POST `/:id/settlement/documents` | `{ documentType, documentId, purpose }`; document types CV/DV/AR/CR/OR; purpose ADVANCE_RELEASE/REFUND/REIMBURSEMENT; requires posted matching document |
| POST `/:id/settlement/cancel-release` | `{ "amount": "2000.00" }`; positive, at most remaining commitment, no pending release |
| POST `/:id/settlement/close` | Recheck full reconciliation and close |
| POST `/:id/settlement/reopen` | Closed CA requiring reconciliation only |

CA create/update money items include `partyCode`, `partyName`, `disbursementTypeId`, `amount`, particulars and RC. Persisted detail IDs must survive approval and Copy From mapping; a transient grid ID is not a database ID. Refund candidates preserve liquidation JV remarks and source disbursement type for receipt display. Reimbursement candidates include the qualifying liquidation JV identity and payable account.

## Destination boundary

Use CV/DV, JV and AR/CR/OR module DTOs rather than forwarding a CA unchanged. CA reimbursement uses **Cash Advance Reimbursement** with qualifying posted JV identity; refund remains linked to CA. Internal settlement/employee-detail IDs differ from display transaction numbers. Destination posting/final approval rechecks net settlement and journal evidence.

Bad Request covers invalid IDs, request/readiness/source/context/amount/lifecycle failures; Forbidden covers checked actions/company/settlement branch; Not Found covers absent/noncompany/deleted records. Duplicate numbering can fail in service/database. Exact HTTP envelopes and global guard coverage were not live-tested. See [permissions](permissions.md) and [known issues](known-issues.md).

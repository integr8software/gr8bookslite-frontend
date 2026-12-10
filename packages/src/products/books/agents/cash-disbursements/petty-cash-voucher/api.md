# Petty Cash Voucher API

Version 1 base `/cash-disbursements/petty-cash-voucher`, JWT guarded. Deployment host/global prefix is not assumed. Owner: `gr8bookslite-backend/src/books/cash-disbursements/petty-cash-voucher/petty-cash-voucher.controller.ts` with adjacent DTOs/service. Frontend adapter: `packages/src/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi.ts`.

| Method and suffix | Input / result | Guards and processing |
| --- | --- | --- |
| GET base | Pagination, search/status/date/party/sort/branch filters as defined by the module's `get-*-list-query.dto.ts`; returns `{ items, meta }` | Company, VIEW, resolved branch; `meta` includes page/limit/total/totalPages/next/previous flags |
| GET `/:id` | String positive BigInt ID; header and ordered details | Company, VIEW, nondeleted record |
| POST base | `Create<Feature>Dto`; returns saved header/detail DTO | CREATE, active branch, numbering, references, computed total, nested detail validation; complete-data gate on submitted status |
| PUT or PATCH `/:id` | `Update<Feature>Dto`; returns updated DTO | UPDATE, Draft-only, source/current-target checks, replace supplied detail rows in transaction |
| PATCH `/:id/status` | `{ status, reason? }` | UPDATE/CANCEL; workflow normalization, transition, readiness, usage checks; audit |
| DELETE `/:id` | ID; success message | CANCEL, unposted Draft, usage guard; soft deletion |
| GET `/:id/approval-history` | Approval timeline | Company/record checks; local module-permission gap noted in permissions guide |
| GET `/:id/audit-trail?all=true` | Audit events; normally latest six | Company/record checks |
| POST `/:id/view?mode=edit` | View audit message | Records access event; does not edit transaction details |
| GET `/copy-from/candidates` | Source candidates described below | Separate source/destination permission policy |



## Candidate and payload contract

PCR CREATE; returns saved PCVs with raw supplier details, consumedDetails and pagination. Frontend computes remaining supplier gross/net.

Header: branchUnitId, documentDate, partyId/code/name, optional RC/project, currencyCode or currency, exchangeRate, remarks and status. Details: dates, supplier partyId and supplierCode/name or snapshots, disbursementTypeId and linked account, particulars, grossAmount, netOfVatAmount, VAT ID/rate/amount, ATC ID/treatment/rate/amount and netPayableAmount. See [database](database.md) for fields and the source DTOs for optionality, aliases and bounds. Numeric fund DTO amounts differ from CA's string-oriented money contract.

Candidate availability is for replenishment preparation, not payment posting. Source filters, per-supplier remaining allocation, and PCF/RF Count Sheet eligibility differ; do not substitute one endpoint for another.

## Errors

Bad Request: invalid ID, incomplete submission, transition/usage restriction, invalid references or exhausted recognized source. Forbidden: missing checked action/company access. Not Found: missing/noncompany/deleted target. Conflict: duplicate transaction number detected by service; database uniqueness can independently reject. Transaction failure must not be shown as saved. API/global guard behavior has not been exercised live.

## Representative PCV request

IDs and account/tax values below are illustrative; they must exist in the selected company. This is a payload shape, not a seed or executable fixture.

```json
{
  "branchUnitId": 12,
  "documentDate": "2026-11-10",
  "partyId": "101",
  "partyCode": "EMP-001",
  "partyName": "Maria Santos",
  "currencyCode": "PHP",
  "exchangeRate": 1,
  "remarks": "Office supplies paid from petty cash",
  "status": "FOR_APPROVAL",
  "details": [
    {
      "lineNumber": 1,
      "date": "2026-11-10",
      "partyId": "202",
      "supplierCode": "SUP-001",
      "supplierName": "Office Supply Store",
      "disbursementTypeId": "31",
      "grossAmount": 1120,
      "vatTypeId": 7,
      "vatPercent": 12,
      "vatAmount": 120,
      "netOfVatAmount": 1000,
      "atcTreatment": "None",
      "atcAmount": 0,
      "netPayableAmount": 1120,
      "particulars": "Printer paper"
    }
  ]
}
```

PCV service computes header amount from detail net payable (fallback gross less ATC). RF/PCR/RFR also prefer detail-derived totals over caller header amount when details are supplied. Server stores submitted tax amounts with fallbacks; it does not independently reproduce every frontend tax calculation.

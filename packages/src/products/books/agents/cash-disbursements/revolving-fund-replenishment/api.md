# Revolving Fund Replenishment API

Version 1 base `/cash-disbursements/revolving-fund-replenishment`, JWT guarded. Deployment host/global prefix is not assumed. Owner: `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/revolving-fund-replenishment.controller.ts` with adjacent DTOs/service. Frontend adapter: `packages/src/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi.ts`.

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

RFR VIEW; Saved RFR candidates for target cash-voucher or disbursement-voucher. Returns available gross/net after active use across both payment types.

Header: branchUnitId, documentDate, partyId/code/name, optional RC/project, currencyCode or currency, exchangeRate, remarks and status. Details: dates, source reference, separate custodianPartyId and supplierPartyId plus snapshots, disbursementTypeId and linked account, particulars, grossAmount, netOfVatAmount, VAT ID/rate/amount, ATC ID/treatment/rate/amount and netPayableAmount. See [database](database.md) for fields and the source DTOs for optionality, aliases and bounds. Numeric fund DTO amounts differ from CA's string-oriented money contract.

The adapter flattens nested voucherDetails. Source numbers are currently forwarded raw; backend allocation checks collect only `RF:` references. Detail creation can still resolve the source FK when the allocation validator was skipped. This is a documented mismatch, not a guarantee of save-time source validation.

Payment Copy From uses header referenceModule **Revolving Fund Replenishment** and detail `RFR:<transactionNo>` (or supported numeric legacy ID). The copy service validates Saved state, party/branch/currency and remaining gross/net across CV/DV. (Superseded 2026-11-26: see `packages/src/products/books/agents/cash-disbursements/payment-voucher-source-links.md`.)

## Errors

Bad Request: invalid ID, incomplete submission, transition/usage restriction, invalid references or exhausted recognized source. Forbidden: missing checked action/company access. Not Found: missing/noncompany/deleted target. Conflict: duplicate transaction number detected by service; database uniqueness can independently reject. Transaction failure must not be shown as saved. API/global guard behavior has not been exercised live.

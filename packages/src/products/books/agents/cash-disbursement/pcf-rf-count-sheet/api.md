# Count Sheet API

## API and lifecycle

Version 1 base `/cash-disbursement/count-sheet`, JWT guarded.

| Endpoint | Contract |
| --- | --- |
| GET `/` and `/:id` | Company-scoped records/detail, CS VIEW; list branch/status/date/search/sort filters as DTO supports |
| POST `/` | CS CREATE; count date/time, fund fields, arrays of denominations/checks/vouchers, authorized amount, status, signatories; computed totals |
| PUT `/:id` | CS UPDATE; replace supplied evidence arrays, preserve omitted arrays/totals, recalculate summary |
| DELETE `/:id` | CS CANCEL; soft delete |
| GET `/sheet-number` | Number preview/suggestion with optional branch |
| GET `/default-bank` | Party/user-related default-bank lookup |
| GET `/unreimbursed-pcvs?search=...` | Up to 100 company PCVs with no replenishment detail relation; no PCV status filter in inspected method |
| GET `/unreimbursed-revolving-funds?search=...` | Up to 100 company RFs Saved/Closed with no replenishment relation; CS VIEW checked |

Draft uses temporary sheet number; submission replaces it with final number using branch numbering. Existing tests assert this. Status is a string in schema and DTO; UI uses Draft/Submitted, but backend is not restricted to those values by an enum/transition table. Update/delete paths do not lock out Submitted records by status. This differs from the fund document lifecycle.

The DTO validates fundType against the two values, date strings, string lengths, numeric and nested array shapes. Server recomputes denomination amounts instead of trusting supplied amount. Header/fund names and optional IDs are not a verified master-fund authorization or enforced balance.

## Lookup and isolation limitations

PCV lookup checks company access but lacks the CS VIEW check used by RF lookup. Neither lookup is a remaining-amount computation: `replenishmentDetails: { none: {} }` excludes any source with a replenishment relation, including cancelled/disapproved/deleted or partially consumed replenishment. PCV can include Draft/Cancelled sources because it has no status predicate. Both lookups are company-wide without explicit branch/fund/custodian restriction.

RF results reuse voucher-shaped properties `pcvNo`/`pcvDate` but do not return `pcvId`; do not infer a PCV FK for RF count evidence. Optional stored `pcvId` and `pettyCashFundId` are scalar fields without declared source relations. No verified live cross-tenant ID test was run.

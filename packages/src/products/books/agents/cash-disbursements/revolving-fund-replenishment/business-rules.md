# Revolving Fund Replenishment business rules and source contract

## Implemented rules by boundary

| Boundary | Verified behavior |
| --- | --- |
| RF Draft frontend | Number/date; remarks max500; incomplete items allowed |
| RF submission frontend | Party code/name and every item needs Disbursement Type, supplier name, amount >0 |
| RF backend readiness | Header party snapshots, calculated amount >0 and at least one supplier-name/gross>0 detail |
| RF tax fields | Resolve allowed tax IDs and persist breakdown, default treatment None/Inclusive as implemented; separate type/account snapshots |
| RF candidate selection | Saved, nondeleted, selected company; optional branch/party/search filters; remaining supplier gross/net after Draft/For Approval/Saved RFR consumption |
| RFR frontend | Header/date/party/remarks, each submitted entry needs RF number, employee or supplier name and positive amount |
| RFR canonical source save | Recognized `RF:` prefix; source exists/Saved, same company/branch/currency and header party, gross/net not exhausted; source lock |
| RFR canonical duplicates | Repeated nonblank `RF:` reference case-insensitively rejected, even when representing different supplier lines from the same RF |
| RFR payment | Saved RFR; header destination party/branch/currency; dual gross/net caps across active CV and DV; legacy numeric or `RFR:<number>` reference |
| Lifecycle | Generic matrix and downstream usage checks; no automatic closure or fund-balance management |

Owners: backend RF `findCopyFromCandidates`, `getReplenishmentConsumedDetailAmounts`, `assertRevolvingFundReady`; RFR `assertUniqueRevolvingFundNumbers`, `validateRevolvingFundSourceDetails`, `createDetails`; RFR copy-source `validateCopiedDetails`; frontend feature validation, API mapper and RFR action hook.

## Do not conflate identities and amounts

RF header party is not the supplier on every detail. RFR keeps source custodian ID/snapshots and supplier ID/snapshots separately. Disbursement Type is Default Account; linked posting account is Chart Account. VAT/EWT tax IDs are distinct from account IDs and from display codes.

Stored header amount is normally detail net payable. Candidate `amount`/available gross can instead be gross evidence. Track expense base, VAT, gross, EWT and cash independently. Changing a header total cannot legitimately increase source authorization.

RF candidate detail consumption uses source reference and normalized supplier code/name, distributing consumption across matching details. This is not a dedicated stable RF-detail allocation table. Source save validation, when invoked, aggregates at RF header level. Supplier renames, duplicate supplier lines, and legacy source strings require regression checks.

## Confirmed mismatches

1. Frontend RFR copying passes `allowMixedParties: true`, while canonical backend validation requires each source's party to match the RFR header.
2. RFR API flattening repeats one source reference for each supplier detail. Backend canonical duplicate check forbids the repeated prefixed reference.
3. The hook stores the raw transaction number and the API sends it unchanged. Allocation/duplicate checks only collect `RF:` strings. Raw references can still resolve a source FK in `createDetails`, yet skip the corresponding allocation checks.
4. Backend readiness accepts at least one valid detail, while frontend requires every displayed submitted row to be complete.
5. Saved-to-For-Approval can be blocked by `postedAt` after final approval even though it appears in the nominal transition matrix.

These are current code facts. Expected business treatment of mixed parties and multi-supplier source uniqueness needs an explicit decision; do not silently copy the PCV rule or add a prefix as an isolated fix.

## Edge cases and regression expectations

| Case | Current behavior / proposed regression |
| --- | --- |
| Source RF has several supplier lines | Verify nested copy -> flattened payload -> RFR save -> reload; exercise raw and canonical prefixed variants |
| Partial source usage | Canonical save caps both gross/net; raw path needs bypass regression |
| RFR copied to both CV and DV | Shared consumption must prevent combined overpayment and exclude current edited target |
| Cancelled RFR/payment | Releases active consumption; status correction allowed only if no other protected usage |
| Disapproved RFR/payment | May release amount availability while retaining usage protection; document observed reason |
| Same currency/different rate | Source-rate equality is not enforced here; preserve evidence and obtain policy decision |
| Missing tax posting account | Preview can show fallback labels; payment journal must use resolved accounts; test before posting |
| Historical zero net | Several truthy net-payable-to-gross fallbacks treat zero as missing; test legitimate zero cash separately |
| Two creators copy stale source | PostgreSQL lock behavior requires a real database concurrency test; current unit mocks are insufficient |
| PCF/RF Count Sheet shows no source | Only Saved/Closed RFs of the selected custodian are listed, and an RF held by a For Approval/Saved/Closed RFR is excluded; Draft/Disapproved/Cancelled RFRs do not exclude it (resolved K8, 2026-11-22) |

Preserve RF VAT/EWT DTO whitelist regression, source disbursement-type copying, separate approval versus posting semantics and active downstream usage guards. No historical recurring defect is claimed solely from a test name.

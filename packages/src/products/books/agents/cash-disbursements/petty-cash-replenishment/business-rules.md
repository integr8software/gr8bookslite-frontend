# Petty Cash Replenishment business rules and source contract

## Field and submission rules

| Layer | Verified behavior |
| --- | --- |
| Frontend PCV Draft | Transaction number/date and remarks <=500; populated incomplete rows can be retained |
| Frontend PCV submission | Header party code/name; every item requires Disbursement Type, supplier name and amount >0; at least one item |
| Backend PCV readiness | Header party code/name, computed amount >0, at least one supplier-name/gross>0 detail; weaker than frontend every-row rule |
| Frontend PCR | Header number/date/party/remarks; each submitted entry needs PCV reference, employee or supplier display name and positive amount |
| Backend PCR readiness | Header party code/name, computed total >0, at least one supplier-name/gross>0 detail |
| Reference resolution | Company-scoped suppliers/custodians/types/taxes/RC/project where implemented; selected Disbursement Type and linked account persisted separately |
| Tax persistence | Supplied gross/net/VAT/ATC stored with fallback calculations; do not assume independent server tax recalculation |
| Source PCV eligibility | Saved/nondeleted/company-scoped picker; server copy check additionally recognizes historical POSTED string path |
| PCR source restrictions | Recognized `PCV:` references check branch/currency and remaining gross/net; no same-PCV-party restriction. Raw UI references skip this validator (K1) |
| PCR payment restrictions | Saved PCR; destination party, branch, currency, available gross/net; aggregate active CV and DV consumption |

Sources: frontend PCV/PCR `*Validation.ts`, `*Api.ts`, `*Data.ts`; backend `petty-cash-voucher.service.ts` and PCR `createDetails`, `validatePettyCashSourceDetails`, `getPettyCashReplenishmentConsumedAmounts`, replenishment copy-source `validateCopiedDetails`.

## Identity and source rules

- Keep PCR header payee separate from each source custodian and each supplier. The backend regression explicitly permits copying PCVs whose parties differ from the replenishment header.
- Repeated PCV references in flattened PCR details are valid. `assertUniquePettyCashVoucherNumbers` is a deliberate no-op with a test. Do not replace it with RF's unique-source rule.
- Source consumption is aggregated at PCV header level on save and by supplier snapshot for picker detail display. The picker does not enforce a stable supplier-line allocation contract.
- Use source FK `pettyCashVoucherId` and canonical text reference together. Prefixed references trigger source availability validation; text-only/legacy cases differ and are listed in known issues.
- Active PCR statuses Draft, For Approval and Saved reserve both gross and cash. Cancelled/disapproved/deleted consumption is excluded, but a Disapproved noncancelled PCR may still block PCV status changes.
- PCR-to-CV/DV canonical reference is `PCR:<transactionNo>` plus header module label. Numeric legacy IDs are accepted by the copy service. (Superseded 2026-11-26: see `packages/src/products/books/agents/cash-disbursements/payment-voucher-source-links.md`.)
- Generated VAT, EWT and cash/bank lines are accounting counterparts and must not consume source availability again.

## Exceptional paths and tests

| Scenario | Current handling / required verification |
| --- | --- |
| Partial replenishment | Recognized prefixed save checks gross/net against remaining; raw-reference bypass remains. Refresh picker for remaining supplier allocation |
| Different source custodians | Allowed PCR rule, existing service regression; preserve source custodian and supplier per detail |
| Same source selected twice | UI prevents duplicate source selection; multiple supplier details from the one selected PCV remain valid |
| Same currency, different exchange rates | Currency is checked; equality of copied source rate is not enforced by inspected replenishment validators; requires decision/test |
| Source changed after picker opened | Recognized prefixed path locks/rechecks; raw-reference path can skip it. Existing mocks do not prove live concurrency |
| Invalid or plain text PCV reference | Canonical validation is prefix-triggered; do not claim all manual reference strings receive source checks |
| Unknown/inactive default type/tax | Company/type resolution can reject; active-state checks differ by owner and must be verified with actual API |
| Partly complete rows | Frontend rejects every incomplete submitted item, backend readiness only demands one qualifying row; API bypass regression needed |
| Replenishment/payment disapproved | Availability and status guard may disagree; inspect actual usage rather than treating disapproval as cancellation |
| Saved evidence timestamp | Direct save and final approval populate audit fields differently; neither proves fund-owned GL posting |
| Attachment selected | Form preview state only through inspected APIs; reload reveals persistence gap |

Do not enforce a new maximum petty cash fund balance, cash threshold, mandatory count-before-replenishment, or CA settlement closure without an approved requirement. None was verified in these PCV/PCR services.

Existing tests assert separate gross/ATC/cash mapper totals, repeated PCV detail acceptance, distinct custodian/supplier IDs, selected tax IDs, account/type separation, submission readiness and cancellation/return guards. Recommended whole-flow/API/browser tests are maintained in the module testing guide.

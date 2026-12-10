# Petty Cash Replenishment invariants and decisions

Verified code/test evidence and previously documented corrections are distinguished from proposals. No recurring incident history is invented from a test name.

| Incorrect behavior to prevent | Verified behavior / reason | Evidence / regression |
| --- | --- | --- |
| Duplicate PCV supplier rows rejected as duplicate source | Repeated PCV reference detail rows intentionally allowed in PCR | PCR `assertUniquePettyCashVoucherNumbers` no-op and service test |
| Force PCR header party onto source custodian/supplier | PCR mixed-source parties accepted; separate custodian and supplier IDs/snapshots | PCR service test for mixed parties and distinct IDs; mapper/reload regression |
| Reserve same replenishment in CV and DV twice | Consumption sums both active destination types and excludes edited target | PCR/RFR copy-source services; recommended real concurrency regression |
| Count generated accounting counterparts as source spending | Exclude generated VAT/EWT/cash/bank rows | PCR/RFR copy-source unit tests; CV/DV accounting specs |

Keep source IDs distinct from display references; preserve existing data and audit evidence. Proposed fixes must address the first incorrect mapping/decision and add a boundary regression. See [known issues](known-issues.md) and [testing](testing.md). Business-rule changes and production fixes are outside this documentation-only task.

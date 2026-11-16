# Petty Cash Voucher invariants and decisions

Verified code/test evidence and previously documented corrections are distinguished from proposals. No recurring incident history is invented from a test name.

| Incorrect behavior to prevent | Verified behavior / reason | Evidence / regression |
| --- | --- | --- |
| Confuse Disbursement Type ID with account ID | DefaultAccount type and linked ChartAccount stored separately with snapshots | PCV/PCR/RF/RFR service specs |
| Drop selected VAT/EWT IDs through copy/persistence | Preserve tax IDs, rate, treatment and breakdown separately from display | PCV/PCR/RF/RFR DTO/service tests; RF whitelist regression |

Keep source IDs distinct from display references; preserve existing data and audit evidence. Proposed fixes must address the first incorrect mapping/decision and add a boundary regression. See [known issues](known-issues.md) and [testing](testing.md). Business-rule changes and production fixes are outside this documentation-only task.

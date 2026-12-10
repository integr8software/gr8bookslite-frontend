# Revolving Fund invariants and decisions

Verified code/test evidence and previously documented corrections are distinguished from proposals. No recurring incident history is invented from a test name.

| Incorrect behavior to prevent | Verified behavior / reason | Evidence / regression |
| --- | --- | --- |
| Treat fund Saved as ledger posting | PCV/PCR/RF/RFR services persist evidence, CV/DV owns payment journals | Source tracing; RF audit test; final-approval timestamp caveat in statuses |
| Cancel or return used source without checking children | Preserve downstream usage protection and separate Delete Draft | Fund service tests; cancelled children no longer block; disapproved predicate difference retained as open issue |

Keep source IDs distinct from display references; preserve existing data and audit evidence. Proposed fixes must address the first incorrect mapping/decision and add a boundary regression. See [known issues](known-issues.md) and [testing](testing.md). Business-rule changes and production fixes are outside this documentation-only task.

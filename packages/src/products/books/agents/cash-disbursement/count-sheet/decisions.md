# Count Sheet invariants and decisions

Verified code/test evidence and previously documented corrections are distinguished from proposals. No recurring incident history is invented from a test name.

| Incorrect behavior to prevent | Verified behavior / reason | Evidence / regression |
| --- | --- | --- |
| Treat number preview as allocated final number | Allocate number transactionally; Count Sheet draft number replaced on submission | Count Sheet numbering tests and backend numbering helpers |

Keep source IDs distinct from display references; preserve existing data and audit evidence. Proposed fixes must address the first incorrect mapping/decision and add a boundary regression. See [known issues](known-issues.md) and [testing](testing.md). Business-rule changes and production fixes are outside this documentation-only task.

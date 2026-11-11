# Cash Advance invariants and decisions

Verified code/test evidence and previously documented corrections are distinguished from proposals. No recurring incident history is invented from a test name.

| Incorrect behavior to prevent | Verified behavior / reason | Evidence / regression |
| --- | --- | --- |
| Treat CA approval as cash paid | CA Posted authorizes release; effective CV/DV/journal supplies cash | CA service and settlement `state`; request/release/settlement specs; retain approval/release distinction |
| Inflate CA reimbursement to gross or reimburse EWT again | Use net posted employee funding and payable; one actual employee payable payment | Existing `cash-advance/settlement.md`; settlement/service utility specs; retain PHP450.90 and PHP468.75 historical fixtures |
| Count reimbursement as advance release | Distinct release/refund/reimbursement purposes | Settlement document enum, accounting attribution and service specs |
| Use display number as stable allocation ID | Persist CA detail ID through amount approval and source allocations; display number remains reference | CA/approval/copy-source code/specs; test custom prefixes/legacy numbers |
| Rewrite requested amounts during approval | Store approved amounts separately, bounded by request and positive total | Approval Management CA tests; preserve audit history and row IDs |
| Enable CA status changes behind active release vouchers | Backend usage guard and response flag; UI hides blocked actions | CA service active-voucher tests and README; stale-page server recheck remains mandatory |
| Close CA with pending or unreconciled amounts | Completed commitment, posted liquidation, zero settlement/payable and no pending/unlinked evidence | Settlement `canClose`, close/reopen/auto-close specs |
| Reintroduce liquidation WHT party defaults | Current editable liquidation UI suppresses withholding; historical posted EWT retained | JV `JournalVoucherNoWithholding`, form hook, existing CA docs; browser regression recommended |
| Force JV multi-release behavior regardless of settings | COMBINED default, SEPARATE restricts one release; do not rewrite posted journals | Module settings / JV copy/service tests |
| Claim current frontend coverage from absent test | Historical CashAdvanceApi.test.ts reference is absent here | Filesystem verification, known issues K11; do not restore removed tests speculatively |

Keep source IDs distinct from display references; preserve existing data and audit evidence. Proposed fixes must address the first incorrect mapping/decision and add a boundary regression. See [known issues](known-issues.md) and [testing](testing.md). Business-rule changes and production fixes are outside this documentation-only task.

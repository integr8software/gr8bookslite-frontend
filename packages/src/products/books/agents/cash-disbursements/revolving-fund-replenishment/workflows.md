# Revolving Fund Replenishment module workflow

This describes module events/state. The business operating procedure is `packages/src/products/books/agents/cash-disbursements/processes/revolving-fund/process.md`; the cross-module system flow is `packages/src/products/books/agents/cash-disbursements/processes/revolving-fund/workflows.md`.

```mermaid
flowchart TD
 A[Add or edit Draft] --> B[Map input and resolve references]
 B --> C{Save Draft or submit}
 C -->|Draft| D[Persist incomplete evidence]
 C -->|Submit| E[Validate readiness]
 E --> F{Active approval workflow}
 F -->|Yes| G[For Approval]
 F -->|No| H[Saved]
 G -->|Final approval| H
 G -->|Reject or correct| A
 H --> I[Expose eligible Copy From source]
 H --> J[Guarded return or cancellation]
```

| Trigger | Processing / result | Failure or regression concern |
| --- | --- | --- |
| Load | Map saved record into form; readonly follows mode/status; local draft is separate | Missing record and API failure are not success |
| Save Draft | Resolve company/branch/references, allocate temporary number as needed, persist header/details/audit | Invalid IDs/references rejected even for incomplete work |
| Submit | Validate header and qualifying details, normalize For Approval when no workflow, allocate number in transaction | Frontend every-row checks exceed backend at-least-one readiness |
| Final approval | Approval Management synchronizes Saved and audit fields | Direct-write authorization/audit parity remains documented |
| Copy From source | Flatten source supplier lines and save source/custodian/supplier/account/tax evidence | Raw PCV/RF numbers can bypass prefix-triggered allocation validation |
| Saved source consumed | CV/DV copies reserve gross/net across both payment types | Pending consumption is not posted cash |
| Return/cancel/delete | Check permissions, lifecycle and active usage; audit change | Correct downstream documents first; do not remove posted payment evidence |

Numbering differs by module: PCR keeps a temporary number for non-Saved statuses and assigns final number at Saved/final approval; PCV/RF/RFR direct creation uses temporary number for Draft and normal resolution for submitted states. Approval numbering can have additional module-specific behavior; inspect Approval Management before changing it. Preview never reserves an official number.

Draft, For Approval and Saved are evidence states; final approval can populate posted audit fields without creating this module's journal. Direct create/Draft-edit payloads accept status fields without uniformly invoking the dedicated transition table. Do not infer approval authorization or GL posting from a timestamp alone. See [statuses](statuses.md) and [known issues](known-issues.md).

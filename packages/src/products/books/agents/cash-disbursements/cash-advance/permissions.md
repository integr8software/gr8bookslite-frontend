# Cash Advance permissions and isolation

Owner: CA request/copy/settlement services under `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/`; shared checker `gr8bookslite-backend/src/common/utils/module-permissions.util.ts` grants the reserved-role exception. JWT alone is not per-action authorization.

| Operation | Verified local enforcement |
| --- | --- |
| Basic create/update/find-one | Company access; no explicit CA CREATE/UPDATE/VIEW action in those service paths |
| List response | Request listing plus settlement summaries, whose checks differ |
| Status / Delete Draft | CA UPDATE/CANCEL according to operation; usage/lifecycle guards |
| Employee Advance candidates | CA VIEW/CREATE/UPDATE eligibility in source service; destination save has payment permission |
| Settlement summary/mutation | CA action check, company and explicit branch membership for branch-scoped users; reserved role exception |
| Offered settlement destinations | Destination module permissions plus CA readiness/settings |
| Cash Advance Settings (screen, save, branch reset, employee limits) | `CA_SETTINGS:update` only (one permission covers view, edit and save); `CA:*` and `MS:*` do not grant it; reserved roles bypass. Frontend: `useCashAdvanceSettingsAccess` gates the overview Settings icon, the settings route and the Module Settings panel |

Basic CRUD branch checks differ from settlement: company-scoped record lookup and active unit do not prove user branch membership. Destination settlement must match company/branch/employee/currency/rate and supported posted accounting evidence. Approvers follow configured routing and stable detail IDs; signatory snapshots do not grant access.

Test missing actions, foreign company/branch, auxiliary endpoints, reserved roles and direct-write/approval paths through actual HTTP/global guards. The local asymmetries are recorded in [known issues](known-issues.md); deployed exploitability was not established.

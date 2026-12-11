# Revolving Fund Replenishment permissions and isolation

JWT guards the controller. Company access comes from Core; explicit module actions use `gr8bookslite-backend/src/common/utils/module-permissions.util.ts`, with its reserved-role exception.

| Operation | Checked action |
| --- | --- |
| List/detail | RFR VIEW |
| Create | RFR CREATE |
| Edit Draft | RFR UPDATE |
| Cancel status / Delete Draft | RFR CANCEL plus lifecycle/usage guards |
| Other status changes | RFR UPDATE plus workflow/usage guards |
| Copy From candidates | RFR VIEW |

History/audit/view handlers check company and record but are not uniform with explicit VIEW checks. Find-one/edit/status commonly select company and ID without explicit user branch-membership enforcement. Active-branch resolution is not proof of membership. Canonical source validation compares source/destination branch; raw references can skip that path. Payment-source validation also checks party/currency.

Approvers must follow Approval Management routing; an entered signatory name is not an approver identity. Frontend button hiding/read-only state does not authorize backend writes. Test every CRUD/history/audit/candidate route with missing action, foreign company/branch, destination-only permissions and reserved role. Live global-guard coverage remains unverified.

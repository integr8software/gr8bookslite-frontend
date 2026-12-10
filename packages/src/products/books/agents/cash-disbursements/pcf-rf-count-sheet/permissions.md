# PCF/RF Count Sheet permissions

- PRCS VIEW: list/detail, custodian default, sheet number suggestion, unreleased checks, outstanding vouchers and the same-date duplicate check.
- PRCS CREATE / UPDATE: create and edit (Draft or Disapproved only). UPDATE also covers Recall and Reopen.
- PRCS CANCEL: cancel, and soft delete of a Draft. PRCS UNCANCEL: uncancel (only when approval is off).
- Approve / disapprove: the users in the active PRCS approval setup (System Administration > Approval Management), not a role permission.
- Responsibility Center options need only company access. The Add button needs Responsibility Center (`RC`) create permission.
- `PCCS` and `RFCS` are numbering-only modules: no permission rows, no navigation.

DV check release and correction require **DV UPDATE**; listing DV checks requires DV VIEW.

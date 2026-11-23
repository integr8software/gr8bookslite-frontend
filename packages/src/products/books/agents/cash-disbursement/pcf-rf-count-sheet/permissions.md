# PCF/RF Count Sheet permissions

- PRCS VIEW: list/detail, custodian default, unreleased checks, outstanding vouchers, the same-date duplicate check, and reading the PCF/RF fund list for the Fund field.
- PRCS CREATE / UPDATE: create and edit (Draft or Disapproved only). UPDATE also covers Recall and Reopen.
- PRCS CANCEL: cancel, and soft delete of a Draft. PRCS UNCANCEL: uncancel (only when approval is off).
- Approve / disapprove: the users in the active PRCS approval setup (System Administration > Approval Management), not a role permission.
- PRFM VIEW / CREATE / UPDATE: PCF/RF Fund Maintenance. PRFM has no default role grants yet; assign it per role.

DV check release and correction require **DV UPDATE**; listing DV checks requires DV VIEW.

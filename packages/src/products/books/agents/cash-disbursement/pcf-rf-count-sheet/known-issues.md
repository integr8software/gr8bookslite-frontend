# PCF/RF Count Sheet known issues

## K8 — resolved 2026-11-22

The old "unreimbursed" lookups excluded a voucher on any replenishment relation (including cancelled) and the PCV lookup had no status or permission filter. Replaced by `outstanding-vouchers`: approved vouchers of the custodian, excluded only by For Approval/Saved/Closed replenishments, PRCS VIEW checked.

## K9 — formula policy still open

Actual fund on hand = cash + unreleased checks - outstanding vouchers; over/(short) = actual - authorized. This differs from an imprest check that adds vouchers as supporting assets. Unchanged by the rename; needs a business decision before changing.

## Other limits

- Approval rule amounts use the sheet's authorized fund amount (**Unverified Assumption**, 2026-11-23); confirm whether rules should use cash counted or the over/(short) instead.
- A fund's custodian can be changed but not cleared once set (the update DTO treats an empty value as "no change").
- Existing Draft sheets saved before the fund master have no fund; they must pick one on their next save.
- `PRFM` has no default role grants; admins must add it to roles.
- Multi-check DV check amount = bank-line credit for that check number, else the net payable of its debit lines; verify against real multi-check vouchers.
- DV release actions are shown to all viewers; the backend enforces DV UPDATE.

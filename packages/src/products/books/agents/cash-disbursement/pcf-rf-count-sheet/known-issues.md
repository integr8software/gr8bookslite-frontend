# PCF/RF Count Sheet known issues

## K8 — resolved 2026-11-22

The old "unreimbursed" lookups excluded a voucher on any replenishment relation (including cancelled) and the PCV lookup had no status or permission filter. Replaced by `outstanding-vouchers`: approved vouchers of the custodian, excluded only by For Approval/Saved/Closed replenishments, PRCS VIEW checked.

## K9 — formula policy still open

Actual fund on hand = cash + unreleased checks - outstanding vouchers; over/(short) = actual - authorized. This differs from an imprest check that adds vouchers as supporting assets. Unchanged by the rename; needs a business decision before changing.

## Other limits

- Approval rule amounts use the sheet's authorized fund amount (**Unverified Assumption**, 2026-11-23); confirm whether rules should use cash counted or the over/(short) instead.
- Saved custom `PCCS`/`RFCS` layouts that bound `fundCode`, `location` or `countedBy` print those fields blank; re-save the layout from the default.
- Earlier `PRCS` number sequences stay in the database but are no longer used; set the `PCCS` and `RFCS` prefixes in Transaction Number Setup.
- Multi-check DV check amount = bank-line credit for that check number, else the net payable of its debit lines; verify against real multi-check vouchers.
- DV release actions are shown to all viewers; the backend enforces DV UPDATE.

## K10 — list froze on "New PCF/RF Count Sheet" — resolved 2026-11-24

Reproduced in Chrome: opening the New menu on the list (no navigation) froze the renderer in an endless synchronous loop, twice. The list then used `useColumnSizing` + `enableColumnResizing` with saved column sizing. With resizing and sizing removed (fixed `PcfRfCountSheetColumnWidths`), the menu, add (both fund types), edit, view, preview, save draft, row menu and delete all work without a freeze. The exact looping line in the shared sizing path was not isolated (**Unverified Assumption**); other lists using `useColumnSizing` + `enableColumnResizing` may be affected.

## K11 — list stale after save — resolved 2026-11-24

Next keeps a visited page alive without remounting it, so `refetchOnMount` did not refresh the list after a save. Save and the view page's status actions now refetch the list (and the saved record) with `refetchType: "all"`.

## Open (needs a decision)

- List stat cards sum Draft, Cancelled and Disapproved sheets, and "Outstanding Vouchers" adds the same vouchers across repeated counts of one custodian. Confirm which statuses the cards include.
- Submit (For Approval / Saved) was not exercised in the browser on 2026-11-24, to avoid consuming a real RFCS/PCCS number.

## K12 — column picker "Default" showed every column — resolved 2026-11-24

`table.resetColumnVisibility()` resets to the table's `initialState`, which the list did not set, so Default behaved like Show All. The list now passes the default order and visibility as `initialState`. Default columns (user decision): Sheet No., Date and Time, Fund Type, Custodian, Actual Fund, Status, Actions. Verified in Chrome: Show All → 16 columns, Default → those 7, kept after reload.

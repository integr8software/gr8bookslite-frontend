# PCF/RF Count Sheet accounting and calculations

```text
denomination amount = round(denomination * quantity, 2)
cashOnHand          = sum denomination amounts
unreleasedChecks    = sum pulled unreleased check amounts
cashAndChecks       = cashOnHand + unreleasedChecks
outstandingVouchers = sum pulled outstanding PCV/RF amounts
actualFundOnHand    = cashAndChecks - outstandingVouchers
overShort           = actualFundOnHand - authorizedFundAmount
```

The formula is unchanged by the 2026-11-22 rename; only "checks on hand" became "unreleased checks". The open policy question in [known issues](known-issues.md) K9 still applies. The count sheet posts no journal.

**Check release creates no journal entry.** The DV already posted the disbursement; releasing a check records only the hand-over (date, released to, released by, remarks). Changing or undoing a release is an authorized correction (DV UPDATE plus a required reason). Every release and correction writes a DV audit event ("Check Released" / "Check Release Corrected") with before and after values.

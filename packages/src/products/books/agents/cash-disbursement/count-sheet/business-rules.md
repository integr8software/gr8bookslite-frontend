# Count Sheet rules and validation

The DTO validates fundType against PETTY_CASH/REVOLVING_FUND, date strings, string lengths, numeric and nested-array shapes. Server recomputes denomination amount as denomination × quantity, rounds cents, totals checks/vouchers and derives actual/over-short. See [accounting](accounting.md).

Draft/Submitted are UI strings rather than a server enum. Submitted numbering is not immutable approval. Evidence selection requires no replenishment relation, so partial/cancelled/disapproved/deleted replenishment can exclude a source. PCV lookup has no status filter; RF uses Saved/Closed. These are current implementation facts, not a correct outstanding-balance policy.

No mandatory count-before-payment, automatic replenishment request, automatic variance journal or physical-count authenticity check was verified. Define intended accounting sign convention and Submitted correction controls separately before any production change.

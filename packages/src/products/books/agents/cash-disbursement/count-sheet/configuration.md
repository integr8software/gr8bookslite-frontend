# Count Sheet configuration

The form supports PETTY_CASH / REVOLVING_FUND, country denomination defaults in `packages/src/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants.ts`, fund descriptors, count date/time/location, custodian/counter, authorized amount and signatories. CS company/branch transaction numbering supplies temporary/final sheet numbers. Default-bank lookup and customized report consumers are separate service integrations.

Authorized fund amount is entered evidence, not a verified master-fund limit enforced against a ledger. Fund/party IDs stored as scalars do not automatically prove ownership. No CA settings, refund destination, employee limit, automatic close or adjustment configuration was verified here. Test number setup, missing defaults, both fund types and report consistency without changing shared settings during documentation QA.

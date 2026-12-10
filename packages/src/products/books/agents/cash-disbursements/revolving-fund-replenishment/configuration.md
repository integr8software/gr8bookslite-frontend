# Revolving Fund Replenishment configuration

| Setup | Effect |
| --- | --- |
| Active company/branch | Record context and transaction numbering; omitted branch uses service active-unit resolution |
| Approval rule/setup/approvers | For Approval versus direct Saved; source status/audit semantics |
| Transaction number sequences | Temporary/final numbers scoped by company/branch; preview does not reserve a number |
| Party maintenance | Header payee plus source custodian and supplier identities |
| Default Account / Chart Account | Disbursement type and linked posting account; IDs must remain separate |
| Tax maintenance | VAT/EWT IDs, rate, treatment and posting accounts preserved through copying |
| RC/project | Optional allocation dimensions/snapshots; owner active-state checks vary |
| Currency/rate | Gross/net evidence currency and later payment context; source-rate equality not enforced by inspected replenishment validators |
| Report/signatories | Preview/custom report formatting; text names do not authorize actions |

Sources: module service `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/`; `gr8bookslite-backend/src/books/system-administration/approval-management/`; `gr8bookslite-backend/src/books/system-administration/transaction-number-sequences/`; feature lookup/data hooks.

No CA-style employee concurrency/limit, refund-destination, automatic settlement-close or fund-balance configuration was verified for RFR. Do not apply Cash Advance policy by analogy. Cash/account preview defaults are feature-specific, not an automatically maintained fund master.

Prepare company-specific parties/accounts/taxes/branch/approval cases for UAT. Verify missing/inactive references instead of inventing IDs; do not change shared settings for documentation verification.

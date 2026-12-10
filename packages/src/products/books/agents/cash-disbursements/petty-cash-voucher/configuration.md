# Petty Cash Voucher configuration

| Setup | Effect |
| --- | --- |
| Active company/branch | Record context and transaction numbering; omitted branch uses service active-unit resolution |
| Approval rule/setup/approvers | For Approval versus direct Saved; source status/audit semantics |
| Transaction number sequences | Temporary/final numbers scoped by company/branch; preview does not reserve a number |
| Party maintenance | Header requestor/custodian and detail supplier defaults |
| Default Account / Chart Account | Disbursement type and linked posting account; IDs must remain separate |
| Tax maintenance | VAT/EWT IDs, rate, treatment and posting accounts preserved through copying |
| RC/project | Optional allocation dimensions/snapshots; owner active-state checks vary |
| Currency/rate | Gross/net evidence currency and later payment context; source-rate equality not enforced by inspected replenishment validators |
| Report/signatories | Preview/custom report formatting; text names do not authorize actions |

Sources: module service `gr8bookslite-backend/src/books/cash-disbursements/petty-cash-voucher/`; `gr8bookslite-backend/src/books/system-administration/approval-management/`; `gr8bookslite-backend/src/books/system-administration/transaction-number-sequences/`; feature lookup/data hooks.

No CA-style employee concurrency/limit, refund-destination, automatic settlement-close or fund-balance configuration was verified for PCV. Do not apply Cash Advance policy by analogy. PCV preview retains fallback cash code 1010101001/title Cash; this is not proof of a universal company posting account.

Prepare company-specific parties/accounts/taxes/branch/approval cases for UAT. Verify missing/inactive references instead of inventing IDs; do not change shared settings for documentation verification.

# Request for Payment (RFP)

A Request for Payment asks for a payment to a payee and moves through approval. It is a request, not a posted payment: it creates no journal entries and no disbursement.

[Architecture](architecture.md) · [Database](database.md) · [API](api.md) · [Business rules](business-rules.md) · [Workflows](workflows.md) · [Statuses](statuses.md) · [Permissions](permissions.md) · [Accounting](accounting.md) · [Configuration](configuration.md) · [Testing](testing.md) · [Decisions](decisions.md) · [Known issues](known-issues.md)

The item table (section 4, "Payment Request Items") uses the same line layout as the Petty Cash Voucher (PCV) detail table. References to Purchase Orders and Accounts Payable Vouchers appear in section 3, Reference Information, not as item columns.

Reviewed against source on 25 November 2026, the day the PCV line parity change was made. Source references are relative to the frontend root; `gr8bookslite-backend/` means the sibling backend checkout. Each claim is labelled **Current Implementation**, **Expected Behavior**, **Confirmed Correct**, **Suspected Bug**, **Documentation Mismatch** or **Unverified Assumption**.

This guide replaces `packages/src/products/books/agents/cash-disbursements/request-for-payment/REQUEST_FOR_PAYMENT.md` and `docs/modules/REQUEST_FOR_PAYMENT.md`. Those two older single-file specs are kept only for history and are superseded (**Documentation Mismatch**: both still describe Ref Type and Ref Number line columns).

Backend module documentation: `gr8bookslite-backend/docs/modules/cash-disbursements/request-for-payment/REQUEST_FOR_PAYMENT_DOCUMENTATION.md`.

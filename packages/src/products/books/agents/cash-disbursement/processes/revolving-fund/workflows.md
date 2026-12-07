# Revolving Fund system flow across modules

Read the separate business procedure in [process.md](process.md). This flow describes application events and module handoffs.

```mermaid
flowchart TD
  A[RF Draft with supplier expense details] --> B[Submit and approval]
  B --> C[RF Saved]
  C --> D[RFR Copy From remaining RF gross and net]
  D --> E[RFR Draft or For Approval]
  E --> F[RFR Saved]
  F --> G[Copy RFR into CV or DV]
  G --> H[Payment Draft reserves source]
  H --> I[Post payment and journal]
  C --> J[PCF/RF Count Sheet - REVOLVING_FUND]
  J --> K[Cash checks voucher evidence and variance]
```

## Action contract

| Stage / actor | Internal behavior | Success, failure and test |
| --- | --- | --- |
| RF encoder | Add RF; select header requestor/party, branch, date, project/RC, currency/rate, remarks; add supplier/disbursement/tax expense rows | UI calculates expense/VAT/EWT/cash and preview. Draft can be incomplete. Submitted frontend checks every row; backend readiness only requires one qualifying row |
| Submit / encoder | Approval-aware status resolution | Active workflow -> For Approval; otherwise Saved. Final approver also yields Saved. No RF-owned journal is written |
| RFR creator | Candidate query returns Saved RF, remaining gross/net per supplier snapshot; fully consumed detail/source rows filtered after database paging | Copy preserves source detail metadata, disbursement type/account, taxes, RC, particulars, source custodian and supplier |
| RFR encoder | Hook permits mixed parties and rejects mixed currencies/duplicate selected sources. Sorts selected numbers naturally; generates range remarks. API flattens nested details with repeated raw `revolvingFundNo` | Raw references currently bypass prefix-triggered RF allocation checks. Do not claim save is protected for this path. Canonical prefixed API requests do invoke source locks/caps and party/duplicate checks |
| Canonical source validation | RFR service aggregates `RF:<transactionNo>` lines, locks each RF, excludes edited RFR, checks Saved state, company/branch/party/currency and gross/net availability | Correctly rejects excess canonical allocation; multiple same-RF prefixed supplier rows currently fail uniqueness before aggregation. Whole mapper-to-service regression needed |
| RFR approver | Approval Management or direct save without workflow | Saved RFR becomes a payment source; audit fields can include posted timestamp without a RFR journal |
| CV/DV preparer | Copy Saved RFR using **Revolving Fund Replenishment**, `RFR:<number>` or accepted numeric legacy ID | Both CV and DV active reservations reduce remaining gross/net. Saved source/party/branch/currency and amount checked during destination save |
| Payment approver | Destination payment approval/posting owns journals and cash/bank effect | Reconcile actual journal and reference; RFR preview is not posting evidence. Final replenishment-specific source revalidation parity is unverified/gapped |
| Counter / PRCS user | PCF/RF Count Sheet with Revolving Fund type pulls the custodian's outstanding RFs and unreleased DV checks and records physical cash | Stores count/variance only; no automatic RFR, payment or adjustment journal |

## Worked journey

RF-001 records Maria's supplier expenditure of PHP 1,120 with no EWT, and RF-002 records PHP 500, also no EWT. Both Saved RFs remain evidence. RFR can collect their supplier details and total PHP 1,620. A payment voucher copied from Saved RFR credits the configured cash/bank and debits the configured expenses/taxes. Payment must not be inferred from RF/RFR status or preview.

For a canonical partial allocation of gross 560/net 550 from an RF gross 1,120/net 1,100, remaining gross/net are each reduced separately. An over-allocation should fail through `validateRevolvingFundSourceDetails`, but this guard is triggered only for `RF:` references in current code. Test both canonical and raw frontend payloads.

## Corrections and exceptional paths

RF source status changes are blocked by a noncancelled RFR using its source FK. RFR status changes are blocked by noncancelled CV/DV references. Cancelled/deleted children stop consumption; disapproved children can still block protected changes. Correct downstream documents first using their supported controls.

Return Saved to Draft/restoration require approval disabled and usage checks. Delete Draft is distinct. There is no generic transition into RF/RFR Closed, and no CA-style settlement close/reopen. A PCF/RF Count Sheet Submitted state does not close a fund.

A stale candidate must be reloaded; save-time canonical validation and payment-source validation should reject newly exhausted amounts. Currency equality does not enforce exchange-rate equality in the RF/RFR validators inspected. Attachments are form state through these write APIs and reload as empty.

Use the process verification record at `packages/src/products/books/agents/cash-disbursement/processes/testing.md` for multi-supplier RF, mixed-party RFR, raw/prefixed references, cross-CV/DV reservations, cancellation, permission/branch and count-filter regressions.

## AI assistance

The AI Assistant chat (`packages/src/shared/hooks/ai-assistant/useAiAssistantChat.ts`) guides the Revolving Fund process with the same flow, steps and rules as the Petty Cash process. See the AI assistance section of `packages/src/products/books/agents/cash-disbursement/processes/petty-cash/workflows.md`. The chat only opens prefilled add pages or existing records. The user reviews and saves, and the server enforces every rule.

| Chat choice | Steps | Result |
| --- | --- | --- |
| Revolving Fund | Active REVOLVING_FUND fund (or "Open the Revolving Fund Process" to set up or fund one: a new fund starts Pending), amount, particulars, confirm | RF add form with the fund (custodian, Responsibility Center, Project), the first line's amount and the particulars (`applyRevolvingFundTransactionPrefill`) |
| Revolving Fund Replenishment | Released RF from the RF Copy From candidates | RFR add form with `sourceRfId`/`sourceRfNo` |
| Revolving Fund Process | Any open REVOLVING_FUND fund (or "Set up a new fund" → Fund Maintenance) | Explanation and next steps from `describeFundProcess` with `RevolvingFundProcess` (`packages/src/products/books/data/cash-disbursement/revolving-fund/RevolvingFundAssistantFundData.ts`) |

The process flow reads the fresh `GET fund-maintenance/:id/balance` (the backend `FundBalanceService` counts RF/RFR for a REVOLVING_FUND fund) and the fund's RF/RFR documents. Its next steps are the same as Petty Cash's, with these differences:
- RFR payments open CV/DV with `?sourceRfrId=&sourceRfrNo=`.
- The count sheet opens with `?fundType=REVOLVING_FUND`.
- Permissions are checked on RF and RFR instead of PCV and PCR.

Chat text for this process uses the Revolving Fund names from `RevolvingFundProcess` (revolving fund, RF, RFR), never Petty Cash names. A typed "revolving fund replenishment for RF000001" (or "from RF000001") goes to the backend draft, which links RF000001 as the source (`gr8bookslite-backend/src/books/ai-assistant/ai-assistant.service.ts`, "for" counts only when a document number follows); the RFR page then copies it, or says it has nothing to replenish.

Known limits: the RF and RFR lists have no fund filter, so the chat filters the latest 100 per status on the client. A fund in a non-base currency needs the RF currency set on the form.

# JV Cash Advance Liquidation Summary Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On a Cash Advance liquidation Journal Voucher, add a Cash Advance Liquidation Summary section with under- and over-liquidation warnings. Rename Transaction Details to "Expenses to Liquidate" without the employee advance rows. Make the process tracker show the automatic next step: Return Fund or Reimbursement.

**Architecture:** A pure data function turns the CA settlement summary, the CA record and this JV's expenses into a summary model (A, B, C, remaining/over amount, state, history). A presentational section renders that model in the JV action page between the expense grid and Accounting Entries. The tracker gets an optional pending outcome so an unposted JV can label the settlement stage before any settlement documents exist. All of this applies only when the JV is in the Cash Advance process.

**Tech Stack:** Next.js / React (client components), TanStack Query, TypeScript, Tailwind tokens, `node:test` CJS scripts that transpile source with `typescript`.

**Spec:** The user's request in this session plus two mockups (partial liquidation, and over-liquidation by 1,000.00). There is no spec file. The requirements are restated below so the plan stands alone:
1. On the JV add/edit/view page (`app/books/general-journal/journal-voucher/`), add **Cash Advance Liquidation Summary** with a warning for **under-liquidated** and for **over-liquidated**.
2. The process flow shows the current automatic flow: **Reimbursement** (over) or **Return Fund** (under).
3. In the details grid, remove the Employee Advance rows. They now appear only in the summary.
4. Rename the details section "Transaction Details" to **"Expenses to Liquidate"**.
5. All of the above applies only in the Cash Advance process. A plain JV is unchanged.

Mockup values the section must reproduce:
- Left panel: CA No., Employee, CA Type, CA Date, Liquidation Due, Status chip.
- Middle: Total CA Released (A), Previously Liquidated (B, shown as a link), Current Liquidation (C), Remaining Unliquidated CA (A − B − C).
- Right: Liquidation History (Date, Document No., Amount) plus Total Liquidated. "View CA Ledger" link in the header.
- Over case: the middle column shows Total Liquidated (B + C) and an Over-Liquidated Amount. A red banner and a formula footer appear, and the status chip reads "Over-Liquidated".

## Global Constraints

- Follow `AGENTS.md`: types → `types/`, pure logic → `data/`, copy/labels → `constants/`, queries → `hooks/`, UI presentational only. Use the `@gr8books/frontend/...` alias. Use Tailwind tokens (`darknavy`, `coralpink`, `citron`, `offwhite`, `skyblue`) over hex.
- Money is formatted with `formatAmount` from `shared/utils/currency.util`. Rounding uses 2 decimals like `roundJournalVoucherLiquidationAmount`.
- Leave plain (non-CA) JV behaviour untouched: title stays "Transaction Details", all rows show, and the "Journal Voucher Totals" section still shows.
- Over-liquidation is a **warning, not a save blocker**. The approved Needs disbursement → Reimbursement CV/DV flow stays (`JournalVoucherAgent.md` line 43).
- Copied CV/DV release rows stay in `page.values.sourceDetails`. Accounting derivation (`reconcileJournalVoucherAdvance`) and the save payload need them. Hide them in the UI only.
- Exact copy (from the mockup):
  - Over banner: `Liquidation amount exceeds available CA balance by {amount}. Please reduce the liquidation amount or record the excess under the proper reimbursement/expense workflow.`
  - Over formula: `Over-Liquidated Amount = (Previously Liquidated + Current Liquidation) - Total CA Released`
  - Under banner (new copy): `Remaining unliquidated CA of {amount}. Liquidate the remaining balance or return the unused fund through the Return Fund workflow.`

## Review Focus

1. **Settlement not loaded yet / failed:** the summary shows a loading line or a Retry alert. It never shows zeros that look like real balances. *(Task 3, test `summary is null without settlement`.)*
2. **Editing or viewing an already-saved liquidation JV:** this JV must not count in both B and C. Exclude it from B by id; C comes from the form's expenses. *(Task 1, test `current JV is excluded from previously liquidated`.)*
3. **Cancelled / Disapproved / Draft earlier JVs:** only `Posted` JVs count toward B and history totals. *(Task 1, test `only posted journal vouchers count as previously liquidated`.)*
4. **Exact liquidation (remaining = 0):** no warning banner. Status "Fully Liquidated". The tracker keeps CA → CV/DV → JV with no Return Fund or Reimbursement label override. *(Task 1 `exact liquidation`, Task 2 `no pending outcome keeps default stage label`.)*
5. **JV with no expense rows yet (C = 0):** remaining = A − B and the under warning shows. No crash, and history shows "This JV (Current)" at 0.00. *(Task 1, test `empty expenses give remaining equal to available`.)*

---

## File Structure

| File | Change | Responsibility |
|---|---|---|
| `packages/src/products/books/types/general-journal/journal-voucher/JournalVoucherTypes.ts` | Modify | Add `JournalVoucherLiquidationState`, `JournalVoucherLiquidationSummary` |
| `packages/src/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants.ts` | Modify | Section titles and warning/formula copy |
| `packages/src/products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData.ts` | Create | Pure `createJournalVoucherLiquidationSummary` |
| `packages/src/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData.ts` | Modify | `createCashAdvanceWorkflowStages(summary, pendingOutcome?)` |
| `packages/src/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes.ts` | Modify | `pendingOutcome?` prop |
| `packages/src/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker.tsx` | Modify | Pass `pendingOutcome` through |
| `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherProcessTracker.tsx` | Modify | Accept/forward `pendingOutcome` |
| `packages/src/products/books/hooks/general-journal/journal-voucher/useJournalVoucherWorkflowSources.ts` | Modify | `useJournalVoucherCashAdvanceRecord(id)` |
| `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherLiquidationSummarySection.tsx` | Create | Presentational section |
| `packages/src/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable.tsx` | Modify | Hide CV/DV rows and retitle in the CA process |
| `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionPage.tsx` | Modify | Wire it up, renumber sections, remove superseded preview paragraphs |
| `scripts/test-journal-voucher-cash-advance.cjs` | Modify | Summary data tests |
| `scripts/test-cash-advance-process-flow.cjs` | Modify | Pending outcome stage tests |
| `packages/src/products/books/agents/general-journal/JournalVoucherAgent.md` | Modify | Document the new behaviour |

---

### Task 1: Liquidation summary model

**Files:**
- Modify: `packages/src/products/books/types/general-journal/journal-voucher/JournalVoucherTypes.ts`
- Modify: `packages/src/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants.ts`
- Create: `packages/src/products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData.ts`
- Test: `scripts/test-journal-voucher-cash-advance.cjs`

**Interfaces:**
- Consumes: `SettlementSummary` (`types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes.ts`), `CashAdvanceRecord` (`.../CashAdvanceTypes.ts`)
- Produces:
```ts
export type JournalVoucherLiquidationState = "Partially Liquidated" | "Fully Liquidated" | "Over-Liquidated";
export type JournalVoucherLiquidationHistoryRow = { id: string; date: string; documentNo: string; amount: number; isCurrent: boolean };
export type JournalVoucherLiquidationSummary = {
  cashAdvanceId: string; cashAdvanceNo: string; employeeName: string; cashAdvanceType: string;
  cashAdvanceDate: string; liquidationDueDate: string;
  released: number;            // A
  previouslyLiquidated: number; // B
  currentLiquidation: number;   // C
  totalLiquidated: number;      // B + C
  remaining: number;            // max(0, A − B − C)
  overLiquidated: number;       // max(0, B + C − A)
  state: JournalVoucherLiquidationState;
  pendingOutcome: "For Refund" | "For Reimbursement" | null; // remaining>0 → Refund, over>0 → Reimbursement, else null
  history: JournalVoucherLiquidationHistoryRow[];            // posted earlier JVs (date asc), then current
};
export function createJournalVoucherLiquidationSummary(input: {
  settlement: SettlementSummary | null | undefined;
  cashAdvance: Pick<CashAdvanceRecord, "id" | "transNo" | "partyName" | "cashAdvanceTypeName" | "documentDate" | "liquidationDueDate" | "liquidationDueAt"> | null | undefined;
  currentJournalVoucherId?: string;
  currentJournalVoucherNo: string;
  currentJournalVoucherDate: string;
  currentLiquidation: number;
}): JournalVoucherLiquidationSummary | null;
```
- Constants: `JournalVoucherExpensesToLiquidateTitle = "Expenses to Liquidate"`, `JournalVoucherLiquidationSummaryTitle = "Cash Advance Liquidation Summary"`, `getJournalVoucherOverLiquidationWarning(amount: string)`, `getJournalVoucherUnderLiquidationWarning(amount: string)`, `JournalVoucherOverLiquidationFormula`, with the exact copy from Global Constraints.

Rules: return `null` when `settlement` is missing. A = `Number(settlement.amounts.released)`. B sums `settlement.journalVouchers` where `status === "Posted"`, `id !== currentJournalVoucherId` and `amount != null`. A history row's `documentNo` is `"{number} (Liquidation)"`, or `"This JV (Current)"` for the current one. Its `date` is `documentDate`. CA fields fall back to `settlement.transactionNo` / `documentDate` when `cashAdvance` is absent. `liquidationDueDate` prefers `liquidationDueAt`'s date, then `liquidationDueDate`, then `""`. Round every amount to 2 dp.

- [ ] **Step 1: Write the failing tests.** Append to `scripts/test-journal-voucher-cash-advance.cjs`. Load the new file with `loadSource`, and add a `settlement(overrides)` factory: `released: "8000"`, `journalVouchers: [{ id: "J998", number: "JV000998", documentDate: "2026-11-05", status: "Posted", amount: "1500", sourceType: "DV", sourceDocumentId: "D6" }]`, and the other required fields stubbed.
```js
test("partial liquidation matches the mockup", () => {
  const s = summarize({ currentLiquidation: 3500 });
  assert.equal(s.released, 8000); assert.equal(s.previouslyLiquidated, 1500);
  assert.equal(s.currentLiquidation, 3500); assert.equal(s.totalLiquidated, 5000);
  assert.equal(s.remaining, 3000); assert.equal(s.overLiquidated, 0);
  assert.equal(s.state, "Partially Liquidated"); assert.equal(s.pendingOutcome, "For Refund");
  assert.deepEqual(s.history.map((r) => [r.documentNo, r.amount]), [["JV000998 (Liquidation)", 1500], ["This JV (Current)", 3500]]);
});
test("over-liquidation matches the mockup", () => {
  const s = summarize({ currentLiquidation: 7500 });
  assert.equal(s.totalLiquidated, 9000); assert.equal(s.overLiquidated, 1000); assert.equal(s.remaining, 0);
  assert.equal(s.state, "Over-Liquidated"); assert.equal(s.pendingOutcome, "For Reimbursement");
});
test("exact liquidation", () => {
  const s = summarize({ currentLiquidation: 6500 });
  assert.equal(s.state, "Fully Liquidated"); assert.equal(s.pendingOutcome, null); assert.equal(s.remaining, 0);
});
test("current JV is excluded from previously liquidated", () => {
  const s = summarize({ currentJournalVoucherId: "J998", currentLiquidation: 1500 });
  assert.equal(s.previouslyLiquidated, 0); assert.equal(s.history.length, 1);
});
test("only posted journal vouchers count as previously liquidated", () => { /* add Cancelled, Disapproved, Draft rows of 1000 each → B stays 1500 */ });
test("empty expenses give remaining equal to available", () => {
  const s = summarize({ currentLiquidation: 0 });
  assert.equal(s.remaining, 6500); assert.equal(s.state, "Partially Liquidated"); assert.equal(s.history.at(-1).amount, 0);
});
test("summary is null without settlement", () => assert.equal(createJournalVoucherLiquidationSummary({ settlement: null, /* … */ currentLiquidation: 0 }), null));
test("liquidation warnings use the mockup copy", () => {
  assert.equal(getJournalVoucherOverLiquidationWarning("1,000.00"), "Liquidation amount exceeds available CA balance by 1,000.00. Please reduce the liquidation amount or record the excess under the proper reimbursement/expense workflow.");
});
```
- [ ] **Step 2: Run the tests and confirm they fail.** `node --test scripts/test-journal-voucher-cash-advance.cjs` → FAIL (cannot find module / not a function).
- [ ] **Step 3: Add the types, constants and `createJournalVoucherLiquidationSummary`** per the Interfaces and Rules above.
- [ ] **Step 4: Run the tests and confirm they pass.** Same command → all PASS, including the 18 existing tests.
- [ ] **Step 5: Commit.** `git add` the four files, then `git commit -m "feat(jv): add cash advance liquidation summary model"`.

---

### Task 2: Tracker shows the pending Return Fund / Reimbursement step

**Files:**
- Modify: `packages/src/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData.ts:65-97`
- Modify: `packages/src/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes.ts:5-11`
- Modify: `packages/src/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker.tsx`
- Modify: `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherProcessTracker.tsx`
- Test: `scripts/test-cash-advance-process-flow.cjs`

**Interfaces:**
- Produces: `createCashAdvanceWorkflowStages(summary: SettlementSummary, pendingOutcome?: "For Refund" | "For Reimbursement" | null)`. `CashAdvanceProcessTrackerProps.pendingOutcome?: "For Refund" | "For Reimbursement" | null`. `JournalVoucherProcessTracker` gets a new prop `pendingOutcome?` that it forwards.

Rule: the override applies only when the SETTLEMENT stage has **no** settlement documents. `"For Refund"` labels the stage `"Return Fund (AR/CR/OR)"` and `"For Reimbursement"` labels it `"Reimbursement (CV/DV)"`. Mark that stage as the next step, the way `ModuleTransactionTracker` already marks future steps (no `href`). With settlement documents present, or with `null`/`undefined`, the existing labels stay unchanged. Also rename the existing refund label `"Refund (AR/CR/OR)"` to `"Return Fund (AR/CR/OR)"`, so posted and unposted JVs use the same wording. Update existing assertions that expect the old string.

- [ ] **Step 1: Write the failing tests** in `scripts/test-cash-advance-process-flow.cjs`:
```js
test("pending refund labels the settlement stage Return Fund", () => {
  const stages = ref.createCashAdvanceWorkflowStages(summaryWithoutSettlementDocs, "For Refund");
  assert.equal(stages.at(-1).label, "Return Fund (AR/CR/OR)");
});
test("pending reimbursement labels the settlement stage Reimbursement", () => { /* → "Reimbursement (CV/DV)" */ });
test("no pending outcome keeps default stage label", () => { /* outcome null, no docs → "Reimbursement (CV/DV)" as today */ });
test("existing settlement documents win over pending outcome", () => { /* REFUND doc present, pendingOutcome "For Reimbursement" → label is the doc's module label */ });
```
- [ ] **Step 2: Run them and confirm they fail.** `node --test scripts/test-cash-advance-process-flow.cjs` → the new tests FAIL.
- [ ] **Step 3: Implement the parameter and thread the prop** through `CashAdvanceProcessTrackerView` → `createCashAdvanceWorkflowStages(summary, props.pendingOutcome)` and `JournalVoucherProcessTracker`.
- [ ] **Step 4: Run the tests and confirm they pass.** Same command → all PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(ca): show pending return fund or reimbursement step in tracker"`

---

### Task 3: Summary section, Expenses to Liquidate grid, page wiring

**Files:**
- Modify: `packages/src/products/books/hooks/general-journal/journal-voucher/useJournalVoucherWorkflowSources.ts`
- Create: `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherLiquidationSummarySection.tsx`
- Modify: `packages/src/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailEntryTable.tsx`
- Modify: `packages/src/products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionPage.tsx`
- Modify: `packages/src/products/books/agents/general-journal/JournalVoucherAgent.md`

**Interfaces:**
- Consumes: Task 1 `createJournalVoucherLiquidationSummary`, constants. Task 2 `pendingOutcome` prop. `fetchCashAdvanceById` (`services/cash-disbursement/cash-advance/CashAdvanceApi.ts:204`), `CashAdvanceQueryKeys.record(id)`, `getCashAdvanceViewLink(id)`, `getJournalVoucherDetailTotals`.
- Produces:
  - `useJournalVoucherCashAdvanceRecord(cashAdvanceId?: string)`: a `useQuery` on `CashAdvanceQueryKeys.record(id)`, `enabled: Boolean(id)`.
  - `JournalVoucherLiquidationSummarySection({ number, summary, currency, isLoading, isError, onRetry, actions?, notices? }: { number: number; summary: JournalVoucherLiquidationSummary | null; currency: string; isLoading: boolean; isError: boolean; onRetry: () => void; actions?: ReactNode; notices?: ReactNode })`
  - `JournalVoucherDetailEntryTable` gets a new prop `isCashAdvanceProcess: boolean`.

**Section layout** (`TransactionSection`, `collapsible`, `flush`). Header actions hold the "View CA Ledger" link to `${getCashAdvanceViewLink(id)}#ca-accounting-entries`.
- Panel tone: `state === "Over-Liquidated"` → coralpink border and tint. Otherwise → citron/amber tint as in mockup 1.
- Banner above the columns: shown when `overLiquidated > 0` (`role="alert"`, coralpink, over copy) or when `remaining > 0` (`role="status"`, amber, under copy). No banner when the CA is exactly liquidated.
- Three columns, stacking under `lg`:
  - Left: CA info, with the status chip coloured by `state`.
  - Middle: A, B (an anchor to the CA view), and C. Then either "Remaining Unliquidated CA (A − B − C)" highlighted, or, when over, "Total Liquidated (B + C)" and "Over-Liquidated Amount" highlighted in coralpink.
  - Right: the history table with a Total Liquidated row.
- Over footer: the formula copy on the left and `({B} + {C}) - {A} = {over}` on the right.
- `actions` renders the existing "Continue to …" buttons. `notices` renders the existing employee-assignment message, the per-employee list and the `classificationWarning`, moved from the top of the page.

**Detail grid:** when `isCashAdvanceProcess`, `rows` exclude `source === "CV" | "DV"`, and `title` = `JournalVoucherExpensesToLiquidateTitle`. Totals then cover only the visible rows. Errors keyed by row id still resolve.

**Action page:**
- C = `getJournalVoucherDetailTotals(page.values.sourceDetails.filter((d) => d.source === "JV"), taxCodes).netDisbursement`.
- Build `summary` with `useMemo`. Show the section when `isCashAdvanceProcess && page.values.status !== "Cancelled" && page.values.status !== "Disapproved"`.
- Pass `pendingOutcome={summary?.pendingOutcome}` to `JournalVoucherProcessTracker`, but only while the JV is not posted. A posted JV uses the backend outcome.
- Delete the "Estimated unused advance / Needs disbursement" paragraph (lines 258-264). Move the Continue buttons and the notices (lines 249-252, 253-257, 265-272) into the section.
- Number the sections sequentially:
  - 1–4 unchanged.
  - Summary: 5.
  - Posted "Cash Advance Settlement": next number.
  - Accounting Entries: next number.
  - Attachments: next number.

  Replace `hasSummarySection` with a counter.

- [ ] **Step 1: Add the hook, the section component, the grid change and the page wiring** as specified.
- [ ] **Step 2: Type-check and lint.** `pnpm lint` and `pnpm build` → no errors in the touched files.
- [ ] **Step 3: Re-run both scripts.** `node --test scripts/test-journal-voucher-cash-advance.cjs scripts/test-cash-advance-process-flow.cjs` → all PASS.
- [ ] **Step 4: Browser check (built-in browser, `pnpm dev`).**
  - Open Cash Advance → copy a posted DV into a new JV.
  - (a) Expenses below the balance: section 5 shows the amber banner and status "Partially Liquidated". The tracker shows "Return Fund (AR/CR/OR)". The grid is titled "Expenses to Liquidate" and has no Advances To Employees row. Accounting Entries still credit Advances to Employees.
  - (b) Expenses above the balance: red banner with the exact over copy, the formula footer, and "Reimbursement (CV/DV)" in the tracker.
  - (c) A plain JV with no CA shows "Transaction Details" and "Journal Voucher Totals" unchanged.
  - Check at 375px width that the columns stack.
- [ ] **Step 5: Update `JournalVoucherAgent.md`.** Add a bullet under Frontend Behavior covering the summary rules (A/B/C, posted-only B, current-JV exclusion, non-blocking warnings, hidden CV/DV rows, the "Expenses to Liquidate" title, pending tracker outcome). Extend the Verification list with the new tests.
- [ ] **Step 6: Commit.** `git commit -m "feat(jv): cash advance liquidation summary and expenses to liquidate"`

---

## Verification (end to end)
- `node --test scripts/test-journal-voucher-cash-advance.cjs scripts/test-cash-advance-process-flow.cjs scripts/test-cash-advance-voucher-summary.cjs`
- `pnpm lint` then `pnpm build`
- Run the browser scenarios from Task 3 Step 4, then review `git diff` for unintended changes.

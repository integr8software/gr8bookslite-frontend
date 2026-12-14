# Accounting Setup

Accounting Setup is its own Books area, not part of Financial Setup (decision 2026-12-14). Route: `/books/accounting-setup` (`app/books/accounting-setup/page.tsx`). Source: `packages/src/products/books/{ui,hooks,data,types,constants,services}/accounting-setup/`. API: `/api/v1/accounting-setup/*`. Backend: `gr8bookslite-backend/src/books/accounting-setup/`, rules in `gr8bookslite-backend/docs/modules/financial-setup/chart-of-accounts/CHART_OF_ACCOUNTS_DOCUMENTATION.md` (Seeding).

## Books gate (decision 2026-12-14)

- Setup stays IN_PROGRESS until the user clicks Finish, for both paths. `status.setupPath` (`STANDARD`, `OWN` or null) lets a reload resume the chosen path.
- Until status is COMPLETE, Books pages show no sidebar and no sidebar toggle (`useAccountingSetupPending` in `packages/src/platform/ui/app-shell/AppShell.tsx`). `AccountingSetupGuard` sends every other `/books` page to the setup page. Sidebar links are never shown locked.
- The stepper (`AccountingSetupStepper.tsx`) shows the path's steps as numbered circles on a progress line, with one card per step.
- Stepper navigation (decision 2026-12-14): circles and cards move back or forward (`canOpenStep`, `goToStep` in `useAccountingSetupWizard.ts`).
  - "Choose a chart" stays open until setup is finished. With a saved chart, it asks "Start over?" and calls `POST accounting-setup/reset`, which deletes the chart and its Default and Tax accounts. The backend refuses when other records, such as imported bank accounts or parties, already use the chart.
  - The own chart's upload step closes once the chart is saved; replacing it goes through start over.
  - The own chart's later steps open only after the chart is saved.
- Step validation: `stepIssues` marks a step that is not current with an amber `!` and text such as "2 required account(s) missing" (Default Accounts) or "Chart not saved yet".
- Unsaved changes: leaving the Default Accounts step with unsaved changes asks "Leave without saving?" first. The form reports its state through `onDirtyChange` on `AccountDefaultsForm`.

## Draft (decision 2026-12-14)

- There is one Chart of Accounts table, and no separate draft table. While setup is open, the open flag marks the chart as a draft, and Books stays closed.
- The wizard's unsaved work is saved with `PUT accounting-setup/draft`:
  - the path and step;
  - the workbook sheets mapped to the chart, bank accounts or parties;
  - sheet mappings, chart preview rows and edits;
  - record picks, import counts and ticked record groups.
- It saves automatically on every step change, after choosing a chart, after "Save chart" and after imports. It also saves with the "Save draft" button, which shows the time of the last save.
- The draft is restored once, on load, before the user moves (`fromAccountingSetupDraft` in `data/accounting-setup/AccountingSetupDraftData.ts` ignores fields with the wrong shape).
- A draft over about 4 MB drops the workbook sheets and keeps the preview rows. The upload step then asks for the file again (`draftWithoutWorkbook`).
- Finish and Start over clear the draft.
- Unsaved picks on the Default Accounts form are not part of the draft. "Save and continue" saves them, and the leave prompt guards them.

## Standard chart

Steps (`StandardChartSteps`, decision 2026-12-14): Choose a chart, Default Accounts, one step per record group (`StandardRecordGroupSteps`: Disbursement Types, Cash Advance Types, Collection Types, Services, Discounts, Item Categories, Debit & Credit Types), Bank Accounts, Parties, Review and finish.

- Choosing it saves the chart and its mappings only.
- The user reviews both forms (`AccountDefaultsForm`, already filled in).
- Each group step (`StandardRecordGroupStep.tsx`) lists the group's default records with checkboxes, "Select all" and "Clear". The lists come from `GET accounting-setup/standard/records`. Nothing is saved until Finish; the draft keeps unticked names in `excludedRecords` and unticked groups in `excludedGroups`.
- A group with every record unticked is left out. "Clear" on Disbursement Types also clears Cash Advance Types.
- While Cash Advance Types are ticked, the Advances To Employees disbursement type cannot be unticked: cash advance types take its account.
- Debit & Credit Types are named "<type> (Credit|Debit)" because "Price Adjustment" is both.
- Bank Accounts and Parties reuse `BankAccountsStep` / `PartiesStep`. The standard path has no workbook, so only their import card shows. Both steps move with `currentStep ± 1`, so they serve both paths.
- `StandardReviewStep.tsx` is read-only: a summary of every step with a "Review" link to it, then Finish.
- Finish sends `standardRecordGroups` and `excludedStandardRecords` (`{ group, name }` for the selected groups only).

## Own chart

Steps (`OwnChartSteps` in `constants/accounting-setup/AccountingSetupConstants.ts`): Upload and review chart, Default Accounts, Records, Bank Accounts, Parties, Review and finish.

- `hooks/accounting-setup/useAccountingSetupWizard.ts` owns the step, the workbook, sheet mappings, chart preview rows and record edits. The workbook is kept in memory only, so a reload asks for the file again.
- `data/accounting-setup/AccountingSetupWorkbookData.ts`:
  - reads every sheet (`readSetupWorkbook`);
  - builds the AI sample: headers, 5 rows, and columns with at most 25 distinct values;
  - turns bank and party sheets into the Bank Accounts and Parties import template rows.
- The chart preview (`ChartPreviewTable.tsx`) is editable, codes included. A code is applied on blur, and its children follow it.
- Rows marked Added are Sub Account 1 groups the backend added under a Major that had posting accounts. `ChartGroupOptionsPanel.tsx` sets their title template and code rule, then rebuilds the preview.
- Save chart sends the rows to `POST accounting-setup/import`, which checks them again and saves all or nothing.
- The Bank Accounts and Parties steps reuse `BankAccountsImportDialog` and `PartiesImportDialog` through their `initialRows` prop, so validation and saving stay in those modules.
- Both imports have a Status column (decision 2026-12-14), so inactive records are saved as inactive.

## Tax accounts in Default Accounts (decision 2026-12-14)

The separate Tax Account Defaults module (`TAD`, `/books/financial-setup/tax-account-defaults`) was removed. Its `TXM` roles are the "Tax" section of Default Accounts (`DFA`, `GET`/`PUT financial-setup/account-defaults`). The wizard has no separate tax step: its Default Accounts step (`scope="setup"`) shows every role, tax and Cash on Hand included. Drafts saved before this change may resume one step later, because the step indices shifted.

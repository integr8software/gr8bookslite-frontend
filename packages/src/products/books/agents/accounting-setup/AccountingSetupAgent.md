# Accounting Setup

Accounting Setup is its own Books area, not part of Financial Setup (decision 2026-12-14).

- Route: `/books/accounting-setup` (`app/books/accounting-setup/page.tsx`).
- Source: `packages/src/products/books/{ui,hooks,data,types,constants,services,validations}/accounting-setup/`.
- API: `/api/v1/accounting-setup/*`.
- Backend: `gr8bookslite-backend/src/books/accounting-setup/`. Its rules are in `gr8bookslite-backend/docs/modules/financial-setup/chart-of-accounts/CHART_OF_ACCOUNTS_DOCUMENTATION.md` (Accounting Setup).

## Books gate (decision 2026-12-14)

- Setup stays IN_PROGRESS until Finish succeeds, on both paths. `status.setupPath` (`STANDARD`, `OWN` or null) lets a reload resume the chosen path.
- Until the status is COMPLETE, Books pages show no sidebar and no sidebar toggle (`useAccountingSetupPending` in `packages/src/platform/ui/app-shell/AppShell.tsx`).
- `AccountingSetupGuard` sends every other `/books` page to the setup page. Sidebar links are never shown locked.
- Once the status is COMPLETE, the setup page is closed: `AccountingSetupGuard` sends `/books/accounting-setup` to `/books/dashboard` (user decision 2026-12-16).

## The 4 steps (user decision 2026-12-22)

Both paths share four steps (`MainSetupSteps` in `constants/accounting-setup/AccountingSetupConstants.ts`). The stepper shows on every screen, the chart choice included. Screen ids (`SetupStepId`, `SetupSteps`) did not change, so older drafts still open. Navigation uses the id, never step arithmetic (`adjacentSetupStep`, `goToStepId`, `moveBy`).

| Step | Id | UI |
|---|---|---|
| 1. Chart of Accounts | `chart` | `ChartChoiceStep` (two cards, each with its own Choose button), then `ChartUploadStep` (own chart, before it is saved). `StandardChartStep` edits a saved chart |
| 2. Default Accounts | `defaultAccounts` | `AccountDefaultsForm` with `scope="setup"`, `mode="wizard"`: `SetupSectionList` on the left, one section at a time |
| 3. Maintenance | `MaintenanceStepIds` | `SetupSectionList` on the left, one list at a time (below) |
| 4. Review and Finish | `review` | `SetupReviewStep` |

| Maintenance list | Id | UI |
|---|---|---|
| Disbursement, Collection, Service, Credit and Debit, Cash Advance Types | `DISBURSEMENT_TYPES`, `COLLECTION_TYPES`, `SERVICES`, `CREDIT_DEBIT_TYPES`, `CASH_ADVANCE_TYPES` (`TransactionTypeStepIds`) | `RecordGroupStep` |
| Bank Accounts | `bankAccounts` | `BankAccountsStep` |
| Parties | `parties` | `PartiesStep` |
| Item Categories | `ITEM_CATEGORIES` | `ItemCategoryTreeStep` |
| Discounts | `DISCOUNTS` | `RecordGroupStep` |

- The standard chart is created on Choose and goes straight to Default Accounts. The full chart opens from step 1 or from Review.
- Maintenance is optional: Continue opens Review from any list. "Skip, add none" opens the next list.
- Default Accounts fields sit under sub-headings (`AccountDefaultRoleGroups`), four to a row on wide screens (three below 1536px) with the label on top. A role missing from that list still shows, last.
- Saving Default Accounts with a required account missing opens the first section that needs one.
- Review shows one row per area. Amber means the user must act; default rows read "N will be added". "Leave out N incomplete rows" unticks default and suggested rows without an account; added and file rows are completed or deleted on their screen.
- Own chart: Review loads the item category suggestions, freezes them in the draft, and holds Finish until all suggestions are in. It also counts workbook banks and parties that are not saved yet.
- Step 1 holds both the chart choice and the chart review.
- Every step has one button bar (`AccountingSetupStepFooter`), full width and always at the bottom of the screen (user decision 2026-12-22). Layout (user decision 2026-12-29): Back on the left, styled primary like the step's main action; Start over and Save draft in the center; Skip and the step's own buttons on the right. Below `lg`, Start over and Save draft sit in line after Back. Start over and Save draft both use the soft sky-blue style (`moduleStatusActionClassNames.undo`), so they are noticeable without competing with the main action. The bar element is on the page and each step portals its buttons into it (`AccountingSetupBarContext`). Step cards fill the screen height (`AccountingSetupStepCardClassName`), so the bar does not move on short steps.
- Start over is on every step once a chart path is chosen, and always asks first. It calls `POST accounting-setup/reset`, which deletes the chart, its Default Accounts and the Finish results. The backend refuses when other records, such as banks or parties, use the chart.
- Stepper: the own chart's later steps open only after its chart is saved. Default Accounts cannot be skipped (user decision 2026-12-16): it has no Skip button, "Save and continue" moves on only when every required account is set (`continueAfterDefaultAccounts`), and Maintenance and Review open only then (`canOpenStep`). A restored draft on a later step goes back to Default Accounts while required accounts are missing.
- Step issues count missing Default Accounts only while a chart's steps show (`showSteps && hasChart`); Start over also removes the cached setup roles. A disabled query keeps its old data, which showed "23 required account(s) missing" on the chart choice screen (fixed 2026-12-16).
- Loading (2026-12-16, updated 2026-12-17): `AccountingSetupGuard` shows the full-screen `MainLoadingScreen` while the status loads or the redirect runs, never the other Books page or a blank screen. An inline placeholder let the Books chrome (topbar, "Dashboard" breadcrumb) flash after onboarding before the redirect to setup. The setup page itself still uses `AccountingSetupLoading`, and the wizard waits for the status and the restored draft (`wizard.ready`), so it opens on its saved step without a jump.
- Step issues (`stepIssues`) show, for example, "2 required account(s) missing", "3 row(s) to complete" or "1 row(s) failed".
- Old drafts store a step number in the old order. `fromAccountingSetupDraft` maps it through `LegacySetupStepIds` to the matching step id.

## What is saved when

The wizard shows these states:

- **Saved at once:** the standard chart is saved when chosen. The own chart is saved by "Save chart". After that, Step 1 edits it through the Chart of Accounts module.
- **Saved on its own step:** Default Accounts ("Save and continue"), Bank Accounts (Bank Accounts import) and Parties (Parties import).
- **Saved at Finish:** transaction types, item categories and discounts.

Removing a draft row never deletes saved data. Start over is the only path that deletes, and it always asks first.

## Draft (decision 2026-12-14, extended 2026-12-15)

- One Chart of Accounts table holds the chart; there is no separate draft table.
- `PUT accounting-setup/draft` saves the wizard's unsaved work:
  - path and `stepId`;
  - workbook sheets, mappings and chart preview rows;
  - record rows and edits;
  - the item category tree with its unticked keys, and the accounts picked per top-level category (`categoryAccounts`);
  - bank rows;
  - skip keys.
- `GET accounting-setup/draft` also returns the Finish `results`, so a reload shows which rows are saved.
- Drafts from before 2026-12-15 keep their item-category edits (`legacyCategories`), applied once to the tree:
  - standard path: renamed and unticked default categories, plus the added names;
  - own path: the added names, on top of its suggestions.

## Record grid (`RecordGroupStep.tsx`)

- One spreadsheet-like table per step (user decision 2026-12-16, replacing the spaced rows of 2026-12-15):
  - header row: Select all, Name, the kind's columns (`KindColumns`), Source, Actions;
  - bordered cells; borderless `h-8` controls fill them, and `AppAdvancedDropdown` gets an inline `height: 2rem` and no border;
  - fixed column widths (`table-fixed` with a `colgroup`).
- No reserved validation line: a cell with a problem gets a red outline, a `title`, and its message below it, so only rows with problems grow. The Bank Accounts grid follows the same rules.
- Actions: Remove only for Added and From your file rows, Skip after a failed Finish, Saved after Finish. Default and Suggested rows show a muted "—" with a tooltip (they are left out by unticking, never removed; user decision 2026-12-16).
- Books tables force black text in every cell (`app/globals.css`, `.books-ui table :is(th, td) *`). A field error therefore uses the scoped class `accounting-setup-field-error`.
- Placeholders stay light gray inside the wizard (`.accounting-setup` on the wizard root; rule in `app/globals.css`), so a placeholder never reads as a value. Only the Accounting Setup has this rule (user decision 2026-12-16).
- A step change scrolls back to the top of the wizard (`AccountingSetupPage.tsx`). Details sit in the `(?)` help (`SetupHelp`).
- One toolbar per list:
  - search on name and account;
  - filter (needs attention, ticked, unticked, source);
  - selected count;
  - Remove added, Upload your list, Add.
- Unticking keeps a row. Remove deletes draft rows (`added`, `file`) only. Saved rows are read-only.
- Validation is in `validations/accounting-setup/AccountingSetupValidation.ts` (Zod). A ticked, incomplete row is never dropped: it blocks Finish and is listed on Review.
- Permissions: the Add, Upload and row checkboxes need the target module's create permission (`RecordModuleCodes`: DTM, CTM, SM, CDM, CATM, IC, DSM, and BM for banks). `HasAuthProfileModulePermission` lets Admin and Super Admin through, like the backend's `ensureModuleAction`: an Admin can do everything in their company (user decision 2026-12-15). Without the permission, rows are locked, are not sent, and a notice says why. The account dropdown's Add Account Title needs `COA:create` (`useChartAccountQuickAdd`).

## Accounts per step

- Disbursement and Collection Types accept any active posting account, AP and AR included (`RecordAccountTypes` is null for both). Their modules' `findSelectable*AccountOrThrow` do the same. Services need a Revenue account.
- Credit and Debit Types show "Creates: Credit Memo Type / Debit Memo Type". Default rows are editable like added ones (user decision 2026-12-16): memo kind, name, purpose and account; Discounts likewise: type, value type, value and account.
- Cash Advance Types start from the company's `PM:EMPLOYEE_ADVANCE_ACCOUNT` when it is set. Otherwise they start from the standard Advances to Employees account.
- Discounts (user decision 2026-12-16): an `AppAdvancedDropdown` offers existing posting accounts of the discount group's type (`DiscountAccountTypes`: Sales revenue, Purchases expense). Empty shows, in gray, "New: Sales Discount - <name>", the account the Discounts module creates. A picked account is sent as `chartAccountId`; the Discounts module checks it on create (backend `findPickedDiscountChartAccount`).
- Collection Types without AI: suggested from configuration only. The mapped Default Receivable comes first, then posting Revenue accounts tagged Revenue that are not sales accounts (services, item sales, discounts).
- Own chart: the first suggested rows are frozen in the draft (`suggestedRecords`), so a reload or a new AI answer never swaps rows the user already edited (draft edits are keyed by row). Uploads, Add and Remove save the draft at once.
- Own chart, Step 1: Module Settings stays closed until Finish, so when the uploaded codes break the structured code format, the upload step shows `ChartOfAccountsSettingsPanel` in place. The user switches to typed codes and chooses Save chart again; the preview edits are kept.
- Own-chart uploads of Disbursement, Collection and Service Types:
  - The upload is sent with the step's `kind`.
  - Rows without a fitting account stay listed with an empty account.
  - Only the first sheet is read, in parts of 100 rows. A dialog (`SetupRecordUploadDialog`) says this before reading. If a part fails, the user is told how many rows were read.

## Chart preview suggestions (decision 2026-12-15)

- `POST /accounting-setup/chart/preview` also returns `suggestions` (per row) and `mappingSuggestions` (unused columns). Nothing changes until the user chooses Apply or Use column.
- A non-Major row with no parent stays a blocking failure. Its suggestion names a parent: the AI's pick among same-type groups that may hold it, else a fitting group below a Major. The preview keeps the chart as uploaded and never adds a group the file does not have (user decision 2026-12-29).
- Non-blocking: contra assets (Allowance, Accumulated) with the usual nature, nature against type, AI title typos and AI type checks (for example "Cost of Services" typed REVENUE).
- A column whose values are account levels (Account Type, Sub Account...) can be used as Account Level: rows the file marks Major then stay top-level even when their code starts with another major's.
- The code format check runs in the preview even when other rows fail, so a format problem shows before Save chart (found in the browser test 2026-12-15).
- After Save chart the chart-of-accounts lookups are invalidated; their keys carry no company, so a list cached before the chart existed left Default Accounts empty.

## Default Accounts (Step 2)

- The wizard scope hides `CD:ACCOUNTS_PAYABLE_PARENT`. Its saved mapping and `PM:ACCOUNTS_PAYABLE_GROUP` stay.
- It shows Cash on Hand Group, Cash in Bank Group (`BM:CASH_IN_BANK_PARENT`, used for Bank Accounts suggestions), Petty Cash Fund and Revolving Fund (`CD:REVOLVING_FUND`), Tax and Discounts. Decision 2026-12-18: every field is required (VAT Payable, Deferred Output VAT and Withholding VAT Payable too). The Default Accounts page disables Save until all are set. Suggested-account Create sends the suggested code, which CUSTOM code mode needs.
- Suggestions fill empty fields only and are marked "Suggested". A suggestion that would replace a saved account (for example one in the wrong group) shows the current account, the suggestion and the reason, and applies only with "Use suggestion".

## Bank Accounts

- Lists the posting accounts of the Cash in Bank Group first. The bank name is suggested from the title: the text after the first " - ".
- Any active posting account can be picked, and several banks can share one account.
- A banner says only complete rows are saved, as Active bank accounts; an incomplete row is not saved, and with no complete row no bank account is added (user decision 2026-12-16: notice only). Each unsaved row's Status shows "Complete" or "Incomplete" (missing fields in its title), ticked or not; a saved row shows "Saved" (user decision 2026-12-16). Field messages show only on ticked rows. Editing any field of an unsaved row ticks it. The header checkbox ticks or unticks every unsaved row, suggested rows included.
- Currency is an `AppAdvancedDropdown` of `useTransactionCurrency().currencyOptions`, as in the Bank Accounts drawer.
- An account number is never invented. A row without one is marked "Number missing" and is never sent.
- Each row needs an Account Type from `BankAccountsAccountTypeOptions`. It is never guessed: it starts empty, and workbook rows keep the type from the file.
- The grid checks each row with the Bank Accounts import rules (`validateBankImportValues`), so a ready row also passes the import: the number format, each bank's length (for example "BPI account numbers must have 10 digits.") and the series.
- Each row also needs its check series (Series start, Series end, Digits), which the Bank Accounts import requires for every bank account (found in the browser test 2026-12-15).
- "Review and save" opens `BankAccountsImportDialog` with the ready rows, so currency and the other checks stay in the Bank Accounts module.
- Workbook rows keep the file's Status (decision 2026-12-14) and the file's account code; a code not in the chart is named under the account field.
- Digits is how many digits a check number has. When start and end share a length that differs from Digits (old files often hold the checks per booklet there, for example 100), "Use N" offers that length.

## Parties (decision 2026-12-15)

- Before the preview opens, one-line addresses are split by `POST /accounting-setup/parties/addresses` into Billing Barangay, City/Municipality and Province (address list lookup on the last parts of the line). The user checks them in the preview.
- The setup passes `allowBlankAddress` to `PartiesImportDialog`: a party with no address at all imports with a warning. The normal Parties import still requires the address.
- Placeholder TINs (3 digits or fewer, or all zeros) can be cleared with a checkbox before the preview opens. Mistyped real TINs stay for the user to fix.
- Employee parties are imported with `deferEmployeePayable` (backend accepts it only while the company has no Employee Payable default). At Finish, when no Employee Payable disbursement type exists and Default Accounts maps `PM:EMPLOYEE_PAYABLE_ACCOUNT`, "Employee Reimbursement Payable" is created on that account, then `assignDefaultEmployeePayable` gives it to the employees.
- A batch that fails leaves the grid without the batches already saved and names the failed rows and the backend message (found in the browser test 2026-12-15).
- `fetchPartiesRecords` reads every page (500 each), so the import's duplicate check knows all existing parties.
- Decision 2026-12-16: the preview shows on the step page, not in a dialog (`PartiesImportDialog inline`). Each invalid row also lists its cell errors as text under the row (`showErrorText`). The Parties list page keeps the dialog and the tooltips.
- Decision 2026-12-16 (every Parties import): a blank receivable, payable, advance or employee payable cell shows the Default Account ("code - title") from `GET parties/accounting-options` and saves it. A value that matches no account option is a cell error: "Account not found. Choose one from the list, or leave blank to use the Default Account." Before this, an unknown value went to the backend as text and failed the batch.

## Item Categories

- Standard path: the tree starts from the default list, with the full tree from `GET standard/records`. Electronics shows 13 categories: itself, 3 sub-categories and 9 below them.
- Own path: suggestions come from `POST accounting-setup/item-categories/suggest`, which sends account titles and types only. Each suggestion shows the titles it is based on. A generic chart gets none. Manual entry and upload stay available. The standard list is never copied.
- Each top-level category shows its Inventory, Sales, Cost of Sales and Expense accounts (`POST accounting-setup/item-categories/accounts`) as four `AppAdvancedDropdown`s (user decision 2026-12-16). An account found by title starts selected; any active posting account of the role's type can be picked (`ItemCategoryAccountRoles`). Empty shows, in gray, "New: <Prefix> - <name>". Picks are kept in the draft and sent as `inventoryAccountId`, `salesAccountId`, `costOfSalesAccountId`, `expenseAccountId`. Sub-categories inherit those accounts. A failed preview shows its error with Try again.
- An account titled `<Prefix> - <name>` is reused when exactly one active posting account of the role's type has that title, wherever it is in the chart. The preview names its group ("uses Inventory - Cameras (under Item Inventories)"), and no second account is created.
- Ticking a category approves its new accounts (user decision 2026-12-22): Finish sends `approveNewAccounts: true` for every ticked top-level category, and there is no separate approval on this list or on Review. Both say how many accounts Finish creates. An untick, or an account picked for a role, creates none. Counts use `formatCount` ("19 item categories").
- Finish sends the exact tree. A renamed default keeps its `seedPath` (its seed code). A removed sub-category never comes back.

## Finish (decision 2026-12-15)

- Every row carries its stable key. The backend keeps `results[key]` (`SAVED`, `FAILED`, `SKIPPED` or `PENDING`) and never creates a saved key again, so a retry, a reload or a lost response creates no duplicate.
- A row is `PENDING` while Finish creates it. If Finish stops before recording the result, the next Finish looks the record up by name, marks it saved ("Found already saved.") and does not create it again.
- A partial failure keeps the saved rows, the draft and IN_PROGRESS. Each failed row shows its reason with Fix and Skip. The button becomes "Retry failed rows and finish" until every failed row is skipped.
- Only the chart and the required Default Accounts block COMPLETE. Every record row is optional and can be skipped explicitly (`skipKeys`).
- Review blockers (rows to complete, failed rows) sit above the step table (user decision 2026-12-18). Finish is disabled only while data loads or a save runs; for a blocker the user can fix, a Finish click shows the reason as an error toast and scrolls to the blockers.
- Success shows only when the backend returns `complete: true`. Finish then stores the result under `AccountingSetupWelcomeStorageKey` (sessionStorage) and the guard opens the dashboard, where `AccountingSetupWelcomeDialog` shows it once as a welcome dialog (user decision 2026-12-16). There is no completed view inside the wizard.

## Tax accounts in Default Accounts (decision 2026-12-14)

The Tax Account Defaults module (`TAD`) was removed. Its `TXM` roles are the Tax section of Default Accounts (`DFA`).

## QA fixes with the client chart Extracted.xlsx (user decisions 2026-12-16)

- Chart: an account must have its parent's type, as in Chart of Accounts maintenance. The backend `validateChartAccountImport` rejects a mismatch with `Account type must match the parent account (<TYPE>).`. `suggestChartFixes` moves a row retyped by AI, or a row already mismatched, under a group of its own type, below a Major when one fits. "Apply all (N)" applies every suggestion that changes something.
- Chart: Report Alias is a mapped column (`reportAlias`, header aliases `alias`, `reportalias`) and is saved with each account.
- Default Accounts: group roles also offer Add Account Title. The drawer opens as a group of the role's type (no level chosen) with the typed search text as its name (`ChartOfAccountsDrawer` `prefill`). The AI prompt prefers the most specific group (Accounts Receivable, not Current Assets) and matches posting roles by meaning.
- Cash Advance Types: the default list is read again after Default Accounts is saved, so the rows get the saved Employee Advances account.
- Own chart (user decision 2026-12-22): no Maintenance list uses our default rows. Credit and Debit Types, Cash Advance Types and Discounts are read from the company's own posting accounts by account type and title (`toChartRecordItems`, `ChartRecordGroups`), with no AI. A list with no fitting account starts empty. Discounts start unticked at 0, because a chart has no rate. The standard chart keeps the default lists.
- Discounts: on an own chart, the default discounts start unticked. A row is preselected to an active "Sales Discount..." (Revenue) or "Purchase Discount..." (Expense) posting account when there is one; otherwise the generated account is used.
- Bank Accounts: Series Digits must be from the Series Start length to 20 (Bank Accounts rule). A row's account list offers Add Account Title, prefilled with the Cash in Bank Group, the file's account code and "Cash in Bank - <bank>". The new account is linked to the row. The banner says rows keep the file's status.
- Parties: the import button names its mode ("Import Parties (903 valid)"). The all-rows error points to "Import all valid rows". "Show invalid rows only" filters the preview. A cell's reason shows in a tooltip. A name repeated in the file stays invalid on every row and names the other codes ("also V00110. Keep one row, or rename it."). After an import, the step shows how many workbook rows were not imported.

## Round 3 (user decisions 2026-12-16)

- Stepper: a step shows what it still needs only after the user opened it (`visitedStepIds` in the draft; old drafts count every step up to their own step). The open Default Accounts card uses the form's live count (`onMissingCountChange`).
- Default Accounts: for each empty required role, `POST accounting-setup/default-accounts/new-account-suggestions` returns a one-click account. AI picks the parent group and title; the server (`buildNewAccountSuggestions`) checks the parent (active group of the role's type that can hold the level), gives the code (`nextSiblingCode`: last sibling plus its precision, inside the parent's block, else `<parent>-001`), and never reuses a title: an existing account with that title is offered instead when it fits. The form shows "Suggested new (AI): ... [Create]" and "Create all suggested (N)" (Chart of Accounts create permission). Without AI there is no suggestion.
- Every account list in the setup (Default Accounts, record rows, banks, item categories) has Add Account Title (Chart of Accounts create permission), prefilled with the typed text. From the setup the drawer requires a title new in the whole chart (`requireUniqueTitle`).
- Record names: a suggested name equal to its account title keeps the part after the last " - " (`recordNameFromTitle`, "Service Revenues - Subscription" becomes "Subscription").
- Grids: Default and Suggested rows have a tick box and no action; Added and file rows have no tick box (always in, `isRowSelected`/`isSetupBankRowIncluded`) and Delete in Actions. The tick and Actions columns show only when a row needs them.
- Grids: a cell message is an icon with a tooltip (`SetupCellIssue`) and the row is tinted (red for errors, amber for notes), so rows keep one height. "Use N" for Series Digits sits inside the Digits cell.
- The draft is also saved 1.5 s after edits inside a step (bank rows, record edits, categories, chart preview).
- Bank suggestions skip the Cash on Hand, Petty Cash Fund and Revolving Fund accounts.
- Credit and Debit Types left empty by AI get EWT Adjustment = Creditable Withholding Income Tax, Tax Adjustment = Output VAT and Bank Charge = the only "bank charge" expense, from the saved Default Accounts.
- The new-account endpoint also returns existing accounts AI matched to an empty role (`existingAccountId`), so it covers the roles when the main recommendations fell back to account group tags. It is asked only once the recommendations are in. The form's bulk button reads "Use all suggestions (N)".
- `nextSiblingCode`: when nothing is free after the last sibling, the first free number at that precision or a finer one (5000000 -> 5100000) before the `-001` suffix.
- Known limit: when Gemini is rate limited the recommendations fall back to group tags (none for an uploaded chart); the one-click endpoint then fills only the required roles.

## Spotlight tutorials (user decision 2026-12-16)

- Each screen has its own tour, shown once the first time it opens: `accountingSetupSpotlightTours(ownChart)` in `data/accounting-setup/AccountingSetupSpotlightData.ts`. `accountingSetupTourId` picks the tour from the wizard state.
- Text follows the chosen chart (user decision 2026-12-23): a card describes only what the standard or the own chart shows on that screen. Update both texts when a screen changes for one chart only.
- Tour ids: `start` (chart choice), `chartUpload`, `chartPreview` (after a file is read), `chart`, `defaultAccounts`, `records`, `bankAccounts`, `parties`, `itemCategories`, `review`. The six record group steps share `records` (same grid, shown once).
- Storage: `gr8booksneo.spotlightTutorial./books/accounting-setup` for `start` (the key of the first tour), and the same key plus `:<tourId>` for the others. With an own chart, every tour from `chart` on also ends in `:own`, so starting over with the other chart shows its tour. No version in the keys.
- Anchors on each step: `accounting-setup-step-intro`, `accounting-setup-step-actions`, `accounting-setup-step-table`, and `accounting-setup-step-footer` (on `AccountingSetupStepFooter`). The Maintenance side list has `accounting-setup-maintenance-lists`, shown in the `records` tour. Only one step renders at a time, so the ids are shared. A card whose anchor is not on the page is left out when the tour opens.
- `chartPreview` (user decision 2026-12-23) opens when a file has been read. Its cards follow the order of work (code format, sheets and columns, suggested fixes, rows, Save chart), and a card shows only when its notice is on the page.
- Every screen's tour after the chart choice, except `chartPreview`, has an "If something goes wrong" card (user decision 2026-12-23), before the button bar card. It points at the control its text is about, never at the button bar. A notice that something failed or is blocked has `data-spotlight-id="accounting-setup-step-problem"`; when one is on the page, the tour opens on it. Give new problem notices the same id.
- A list that cannot load always offers Try again (`SetupLoadError`).
- The AI assistant chat is hidden on Accounting Setup for now (`AppShell`, user decision 2026-12-23).
- The topbar Sparkles button replays the current screen's tour (`SpotlightTutorialRegistry`).

## Excel uploads accept .xlsm (user decision 2026-12-17)

Every Accounting Setup upload (chart, item category tree, record groups) accepts `.xlsx` and `.xlsm` through `isExcelWorkbookFileName` in `packages/src/shared/utils/file.util.ts`. ExcelJS reads the sheets of a `.xlsm` and ignores its macros. The same check gates every other module importer.

## Own chart upload: Start over (user decision 2026-12-17)

The own-chart upload step has the same Start over button. Before a chart is saved it clears the workbook, mapping, edits and draft through the same reset as the saved-chart Start over, then returns to the chart choice. The confirm dialog and toast say nothing was saved.

## QA 2026-12-17: own chart upload and AI suggestions

Tested with two real exports (`Extracted.xlsx`: one title column and an `AccountGroup` level column; `COAv2-Services.xlsm`: one title column per level).

- Without a parent column, a row's parent is the deepest code-prefix group whose file level is not lower than the row's ("Account Sub Type" 1118000 is not put under the Category 1110000). Same-level groups may still nest, because old exports reuse one level name. Backend `transformChartWorkbookRows`.
- A "Main Account" level value maps to Sub 3 (it sits under a Category). Backend `levelFor`.
- Charts with one title column per level (AccountType, AccountSubType, Category, SubCategory, MainAccount, Description) are read as one: each row's title is the one of those columns it fills, and a level column among them is ignored (levels come from the code tree). Backend `findTitleColumns`.
- The workbook mapping prompt maps Account Level and Statement Section itself. Without AI, a chart column named "AccountType" whose values are statement names becomes Statement Section, and "Type" becomes Account Type.
- Chart review: a "Cost of ..." row typed REVENUE is always suggested as EXPENSE (AI answers vary), and every account under a retyped group gets the same type.
- Default Accounts one-click: a group role whose AI title is taken by a posting account gets "<title> Group". A posting account already set for another role is not offered again (no shared CWT/CWVAT or EWT/FWT accounts), and the prompt names those taxes as different.
- New-account suggestions are asked once per form, also under React Strict Mode (ref guard).
- Disbursement types: Supplier Payment and Employee Advance first, then expense accounts paid to outside parties; payroll, depreciation, amortization, doubtful accounts, provisions and accruals are left out. Collection types: "Customer Payment" and income the chart has an account for; names never claim a kind of income the chart lacks.
- Draft: each saved draft is written into the draft query cache, so a remounted wizard never restores the draft read on load and autosaves it over newer work (the workbook and chart preview were lost after Save chart).
- Known limits: the code-format panel does not refresh the preview after Save (Save chart checks again, as the banner says); the "Suggestions" card counts rows while "Apply all (N)" counts fixes.
- Keep my own codes (QA 2026-12-17, user could not save an uploaded chart): code format failures carry `codeFormat: true` (backend `findCodeFormatFailures`, no per-row hint text any more). The upload step shows "N account codes do not fit this company's code format" with Keep my own codes, which saves typed codes (`codeMode: CUSTOM`) and removes only those failures from the preview; edits stay and Save chart checks every row again. "Change the format" still opens the settings panel. `isCodeFormatFailure` also reads drafts saved before the flag by their message.
- Full run after Keep my own codes (QA 2026-12-17, Extracted.xlsx, new company): every step through Finish worked. Fixes from that run:
  - Bank rows from the workbook: an old export's "SeriesDigits" is the booklet size (100); `toCheckSeries` turns a count that breaks the digit rule into the Series Start length, and an all-zero series into none.
  - Parties (setup import only, `allowBlankAddress`): an address the address list cannot match keeps its text, and its missing barangay, city or province is a warning, like a blank address. The backend import stores a partial address without resolving it.
  - Parties: a second opt-in clears TINs without 9, 12 or 14 digits (`isMalformedTin`, such as 13-digit "010-437-929-0000"); placeholder TINs keep their own option.
  - Default Accounts: a parent role (`usageType: PARENT`, accounts are created under it) cannot use a Major account (`getAccountRoleIssue`), because item category and discount posting accounts would sit right under the Major.
- Observed, not changed: party codes from the file are replaced when Parties numbering is automatic; Bank sheet account codes missing from the chart need the user to pick or add an account.

## Own chart upload: own codes by default, AI code pattern (user decision 2026-12-29)

- Uploading an own chart keeps the file's codes without a click. After the preview, the wizard calls `POST accounting-setup/chart/code-patterns`, which returns the masks of each level (AI first, the code shapes without AI, and every uploaded code always fits). The wizard then saves Module Settings > Chart of Accounts as CUSTOM with these `codePatterns` (`applyOwnCodePatterns`). A rebuilt preview does the same. Save chart derives the pattern again when rows were edited.
- Masks: `9` = digit, `A` = letter, other characters as typed, at most 5 per level. In CUSTOM mode the backend refuses a created or edited code that fits no mask of its level, and `GET next-code` suggests the next code after the parent's children. The Chart of Accounts drawer fills that suggestion for a new account without replacing a code the user typed.
- The upload step shows "Your own account codes are kept" with the pattern and a Change the format link. Opening Change the format stops the automatic switch (`stopKeepingOwnCodes`). The code format notices are hidden while the workbook is read or the preview rebuilds, so the Keep my own codes banner does not flash before the pattern is saved. The amber notice with Keep my own codes still shows when codes break the current format, for example after the format was changed.
- Accounting setup tours are stored per company (`accountingSetupSpotlightStorageKey` ends with `:company-<id>`), so each company sees each tour once, including the one after upload. The tour after upload waits for the code pattern, because the pattern is found inside the upload step.
- Suggested fixes bar (user decision 2026-12-29): Apply all, Apply fixes (suggestions on rows with a problem), Apply suggestions (suggestions on rows without one) and Dismiss all (clears only suggestions on rows without a problem; fixes for rows with a problem and the problems themselves stay, so a red row can still be fixed in one click). All go through `applyAllChartSuggestions(scope)` and `dismissAllChartSuggestions`.
- Default Accounts: each section header has Create Account Title Suggestions (N) (user decision 2026-12-29). It applies only that section's AI suggestions for empty fields (`suggestionsIn(section)` through `applyAllNewSuggestions`): new accounts are created in the chart and set, existing ones are set. Use all suggestions above still applies every section.
- Theme (user decision 2026-12-29): the current step in the stepper, its done connector lines and the selected section in `SetupSectionList` use the company theme accent (`moduleAccentClassNames`), not black.

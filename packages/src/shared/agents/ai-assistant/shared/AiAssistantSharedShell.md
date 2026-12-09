# AI Assistant Shared Shell

The shared shell is the one assistant experience that appears across the
authenticated app. Module assistants plug into this shell instead of creating
their own separate chat panels.

## Responsibilities

The shared shell owns:

- assistant launcher and panel
- chat message lifecycle
- voice input lifecycle
- automatic voice mode
- voice output lifecycle
- post-login greeting
- authenticated route visibility
- logout cleanup
- command routing
- app context collection
- generic permission guardrails
- preview and confirmation UI
- English-only user-facing responses

## Existing Code

The current shared assistant implementation is already under:

For cash process draft preparation, `packages/src/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill.ts` applies the one-time assistant payload on Add forms. Source references travel as an exact reference number and are resolved by the target module's existing Copy From candidates. The shared action dispatcher never saves a transaction.

- `packages/src/shared/ui/ai-assistant/AiAssistantChat.tsx`
- `packages/src/shared/ui/ai-assistant/AiAssistantVoiceControl.tsx`
- `packages/src/shared/hooks/ai-assistant/useAiAssistantChat.ts`
- `packages/src/shared/hooks/ai-assistant/useAiAssistantSpeech.ts`
- `packages/src/shared/hooks/ai-assistant/useAiAssistantVoiceControls.ts`
- `packages/src/shared/services/ai-assistant/AiAssistantApi.ts`
- `packages/src/shared/services/ai-assistant/AiAssistantSpeechSupport.ts`
- `packages/src/shared/constants/ai-assistant/AiAssistantConstants.ts`
- `packages/src/shared/data/ai-assistant/AiAssistantData.ts`
- `packages/src/shared/types/ai-assistant/AiAssistantTypes.ts`

## New Chat

Implemented on 2026-11-20. The header's New chat button (`startNewChat` in `useAiAssistantChat.ts`) clears the following:

- the visible messages, which reset to the welcome message
- the typed input
- any guided draft in progress
- the inline create forms for item, party, project and unit of measure
- the picker search text
- the draft menu

Starting a new PR, PO, APV or DV also starts a fresh chat (`startGuidedSession` calls `resetChatSession`). This applies whether the user picks it from the draft menu, from a suggested choice, from "Start a new …"/"Start blank …", or by typing a request. The chat then shows only that document's conversation.

Replies to requests sent before New Chat are dropped by a session counter (`chatSessionRef`). This covers AI replies, lookups and inline saves. A record already saved on the server stays saved.

There is no separate chat history yet, so the previous conversation is discarded. If a history option is added later, New Chat may archive the conversation only when that option is enabled.

## APV Expense Lines

Implemented on 2026-11-20. Choosing "Start blank APV" runs the same chat steps as a Purchase Order:

1. **Vendor picker** (`PurchaseOrderSupplier`). It includes search, "Type my own", and "Add … to Party Management". An APV, like a PO, needs an active Vendor.
2. **Project picker** (`Project`). It includes search, "Type my own", "Skip project", and "Add … to Project Maintenance".
3. **APV expense lines form** (`ApvLines`).

The APV dispatches those shared steps (`SharedPartyProjectSteps`) to the PR/PO handler. `getStepAfterProject` sends APV to the lines form. Nothing is duplicated.

Each row of the lines form has:

- **Account / Allocation:** the same active posting accounts and dropdown as the APV column.
- **Particulars**
- **Gross Amount:** must be above zero.

Rows can be added and removed. Blank rows are skipped. Validation names the first incomplete line. "Go back" from the form returns to the Project step.

Admins (the same rule as Chart of Accounts) see a link to add a new account in Chart of Accounts. The list refreshes when they return. The chat itself never creates accounts.

"Open APV" passes the lines, Vendor and Project through the transaction prefill. The APV Add form applies the lines once per `assistantRequest`. The form controller applies the Vendor through `selectParty` after its lookups load, so the address, terms, payable account and tax defaults behave as if the user had picked the party by hand. The user still reviews VAT and EWT before saving.

## Module Assistant Contract

A module assistant should provide:

- module id
- module route
- supported intents
- command examples
- required context
- required permissions
- preview builder for add and edit actions
- action handler or backend command mapping
- user-facing success and denial responses

The shared shell should not know the details of every field in every module.
It should route the command to the matching module assistant, enforce common
rules, and render the result.

Specific module UI files, field names, validation warnings, and save behavior
belong in that module's assistant document. Shared shell documents should refer
to `<module>` placeholders instead of naming a concrete module.

## Command Flow

1. Capture typed or spoken input.
2. Normalize the input into an English intent.
3. Resolve app context from the current route, company, branch, and permissions.
4. Match the command to a module assistant.
5. Ask the module assistant to classify the command.
6. Verify generic context requirements.
7. Verify module and action permissions.
8. Build a preview for add or edit commands.
9. Wait for explicit confirmation when required.
10. Execute only after backend permission checks pass.
11. Return an English response.
12. Speak the response when voice output is enabled.

## Shared Safety Rules

- Do not show the assistant on login, signup, OTP, or onboarding transition screens.
- Greet once per fresh authenticated browser session.
- Stop listening on logout.
- Stop listening when automatic mode is disabled.
- Do not save add or edit commands without preview and explicit confirmation.
- Do not infer a company when more than one company is available.
- Do not infer a branch when the active or target branch is unclear.
- Do not bypass backend permission checks.
- Do not speak sensitive values by default.

## Suggested Shared Files

When implementation begins, the shared shell can grow toward this shape:

```txt
packages/src/shared/services/ai-assistant/
  AiAssistantApi.ts
  AiAssistantCommandRouter.ts
  AiAssistantContext.ts
  AiAssistantPermissions.ts
  AiAssistantSpeechSupport.ts

packages/src/shared/hooks/ai-assistant/
  useAiAssistantChat.ts
  useAiAssistantGreeting.ts
  useAiAssistantSpeech.ts
  useAiAssistantCommandPreview.ts

packages/src/shared/types/ai-assistant/
  AiAssistantTypes.ts
  AiAssistantCommandTypes.ts
```

## Responsibility Center step (PR and PO)

After the Project step, PR and PO ask for a Responsibility Center (`ResponsibilityCenter` step), then go to the confirm step. The APV skips it and goes to its lines form.

- Choices come from the same source as the PR form dropdown (`ResponsibilityCenterQueryKeys.centers()`), limited to active centers that have a code. Search matches the name or code. A typed exact name or code also selects. "Skip responsibility center" leaves it blank.
- The PR prefill sets the header Responsibility Center and fills every line, the same as picking it in the header (`forDepartment` takes the center name).
- The PO has no header Responsibility Center, so the prefill sets it on each line. The PO lines table shows the Responsibility Center column when any line has one.
- "Go back" from confirm returns to this step; from this step it returns to Project.
- When no active center matches, the chat offers an "Add … as a Responsibility Center" form (Name, Classification, Type). The offer appears for a search of 2 or more characters, or for a typed name. The code is left blank so the backend generates it from the type. The form uses `validateResponsibilityCenterForm` (required fields, duplicate name or code) and `createResponsibilityCenter`. The new center is selected and the flow moves to confirm.
- Only users who can create Responsibility Centers get the form: ADMIN/SUPER_ADMIN, or `permissions.canCreate` from the centers list, the same rule as the Responsibility Center store. Other users are told to ask an administrator.

## DV Project and Responsibility Center

A blank DV in the chat runs Payee, then Payment Method, then Project, then Responsibility Center, then the DV lines form (`DvLines`). The Project and Responsibility Center steps (`DvSharedSteps`) go to the PR/PO handler, so search, "Type my own", skip and the create forms all behave the same. `getConfirmStep` sends the DV to `DvLines`. Copying from an APV skips these steps; the APV supplies its own project.

The DV prefill sets `projectName`, `projectCode` and `costCenter` to the project code, the same as the Project Name dropdown. It sets the Responsibility Center (name and id) on the DV's starting detail lines, including their tax details. Lines added later still default from `costCenter`, which is existing DV behavior.

### DV lines form

Each row has a Disbursement Type, Particulars and Gross Amount. Rows can be added and removed, and blank rows are skipped. Validation is in `shared/validations/ai-assistant/AiAssistantDvValidation.ts`, and it names the first incomplete line.

- The Disbursement Type choices are the DV detail table's options: `DisbursementVoucherQueryKeys.voucherMaintenanceTypes` mapped by `createPaymentVoucherMaintenanceTypeAccountOptions`. Choosing one sets the type name, the account code and the account title, the same as the table column (`applyAssistantDvDisbursementType`).
- "Add Disbursement Type" appears only with the Disbursement Type list's `permissions.canCreate`, the same check the DV form uses. It opens the standard `DisbursementTypeDrawer`, which is mounted only while the form is open. After a save, the options are refetched and the new type is selected on the line that asked for it, matched by name.
- "Open DV" saves the lines in the DV prefill (`expenseLines`) and opens the DV add page. `createDisbursementVoucherAssistantExpenseLines` builds each row with the party, the Responsibility Center, debit = gross and tax details (`syncTaxDetailsAmount`). Once chart accounts load, the DV form adds its generated accounting rows once. The bank credit row follows when the user picks a bank account.
- Tests: `shared/data/ai-assistant/AiAssistantDvLineData.test.ts`.

## Step tracker and review layout

- The panel is taller: 44rem on desktop and 36rem on phones, each capped by the viewport height. Width is 27rem.
- While a guided PR, PO, APV or DV is in progress, a step tracker is pinned to the top of the messages. It is `AiAssistantGuidedProgress.tsx`, and the user can collapse it.
- Stages are built by `getAssistantGuidedProgress(flow)` in `packages/src/shared/data/ai-assistant/AiAssistantGuidedProgressData.ts`. It maps each guided step value to one stage.
  - PR: Type, Items, Vendor, Project, Responsibility Center, Review.
  - PO: Source, Type, Items, Vendor, Project, Responsibility Center, Review.
  - APV: Source, Vendor, Project, Expense lines.
  - DV: Source, Payee, Payment Method, Project, Responsibility Center, Detail lines.
- A done stage shows its answer. A done optional stage with no answer shows "Skipped". A new guided step must be added to this map, or the tracker hides for that step.
- Each guided session opens with "Let’s prepare a … I’ll guide you step by step."
- PR, PO and DV review messages come from `formatAssistantGuidedSummary`. It writes the heading, then one `✓ ` line per item, then the details, then the estimated total (priced items only), then the question.
- The chat bubble renders `✓ ` lines with a check icon.
- On the review step, the Prepare / Start over / Cancel choices show as full-width buttons. Prepare is the primary button. The values come from `AiAssistantReviewChoiceValues`.
- Tests: `packages/src/shared/data/ai-assistant/AiAssistantGuidedProgressData.test.ts`.

## Purchase Journal and Cash Voucher

The menu lists "Prepare PR / PO / APV / DV / PJ / CV / CA / RFP / JV / CR / CA Settlement".

**Purchase Journal (PJ)**

- Steps: Vendor → Invoice → Responsibility Center → debit lines.
  - Vendor: the PO/APV Vendor picker, including the Add Party form.
  - Invoice: a typed invoice number, or skip.
  - Responsibility Center: the RC step, including the RC create form.
- The lines form is the APV lines form plus a "Payable account (credit)" dropdown.
  - The dropdown uses the APV payable-account lookup. Its first account, the company default, is preselected.
- `validateAssistantPjForm` requires:
  - the Vendor;
  - the payable account;
  - a payable account that is not used on any debit line.
- Open PJ saves `AiAssistantPurchaseJournalPrefill`, which `usePurchaseJournalFormPage` applies once in add mode.
  - The apply is `applyPurchaseJournalAssistantPrefill`.
  - `createPurchaseJournalAssistantEntries` builds one debit row per line, plus one credit row for the total on the payable account.
  - Every row carries the Vendor, the Responsibility Center, and the invoice number as Ref No.
- The PJ opens balanced.

**Cash Voucher (CV)**

- Source step: "Copy from Request for Payment", "Copy from Cash Advance", "Copy from JV (CA reimbursement)" or "Start blank CV" (see the Request for Payment and Cash Advance chains below). Other Copy From sources stay in the CV form.
- Steps: Payee → Project → Responsibility Center → detail lines.
  - These reuse the DV steps and the DV lines form, with "Open CV".
  - There is no Payment Method step, because a CV is always Cash.
- Open CV saves `AiAssistantCashVoucherPrefill`, which `useCashVoucherActionPage` applies in add mode.
  - The apply is `applyCashVoucherAssistantPrefill`; the lines come from `createCashVoucherAssistantExpenseLines`.
  - After the cash and tax default accounts load, a one-time sync adds the generated accounting rows.

**Tests**

- `packages/src/products/books/data/purchasing/purchase-journal/PurchaseJournalAssistantPrefill.test.ts`
- `packages/src/products/books/data/cash-disbursement/cash-voucher/CashVoucherAssistantPrefill.test.ts`
- The tracker cases in `AiAssistantGuidedProgressData.test.ts`.

## Cash Advance chain: CA → DV/CV → JV

**Cash Advance (CA)**

- Steps:
  1. Advance Recipient: the payee picker, limited to `EMPLOYEE` parties. Add Party defaults to an Individual Employee.
  2. Cash Advance Type: active types with an Advance Account only, the same rule as the CA form.
     - "Add Cash Advance Type" opens the same `CashAdvanceTypeDrawer` as the CA form. It shows only for users with CATM edit access. The new type is selected automatically if it is active and has an Advance Account.
     - "Skip – choose the type later in the form" skips only this step; the chat confirms the type is left blank and continues to Amount. The type is still required when the CA is saved.
  3. Amount: typed; it must be greater than zero.
  4. Purpose: typed, or skip.
  5. Project and Responsibility Center: the shared steps.
  6. Review.
- Open CA saves `AiAssistantCashAdvancePrefill`. `useCashAdvanceActionForm` applies it once in add mode (`?assistant=1`) through `applyCashAdvanceAssistantPrefill`.
  - It sets the recipient, the type and the type's default Payment Method. Bank fields are cleared, as on a manual Payment Method change.
  - It also sets the amount, the purpose (remarks and particulars), the Project and the Responsibility Center.
  - The Requestor stays the signed-in user.
  - The form maps the type to its Advance Account and loads the recipient's balance and limit.

**Release: DV or CV from a Cash Advance**

- The DV source step offers Copy from APV, Copy from Cash Advance, or blank. The CV source step offers Copy from Cash Advance, or blank.
- The CA picker lists the same Copy From candidates as the form (`fetchCashAdvanceCopyFromCandidates` with the DV or CV target). It shows one choice per CA, using the summed available amount.
- Choosing a CA opens the form with `?sourceCaNo=`. The form's existing workflow auto-copy then copies it.

**Journal Voucher: blank or copied from a CV or DV**

- The menu item is a normal "Journal Voucher". It asks "Copy from Cash Voucher" (`__choose_cv__`), "Copy from Disbursement Voucher" (`__choose_dv__`) or "Start blank JV" (`__blank_jv__`). A Cash Advance released by a DV is liquidated from that DV.
- Blank opens `/add` with no source.
- The CV picker lists any posted CV still available per `isJournalVoucherPaymentSourceAvailable` and the JV payment-source usage. An Employee Advance CV already liquidated drops out.
- Choosing one opens the JV with `sourceVoucherKind=CV`, `sourceVoucherId` and `sourceVoucherNo`. These are the same params as the CA page's "Create JV". The JV's existing workflow copy fills it.

**JV settlement: DV/CV reimbursement and receipt return**

- The DV and CV source step adds "Copy from JV (CA reimbursement)" (`__choose_jv__`).
  - The picker lists `fetchCashAdvanceSettlementCandidates("REIMBURSEMENT", branch, "DV" | "CV")` with an available amount.
  - Choosing one opens the DV/CV with `sourceCaNo`, `sourceJvId` and `settlement=reimbursement`, the same as the JV's "Reimbursement" settlement option.
- The receipts' "Copy from JV (CA return)" (AR, CR and OR; see "Cash Receipt modules" below):
  - The picker lists `fetchCashAdvanceSettlementCandidates("REFUND", branch, code)`.
  - Choosing one opens the receipt with `sourceCaNo` and `settlement=refund`, the same as the JV's "Return Fund". The receipt's own auto-copy fills it.
- A candidate with `blockedReason` stays in the list but the chat explains the reason instead of opening the form.

## Cash Receipt modules: AR, CR, OR, PVR (decision 2026-12-07)

- The menu item "Cash Receipt" is a group (`cash_receipt_group`) listing Acknowledgement Receipt, Collection Receipt, Official Receipt and Provisional Receipt. Each is its own guided document with its own module file: `products/books/data/cash-receipt/<receipt>/<Receipt>AssistantData.ts` exports its `CashReceiptAssistantConfig` (code, label, href, `canCopyCashAdvanceRefund`, `canUpdateDraft`). The hook's engine (`handleCashReceiptGuidedResponse`) reads the config; there is no receipt-type step.
- AR, CR and OR start with "Enter customer and amount", "Copy from JV (CA return)" or "Start blank".
- PVR works on its own records only (no Copy From another module). It starts with "New Provisional Receipt", "Update a Draft PVR" or "Start blank".
- Enter details: customer (the payee picker limited to `CUSTOMER`, with the Add Party form defaulting to Customer), amount, purpose (skippable), then review. "Prepare draft" saves `SaveAiAssistantTransactionPrefill(code, { partyName, partyCode, amount, purpose })` and opens `/add?assistant=1&assistantRequest=`. The form applies it through `useCashProcessAssistantPrefill` and `applyReceiptTransactionPrefill`: the customer goes on the header and every line, the purpose on the remarks and the first line's particulars, the amount on the first line's gross receipt.
- Update a Draft PVR: the picker lists Draft PVRs (`fetchProvisionalReceipts({ status: "Draft" })`, the only status the backend lets the user edit). Customer, amount and purpose each offer "Keep current". The prefill carries `recordId` and opens `/edit/<id>?assistant=1&assistantRequest=`. `useProvisionalReceiptActionForm` applies it after the record loads, only when `recordId` matches and the record is still Draft (`applyProvisionalReceiptAssistantEditPrefill`). The amount changes only when the receipt has one line; otherwise a toast says it was not changed. The user saves the form.

## Request for Payment chain: RFP → CV/DV

**Request for Payment (RFP)**

- The menu item is "Request for Payment". It starts at the Requestor; there is no source step.
- Steps:
  1. Requestor: the DV payee picker, all active parties, including the Add Party form.
  2. Payment Method: optional. Any active Payment Method is listed, Cash included, because the method decides the voucher (Cash → CV, any other → DV). "Skip – no Payment Method" leaves it blank.
  3. Project and Responsibility Center: the shared steps.
  4. Detail lines: the DV lines form (Disbursement Type, Particulars, Gross Amount), with "Open RFP". For an RFP its Disbursement Type list is the RFP detail table's lookup (`fetchDisbursementTypeLookupOptions`), not the DV list, and each line keeps the picked type's id.
- Open RFP saves `AiAssistantRequestForPaymentPrefill`. `useRequestForPaymentActionPage` applies it once in add mode (`?assistant=1`), after the party and Responsibility Center lookups load.
  - It selects the Requestor through `selectRequestor`, so the party's header defaults (Payment Method, Bank, Terms, Responsibility Center) apply as on a manual pick. The signed-in user's default Requestor is not applied.
  - `applyRequestForPaymentAssistantPrefill` then sets the chosen Payment Method (bank fields cleared), the Project, the Responsibility Center and the lines.
  - Each line saves the Disbursement Type id picked in the chat, so the backend never has to match a DV-only type by name. The backend calculates VAT and EWT on save.
  - The Add-page draft is off for the handoff (`useModuleDraft` `enabled: false`, as for Copy From): a stored draft is not restored over the chat's values, and the user's own draft is kept for a later plain Add. The CA form does the same on `?assistant=1`.
- The chat tells the user to save and submit the request; once it is approved, the CV or DV source step can pay it.

**Payment: CV or DV from a Request for Payment (process assist)**

- The DV and CV source steps offer "Copy from Request for Payment" (`__choose_rfp__`).
- The picker lists `fetchRequestForPaymentVoucherCandidates` with the CV or DV voucher type: approved requests with an available amount, as the form's Copy From. The backend applies the voucher-type rule (Payment Method classification and Allow Partial Payments).
- Choosing one opens the voucher with `?sourceRfpId=&sourceRfpNo=` (`createRequestForPaymentVoucherQuery`), the same hand-off as the RFP's process tracker. The voucher form's existing auto-copy fills it.

## Cash Advance Settings and Cash Advance Process (decision 2026-12-07)

- **Cash Advance Settings** is a text intent only (`parseCashAdvanceSettingsIntent`, e.g. "cash advance settings", "CA liquidation settings"). It is never a menu choice. Only users with `CA_SETTINGS:update` or Admin/Super Admin get an answer; others get "You do not have permission to view Cash Advance Settings." with no data fetched. The reply comes from `fetchCashAdvanceSettingsLayers(activeBranchId)` through `describeCashAdvanceSettings` (`products/books/data/cash-disbursement/cash-advance/CashAdvanceAssistantSettingsData.ts`). It is read-only, shows each value's source (system default, company or branch), and links to the tab (`/settings?tab=<Tab>&branchUnitId=`).
- **Cash Advance Process** is a menu choice ("Cash Advance Process (Request / Approve / Release / Liquidate / Settle / Close)") and a text intent ("cash advance process", "how does CA work"). `describeCashAdvanceProcess` (`CashAdvanceAssistantProcessData.ts`) explains each step from the effective `fetchModuleSettings(activeBranchId).cashAdvance`. Its choices are permission-filtered.
- Both are direct replies, not guided flows. A choice with `href` opens that page.

## Cash Advance Settlement: Exact, Return Fund, Reimbursement

- The menu item is "Cash Advance Settlement (Exact / Return Fund / Reimbursement)". It lists posted (open) Cash Advances (`fetchCashAdvanceList` with `status: "POSTED"`).
- Choosing one reads the server settlement summary (`fetchCashAdvanceSettlement`, always fresh) and `describeCashAdvanceSettlement` (`CashAdvanceAssistantSettlementData.ts`) explains where it stands and offers the next step. It uses `getCashAdvanceSettlementActionState`, the same rules and links as the Cash Advance page:
  - Not released: release through a CV or DV (`?sourceCaNo=`), per the CV/DV create permissions.
  - Release pending, or a posted DV with checks not released: says what to finish first.
  - Released, not liquidated: "Liquidate CV/DV <no>" for each posted release, opening the JV with `sourceVoucherKind`, `sourceVoucherId` and `sourceVoucherNo`. A pending liquidation JV is named instead, with a link.
  - **Exact**: nothing to return or reimburse. It says whether the CA is ready to close (Auto Close, or Close on the Cash Advance page). The chat does not close it.
  - **For Refund (Return Fund)**: the amount to return and one choice per allowed receipt (OR/CR/AR per Cash Advance Settings and permissions), opening it with `sourceCaNo` and `settlement=refund`.
  - **For Reimbursement**: the amount owed and CV/DV choices (per the reimbursement permissions), opening it with `sourceCaNo`, `sourceJvId` (the summary's `reimbursementJournalId`) and `settlement=reimbursement`.
  - A return or reimbursement already in progress, and the summary's warnings, are shown instead of a duplicate action.
  - Every answer also offers "Open <CA no>" and "Choose another Cash Advance".
- The DV/CV "Copy from JV (CA reimbursement)" and the receipts' "Copy from JV (CA return)" source steps remain for starting from the voucher or receipt side.

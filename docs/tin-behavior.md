# TIN input, validation, and API behavior

This document describes the TIN behavior implemented across onboarding, workspace companies and branches, and Books Party Management. It covers the user interface, validation boundaries, API contract, storage, and related Party tax defaults. It describes the current code; it does not establish that a TIN is registered with the Bureau of Internal Revenue (BIR).

## 1. Accepted formats

The current form has one TIN string field. It does not have a separate branch code field. The first nine digits are the base TIN; an optional five-digit suffix is the branch code.

| Form | Digits | Display example | Complete value |
| --- | ---: | --- | --- |
| Base TIN | 9 | `123-456-789` | Yes |
| TIN with branch code | 14 | `123-456-789-00000` | Yes |
| Partial base or branch code | 1–8 or 10–13 | `123-456-78`, `123-456-789-000` | No |
| Former three-digit branch suffix | 12 | `123-456-789-000` | No |

Leading zeros are significant. A TIN is kept as a **string** throughout form state, DTOs, and persistence. Never convert it to a number. The separator is a hyphen (`-`), with no spaces in the stored form value.

Examples:

```text
123456789          → 123-456-789
12345678900000     → 123-456-789-00000
123-456-789-00000 → 123-456-789-00000
00012345600001     → 000-123-456-00001
```

Format validation checks the shape and length only. It does **not** check a BIR registry, ownership, issuance, or a checksum. An example such as `123-456-789` demonstrates formatting, not a real or verified TIN.

## 2. Input behavior

[`FormatTinNumber`](../packages/src/shared/data/tax/TaxData.ts) removes every non-digit character, keeps at most 14 digits, and inserts hyphens after digits 3, 6, and 9. This supports pasting either formatted or unformatted values. It also means pasted letters are discarded rather than retained as an invalid value. The formatter returns the partial formatted value while the user is typing; validation decides whether that value is complete.

The main Party, onboarding, workspace company, and branch inputs use [`useTinInput`](../packages/src/shared/hooks/useTinInput.ts). The hook:

1. Formats each change and passes the **formatted string** to the form's update callback.
2. Keeps the caret near the edited digit instead of always moving it to the end.
3. When a user deletes only a hyphen, deletes the adjacent digit so Backspace or Delete does not get stuck on a separator.
4. Limits the normalized value to 14 digits, including during paste.

These inputs use `inputMode="numeric"` to request a numeric keyboard on supported devices and `maxLength={18}` for the longest displayed form. Neither HTML attribute replaces formatter or schema validation. Existing master subscriber inputs and some quick-add paths use `FormatTinNumber` directly; they get the same digit limit and grouping, while the caret behavior above applies only where `useTinInput` is wired in.

The branch code is part of the current single input. If a future form introduces a separate branch code field, keep the two fields separate and validate each at its own boundary rather than combining them merely for display.

## 3. Frontend validation and errors

[`TinValidation.ts`](../packages/src/shared/validations/TinValidation.ts) owns `TinPattern`, `TinInvalidMessage`, and `isValidTin`. `isValidTin` trims surrounding whitespace and accepts only a complete **formatted** value matching:

```regex
^\d{3}-\d{3}-\d{3}(?:-\d{5})?$
```

The shared invalid-format message is:

> Please enter a 9-digit TIN or a 14-digit TIN with a branch code.

| Form or flow | Required? | Frontend rule and feedback |
| --- | --- | --- |
| Onboarding company details | Yes | Zod requires a nonempty TIN, then applies `isValidTin`. An empty value shows `TIN is required.` |
| Workspace company create/edit | Yes | Zod uses the same required and format rules. |
| Books Party Management | No | An empty value is allowed. A nonempty value must pass `isValidTin`. The Tax Information tab shows a format error after the field is touched or after form validation supplies an error. |
| Books branch management, nonsatellite branch | Yes | A missing TIN shows `TIN is required for a branch.`; a nonempty malformed TIN shows the shared format message. A satellite branch uses a linked main branch instead of its own editable TIN in this form. |
| Master subscriber branch form | Yes | Zod requires a value and applies `isValidTin`; its empty-field message is `Required.` |
| Party import preview | No | Imported TIN text is formatted first. A nonempty incomplete or malformed result receives the shared format error in the TIN cell. |

The relevant form validators are [`OnboardingValidation.ts`](../packages/src/platform/validations/onboarding/OnboardingValidation.ts), [`WorkspaceCompanyValidation.ts`](../packages/src/platform/validations/workspace/companies/WorkspaceCompanyValidation.ts), [`PartyManagementValidation.ts`](../packages/src/products/books/validations/party-management/PartyManagementValidation.ts), [`BranchManagementValidation.ts`](../packages/src/products/books/validations/system-administration/branch-management/BranchManagementValidation.ts), and [`MasterSubscriberManagementValidation.ts`](../packages/src/platform/validations/master/subscriber-management/MasterSubscriberManagementValidation.ts).

## 4. API validation and storage

The backend shares [`TinPattern` and `TinInvalidMessage`](../../gr8bookslite-backend/src/common/constants/tin.constant.ts) across the affected DTOs. The API accepts four complete representations:

```text
123456789
123-456-789
12345678900000
123-456-789-00000
```

Accepting the two unformatted representations preserves the existing API contract for callers that send digits only. The frontend formats values before submission. The backend rejects partial branch codes, old 12-digit values, mixed separators, embedded spaces, and values with letters. It does not silently strip characters or add hyphens in DTO validation.

| Backend DTO | TIN presence |
| --- | --- |
| [`SaveOnboardingCompanyDetailsDto`](../../gr8bookslite-backend/src/core/onboarding/dto/save-onboarding-company-details.dto.ts) | Required |
| [`CreateWorkspaceCompanyDto`](../../gr8bookslite-backend/src/core/workspace/companies/dto/create-workspace-company.dto.ts) | Required |
| [`UpdateWorkspaceCompanyDto`](../../gr8bookslite-backend/src/core/workspace/companies/dto/update-workspace-company.dto.ts) | Optional when the field is omitted |
| [`CreateCompanyUnitDto`](../../gr8bookslite-backend/src/core/workspace/companies/dto/create-company-unit.dto.ts) and [`UpdateCompanyUnitDto`](../../gr8bookslite-backend/src/core/workspace/companies/dto/update-company-unit.dto.ts) | Optional at the API boundary; the branch UI imposes its own required rule for a nonsatellite branch |
| [`CreatePartyDto`](../../gr8bookslite-backend/src/books/maintenance/party-maintenance/dto/create-party.dto.ts) | Optional; the frontend sends `null` for an empty Party TIN |

The service layer stores TIN text as supplied after its existing trim/optional normalization; it does not check BIR registration or force an API caller's unformatted value into display format. When legacy records are loaded for editing, the frontend form mappers format the value for display. Party TIN is stored in the Books Party model as a nullable string (`VarChar(20)`), and no TIN schema migration is part of this behavior.

For Party API payloads, [`normalizeOptionalText`](../packages/src/products/books/services/party-management/PartyManagementApi.ts) turns an empty TIN into `null`. Do the same for a new client of this optional field: `@IsOptional()` permits an omitted or null value, while an empty string sent to `@Matches` is still malformed. Company and branch APIs should continue to send strings, not numbers.

## 5. Party Tax Information and EWT treatment

TIN and EWT treatment are separate fields in the Party Tax Information tab. The **Default EWT Treatment** dropdown is shown only when the Party has the Vendor type. The visible options are **Inclusive** and **Gross Up**. The existing API and database value for Gross Up remains `Top Up`; this is a display label mapping, not a renamed contract. A cleared dropdown displays blank and sends `None`, which means no selected EWT treatment.

Selecting Vendor on a new Party defaults treatment to `Inclusive`. The Party drawer, full action page, quick-add dialog, Party import, and backend create service apply that default when appropriate. An existing Vendor whose saved treatment is `None` remains blank when opened for editing; a user who clears the dropdown while Vendor stays selected also keeps `None`. Removing Vendor sets treatment to `None`; adding Vendor again applies `Inclusive`. On API creation, an omitted treatment defaults to `Inclusive` for Vendors and `None` for other Party types. An explicitly supplied `None` remains `None`. On update, an omitted treatment keeps the saved value.

The Party model still has a database default of `None`; the Vendor-specific default is applied by form and service logic rather than a database migration. TIN formatting or validation does not select an EWT treatment or tax code.

## 6. Existing values and migration behavior

The former three-digit branch suffix (`XXX-XXX-XXX-XXX`, 12 digits total) is **not** one of the accepted formats. Existing 12-digit values are not automatically padded with zeros: the formatter displays their twelve digits in the new grouping, leaving an incomplete five-digit suffix, and form validation requires a correction before resubmission. Do not guess a missing branch code or rewrite stored TIN values in bulk without a source of truth.

Raw 9-digit or 14-digit values already stored by older API clients are formatted when loaded into the edited Party, company, onboarding draft, or branch forms. API responses may still reflect the stored representation because the backend does not perform a display-only conversion. UI components should format at the form boundary when they need the canonical display.

The master subscriber sample data may contain old three-digit branch examples. Those are demonstration records, not proof that the old suffix is valid for new submissions.

## 7. Guidance for new TIN fields

1. Keep the field typed as `string` from input through API payload and database mapping.
2. Reuse `FormatTinNumber` for display formatting and `useTinInput` for editable React inputs that need caret and separator deletion behavior.
3. Use `isValidTin` in the owning form's validation schema. Decide explicitly whether the field is required; do not make optional Party TIN required by reusing a company schema.
4. Use the backend `TinPattern` and `TinInvalidMessage` in a new DTO. Keep the API's digits-only compatibility unless a coordinated contract change is approved.
5. Store an empty optional Party TIN as `null` or omit it in the API payload. Do not send a numeric value or silently invent a branch code.
6. Keep TIN format validation separate from tax treatment, tax-code selection, and any future registration verification.

## 8. Verification scenarios

| Action | Expected result |
| --- | --- |
| Type `123456789` | Input shows `123-456-789`; format validation passes. |
| Type or paste `12345678900000` | Input shows `123-456-789-00000`; format validation passes. |
| Paste `123-456-789-00000` | Input remains in that format. |
| Type `00012345600001` | Input shows `000-123-456-00001`; zeros remain. |
| Paste more than 14 digits | Input keeps only the first 14 digits. |
| Enter a partial base TIN or a one-to-four-digit branch suffix | Format validation fails with the shared message. |
| Enter the former 12-digit TIN | Format validation fails; no automatic branch-code padding occurs. |
| Delete a hyphen in a `useTinInput` field | An adjacent digit is removed and the caret stays near the edit. |
| Leave Party TIN blank | Party form accepts it; API payload contains `null`. |
| Leave required onboarding or company TIN blank | Form shows its required-field error. |
| Submit a digits-only 9- or 14-digit TIN directly to an affected API | DTO accepts it as a string; service does not claim registration verification. |
| Submit a malformed or incomplete TIN directly to an affected API | DTO rejects it with the TIN format message. |
| Add a Vendor, then clear Default EWT Treatment | It begins as Inclusive, then displays blank and sends `None`. |

These are behavior checks, not evidence that a submitted TIN belongs to a real taxpayer. Browser-level interaction and API integration should be checked in the target environment when changing the input hook, DTO pattern, or any TIN form mapper.

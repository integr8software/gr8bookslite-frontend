# Parties Modification Plan

## Scope

Modify Parties to support members, honorifics, VAT Tax Maintenance, reusable drawer-based add flows, and easier address entry across Home, Billing, and Delivery addresses.

Latest update:

- Party import treats empty cells and standalone `NULL` column values as blank. Zero-only TINs and values with fewer than seven digits become blank. Preview validation formats Philippine mobile numbers and 9, 12 or 14 digit TINs, pads short or zero-prefixed branch codes with or without separators such as `0081544120000` to `008-154-412-000`, accepts exact integer spreadsheet values with thousands separators or trailing zero decimals, and retains malformed numbers as validation errors. Manually edited TIN cells normalize when the editor loses focus so leading zeros can be typed.
- The Parties import preview highlights page numbers with invalid rows and lists every error page for direct navigation. Filtered previews recalculate the page counts.
- Party import resolves ATC values against active tax maintenance records, accepting existing official codes, shortened codes, aliases and unique descriptions or shortened descriptions. Unknown and ambiguous values become blank. Description matches use the party classification. Rows with ATC data cannot validate before the catalog is available.
- `Employee` and `Member` both support Gender, Civil Status, and Nationality.
- `Member` has a Member Registration Date.
- Member Registration Date defaults to the current date when the party type includes `Member`.
- Member Registration Date must be saved as `NULL` when the party is not a `Member`.

## Current References

- Frontend route: `gr8bookslite-frontend/app/books/maintenance/parties/`
- Party UI: `gr8bookslite-frontend/packages/src/products/books/ui/maintenance/parties/`
- Party constants/types/data:
  - `gr8bookslite-frontend/packages/src/products/books/constants/maintenance/parties/PartiesConstants.ts`
  - `gr8bookslite-frontend/packages/src/products/books/types/maintenance/parties/PartiesTypes.ts`
  - `gr8bookslite-frontend/packages/src/products/books/data/maintenance/parties/PartiesData.ts`
- Backend party module: `gr8bookslite-backend/src/modules/parties/`
- Prisma schema: `gr8bookslite-backend/prisma/schema.prisma`
- Module/subscription catalog seeds:
  - `gr8bookslite-backend/prisma/seeds/moduleCatalog.ts`
  - `gr8bookslite-backend/prisma/seeds/moduleSystemCatalog.ts`
  - `gr8bookslite-backend/prisma/seeds/seedSubscriptionPlans.ts`
- COA default seed:
  - `gr8bookslite-backend/src/modules/financial-setup/chart-of-accounts/seed/chart-of-accounts.seed.ts`
  - `gr8bookslite-backend/src/modules/financial-setup/chart-of-accounts/seed/chart-of-accounts-defaults.seed.ts`
- Advanced dropdown: `gr8bookslite-frontend/packages/src/shared/ui/advanced-dropdown/`
- Drawer base: `gr8bookslite-frontend/packages/src/shared/ui/modules/dialogs/ModuleDrawer.tsx`
- Existing party drawer: `gr8bookslite-frontend/packages/src/products/books/ui/maintenance/parties/PartiesDrawer.tsx`
- Disbursement voucher add-from-input reference: `gr8bookslite-frontend/app/books/cash-disbursements/disbursement-voucher/`

## Requirements

### 1. Add Party Type: Member

Add `Member` as a party type alongside:

- `Vendor`
- `Customer`
- `Employee`
- `Member`

Member rules:

- Member has Home Address.
- Member supports Gender, Civil Status, and Nationality.
- Nationality defaults to `Filipino`.
- Member has Member Registration Date.
- Member Registration Date defaults to today's date when `Member` is selected.
- Member Registration Date is `NULL` when `Member` is removed or not selected.
- Member should be available for `Individual` parties.
- Confirm whether `Member` should be allowed for `Non-Individual`; default implementation should keep it individual-only unless business rules say otherwise.

Implementation notes:

- Add backend enum value in Prisma `PartyType`.
- Add DTO validation/mapping support.
- Update frontend `PartyType`, `ApiPartyType`, constants, mapping, import normalization, validation, filters, table display, and mock data.
- Update address role logic so `Member` behaves like `Employee` for Home Address:
  - `PartyAddressContainer.tsx`
  - `getPartyAddressRoles` in `PartiesData.ts`
  - backend `validateAddresses`.

### 2. Add Party Personal Fields

Add these fields for individual parties where the party type includes `Employee` or `Member`:

- `honorific`
- `gender`
- `civilStatus`
- `nationality`
- `memberRegistrationDate` for `Member` only

Defaults:

- `nationality`: `Filipino`
- `memberRegistrationDate`: today's date when party type includes `Member`; otherwise `NULL`

Honorific dropdown options from the provided screenshot:

- `Mr.` with description `Mister`
- `Mrs.` with description `Missus`
- `Ms.`
- `Miss`
- `Mx.` with description `Mix`
- `Sir`
- `Madam`
- `Ma'am`
- `Dr.` with description `Doctor`
- `Prof.` with description `Professor`
- `Engr.` with description `Engineer`
- `Atty.` with description `Attorney`
- `Capt.` with description `Captain`
- `Hon.` with description `Honorable`
- `Rev.` with description `Reverend`
- `Fr.` with description `Father`
- `Pastor`

Suggested Gender defaults/options:

- `Male`
- `Female`
- `Prefer not to say`

Suggested Civil Status defaults/options:

- `Single`
- `Married`
- `Widowed`
- `Separated`

Implementation notes:

- Persist fields on `Party`.
- Include fields in create/update/list/detail/import/export flows.
- Show Gender, Civil Status, and Nationality only for `Employee` and `Member`.
- Show Member Registration Date only for `Member`.
- `Honorific` should be an advanced dropdown, not a native select or free-text field.
- Store only the honorific label value, for example `Prof.`, not `Prof. (Professor)`.
- `Gender`, `Civil Status`, and `Nationality` can be plain selects/inputs unless a shared reference table already exists.

### 3. Tax Account Titles / COA Seed Check

The existing COA defaults already include the key account titles needed by Tax Maintenance:

- `Input VAT`
- `Deferred Input Tax`
- `Output VAT`
- `Deferred Output VAT`
- `VAT Payable`
- `Tax Credits`
- `Taxes Payable`
- `Income Tax Payable`
- `Other Taxes Payable`
- `BIR 2307 - Creditable Withholding Tax`
- `CWT - Withholding Tax Payable`
- `EWT - Withholding Tax Payable`
- `Final - Withholding Tax Payable`

Implementation note:

- Do not duplicate these account titles in the COA seed unless a missing title is discovered during implementation.
- Add system account group tags/mappings only if tax defaults need constrained dropdowns by role.
- If using account dropdowns, filter to active posting accounts and preselect the matching default account titles above.

### 6. Create Reusable Drawer For Add-From-Dropdown Flows

Create a reusable drawer wrapper for maintenance add flows because Parties and Disbursement Voucher use the input + add combination.

Recommended abstraction:

- Keep `ModuleDrawer` as the low-level shell.
- Create a higher-level reusable drawer component for form maintenance flows, for example:
  - `packages/src/products/books/ui/maintenance/shared/MaintenanceFormDrawer.tsx` already exists and should be evaluated first.
  - If insufficient, extend it rather than creating a duplicate pattern.

Reusable drawer should support:

- `title`
- `description`
- `isOpen`
- `isPending`
- `onClose`
- `onSubmit`
- `primaryActionLabel`
- `secondaryActionLabel`
- `maxWidthClassName`
- form content children

Use cases:

- Party add drawer from transaction dropdowns.
- Tax Maintenance add/edit/view drawer.
- Future add-from-dropdown maintenance values.

### 7. Disabled View Shows Full Address

When the party form is in disabled/view mode:

- Full Address must still be visible for Home, Billing, and Delivery addresses.
- If `AppAddressAutocomplete` hides or clears the visible text while disabled, render a read-only input/text display using the formatted full address.
- Full Address should combine address lines and location fields consistently.

Suggested display format:

`Unit/Building, Street/Subdivision, Barangay, City/Municipality, Province`

### 8. Easier Address Fill-Up For Home, Billing, Delivery

Home Address, Billing Address, and Delivery Address should all use the same easy fill-up behavior as the current Address section.

Required behavior:

- Each address section has `Full Address` autocomplete/search.
- Selecting a result fills:
  - Province
  - City/Municipality
  - Barangay
  - Street/Subdivision/Village
  - Unit/Block/Lot/Building
- Manual edits remain possible after autocomplete selection.
- Each section updates only its own address record.

Current status:

- `PartyAddressContainer.tsx` already renders `AppAddressAutocomplete` per visible section.
- Verify disabled/view display and address-id propagation for all roles after adding `Member`.

## Backend Checklist

- Add Prisma fields/enums/tables/migration:
  - `PartyType.MEMBER`
  - `Party.honorific`
  - `Party.gender`
  - `Party.civilStatus`
  - `Party.nationality`
  - `Party.memberRegistrationDate`
  - `TaxMaintenance` or equivalent VAT type table
- Update generated Prisma client.
- Update party DTOs, validation, service normalization, mapper, import handling, and tests.
- Normalize Gender, Civil Status, and Nationality for `Employee` and `Member`; clear them for other party types.
- Normalize Member Registration Date to today's date for `Member` when blank; clear it to `NULL` for non-Member parties.
- Create Tax Maintenance controller/service/module/DTOs.
- Seed default Tax Maintenance rows.
- Verify COA default account titles exist before assigning default account ids.

## Frontend Checklist

- Update party constants/types/data/mappers/API transforms.
- Add form fields for honorific, gender, civil status, nationality.
- Add Member Registration Date field shown only when party type includes `Member`.
- Show Gender, Civil Status, and Nationality for `Employee` and `Member`.
- Default Nationality to `Filipino` for `Employee` and `Member`.
- Default Member Registration Date to today's date when `Member` is selected; clear it when `Member` is removed.
- Add Member party type and home-address role behavior.
- Configure Honorific with advanced-dropdown label/description instead of parenthesized text.
- Ensure view mode shows Full Address for all visible address sections.
- Update import template, preview, validation, and export columns if the new fields are importable/exportable.

## Verification Checklist

- Add individual member with Home Address and default nationality `Filipino`.
- Add individual employee and verify Gender, Civil Status, and Nationality are available.
- Add member and verify Member Registration Date defaults to today's date.
- Remove Member from a party and verify Member Registration Date is saved as `NULL`.
- Add party with multiple types, including Customer + Member, and verify Home, Billing, and Delivery sections render correctly.
- View a disabled party record and verify Full Address is visible.
- Verify Honorific dropdown stores labels without parenthesized descriptions.
- Run frontend build/typecheck and backend tests after implementation.

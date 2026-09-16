# Advanced Dropdown Auto-fill and Add Permission Guide

This guide documents how a `<module>` should handle `AppAdvancedDropdown` lookup selection when the selected value automatically fills related fields, and how the dropdown Add button should respect permissions.

## Core Rule

An advanced dropdown lookup is display-driven, but the form usually stores both a readable display value and a stable code/id.

When an option is selected:

- the selected option `value` or `label` becomes the stored code/id;
- the selected option `name` becomes the stored display name;
- any read-only paired code/id display updates from the selected code/id;
- available related fields are filled automatically when the `<module>` explicitly owns that behavior.

The dropdown should not infer business fields by itself. The `<module>` field handler decides which form values should be updated.

The same rule applies after using a dropdown Add action. If the user creates a new lookup record from the dropdown flow, the created record should be selected and should fill the same available fields that a normal selection fills.

## Header Lookup Fields

A header lookup belongs to the transaction header. It represents the main selected record for the whole transaction.

Typical header behavior:

```ts
onChange={(code, name) => {
  page.updateField("<codeField>", code);
  page.updateField("<nameField>", name);
}}
```

Header fields commonly affected:

- code/id field;
- display-name field;
- read-only paired code/id display;
- other header-level defaults that the `<module>` explicitly owns.

Header lookup selection should not automatically overwrite row-level party, supplier, employee, item, account, or source fields unless the `<module>` has a clear requirement to do so.

## Data or Entry Row Lookup Fields

Data rows are different from the header. A row-level Party Name, Supplier, Employee, Item, Account, or similar lookup belongs only to that row.

Typical row behavior:

```ts
onChange={(value) => {
  const selectedOption = options.find(
    (option) =>
      option.value === value ||
      option.label === value ||
      option.name === value,
  );

  updateItem(row.id, {
    sourceCode: String(selectedOption?.label ?? selectedOption?.value ?? ""),
    sourceName: selectedOption?.name ?? String(value),
  });
}}
```

Row fields commonly affected:

- row-level code/id field;
- row-level display-name field;
- row-level defaults carried by the selected option;
- row-level calculated values when the defaults affect calculations.

Selecting a row-level lookup should not update the header lookup fields.

## Party Lookup Auto-fill Details

Party lookup options are richer than the visible Party Name and Party Code. A complete party option can carry defaults maintained in `party-management`, and a `<module>` may use those defaults to fill available fields after selection.

At minimum, selecting a Party option should fill:

- party code/id from `value`, `label`, `partyCode`, or `partyId`, depending on the consuming field;
- party display name from `name` or `partyName`;
- read-only party code displays from the selected code/id.

When the target `<module>` exposes matching fields, the selected Party option may also fill:

- default responsibility center: `defaultResponsibilityCenterId` and `defaultResponsibilityCenterName`;
- default payment type: `defaultPaymentTypeId` and `defaultPaymentTypeName`;
- default bank details: `defaultBank` and `defaultBankAccountNo`;
- contact details: `contactPerson`, `contactNo`, and `email`;
- tax identity: `tin`;
- cash advance context: `cashAdvanceLimit` and `cashAdvanceBalance`;
- accounting defaults from direct ids or `accountingAccounts`.

Party type matters. Only apply defaults that make sense for the selected party and current transaction:

- Vendor defaults can fill purchase-side accounts, purchase VAT, and purchase withholding fields.
- Customer defaults can fill sales-side accounts, sales VAT, and sales withholding fields.
- Employee defaults can fill employee advance/payable accounts and cash-advance fields.
- Member defaults should only fill fields the consuming `<module>` explicitly supports.

Purchase-side Party defaults commonly include:

- `defaultPayableAccount`
- `vendorAdvanceAccount`
- `purchaseType`
- `defaultPurchaseInputVatTaxSourceKey` for Input VAT or VAT Type defaults
- `defaultPurchaseEwtTaxSourceKey` for Expanded Withholding Tax or ATC defaults
- `defaultPurchaseFwtTaxSourceKey` for Final Withholding Tax defaults
- `defaultPurchaseWvatTaxSourceKey` for VAT Withholding defaults

Sales-side Party defaults commonly include:

- `defaultReceivableAccount`
- `customerAdvanceAccount`
- `defaultSalesOutputVatTaxSourceKey` for Output VAT or VAT Type defaults
- `defaultSalesCwtTaxSourceKey` for Creditable Withholding Tax or ATC defaults
- `defaultSalesWvatTaxSourceKey` for VAT Withholding defaults

Employee-side Party defaults commonly include:

- `employeeAdvanceAccount`
- `employeePayableAccount`
- `cashAdvanceLimit`
- `cashAdvanceBalance`

Party Management itself stores these defaults through advanced dropdowns:

- Default Responsibility Center stores both `defaultResponsibilityCenterId` and `defaultResponsibilityCenterName`.
- Default Payment Type stores both `defaultPaymentTypeId` and `defaultPaymentTypeName`.
- Tax default dropdowns store tax source keys, including purchase Input VAT, purchase EWT/ATC, purchase FWT, purchase WVAT, sales Output VAT, sales CWT/ATC, and sales WVAT.
- Account dropdowns store the selected account id for default receivable, payable, advance, and employee accounts.

Downstream `<module>` code should not blindly copy every Party metadata field. It should map only the fields available on that header or row. For example, a purchase transaction row may use vendor VAT and EWT/ATC defaults, while a sales transaction should use sales VAT and CWT/ATC defaults.

If a selected Party fills VAT Type, ATC, EWT, or account fields that affect amounts, recalculate the row or header totals immediately after applying those defaults.

## Header and Data Are Different

Keep the boundary explicit:

- Header lookup fields identify the main transaction-level record.
- Data or entry row lookup fields identify the record/source for a specific line.
- Header selection updates header fields.
- Row selection updates only that row.
- Generated accounting or summary rows may display copied or derived party values, but those generated rows should follow the `<module>` generation rules rather than directly mutating the header or source rows.

This avoids accidental behavior where selecting a header lookup unexpectedly changes row data, or selecting a row lookup unexpectedly changes the transaction header.

## Add Button Permission Checking

`AppAdvancedDropdown` only shows the Add button when the caller provides `addAction`. Permission checking belongs to the `<module>` or feature that renders the dropdown.

Recommended rule:

```tsx
<AppAdvancedDropdown
  addAction={
    !isReadonly && canCreateLookupRecord
      ? { label: "Add <feature>", onClick: openCreateDialog }
      : undefined
  }
  // other props
/>
```

Show the Add button only when:

- the form is not read-only;
- the user has create permission for the target `<feature>` or maintenance record;
- the current workflow allows creating that lookup record from this screen.

Hide the Add button when:

- the user lacks create permission;
- the form is in view/read-only mode;
- the transaction state should not allow maintenance changes;
- the lookup source is not meant to be created from this dropdown.

Use `addAction.disabled` only for temporary UI states such as pending submission. Do not show a disabled Add button as the normal no-permission state unless the `<module>` intentionally wants to explain why creation is unavailable.

After a successful Add action, select the created record and run the same auto-fill logic used by normal dropdown selection.

## Copy From Exception

Copy From is different from normal dropdown selection and Add behavior.

Normal lookup behavior:

- selecting a dropdown option fills available related fields owned by the current header or row;
- adding a new lookup record through the dropdown follows the same fill rules after the new record is selected.

Copy From behavior:

- copies only the fields and rows defined by the `<module>` copy workflow;
- does not automatically hydrate every available related field just because the source record contains extra data;
- should preserve the boundary between copied source data and normal dropdown-derived defaults.

Use this exception to avoid surprising updates when Copy From is meant to copy only selected source details.

## Lookup Option Shape

Use the shared dropdown option shape consistently:

```ts
type AppAdvancedDropdownOption = {
  name: string;
  value: string;
  label?: string;
  description?: string;
  selectedDetails?: string;
  [key: string]: unknown;
};
```

Recommended mapping:

- `name`: display name shown to the user.
- `value`: stable code/id stored by the form.
- `label`: code shown as supporting text.
- `selectedDetails`: optional code or detail shown with the selected value.
- extra metadata: default tax codes, default accounts, contact details, or other lookup-owned values.

Do not make the shared dropdown understand `<module>`-specific fields. Normalize lookup records into this option shape before rendering.

## Preserving Existing Values

When editing or viewing an existing record, the current saved lookup value may not appear in the latest lookup response.

In that case, the `<module>` lookup hook should prepend a fallback option using the current form values:

```ts
if (values.<codeField> && !options.some((option) => option.value === values.<codeField> || option.label === values.<codeField>)) {
  options.unshift({
    name: values.<nameField> || values.<codeField>,
    label: values.<codeField>,
    value: values.<codeField>,
    description: "",
  });
}
```

This keeps historical records readable even when a lookup value is inactive, filtered out, or removed from the current lookup result.

## Automatic Fill Checklist

When implementing advanced dropdown selection in a `<module>`, verify:

- selecting an option fills the code/id field automatically;
- selecting an option fills the available related fields owned by that header or row;
- Party selection fills supported defaults such as responsibility center, VAT Type, ATC/withholding, accounts, payment type, or bank fields only when those fields exist in the current `<module>`;
- Party type is respected before applying vendor, customer, employee, or member defaults;
- the Add button is visible only when the user has permission to create the target `<feature>`;
- adding a new lookup record through the dropdown fills the same fields as selecting an existing option;
- the read-only code/id display matches the selected option;
- clearing the selection clears both name and code/id when the field is clearable;
- edit/view mode still displays saved values that are missing from the latest lookup;
- header selection does not mutate row data unless explicitly required;
- row selection does not mutate header data;
- Copy From copies only the fields and rows defined by the copy workflow;
- option metadata is preserved when row-level defaults or calculations depend on it.

## Common Mistakes

- Updating only the display-name field and forgetting the code/id field.
- Storing the display name as the stable identifier.
- Applying every Party metadata field even when the current `<module>` does not own those fields.
- Using vendor purchase defaults for a customer/sales flow, or sales defaults for a vendor/purchase flow.
- Filling VAT Type or ATC from Party defaults without recalculating dependent amounts.
- Making row-level selections overwrite the header.
- Making the header selection overwrite existing rows.
- Showing the Add button without checking create permission for the target `<feature>`.
- Putting permission checks inside the shared dropdown instead of the caller.
- Removing metadata from lookup options before row calculations can use it.
- Fixing display behavior in the shared dropdown instead of fixing the `<module>` option mapper.

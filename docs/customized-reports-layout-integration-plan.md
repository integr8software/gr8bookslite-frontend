# Customized Reports layout integration plan

Status: Planned

Use this plan for each `<Feature>` that supports a customized report. Replace `<Module>` with its report module code and `<Feature>` with its feature name.

## Goal

The `<Feature>` preview and generated PDF use the current saved layout for the active company, the transaction's branch, and `<Module>`. Both outputs use the same layout and transaction data.

## Existing contract

- The designer saves a layout with `PUT /system-administration/customized-reports/<Module>` and `{ branchUnitId, layout }`.
- Consumers fetch it with `GET /system-administration/customized-reports/<Module>?branchUnitId=<branchUnitId>` through `GetCustomizedReportLayout` in `app/src/products/accounting/services/system-administration/customized-reports/CustomizeReportApi.ts`.
- The backend identifies a layout by company, branch, and module code. The company comes from the authenticated user.

## Implementation

1. Register `<Module>` and its default layout in `app/src/products/accounting/data/system-administration/customized-reports/CustomizeReportData.ts`. Add it to the designer's backend module mapping so saving and reopening the designer use the API.
2. Give the `<Feature>` preview the transaction's `branchUnitId`. For a new, unsaved transaction, use the branch selected in the form. For an existing transaction, use the branch associated with that record.
3. When the preview opens, call `GetCustomizedReportLayout("<Module>", branchUnitId)`. Fetch again after the scope changes or when the preview reopens so it reflects a newly saved layout. Keep cached results separate by company, branch, and module if caching is used.
4. Validate the returned layout and apply the existing page, table, and margin defaults. Hold this one layout in preview state. Pass it to both the HTML preview and PDF renderer; neither renderer should select a layout from browser storage independently.
5. Map the `<Feature>` record or current form values to the layout's field and item bindings. Use the same mapped data for HTML and PDF. Current form values allow a preview before the transaction is saved.
6. If no layout has been saved for that scope (404), show the module default and label it as the default. If the fetch fails for another reason or the saved layout is invalid, show an error and prevent PDF generation. Clear the previous layout while switching company or branch.

Browser storage may hold an explicitly identified draft, but it must not override a saved backend layout or silently substitute a layout from another scope.

## Completion criteria

- Saving a layout in Customized Reports and reopening `<Feature>` preview shows that saved layout.
- HTML preview and generated PDF use the same layout and transaction values.
- Switching company or branch cannot display the previous scope's layout.
- A missing layout uses a clearly identified default; a failed fetch is visible to the user.

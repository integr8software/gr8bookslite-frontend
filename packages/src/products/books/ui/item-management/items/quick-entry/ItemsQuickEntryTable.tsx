import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ItemTypeOptions } from '@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants';
import { calculateItemSuggestedPrice } from '@gr8books/frontend/products/books/data/item-management/items/ItemQuickEntryData';
import type { useItemsQuickEntryPage } from '@gr8books/frontend/products/books/hooks/item-management/items/useItemsQuickEntryPage';
import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';
import type { ItemCategoryAccountEntry } from '@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes';
import { ModuleDataEntry, type ModuleDataEntryColumn } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry';
import { ModuleDataEntryDropdownCell } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell';
import { ModuleDataEntryInputCell, moduleDataEntryInputClassName } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell';
import { ModuleDataEntryReadonlyCell } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell';
import { ModuleTooltip } from '@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip';
import { MoneyNumberField } from '@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField';
import { formatAmount } from '@gr8books/frontend/shared/utils/currency.util';
import { parseMoneyNumberInput } from '@gr8books/frontend/shared/utils/money.util';

type QuickEntryPage = ReturnType<typeof useItemsQuickEntryPage>;

export function ItemsQuickEntryTable({ page, applyControls }: { page: QuickEntryPage; applyControls: ReactNode }) {
  const accountEntriesByCategoryId = new Map(
    page.categoryOptions.map((category) => [category.id, category.effectiveAccountEntries]),
  );
  const columns: ModuleDataEntryColumn<ItemQuickEntryRow>[] = [
    {
      id: 'code', header: 'Item Code', isRequired: true, stickyLeft: true, width: 140, widthClassName: 'min-w-35',
      renderCell: (row, index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={page.autoCode ? page.itemCodePreviews[index] ?? '' : row.code} readOnly={page.autoCode} placeholder={page.autoCode ? 'Generating code' : 'Item code'} title={page.autoCode ? 'Preview from Item transaction number setup. The final code is assigned when saved.' : undefined} onChange={(value) => page.updateRow(row.id, 'code', value)} />,
    },
    {
      id: 'name', header: 'Item Name', isRequired: true, stickyLeft: true, width: 170, widthClassName: 'min-w-42',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={row.name} onChange={(value) => page.updateRow(row.id, 'name', value)} />,
    },
    {
      id: 'itemType', header: 'Item Type', isRequired: true, width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.itemType} options={ItemTypeOptions.map((type) => ({ name: type, value: type }))} placeholder="Select type" onChange={(value) => page.updateRow(row.id, 'itemType', value as ItemQuickEntryRow['itemType'])} />,
    },
    {
      id: 'categoryId', header: 'Category', isRequired: true, width: 190, widthClassName: 'min-w-48',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.categoryId} options={page.categoryOptions.map((category) => ({ name: category.name, value: category.id }))} placeholder="Select category" onChange={(value) => page.updateRow(row.id, 'categoryId', value)} />,
    },
    {
      id: 'salesAccount', header: 'Sales Account', width: 260, widthClassName: 'min-w-65',
      renderCell: (row) => {
        const account = accountEntriesByCategoryId.get(row.categoryId)?.salesAccount;
        const value = row.categoryId ? formatCategoryAccount(account) : '';
        return <ModuleDataEntryReadonlyCell value={value} title={value} />;
      },
    },
    {
      id: 'inventoryAccount', header: 'Inventory Account', width: 260, widthClassName: 'min-w-65',
      renderCell: (row) => {
        const account = accountEntriesByCategoryId.get(row.categoryId)?.inventoryAccount;
        const value = row.categoryId ? formatCategoryAccount(account) : '';
        return <ModuleDataEntryReadonlyCell value={value} title={value} />;
      },
    },
    {
      id: 'unitOfMeasurementId', header: 'Unit of Measure', isRequired: true, width: 165, widthClassName: 'min-w-40',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.unitOfMeasurementId} options={page.uomOptions.map((unit) => ({ name: unit.name, value: unit.value }))} placeholder="Select unit of measure" onChange={(value) => page.updateRow(row.id, 'unitOfMeasurementId', value)} />,
    },
    {
      id: 'brand', header: 'Brand', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={row.brand} onChange={(value) => page.updateRow(row.id, 'brand', value)} />,
    },
    {
      id: 'cost', header: 'Standard Cost', isRequired: true, width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <QuickEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.cost} onChange={(value) => page.updateRow(row.id, 'cost', value)} />,
    },
    {
      id: 'wholesalePrice', header: 'Wholesale Price', isRequired: true, width: 160, widthClassName: 'min-w-40',
      renderCell: (row, _index, context) => <QuickEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.wholesalePrice} onChange={(value) => page.updateRow(row.id, 'wholesalePrice', value)} />,
    },
    {
      id: 'wholesaleQuantity', header: 'Wholesale QTY', isRequired: true, width: 150, widthClassName: 'min-w-38',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} type="number" align="right" value={row.wholesaleQuantity} onChange={(value) => page.updateRow(row.id, 'wholesaleQuantity', Number(value))} />,
    },
    {
      id: 'promoPrice', header: 'Promo Price', isRequired: true, width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <QuickEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.promoPrice} onChange={(value) => page.updateRow(row.id, 'promoPrice', value)} />,
    },
    {
      id: 'discount', header: 'Discount (%)', isRequired: true, width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} type="number" align="right" value={row.discount} onChange={(value) => page.updateRow(row.id, 'discount', Number(value))} />,
    },
    {
      id: 'suggestedPrice', header: 'Suggested Retail Price', width: 170, widthClassName: 'min-w-42',
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(calculateItemSuggestedPrice(row.cost, page.taxPercentages[row.taxTreatment] ?? 0))} />,
    },
    {
      id: 'taxTreatment', header: 'VAT Type', isRequired: true, width: 210, widthClassName: 'min-w-52',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.taxTreatment} options={page.taxOptions.map((tax) => ({ name: tax.label, value: tax.value }))} placeholder="Select VAT type" onChange={(value) => page.updateRow(row.id, 'taxTreatment', value)} />,
    },
    {
      id: 'remove', header: '', width: 54, widthClassName: 'min-w-14', preserveWidth: true,
      renderCell: (row, index) => <div className="flex h-8 items-center justify-center"><ModuleTooltip title="Remove row"><button type="button" aria-label={`Remove row ${index + 1}`} className="inline-flex h-7 w-7 items-center justify-center rounded text-coralpink hover:bg-coralpink/10" onClick={() => page.removeRow(row.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /></button></ModuleTooltip></div>,
    },
  ];

  const rowErrors = Object.entries(page.errors)
    .map(([rowId, message]) => `Row ${page.rows.findIndex((row) => row.id === rowId) + 1}: ${message}`)
    .join(' · ');

  return <ModuleDataEntry
    bordered
    isSquare
    hideAddButton
    hideFooter
    hideRowActionMenu
    isReadonly={false}
    columns={columns}
    emptyRowLabel="item row"
    error={rowErrors || undefined}
    rows={page.rows}
    title="Quick Entry Details"
    headerActions={applyControls}
    toolbarActions={[
      { id: 'add-one', label: 'Add Row', icon: Plus, disabled: page.rows.length >= 50, onSelect: () => page.addRows(1) },
      { id: 'add-five', label: 'Add 5 Rows', icon: Plus, disabled: page.rows.length >= 50, onSelect: () => page.addRows(5) },
    ]}
    onAddRows={page.addRows}
    onDuplicateRow={() => undefined}
    onInsertRow={page.insertRow}
    onMoveRow={() => undefined}
    onRemoveRow={page.removeRow}
  />;
}

function formatCategoryAccount(account: ItemCategoryAccountEntry | null | undefined) {
  return account ? `${account.accountTitle} (${account.accountCode})` : 'Not configured';
}

function QuickEntryMoneyCell({ id, name, value, onChange }: { id: string; name: string; value: number; onChange: (value: number) => void }) {
  return <>
    <label htmlFor={id} className="sr-only">{name}</label>
    <MoneyNumberField
      id={id}
      name={name}
      value={String(value)}
      showZero
      onValueChange={(formatted) => onChange(parseMoneyNumberInput(formatted))}
      className={`${moduleDataEntryInputClassName} text-right tabular-nums`}
    />
  </>;
}

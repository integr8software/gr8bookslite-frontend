import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ItemTypeOptions } from '@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants';
import { calculateItemSuggestedPrice } from '@gr8books/frontend/products/books/data/item-management/items/ItemQuickEntryData';
import type { useItemsQuickEntryPage } from '@gr8books/frontend/products/books/hooks/item-management/items/useItemsQuickEntryPage';
import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';
import { ModuleDataEntry, type ModuleDataEntryColumn } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry';
import { ModuleDataEntryDropdownCell } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell';
import { ModuleDataEntryInputCell } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell';
import { ModuleDataEntryReadonlyCell } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell';
import { ModuleTooltip } from '@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip';
import { formatCurrency } from '@gr8books/frontend/shared/utils/currency.util';

type QuickEntryPage = ReturnType<typeof useItemsQuickEntryPage>;

export function ItemsQuickEntryTable({ page, applyControls }: { page: QuickEntryPage; applyControls: ReactNode }) {
  const columns: ModuleDataEntryColumn<ItemQuickEntryRow>[] = [
    {
      id: 'code', header: 'Item Code *', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={page.autoCode ? page.itemCodePreviews[index] ?? '' : row.code} readOnly={page.autoCode} placeholder={page.autoCode ? 'Generating code' : 'Item code'} title={page.autoCode ? 'Preview from Item transaction number setup. The final code is assigned when saved.' : undefined} onChange={(value) => page.updateRow(row.id, 'code', value)} />,
    },
    {
      id: 'name', header: 'Item Name *', width: 170, widthClassName: 'min-w-42',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={row.name} onChange={(value) => page.updateRow(row.id, 'name', value)} />,
    },
    {
      id: 'itemType', header: 'Item Type *', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.itemType} options={ItemTypeOptions.map((type) => ({ name: type, value: type }))} placeholder="Select type" onChange={(value) => page.updateRow(row.id, 'itemType', value as ItemQuickEntryRow['itemType'])} />,
    },
    {
      id: 'categoryId', header: 'Category *', width: 190, widthClassName: 'min-w-48',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.categoryId} options={page.categoryOptions.map((category) => ({ name: category.name, value: category.id }))} placeholder="Select category" onChange={(value) => page.updateRow(row.id, 'categoryId', value)} />,
    },
    {
      id: 'unitOfMeasurementId', header: 'Unit *', width: 135, widthClassName: 'min-w-34',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.unitOfMeasurementId} options={page.uomOptions.map((unit) => ({ name: unit.name, value: unit.value }))} placeholder="Select unit" onChange={(value) => page.updateRow(row.id, 'unitOfMeasurementId', value)} />,
    },
    {
      id: 'brand', header: 'Brand', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={row.brand} onChange={(value) => page.updateRow(row.id, 'brand', value)} />,
    },
    {
      id: 'cost', header: 'Default Cost', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} type="number" align="right" value={row.cost} onChange={(value) => page.updateRow(row.id, 'cost', Number(value))} />,
    },
    {
      id: 'suggestedPrice', header: 'Suggested Written Price', width: 170, widthClassName: 'min-w-42',
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatCurrency(calculateItemSuggestedPrice(row.cost, page.taxPercentages[row.taxTreatment] ?? 0))} />,
    },
    {
      id: 'sellingPrice', header: 'Selling Price', width: 140, widthClassName: 'min-w-35',
      renderCell: (row, _index, context) => <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} type="number" align="right" value={row.sellingPrice} onChange={(value) => page.updateRow(row.id, 'sellingPrice', Number(value))} />,
    },
    {
      id: 'taxTreatment', header: 'Tax Classification', width: 210, widthClassName: 'min-w-52',
      renderCell: (row, _index, context) => <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.taxTreatment} options={page.taxOptions.map((tax) => ({ name: tax.label, value: tax.value }))} placeholder="Select tax" onChange={(value) => page.updateRow(row.id, 'taxTreatment', value)} />,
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

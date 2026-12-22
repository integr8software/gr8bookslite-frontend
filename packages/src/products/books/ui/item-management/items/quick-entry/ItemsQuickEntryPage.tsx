"use client";

import { ModuleImportDefaultAcceptedFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowLeft, Check, Download, Package, Save, Upload } from 'lucide-react';
import { ItemTypeOptions, ItemsHref } from '@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants';
import { useItemsQuickEntryPage } from '@gr8books/frontend/products/books/hooks/item-management/items/useItemsQuickEntryPage';
import { ItemsQuickEntryTable } from '@gr8books/frontend/products/books/ui/item-management/items/quick-entry/ItemsQuickEntryTable';
import { ModuleDataEntryToolbarButton } from '@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions';
import { AppAdvancedDropdown } from '@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown';
import { ModuleHeader, moduleHeaderActionClassNames } from '@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader';

type ApplyField = 'itemType' | 'categoryId' | 'unitOfMeasurementId' | 'taxTreatment';

export function ItemsQuickEntryPage() {
  const page = useItemsQuickEntryPage();
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [applyField, setApplyField] = useState<ApplyField | ''>('');
  const [applyValue, setApplyValue] = useState('');
  const applyOptions = !applyField
    ? []
    : applyField === 'itemType'
      ? ItemTypeOptions.map((value) => ({ value, label: value }))
      : applyField === 'categoryId'
        ? page.categoryOptions.map((category) => ({ value: category.id, label: category.name }))
        : applyField === 'unitOfMeasurementId'
          ? page.uomOptions.map((unit) => ({ value: unit.value, label: unit.name }))
          : page.taxOptions.map((tax) => ({ value: tax.value, label: tax.label }));

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Quick Entry"
        description="Add several items with basic information and pricing."
        eyebrow={<><Package className="h-3.5 w-3.5" aria-hidden="true" />Item management</>}
        actionsClassName="ml-auto mr-4 justify-end sm:mr-5"
        actions={<>
          <input
            ref={uploadInputRef}
            type="file"
            accept={ModuleImportDefaultAcceptedFileExtensions}
            className="sr-only"
            aria-label="Upload item rows"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void page.importFile(file);
              event.currentTarget.value = '';
            }}
          />
          <button type="button" disabled={page.isImporting} onClick={() => void page.downloadTemplate()} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}><Download className="h-4 w-4" aria-hidden="true" />Download Template</button>
          <button type="button" disabled={page.isImporting || page.isSaving} onClick={() => uploadInputRef.current?.click()} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}><Upload className="h-4 w-4" aria-hidden="true" />{page.isImporting ? 'Loading…' : 'Upload Items'}</button>
          <Link href={ItemsHref} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to Items</Link>
          <button type="button" disabled={page.isSaving || page.isImporting} onClick={page.saveAll} className={`${moduleHeaderActionClassNames.primary} whitespace-nowrap`}><Save className="h-4 w-4" aria-hidden="true" />{page.isSaving ? 'Saving…' : 'Save All Items'}</button>
        </>}
      />

      <ItemsQuickEntryTable
        page={page}
        applyControls={<div className="flex flex-wrap items-center justify-end gap-1.5 border-r border-darknavy/10 pr-2">
          <span id="quick-entry-apply-field-label" className="mr-1 whitespace-nowrap text-xs font-semibold text-darknavy/70">Apply to all</span>
          <AppAdvancedDropdown
            aria-labelledby="quick-entry-apply-field-label"
            className="w-40 [&_.app-advanced-dropdown-control]:!h-9 [&_.app-advanced-dropdown-control]:!min-h-9 [&_.app-advanced-dropdown-control]:!rounded-md [&_.app-advanced-dropdown-control]:!border-skyblue/20 [&_.app-advanced-dropdown-control]:!px-2.5"
            isClearable={false}
            isSearchable={false}
            options={[
              { name: 'Item Type', value: 'itemType' },
              { name: 'Category', value: 'categoryId' },
              { name: 'Unit of Measure', value: 'unitOfMeasurementId' },
              { name: 'VAT Type', value: 'taxTreatment' },
            ]}
            placeholder="Choose field"
            value={applyField}
            onChange={(value) => { setApplyField(String(value) as ApplyField); setApplyValue(''); }}
          />
          <span id="quick-entry-apply-value-label" className="sr-only">Value</span>
          <AppAdvancedDropdown
            key={applyField}
            aria-labelledby="quick-entry-apply-value-label"
            className="w-48 [&_.app-advanced-dropdown-control]:!h-9 [&_.app-advanced-dropdown-control]:!min-h-9 [&_.app-advanced-dropdown-control]:!rounded-md [&_.app-advanced-dropdown-control]:!border-skyblue/20 [&_.app-advanced-dropdown-control]:!px-2.5"
            disabled={!applyField}
            isClearable={false}
            options={applyOptions.map((option) => ({ name: option.label, value: option.value }))}
            placeholder="Select value"
            value={applyValue}
            onChange={(value) => setApplyValue(String(value))}
          />
          <ModuleDataEntryToolbarButton icon={Check} label="Apply" disabled={!applyField || !applyValue} onClick={() => { if (applyField) page.applyToAll(applyField, applyValue); }} />
        </div>}
      />
    </section>
  );
}

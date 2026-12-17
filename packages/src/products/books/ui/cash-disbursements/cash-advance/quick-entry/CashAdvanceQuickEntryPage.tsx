"use client";

import { ModuleImportDefaultAcceptedFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, Check, Download, ReceiptText, Save, Upload } from "lucide-react";
import { CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { CashAdvanceQuickEntryApplyFieldOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceImportConstants";
import { useCashAdvanceQuickEntryPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceQuickEntryPage";
import type { CashAdvanceQuickEntryApplyField } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";
import { CashAdvanceQuickEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/quick-entry/CashAdvanceQuickEntryTable";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

const compactDropdownClassName =
  "[&_.app-advanced-dropdown-control]:!h-9 [&_.app-advanced-dropdown-control]:!min-h-9 [&_.app-advanced-dropdown-control]:!rounded-md [&_.app-advanced-dropdown-control]:!border-skyblue/20 [&_.app-advanced-dropdown-control]:!px-2.5";

export function CashAdvanceQuickEntryPage() {
  const page = useCashAdvanceQuickEntryPage();
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [applyField, setApplyField] = useState<CashAdvanceQuickEntryApplyField>("cashAdvanceTypeId");
  const [applyValue, setApplyValue] = useState("");
  const isDateField = applyField === "documentDate" || applyField === "dateNeeded";
  const applyOptions = {
    cashAdvanceTypeId: page.lookups.cashAdvanceTypes,
    requestorCode: page.lookups.employees,
    documentDate: [],
    dateNeeded: [],
    responsibilityCenter: page.lookups.responsibilityCenters,
    projectName: page.lookups.projects,
    paymentMethod: page.lookups.paymentMethods,
    fromBankId: page.lookups.banks,
  }[applyField];

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Quick Entry"
        description="Create one draft Cash Advance per employee. Review and submit each draft afterwards."
        eyebrow={<><ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />Cash Advance</>}
        actionsClassName="ml-auto mr-4 justify-end sm:mr-5"
        actions={<>
          <input
            ref={uploadInputRef}
            type="file"
            accept={ModuleImportDefaultAcceptedFileExtensions}
            className="sr-only"
            aria-label="Upload Cash Advance rows"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void page.importFile(file);
              event.currentTarget.value = "";
            }}
          />
          <button type="button" disabled={page.isImporting || page.isLookupLoading} onClick={() => void page.downloadTemplate()} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}>
            <Download className="h-4 w-4" aria-hidden="true" />Download Template
          </button>
          <button type="button" disabled={page.isImporting || page.isSaving} onClick={() => uploadInputRef.current?.click()} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}>
            <Upload className="h-4 w-4" aria-hidden="true" />{page.isImporting ? "Loading…" : "Upload Entries"}
          </button>
          <Link href={CashAdvanceLink} className={`${moduleHeaderActionClassNames.secondary} whitespace-nowrap`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to Cash Advance
          </Link>
          <button type="button" disabled={page.isSaving || page.isImporting} onClick={() => void page.saveAll()} className={`${moduleHeaderActionClassNames.primary} whitespace-nowrap`}>
            <Save className="h-4 w-4" aria-hidden="true" />{page.isSaving ? "Saving…" : "Save All as Draft"}
          </button>
        </>}
      />

      <CashAdvanceQuickEntryTable
        page={page}
        applyControls={
          <div className="flex flex-wrap items-center justify-end gap-1.5 border-r border-darknavy/10 pr-2">
            <span id="ca-quick-entry-apply-field-label" className="mr-1 whitespace-nowrap text-xs font-semibold text-darknavy/70">Apply to all</span>
            <AppAdvancedDropdown
              aria-labelledby="ca-quick-entry-apply-field-label"
              className={`w-44 ${compactDropdownClassName}`}
              isClearable={false}
              isSearchable={false}
              options={CashAdvanceQuickEntryApplyFieldOptions}
              value={applyField}
              onChange={(value) => {
                setApplyField(String(value) as CashAdvanceQuickEntryApplyField);
                setApplyValue("");
              }}
            />
            <label htmlFor="ca-quick-entry-apply-value" className="sr-only">Value</label>
            {isDateField ? (
              <input
                id="ca-quick-entry-apply-value"
                type="date"
                value={applyValue}
                onChange={(event) => setApplyValue(event.target.value)}
                className="h-9 w-48 rounded-md border border-skyblue/20 px-2.5 text-sm text-darknavy"
              />
            ) : (
              <AppAdvancedDropdown
                key={applyField}
                id="ca-quick-entry-apply-value"
                className={`w-52 ${compactDropdownClassName}`}
                isClearable={false}
                options={applyOptions.map((option) => ({ name: option.name, value: option.value }))}
                placeholder="Select value"
                value={applyValue}
                onChange={(value) => setApplyValue(String(value ?? ""))}
              />
            )}
            <ModuleDataEntryToolbarButton icon={Check} label="Apply" disabled={!applyValue} onClick={() => page.applyToAll(applyField, applyValue)} />
          </div>
        }
      />
    </section>
  );
}

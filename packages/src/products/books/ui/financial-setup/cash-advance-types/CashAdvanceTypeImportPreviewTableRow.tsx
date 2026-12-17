"use client";

import {
  CashAdvanceTypeImportFieldOrder,
  CashAdvanceTypeImportDueDateBasisValues,
  CashAdvanceTypeImportStatusValues,
} from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-types/CashAdvanceTypeConstants";
import {
  formatCashAdvanceTypeImportDueDateBasis,
  formatCashAdvanceTypeImportStatus,
} from "@gr8books/frontend/products/books/data/financial-setup/cash-advance-types/CashAdvanceTypeImportData";
import type {
  CashAdvanceTypeImportColumnId,
  CashAdvanceTypeImportLookups,
  CashAdvanceTypeImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/cash-advance-types/CashAdvanceTypeTypes";
import { cashAdvanceTypeImportRowHasErrors } from "@gr8books/frontend/products/books/validations/financial-setup/cash-advance-types/CashAdvanceTypeImportValidation";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CashAdvanceTypeImportPreviewTableRow({
  row,
  isSelected,
  accountOptions,
  frozenLefts,
  termOptions,
  paymentMethodOptions,
  onUpdateCell,
  onPasteCell,
  onMoveRow,
  onToggleSelected,
}: {
  row: CashAdvanceTypeImportPreviewRow;
  isSelected: boolean;
  accountOptions: CashAdvanceTypeImportLookups["advanceAccounts"];
  frozenLefts: { code: number; name: number; description: number };
  termOptions: readonly string[];
  /** Disbursement Method names ("Cash", then Payment Types), with "" first for "no default". */
  paymentMethodOptions: readonly string[];
  onUpdateCell: (rowId: string, field: CashAdvanceTypeImportColumnId, value: string) => void;
  onPasteCell: (rowId: string, field: CashAdvanceTypeImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  const hasErrors = cashAdvanceTypeImportRowHasErrors(row);
  const rowBackground = isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : "bg-white";
  const cellProps = (field: CashAdvanceTypeImportColumnId) => ({
    value: row.values[field],
    errors: row.cellErrors[field],
    warnings: row.cellWarnings[field],
    onChange: (value: string) => onUpdateCell(row.id, field, value),
    onPaste: (text: string) => onPasteCell(row.id, field, text),
  });

  return (
    <>
      <tr className={isSelected || hasErrors ? rowBackground : undefined}>
        <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", rowBackground)}>
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={isSelected}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onToggleSelected(row.id, event.target.checked)}
              aria-label={`Select row ${row.rowNumber}`}
              className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
            />
          </div>
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
        <td className={joinClasses("sticky z-20 px-3 py-2 align-middle", rowBackground)} style={{ left: frozenLefts.code }}>
          <ModuleImportEditableCell {...cellProps("code")} />
        </td>
        <td className={joinClasses("sticky z-20 px-3 py-2 align-middle", rowBackground)} style={{ left: frozenLefts.name }}>
          <ModuleImportEditableCell {...cellProps("name")} />
        </td>
        <td className={joinClasses("sticky z-20 px-3 py-2 align-middle", rowBackground)} style={{ left: frozenLefts.description }}>
          <ModuleImportEditableCell {...cellProps("description")} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            {...cellProps("liquidationTerm")}
            options={termOptions}
            getOptionLabel={(option) => option || "Use Module Settings default"}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell {...cellProps("limit")} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            {...cellProps("dueDateBasis")}
            options={CashAdvanceTypeImportDueDateBasisValues}
            getOptionLabel={formatCashAdvanceTypeImportDueDateBasis}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            {...cellProps("defaultPaymentMethod")}
            options={paymentMethodOptions}
            getOptionLabel={(option) => option || "None"}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            {...cellProps("status")}
            options={CashAdvanceTypeImportStatusValues}
            getOptionLabel={formatCashAdvanceTypeImportStatus}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell {...cellProps("accountCode")} suggestions={accountOptions.map((account) => ({ value: account.code, label: `${account.code} — ${account.name}` }))} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell {...cellProps("accountTitle")} suggestions={accountOptions.map((account) => ({ value: account.name, label: `${account.name} — ${account.code}` }))} />
        </td>
      </tr>
      {row.rowErrors.length > 0 ? (
        <tr className={isSelected ? "bg-skyblue/10" : "bg-coralpink/[0.025]"}>
          <td />
          <td />
          <td colSpan={CashAdvanceTypeImportFieldOrder.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
            {row.rowErrors.join(" ")}
          </td>
        </tr>
      ) : null}
    </>
  );
}

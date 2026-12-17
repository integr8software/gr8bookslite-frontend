import { ModuleImportPreviewRowCells } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportPreviewRowCells";
import { ServicesImportFieldOrder } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { ServicesServiceTypeOptions } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { serviceImportRowHasErrors } from "@gr8books/frontend/products/books/data/financial-setup/services/ServicesData";
import type {
  ServicesImportColumnId,
  ServicesImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";

export function ServicesImportPreviewTableRow({
  fields,
  accountOptions,
  isSelected,
  onMoveRow,
  onPasteCell,
  onToggleSelected,
  onUpdateCell,
  row,
}: {
  fields: ServicesImportColumnId[];
  accountOptions: ModuleChartAccount[];
  isSelected: boolean;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
  onPasteCell: (rowId: string, field: ServicesImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onUpdateCell: (rowId: string, field: ServicesImportColumnId, value: string) => void;
  row: ServicesImportPreviewRow;
}) {
  const hasErrors = serviceImportRowHasErrors(row);
  const stickyCellBackground = isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : "bg-white";
  const values = row.service;
  const codeSuggestions = accountOptions.filter((account) => !values.accountCode || `${account.accountNumber} ${account.accountName}`.toLowerCase().includes(values.accountCode.toLowerCase())).slice(0, 30).map((account) => ({ value: account.accountNumber, label: account.accountName }));
  const titleSuggestions = accountOptions.filter((account) => !values.accountTitle || `${account.accountName} ${account.accountNumber}`.toLowerCase().includes(values.accountTitle.toLowerCase())).slice(0, 30).map((account) => ({ value: account.accountName, label: account.accountNumber }));
  return (
    <>
      <tr className={isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : undefined}>
        <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", stickyCellBackground)}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(event) => onToggleSelected(row.id, event.target.checked)}
            aria-label={`Select row ${row.rowNumber}`}
            className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
          />
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
        <ModuleImportPreviewRowCells defaultFieldOrder={ServicesImportFieldOrder} fieldOrder={fields} backgroundClassName={stickyCellBackground}>
        <td className={joinClasses("module-import-first-data-column sticky z-10 px-3 py-2 align-middle", stickyCellBackground)}>
          <ModuleImportEditableCell
            value={row.service.serviceName}
            errors={row.cellErrors.serviceName}
            onChange={(value) => onUpdateCell(row.id, "serviceName", value)}
            onPaste={(text) => onPasteCell(row.id, "serviceName", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            value={row.service.serviceType}
            errors={row.cellErrors.serviceType}
            options={ServicesServiceTypeOptions}
            onChange={(value) => onUpdateCell(row.id, "serviceType", value)}
            onPaste={(text) => onPasteCell(row.id, "serviceType", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell
            value={row.service.description}
            errors={row.cellErrors.description}
            onChange={(value) => onUpdateCell(row.id, "description", value)}
            onPaste={(text) => onPasteCell(row.id, "description", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell value={values.accountCode} errors={row.cellErrors.accountCode} suggestions={codeSuggestions} onChange={(value) => onUpdateCell(row.id, "accountCode", value)} onPaste={(text) => onPasteCell(row.id, "accountCode", text)} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell value={values.accountTitle} errors={row.cellErrors.accountTitle} suggestions={titleSuggestions} onChange={(value) => onUpdateCell(row.id, "accountTitle", value)} onPaste={(text) => onPasteCell(row.id, "accountTitle", text)} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect value={row.service.status} errors={row.cellErrors.status} options={["Active", "Inactive"]} onChange={(value) => onUpdateCell(row.id, "status", value)} onPaste={(text) => onPasteCell(row.id, "status", text)} />
        </td>
        </ModuleImportPreviewRowCells>
      </tr>
      {row.rowErrors.length > 0 ? (
        <tr className={isSelected ? "bg-skyblue/10" : "bg-coralpink/[0.025]"}>
          <td />
          <td />
          <td colSpan={fields.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
            {row.rowErrors.join(" ")}
          </td>
        </tr>
      ) : null}
    </>
  );
}

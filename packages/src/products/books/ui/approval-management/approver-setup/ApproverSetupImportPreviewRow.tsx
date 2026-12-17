"use client";

import { ApproverAssignmentTypeOptions, ApproverConditionOptions, ApproverCoverageStatusOptions, ApproverLevelOptions } from "@gr8books/frontend/products/books/constants/system-administration/user-management/approver-setup/ApproverSetupConstants";
import type { ApproverSetupImportField } from "@gr8books/frontend/products/books/constants/approval-management/ApproverSetupImportConstants";
import type { ValidatedApproverSetupImportRow } from "@gr8books/frontend/products/books/validations/system-administration/approval-management/ApproverSetupImportValidation";
import { ModuleImportEditableCell, ModuleImportEditableSelect, ModuleImportRowNumberCell } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ApproverSetupImportPreviewRow({ row, fields, selected, onUpdate, onPasteCell, onToggle, onMoveRow }: {
  row: ValidatedApproverSetupImportRow;
  fields: readonly ApproverSetupImportField[];
  selected: boolean;
  onUpdate: (rowId: string, field: ApproverSetupImportField, value: string) => void;
  onPasteCell: (rowId: string, field: ApproverSetupImportField, text: string) => void;
  onToggle: (rowId: string, selected: boolean) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  const background = selected ? "bg-skyblue/10" : row.error ? "bg-coralpink/[0.025]" : "bg-white";
  return <>
    <tr className={background}>
      <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", background)}>
        <input type="checkbox" checked={selected} onChange={(event) => onToggle(row.id, event.target.checked)} aria-label={`Select row ${row.rowNumber}`} className="h-4 w-4 rounded border-darknavy/20 text-skyblue" />
      </td>
      <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
      {fields.map((field, index) => <td key={field} className={joinClasses("px-3 py-2 align-middle", index === 0 && "module-import-first-data-column sticky z-10", index === 0 && background)}>
        {field === "condition" || field === "type" || field === "status" || field === "level"
          ? <ModuleImportEditableSelect
            value={row.values[field]}
            options={field === "condition" ? ["", ...ApproverConditionOptions] : field === "type" ? ["", ...ApproverAssignmentTypeOptions] : field === "status" ? ["", ...ApproverCoverageStatusOptions] : ["", ...ApproverLevelOptions]}
            getOptionLabel={(option) => option || "Select…"}
            onChange={(value) => onUpdate(row.id, field, value)}
            onPaste={(text) => onPasteCell(row.id, field, text)}
          />
          : <ModuleImportEditableCell value={row.values[field]} onChange={(value) => onUpdate(row.id, field, value)} onPaste={(text) => onPasteCell(row.id, field, text)} />}
      </td>)}
      <td className="px-3 py-2 text-xs font-medium">
        <span className={row.error ? "text-coralpink" : "text-emerald-700"}>{row.error || `Matched ${row.matchedModule?.name ?? "module"}; ${row.matchedUsers.map((user) => user.name).join(", ")}`}</span>
        {row.suggestedUsers.length > 0 && <div className="mt-1 flex flex-wrap gap-1" aria-label="Suggested user emails">
          {row.suggestedUsers.map((user) => <button key={user.id} type="button" className="rounded border border-skyblue/40 px-1.5 py-0.5 text-skyblue hover:bg-skyblue/10" onClick={() => {
            const names = row.values.approvers.split(/[;|,\n]+/);
            const unmatchedIndex = names.findIndex((name) => name.trim() === row.unmatchedApprover);
            if (unmatchedIndex >= 0) { names[unmatchedIndex] = user.email; onUpdate(row.id, "approvers", names.join("; ")); }
          }}>{user.email}</button>)}
        </div>}
      </td>
    </tr>
  </>;
}

import Link from "next/link";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashReplenishmentAccountingEntryColumnsParams,
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentDetailEntryColumnsParams,
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { AtcTreatmentOptions } from "@gr8books/frontend/shared/data/tax/TaxData";

export function createPettyCashReplenishmentLineColumns({
  columnLabels,
  columnWidths,
  employeeOptions = [],
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
}: PettyCashReplenishmentDetailEntryColumnsParams): Record<
  PettyCashReplenishmentEntryColumnId,
  ModuleDataEntryColumn<PettyCashReplenishmentEntry>
> {
  return {
    pettyCashNo: {
      header: columnLabels.pettyCashNo,
      id: "pettyCashNo",
      width: columnWidths.pettyCashNo,
      widthClassName: "w-auto",
      renderCell: (row) => (
        <ModuleDataEntryReadonlyCell
          value={row.pettyCashVoucherId && row.pettyCashNo ? (
            <Link
              className="!text-skyblue underline underline-offset-2 hover:!text-darknavy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue"
              href={getPettyCashVoucherViewLink(row.pettyCashVoucherId)}
            >
              {row.pettyCashNo}
            </Link>
          ) : row.pettyCashNo}
        />
      ),
    },
    pettyCashDate: {
      header: columnLabels.pettyCashDate,
      id: "pettyCashDate",
      width: columnWidths.pettyCashDate,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell formattedDate
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.pettyCashDate}
          readOnly={page.isReadonly}
          placeholder=""
          onChange={(value) => page.updateEntry(row.id, { pettyCashDate: value })}
        />
      ),
    },
    employee: {
      header: columnLabels.employee,
      id: "employee",
      width: columnWidths.employee,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.employee || row.employeeCode || row.supplierName || ""}
          readOnly={true}
          options={employeeOptions}
          placeholder=""
          searchPlaceholder="Search Employee Name"
          onOpen={onEmployeeLookupOpen}
          onSearchChange={onEmployeeSearchChange}
          onChange={(value) => {
            const selectedEmployee = employeeOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            const employeeName = selectedEmployee?.name ?? String(value);
            const employeeCode = String(selectedEmployee?.label ?? selectedEmployee?.value ?? "");
            page.updateEntry(row.id, {
              employee: employeeName,
              employeeCode,
            });
          }}
        />
      ),
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          isReadonly={page.isReadonly}
          dialogTitle="Particulars"
          placeholder=""
          value={row.particulars ?? ""}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => page.updateEntry(row.id, { particulars: value })}
        />
      ),
    },
    grossAmount: {
      header: columnLabels.grossAmount,
      id: "grossAmount",
      width: columnWidths.grossAmount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryMoneyCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.amount}
          readOnly={true}
          placeholder=""
          onChange={(value) => {
            page.updateEntry(row.id, {
              amount: value,
            });
          }}
        />
      ),
    },
    atcTreatment: {
      header: columnLabels.atcTreatment,
      id: "atcTreatment",
      width: columnWidths.atcTreatment,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcTreatment ?? (row.voucherDetails?.length ? "" : "None")}
          readOnly={page.isReadonly || Boolean(row.voucherDetails?.length)}
          options={AtcTreatmentOptions}
          placeholder=""
          searchPlaceholder="Search EWT treatment"
          onChange={(value) => page.updateEntry(row.id, {
            atcTreatment: value as PettyCashReplenishmentEntry["atcTreatment"],
          })}
        />
      ),
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode || row.responsibilityCenter || row.responsibilityCenterName || ""}
          readOnly={page.isReadonly}
          options={responsibilityCenterOptions}
          placeholder=""
          searchPlaceholder="Search Responsibility Center"
          onOpen={onResponsibilityCenterLookupOpen}
          onSearchChange={onResponsibilityCenterSearchChange}
          onChange={(value) => {
            const selectedCenter = responsibilityCenterOptions.find(
              (option) => option.value === value || option.label === value || option.name === value,
            );
            const code = String(selectedCenter?.label ?? selectedCenter?.value ?? value);
            const name = selectedCenter?.name ?? selectedCenter?.description ?? String(value);
            page.updateEntry(row.id, {
              responsibilityCenterCode: code,
              responsibilityCenter: name,
              responsibilityCenterName: name,
            });
          }}
        />
      ),
    },
  };
}

export function createPettyCashReplenishmentAccountingColumns({
  canAddResponsibilityCenter,
  columnLabels,
  columnWidths,
  isReadonly = false,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onUpdateEntry,
  responsibilityCenterOptions = [],
}: PettyCashReplenishmentAccountingEntryColumnsParams): Record<
  PettyCashReplenishmentAccountingColumnId,
  ModuleDataEntryColumn<PettyCashReplenishmentAccountingEntry>
> {
  return {
    pettyCashNo: {
      header: columnLabels.pettyCashNo,
      id: "pettyCashNo",
      width: columnWidths.pettyCashNo,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.pettyCashNo} />,
    },
    date: {
      header: columnLabels.date,
      id: "date",
      width: columnWidths.date,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell formattedDate
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.date}
          readOnly={isReadonly}
          placeholder=""
          onChange={(value) => onUpdateEntry?.(row.id, { date: value })}
        />
      ),
    },
    supplierName: {
      header: columnLabels.supplierName,
      id: "supplierName",
      width: columnWidths.supplierName,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.supplierName} />,
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          isReadonly={isReadonly}
          dialogTitle="Particulars"
          placeholder=""
          value={row.particulars ?? row.remarks ?? ""}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry?.(row.id, { particulars: value, remarks: value })}
        />
      ),
    },
    accountCode: {
      header: columnLabels.accountCode,
      id: "accountCode",
      width: columnWidths.accountCode,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) =>
        row.accountTitle.trim().toLowerCase() === "cash" || row.accountTitle.trim().toLowerCase() === "cash on hand" ? (
          <ModuleDataEntryReadonlyCell value="" />
        ) : (
          <ModuleDataEntryInputCell
            id={context.fieldId}
            name={context.fieldName}
            value={row.accountCode ?? ""}
            readOnly={isReadonly}
            placeholder=""
            onChange={(value) => onUpdateEntry?.(row.id, { accountCode: value })}
          />
        ),
    },
    accountTitle: {
      header: columnLabels.accountTitle,
      id: "accountTitle",
      width: columnWidths.accountTitle,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.accountTitle} />,
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      width: columnWidths.debit,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={Number(row.debit) === 0 ? "" : row.debit} />,
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      width: columnWidths.credit,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={Number(row.credit) === 0 ? "" : row.credit} />,
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode || row.responsibilityCenter || ""}
          readOnly={isReadonly}
          options={responsibilityCenterOptions}
          placeholder=""
          searchPlaceholder="Search Responsibility Center"
          addAction={
            !isReadonly && canAddResponsibilityCenter && onOpenResponsibilityCenterDrawer
              ? { label: "Add Responsibility Center", onClick: () => onOpenResponsibilityCenterDrawer(row.id) }
              : undefined
          }
          onOpen={onResponsibilityCenterLookupOpen}
          onSearchChange={onResponsibilityCenterSearchChange}
          onChange={(value) => {
            const selectedCenter = responsibilityCenterOptions.find(
              (option) => option.value === value || option.label === value || option.name === value,
            );
            const code = String(selectedCenter?.label ?? selectedCenter?.value ?? value);
            const name = selectedCenter?.name ?? selectedCenter?.description ?? String(value);
            onUpdateEntry?.(row.id, {
              responsibilityCenterCode: code,
              responsibilityCenter: name,
            });
          }}
        />
      ),
    },
  };
}

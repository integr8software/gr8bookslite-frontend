import { AccountingPartyFallbackValuePrefix } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { syncTaxDetailsAmount } from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import {
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
  getPartyDefaultVatTaxId,
} from "@/app/src/data/shared/tax/PartyTaxDefaultsData";
import {
  isGeneratedEwtEntry,
  isGeneratedVatEntry,
} from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { isPaymentVoucherCopiedApvEntry } from "@/app/src/data/modules/cash-disbursement/shared/PaymentVoucherCopyFromData";
import type {
  DisbursementAccountingEntryColumnsParams,
  DisbursementEntryColumnId,
  DisbursementExpenseEntryColumnsParams,
  ExpenseEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { DisbursementLineEntry } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@/app/src/ui/shared/advanced-dropdown/ChartAccountDropdown";
import type { ModuleDataEntryColumn } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import { ModuleDataEntryInputCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryRemarksCell";
import { moduleDataEntryDropdownClassName } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryDropdownCell";
import {
  findEwtTaxId,
  getEwtPercentFromCode,
  getVatPercentFromRate,
  getVatRateFromCode,
  getVatTaxOptionValue,
  getVatTaxSelection,
} from "@/app/src/data/shared/tax/TaxData";
import { formatAmount } from "@/app/src/utils/currency.util";

export function createDisbursementAccountingEntryColumns({
  canAddPartyName,
  chartAccounts,
  columnLabels,
  columnWidths,
  ewtOptions,
  isReadonly,
  onAccountTitleLookupOpen,
  onAddPartyName,
  onTaxLookupOpen,
  onUpdateEntry,
  onUpdateEntryFields,
  partyOptions,
  taxCodes,
  vatOptions,
  responsibilityCenterOptions,
}: DisbursementAccountingEntryColumnsParams): Record<DisbursementEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>> {
  return {
    accountCode: {
      header: columnLabels.accountCode,
      id: "accountCode",
      width: columnWidths.accountCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.accountCode ?? ""} readOnly />
      ),
    },
    accountName: {
      header: columnLabels.accountName,
      id: "accountName",
      width: columnWidths.accountName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => (
        <ChartAccountDropdown
          accounts={chartAccounts}
          accountCode={entry.accountCode}
          value={entry.accountName}
          valueField="accountName"
          readOnly={isReadonly}
          isClearable
          className={moduleDataEntryDropdownClassName}
          placeholder="Select Account Title"
          searchPlaceholder="Search Account Title"
          onOpen={onAccountTitleLookupOpen}
          onChange={() => undefined}
          onSelectAccount={(account) =>
            onUpdateEntryFields(entry.id, {
              accountCode: account?.accountNumber ?? "",
              accountName: account?.accountName ?? "",
              ...(account ? {} : { disbursementType: "" }),
            })
          }
        />
      ),
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      width: columnWidths.debit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell
          align="right"
          value={Number(entry.debit) !== 0 ? formatAmount(entry.debit) : "0.00"}
        />
      ),
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      width: columnWidths.credit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell
          align="right"
          value={Number(entry.credit) !== 0 ? formatAmount(entry.credit) : "0.00"}
        />
      ),
    },
    checkNo: {
      header: columnLabels.checkNo,
      id: "checkNo",
      width: columnWidths.checkNo,
      widthClassName: "w-[12rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.checkNo ?? ""}
          placeholder={`Enter ${columnLabels.checkNo}`}
          onChange={(value) => onUpdateEntry(entry.id, "checkNo", value)}
          readOnly={isReadonly}
        />
      ),
    },
    checkStatus: {
      header: columnLabels.checkStatus,
      id: "checkStatus",
      width: columnWidths.checkStatus,
      widthClassName: "w-[11rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.checkStatus ?? ""}
          readOnly
        />
      ),
    },
    checkDate: {
      header: columnLabels.checkDate,
      id: "checkDate",
      width: columnWidths.checkDate,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={entry.checkDate ?? ""}
          placeholder={`Select ${columnLabels.checkDate}`}
          readOnly={isReadonly}
          onChange={(value) => onUpdateEntry(entry.id, "checkDate", value)}
        />
      ),
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-[16rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          value={entry.particulars ?? entry.remarks ?? ""}
          isReadonly={isReadonly}
          dialogTitle="Particulars"
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry(entry.id, "particulars", value)}
        />
      ),
    },
    partyCode: {
      header: columnLabels.partyCode,
      id: "partyCode",
      width: columnWidths.partyCode,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.partyCode ?? ""} readOnly />
      ),
    },
    partyName: {
      header: columnLabels.partyName,
      id: "partyName",
      width: columnWidths.partyName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const partyName = (entry.partyName ?? "").trim();
        const selectedOption = partyOptions.find(
          (option) =>
            option.name.toLowerCase() === partyName.toLowerCase() ||
            (entry.partyCode && option.value === entry.partyCode),
        );
        const dropdownValue = selectedOption
          ? selectedOption.value
          : partyName
            ? `${AccountingPartyFallbackValuePrefix}${partyName}`
            : "";

        return (
          <AppAdvancedDropdown
            addAction={
              canAddPartyName && !isReadonly
                ? {
                    label: "Add Party Name",
                    onClick: onAddPartyName,
                  }
                : undefined
            }
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            readOnly={isReadonly}
            value={dropdownValue}
            onChange={(value) => {
              const selectedParty = partyOptions.find((option) => option.value === value);
              if (isPaymentVoucherCopiedApvEntry(entry)) {
                onUpdateEntryFields(entry.id, {
                  partyCode: selectedParty?.value.startsWith(AccountingPartyFallbackValuePrefix)
                    ? ""
                    : (selectedParty?.label ?? ""),
                  partyName: selectedParty?.name ?? "",
                });
                return;
              }
              const vatCode = getPartyDefaultVatCode(selectedParty, taxCodes);
              const vatTypeId = getPartyDefaultVatTaxId(selectedParty, taxCodes);
              const ewtCode = getPartyDefaultEwtCode(selectedParty, taxCodes);
              const nextTaxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
              const vatPercent = vatCode ? getVatPercentFromRate(getVatRateFromCode(vatCode, taxCodes)) : 0;
              const ewtPercent = ewtCode ? getEwtPercentFromCode(ewtCode, taxCodes) : 0;
              const taxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode,
                  vatType: vatCode,
                  vatPercent,
                  ewtCode,
                  ewtPercent,
                },
                parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
                nextTaxRate,
              );

              onUpdateEntryFields(entry.id, {
                partyCode: selectedParty?.value.startsWith(AccountingPartyFallbackValuePrefix)
                  ? ""
                  : (selectedParty?.label ?? ""),
                partyName: selectedParty?.name ?? "",
                ewtCode,
                taxDetails,
                taxRate: nextTaxRate,
                vatType: vatCode,
                vatTypeId,
              });
            }}
          />
        );
      },
    },
    refId: {
      header: columnLabels.refId,
      id: "refId",
      width: columnWidths.refId,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={entry.refId ?? ""}
          placeholder={`Enter ${columnLabels.refId}`}
          onChange={(value) => onUpdateEntry(entry.id, "refId", value)}
          readOnly={isReadonly}
        />
      ),
    },
    responsibilityCenterCode: {
      header: columnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: columnWidths.responsibilityCenterCode,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => {
        const selectedCenter = responsibilityCenterOptions.find(
          (option) => option.name === entry.responsibilityCenter || option.value === entry.responsibilityCenter || option.label === entry.responsibilityCenter,
        );
        return <ModuleDataEntryReadonlyCell value={selectedCenter?.label ?? entry.responsibilityCenter ?? ""} />;
      },
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-[15rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell value={entry.responsibilityCenter ?? ""} />,
    },
    vatType: {
      header: columnLabels.vatType,
      id: "vatType",
      width: columnWidths.vatType,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          className={moduleDataEntryDropdownClassName}
          isClearable
          menuMinWidth={360}
          options={vatOptions ?? []}
          placeholder="Select VAT Type"
          searchPlaceholder="Search VAT Type"
          readOnly={isReadonly}
          value={isGeneratedVatEntry(entry) ? getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.vatType ?? entry.taxDetails?.vatCode ?? "") : ""}
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            const selectedTax = getVatTaxSelection(taxCodes, String(value ?? ""));
            const vatCode = selectedTax?.taxCode ?? "";
            onUpdateEntryFields(entry.id, {
              taxDetails: { ...entry.taxDetails, vatCode, vatType: vatCode },
              vatType: vatCode,
              vatTypeId: selectedTax?.id,
            });
          }}
        />
      ),
    },
    ewtCode: {
      header: columnLabels.ewtCode,
      id: "ewtCode",
      width: columnWidths.ewtCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          className={moduleDataEntryDropdownClassName}
          isClearable
          optionViewToggle
          options={ewtOptions ?? []}
          placeholder="Select EWT Code"
          searchPlaceholder="Search tax name, code, rate, or description"
          readOnly={isReadonly}
          value={isGeneratedEwtEntry(entry) ? (entry.ewtCode ?? entry.taxDetails?.ewtCode ?? "") : ""}
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            const code = String(value ?? "");
            const sourceKey = ewtOptions?.find((option) => option.value === code)?.sourceKey;
            onUpdateEntryFields(entry.id, {
              ewtCode: code,
              atcId: findEwtTaxId(taxCodes, code, typeof sourceKey === "string" ? sourceKey : undefined),
            });
          }}
        />
      ),
    },
  };
}

export function createDisbursementExpenseEntryColumns({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  ewtOptions,
  disbursementAccounts,
  expenseColumnLabels,
  expenseColumnWidths,
  isReadonly,
  lineErrors = {},
  onAddDisbursementType,
  onAddResponsibilityCenter,
  onDisbursementTypeLookupOpen,
  onResponsibilityCenterLookupOpen,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  taxCodes,
  updateExpenseEntryFields,
  vatOptions,
}: DisbursementExpenseEntryColumnsParams): Record<ExpenseEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>> {
  return {
    partyCode: {
      ...accountingColumns.partyCode,
      header: expenseColumnLabels.partyCode,
      id: "partyCode",
      width: expenseColumnWidths.partyCode,
    },
    partyName: {
      ...accountingColumns.partyName,
      header: expenseColumnLabels.partyName,
      id: "partyName",
      width: expenseColumnWidths.partyName,
    },
    disbursementCode: {
      ...accountingColumns.accountCode,
      header: expenseColumnLabels.disbursementCode,
      id: "disbursementCode",
      width: expenseColumnWidths.disbursementCode,
    },
    disbursementType: {
      header: expenseColumnLabels.disbursementType,
      id: "disbursementType",
      width: expenseColumnWidths.disbursementType,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(
          lineErrors[entry.id]?.disbursementType ||
          lineErrors[entry.id]?.accountName ||
          lineErrors[entry.id]?.accountCode,
        );

        return (
          <ChartAccountDropdown
            accounts={disbursementAccounts}
            accountCode={entry.accountCode}
            ariaInvalid={isInvalid}
            value={entry.disbursementType || entry.accountName}
            valueField="accountName"
            readOnly={isReadonly}
            isClearable
            addAction={
              canAddDisbursementType && !isReadonly
                ? {
                    label: "Add Disbursement Type",
                    onClick: onAddDisbursementType,
                  }
                : undefined
            }
            className={moduleDataEntryDropdownClassName}
            placeholder="Select Disbursement Type"
            searchPlaceholder="Search Disbursement Type"
            onOpen={onDisbursementTypeLookupOpen}
            onChange={() => undefined}
            onSelectAccount={(account) =>
              updateExpenseEntryFields(entry.id, {
                accountCode: account?.accountNumber ?? "",
                accountName: account?.accountTitle || account?.description || account?.accountName || "",
                disbursementType: account?.accountName ?? "",
                disbursementTypeId: account?.maintenanceTypeId ?? "",
              })
            }
          />
        );
      },
    },
    amount: {
      header: expenseColumnLabels.amount,
      id: "amount",
      width: expenseColumnWidths.amount,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => {
        const isInvalid = Boolean(
          lineErrors[entry.id]?.amount ||
          lineErrors[entry.id]?.debit ||
          lineErrors[entry.id]?.credit,
        );

        return (
          <ModuleDataEntryMoneyCell
            id={context.fieldId}
            name={context.fieldName}
            value={entry.taxDetails.grossAmount}
            placeholder="0.00"
            isInvalid={isInvalid}
            readOnly={isReadonly}
            onChange={(value) => {
              const numValue = parseMoneyNumberInput(value);
              updateExpenseEntryFields(entry.id, {
                credit: 0,
                debit: numValue,
                taxDetails: syncTaxDetailsAmount(entry.taxDetails, numValue, entry.taxRate),
              });
            }}
          />
        );
      },
    },
    checkNo: {
      ...accountingColumns.checkNo,
      header: expenseColumnLabels.checkNo,
      id: "checkNo",
      width: expenseColumnWidths.checkNo,
    },
    checkStatus: {
      ...accountingColumns.checkStatus,
      header: expenseColumnLabels.checkStatus,
      id: "checkStatus",
      width: expenseColumnWidths.checkStatus,
    },
    checkDate: {
      ...accountingColumns.checkDate,
      header: expenseColumnLabels.checkDate,
      id: "checkDate",
      width: expenseColumnWidths.checkDate,
    },
    netAmount: {
      header: expenseColumnLabels.netAmount,
      id: "netAmount",
      width: expenseColumnWidths.netAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.netAmount)} />,
    },
    vatCode: {
      header: expenseColumnLabels.vatCode,
      id: "vatCode",
      width: expenseColumnWidths.vatCode,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.vatCode || lineErrors[entry.id]?.vatType);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.taxDetails.vatCode)}
            readOnly={isReadonly}
            isClearable
            options={vatOptions}
            menuMinWidth={360}
            placeholder="Select VAT Code"
            searchPlaceholder="Search VAT Code"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const selectedTax = getVatTaxSelection(taxCodes, String(value ?? ""));
              const nextVatCode = selectedTax?.taxCode ?? "";
              const nextTaxRate = selectedTax ? `${getVatPercentFromRate(selectedTax.taxRate)}%` : "0%";
              const nextVatPercent = getVatPercentFromRate(nextTaxRate);
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode: nextVatCode,
                  vatPercent: nextVatPercent,
                },
                entry.taxDetails.grossAmount,
                nextTaxRate,
              );

              updateExpenseEntryFields(entry.id, {
                taxDetails: nextTaxDetails,
                taxRate: nextTaxRate,
                vatType: nextVatCode,
                vatTypeId: selectedTax?.id,
              });
            }}
          />
        );
      },
    },
    vatPercent: {
      header: expenseColumnLabels.vatPercent,
      id: "vatPercent",
      width: expenseColumnWidths.vatPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.vatPercent)}%`} />
      ),
    },
    vatAmount: {
      header: expenseColumnLabels.vatAmount,
      id: "vatAmount",
      width: expenseColumnWidths.vatAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.vatAmount)} />,
    },
    ewtCode: {
      header: expenseColumnLabels.ewtCode,
      id: "ewtCode",
      width: expenseColumnWidths.ewtCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.ewtCode);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={entry.taxDetails.ewtCode}
            readOnly={isReadonly}
            isClearable
            options={ewtOptions}
            optionViewToggle
            placeholder="Select EWT Code"
            searchPlaceholder="Search tax name, code, rate, or description"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const nextEwtCode = String(value ?? "");
              const nextEwtPercent = getEwtPercentFromCode(nextEwtCode, taxCodes);
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  ewtCode: nextEwtCode,
                  ewtPercent: nextEwtPercent,
                },
                entry.taxDetails.grossAmount,
                entry.taxRate,
              );

              updateExpenseEntryFields(entry.id, {
                ewtCode: nextEwtCode,
                atcId: findEwtTaxId(taxCodes, nextEwtCode, String(ewtOptions.find((option) => option.value === nextEwtCode)?.sourceKey ?? "")),
                taxDetails: nextTaxDetails,
              });
            }}
          />
        );
      },
    },
    ewtPercent: {
      header: expenseColumnLabels.ewtPercent,
      id: "ewtPercent",
      width: expenseColumnWidths.ewtPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.ewtPercent)}%`} />
      ),
    },
    ewtAmount: {
      header: expenseColumnLabels.ewtAmount,
      id: "ewtAmount",
      width: expenseColumnWidths.ewtAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.ewtAmount)} />,
    },
    disburseAmount: {
      header: expenseColumnLabels.disburseAmount,
      id: "disburseAmount",
      width: expenseColumnWidths.disburseAmount,
      widthClassName: "w-[10rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.amount)} />,
    },
    particulars: {
      ...accountingColumns.particulars,
      header: expenseColumnLabels.particulars,
      id: "particulars",
      width: expenseColumnWidths.particulars,
    },
    responsibilityCenterCode: {
      ...accountingColumns.responsibilityCenterCode,
      header: expenseColumnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: expenseColumnWidths.responsibilityCenterCode,
    },
    responsibilityCenter: {
      header: expenseColumnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: expenseColumnWidths.responsibilityCenter,
      widthClassName: "w-[15rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.responsibilityCenter);

        return (
          <AppAdvancedDropdown
            addAction={
              canAddResponsibilityCenter && !isReadonly
                ? {
                    label: "Add Responsibility Center",
                    onClick: () => onAddResponsibilityCenter(entry.id),
                  }
                : undefined
            }
            ariaInvalid={isInvalid}
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={responsibilityCenterOptions}
            placeholder="Select Responsibility Center"
            searchPlaceholder="Search Responsibility Center"
            readOnly={isReadonly}
            value={entry.responsibilityCenter ?? ""}
            onOpen={onResponsibilityCenterLookupOpen}
            onChange={(value) =>
              updateExpenseEntryFields(entry.id, {
                responsibilityCenter: String(value ?? ""),
              })
            }
          />
        );
      },
    },
    refId: {
      ...accountingColumns.refId,
      header: expenseColumnLabels.refId,
      id: "refId",
      width: expenseColumnWidths.refId,
    },
  };
}

import {
  RequestForPaymentRefTypeOptions,
  RequestForPaymentResponsibilityCenterLookupOptions,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentActionPageState,
  RequestForPaymentItem,
  RequestForPaymentItemColumnId,
  RequestForPaymentOpenResponsibilityCenterDrawerHandler,
  RequestForPaymentRefType,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { AtcTreatmentSelectionOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import { calculateRequestForPaymentItemTax, formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";

export function createRequestForPaymentItemColumns(
  page: RequestForPaymentActionPageState,
  labels: Record<RequestForPaymentItemColumnId, string>,
  widths: Record<RequestForPaymentItemColumnId, number>,
  onOpenResponsibilityCenterDrawer?: RequestForPaymentOpenResponsibilityCenterDrawerHandler,
): Record<RequestForPaymentItemColumnId, ModuleDataEntryColumn<RequestForPaymentItem>> {
  const text = (
    id: RequestForPaymentItemColumnId,
    type: "text" | "date" = "text",
  ): ModuleDataEntryColumn<RequestForPaymentItem> => ({
    header: labels[id],
    id,
    width: widths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryInputCell formattedDate
        id={context.fieldId}
        name={context.fieldName}
        type={type}
        value={String(row[id] ?? "")}
        readOnly={page.isReadonly}
        placeholder=""
        onChange={(value) => page.updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const money = (id: RequestForPaymentItemColumnId): ModuleDataEntryColumn<RequestForPaymentItem> => ({
    header: labels[id],
    id,
    width: widths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryMoneyCell
        id={context.fieldId}
        name={context.fieldName}
        value={String(row[id] ?? "")}
        readOnly={page.isReadonly}
        placeholder=""
        onChange={(value) => page.updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const dropdown = (
    id: RequestForPaymentItemColumnId,
    options: AppAdvancedDropdownOption[],
    onSelectOption?: (row: RequestForPaymentItem, option: AppAdvancedDropdownOption) => void,
    addAction?: { label: string; onClick: (row: RequestForPaymentItem) => void },
  ): ModuleDataEntryColumn<RequestForPaymentItem> => ({
    header: labels[id],
    id,
    width: widths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryDropdownCell
        id={context.fieldId}
        name={context.fieldName}
        value={String(row[id] ?? "")}
        readOnly={page.isReadonly}
        options={options}
        placeholder=""
        searchPlaceholder={`Search ${labels[id]}`}
        addAction={
          addAction
            ? {
                label: addAction.label,
                onClick: () => addAction.onClick(row),
              }
            : undefined
        }
        onChange={(value: string) => {
          if (onSelectOption) {
            const found = options.find((opt) => opt.value === value);
            if (found) {
              onSelectOption(row, found);
              return;
            }
          }
          page.updateItem(row.id, { [id]: value });
        }}
      />
    ),
  });

  return {
    date: text("date", "date"),
    refType: dropdown("refType", RequestForPaymentRefTypeOptions, (row, option) => {
      page.updateItem(row.id, { refType: option.value as RequestForPaymentRefType });
    }),
    refNumber: text("refNumber"),
    particulars: text("particulars"),
    responsibilityCenterCode: text("responsibilityCenterCode"),
    responsibilityCenterName: dropdown(
      "responsibilityCenterName",
      RequestForPaymentResponsibilityCenterLookupOptions,
      (row, option) => {
        page.updateItem(row.id, {
          responsibilityCenterCode: option.value,
          responsibilityCenterName: option.name,
        });
      },
      onOpenResponsibilityCenterDrawer
        ? {
            label: "Add Responsibility Center",
            onClick: (row) => onOpenResponsibilityCenterDrawer(row.id),
          }
        : undefined,
    ),
    amount: money("amount"),
    atcTreatment: {
      ...dropdown("atcTreatment", AtcTreatmentSelectionOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcTreatment === "None" ? "" : row.atcTreatment ?? ""}
          readOnly={page.isReadonly}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          onChange={(value) => page.updateItem(row.id, value === "Inclusive" || value === "Gross Up"
            ? { atcTreatment: value }
            : { atcTreatment: "None", atcPercent: "" })}
        />
      ),
    },
    atcPercent: {
      ...money("atcPercent"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryMoneyCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcPercent ?? ""}
          readOnly={page.isReadonly || !row.atcTreatment || row.atcTreatment === "None"}
          placeholder=""
          onChange={(value) => page.updateItem(row.id, { atcPercent: value })}
        />
      ),
    },
    atcAmount: {
      header: labels.atcAmount,
      id: "atcAmount",
      width: widths.atcAmount,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatRequestForPaymentAmount(calculateRequestForPaymentItemTax(row).atcAmount)} />,
    },
    grossAmount: {
      header: labels.grossAmount,
      id: "grossAmount",
      width: widths.grossAmount,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatRequestForPaymentAmount(calculateRequestForPaymentItemTax(row).grossAmount)} />,
    },
    totalAmount: {
      header: labels.totalAmount,
      id: "totalAmount",
      width: widths.totalAmount,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatRequestForPaymentAmount(calculateRequestForPaymentItemTax(row).payableAmount)} />,
    },
  };
}

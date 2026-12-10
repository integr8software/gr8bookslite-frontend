import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { PettyCashReplenishmentStandardDocumentPreset } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentStandardDocumentPreset";

const layout = PettyCashReplenishmentStandardDocumentPreset;
const previousHeaderPositions: Record<string, number> = {
  companyAddress: 37,
  vatRegTin: 55,
  telephoneNo: 72,
  companyEmail: 89,
};

export const RevolvingFundReplenishmentStandardDocumentPreset: CustomizeReportLayout = {
  ...layout,
  fields: layout.fields.filter((field) => field.id !== "companyWebsite").map((field) => {
    if (field.id in previousHeaderPositions) return {
      ...field,
      y: previousHeaderPositions[field.id],
      height: 17,
      ...(field.id === "telephoneNo" ? { label: "Telephone No." } : {}),
    };
    if (field.id === "pcr-no-label") return { ...field, value: "RFR No.", label: "RFR No." };
    if (field.id === "documentNo") return { ...field, label: "RFR No." };
    if (field.id === "pcr-date-label") return { ...field, value: "RFR Date", label: "RFR Date" };
    if (field.id === "documentDate") return { ...field, label: "RFR Date" };
    if (field.id === "reportTitle") return { ...field, value: "REVOLVING FUND REPLENISHMENT REPORT", label: "Report Title" };
    if (field.id === "pcr-custodian-heading") return { ...field, value: "REQUESTOR INFORMATION", label: "REQUESTOR INFORMATION" };
    if (field.id === "pcr-custodian-label") return { ...field, value: "Requestor Name", label: "Requestor Name" };
    if (field.id === "custodianName") return { ...field, label: "Requestor Name" };
    return field;
  }),
  tableSetup: layout.tableSetup ? {
    ...layout.tableSetup,
    columns: layout.tableSetup.columns.map((column) => {
      if (column.key === "date") return { ...column, label: "RF Date" };
      if (column.key === "pettyCashNo") return { ...column, label: "RF No." };
      return column;
    }),
  } : layout.tableSetup,
};

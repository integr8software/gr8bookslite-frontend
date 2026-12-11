import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { PettyCashVoucherStandardDocumentPreset } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherStandardDocumentPreset";

const layout = PettyCashVoucherStandardDocumentPreset;

export const RevolvingFundStandardDocumentPreset: CustomizeReportLayout = {
  ...layout,
  fields: layout.fields
    .filter((field) => field.id !== "companyEmail" && field.id !== "companyWebsite")
    .map((field) => {
      if (field.id === "payee-name-label") return { ...field, value: "Requestor Name", label: "Requestor Name" };
      if (field.id === "partyName") return { ...field, label: "Requestor Name" };
      if (field.id === "pcv-no-label") return { ...field, value: "RF No.", label: "RF No." };
      if (field.id === "documentNo") return { ...field, label: "RF No." };
      if (field.id === "pcv-date-label") return { ...field, value: "RF Date", label: "RF Date" };
      if (field.id === "documentDate") return { ...field, label: "RF Date" };
      if (field.id === "fund-heading") return { ...field, value: "REVOLVING FUND INFORMATION", label: "REVOLVING FUND INFORMATION" };
      if (field.id === "fund-label") return { ...field, value: "Revolving Fund", label: "Revolving Fund" };
      if (field.id === "pettyCashFund") return { ...field, label: "Revolving Fund" };
      return field;
    }),
  lines: layout.lines.map((line) => line.id === "company-divider" ? { ...line, y: 104 } : line),
};

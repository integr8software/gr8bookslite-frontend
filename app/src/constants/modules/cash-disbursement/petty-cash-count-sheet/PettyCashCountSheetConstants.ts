import { PettyCashCountDenominationItem, PettyCashCountSheetFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";
import type { ColumnDef } from "@tanstack/react-table";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";

export const PettyCashCountSheetModuleCode = "PCCS";
export const PettyCashCountSheetModuleTitle = "Petty Cash Count Sheet";
export const PettyCashCountSheetListLink = "/cash-disbursement/petty-cash-count-sheet";
export const PettyCashCountSheetAddLink = "/cash-disbursement/petty-cash-count-sheet/add";
export const PettyCashCountSheetPaginationStorageKey = "gr8booksneo.pccs.pagination.v1";

export const PettyCashCountSheetReportColumns: ColumnDef<PettyCashCountSheetRecord>[] = [
  { accessorKey: "sheetNo", header: "Sheet No.", meta: { className: "w-[11rem]" } },
  { accessorKey: "countDate", header: "Count Date", meta: { className: "w-[9rem]" } },
  { accessorKey: "pettyCashFundName", header: "Petty Cash Fund", meta: { className: "w-[16rem]" } },
  { accessorKey: "custodianName", header: "Custodian", meta: { className: "w-[14rem]" } },
  { accessorKey: "totalCashOnHand", header: "Cash", meta: { className: "w-[10rem] text-right" } },
  { accessorKey: "totalChecksOnHand", header: "Checks", meta: { className: "w-[10rem] text-right" } },
  { accessorKey: "totalOutstandingPcvs", header: "Outstanding PCVs", meta: { className: "w-[12rem] text-right" } },
  { accessorKey: "actualPettyCashOnHand", header: "Actual Fund", meta: { className: "w-[11rem] text-right" } },
  { accessorKey: "overShortAmount", header: "Over / (Short)", meta: { className: "w-[11rem] text-right" } },
  { accessorKey: "status", header: "Status", meta: { className: "w-[9rem]" } },
  { id: "actions", header: "Report", enableSorting: false, meta: { className: "w-[8rem] text-center" } },
];

export const DefaultStandardDenominations: PettyCashCountDenominationItem[] = [
  { denomination: 1000.0, label: "1,000.00", quantity: 0, amount: 0 },
  { denomination: 500.0,  label: "500.00",   quantity: 0, amount: 0 },
  { denomination: 200.0,  label: "200.00",   quantity: 0, amount: 0 },
  { denomination: 100.0,  label: "100.00",   quantity: 0, amount: 0 },
  { denomination: 50.0,   label: "50.00",    quantity: 0, amount: 0 },
  { denomination: 20.0,   label: "20.00",    quantity: 0, amount: 0 },
  { denomination: 10.0,   label: "10.00",    quantity: 0, amount: 0 },
  { denomination: 5.0,    label: "5.00",     quantity: 0, amount: 0 },
  { denomination: 1.0,    label: "1.00",     quantity: 0, amount: 0 },
  { denomination: 0.25,   label: "0.25",     quantity: 0, amount: 0 },
];

export const DefaultPettyCashCountSheetFormValues: PettyCashCountSheetFormValues = {
  sheetNo: "",
  countDate: new Date().toISOString().slice(0, 10),
  countTime: "02:00 PM",
  pettyCashFundName: "Petty Cash Fund - Main",
  fundCode: "PCF-001",
  custodianName: "",
  countedBy: "Accounting Department",
  location: "Head Office",
  remarks: "For replenishment",
  totalCashOnHand: 0,
  totalChecksOnHand: 0,
  totalCashAndChecks: 0,
  totalOutstandingPcvs: 0,
  actualPettyCashOnHand: 0,
  authorizedFundAmount: 5000,
  overShortAmount: 0,
  status: "Draft",
  preparedByName: "",
  preparedByTitle: "Accounting Staff",
  witnessedByName: "",
  witnessedByTitle: "Accounting Supervisor",
  approvedByName: "",
  approvedByTitle: "Finance Manager",
  denominations: DefaultStandardDenominations.map((d) => ({ ...d })),
  checks: [],
  vouchers: [],
};

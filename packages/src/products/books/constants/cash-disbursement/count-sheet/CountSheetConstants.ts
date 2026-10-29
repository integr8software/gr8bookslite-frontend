import { PettyCashCountDenominationItem, CountSheetFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import type { CountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";

export const CountSheetModuleCode = "CS";
export const CountSheetModuleTitle = "Count Sheet";
export const CountSheetListLink = "/books/cash-disbursement/count-sheet";
export const CountSheetAddLink = "/books/cash-disbursement/count-sheet/add";
export const CountSheetPaginationStorageKey = "gr8booksneo.pccs.pagination.v1";
export const CountSheetTablePreferencesStorageKey = "gr8booksneo:count-sheet:table-preferences";
export const CountSheetTablePreferencesModuleKey = "cash-disbursement:count-sheet";
export const CountSheetDefaultSorting: SortingState = [{ id: "countDate", desc: true }];
export const CountSheetFundTypeOptions = [
  { label: "Petty Cash", name: "Petty Cash", value: "PETTY_CASH" },
  { label: "Revolving Fund", name: "Revolving Fund", value: "REVOLVING_FUND" },
];

export const CountSheetReportColumns: ColumnDef<CountSheetRecord>[] = [
  { accessorKey: "sheetNo", header: "Sheet No.", size: 145, meta: { label: "Sheet No." } },
  { accessorKey: "countDate", header: "Count Date", size: 125, meta: { label: "Count Date" } },
  { accessorKey: "fundType", header: "Fund Type", size: 125, meta: { label: "Fund Type" } },
  { accessorKey: "pettyCashFundName", header: "Fund", size: 180, meta: { label: "Fund" } },
  { accessorKey: "custodianName", header: "Custodian", size: 145, meta: { label: "Custodian" } },
  { accessorKey: "totalCashOnHand", header: "Cash", size: 115, meta: { label: "Cash", className: "text-right" } },
  { accessorKey: "totalChecksOnHand", header: "Checks", size: 115, meta: { label: "Checks", className: "text-right" } },
  { accessorKey: "totalOutstandingPcvs", header: "Outstanding Vouchers", size: 145, meta: { label: "Outstanding Vouchers", className: "text-right" } },
  { accessorKey: "actualPettyCashOnHand", header: "Actual Fund", size: 130, meta: { label: "Actual Fund", className: "text-right" } },
  { accessorKey: "overShortAmount", header: "Over / (Short)", size: 130, meta: { label: "Over / (Short)", className: "text-right" } },
  { accessorKey: "createdBy", header: "Created By", size: 140, meta: { label: "Created By" } },
  { accessorKey: "createdAt", header: "Date Created", size: 150, meta: { label: "Date Created" } },
  { accessorKey: "updatedBy", header: "Updated By", size: 140, meta: { label: "Updated By" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 150, meta: { label: "Date Modified" } },
  { accessorKey: "status", header: "Status", size: 105, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Actions", enableHiding: false, enableSorting: false, size: 135, meta: { label: "Actions", className: "text-center" } },
];

export const CountSheetDefaultColumnOrder = CountSheetReportColumns.map((column) => column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""));
export const CountSheetDefaultColumnVisibility: Record<string, boolean> = {
  sheetNo: true,
  countDate: true,
  fundType: true,
  pettyCashFundName: true,
  custodianName: false,
  totalCashOnHand: false,
  totalChecksOnHand: false,
  totalOutstandingPcvs: false,
  actualPettyCashOnHand: true,
  overShortAmount: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
  status: true,
  actions: true,
};

export const CountSheetDenominationsByCountry: Record<"PH", PettyCashCountDenominationItem[]> = {
  PH: [
    { denomination: 1000, label: "1,000.00", quantity: 0, amount: 0 },
    { denomination: 500, label: "500.00", quantity: 0, amount: 0 },
    { denomination: 200, label: "200.00", quantity: 0, amount: 0 },
    { denomination: 100, label: "100.00", quantity: 0, amount: 0 },
    { denomination: 50, label: "50.00", quantity: 0, amount: 0 },
    { denomination: 20, label: "20.00", quantity: 0, amount: 0 },
    { denomination: 10, label: "10.00", quantity: 0, amount: 0 },
    { denomination: 5, label: "5.00", quantity: 0, amount: 0 },
    { denomination: 1, label: "1.00", quantity: 0, amount: 0 },
    { denomination: 0.25, label: "0.25", quantity: 0, amount: 0 },
    { denomination: 0.10, label: "0.10", quantity: 0, amount: 0 },
    { denomination: 0.05, label: "0.05", quantity: 0, amount: 0 },
    { denomination: 0.01, label: "0.01", quantity: 0, amount: 0 },
  ],
};

export const DefaultCountSheetFormValues: CountSheetFormValues = {
  sheetNo: "",
  countDate: new Date().toISOString().slice(0, 10),
  countTime: "02:00 PM",
  fundType: "PETTY_CASH",
  pettyCashFundName: "Petty Cash",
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
  denominations: CountSheetDenominationsByCountry.PH.map((d) => ({ ...d })),
  checks: [],
  vouchers: [],
};

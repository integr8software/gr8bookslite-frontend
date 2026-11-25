import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import type { BankDeposit } from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";

export const BankDepositHref = getModuleRoute("BD");
export const BankDepositApiPath = "/cash-receipt/bank-deposit";
export const BankDepositStatusLabels = { DRAFT: "Draft", POSTED: "Posted", CANCELLED: "Cancelled" } as const;
export const BankDepositStatusFilterOptions = [
  { value: "all", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "POSTED", label: "Posted" },
  { value: "CANCELLED", label: "Cancelled" },
];
export const BankDepositPageSizeOptions = [5, 10, 15, 20, 25, 50];
export const BankDepositDefaultSorting: SortingState = [
  { id: "depositDate", desc: true },
  { id: "transactionNo", desc: true },
];
export const BankDepositTableColumns: ColumnDef<BankDeposit>[] = [
  { accessorKey: "transactionNo", header: "Deposit No.", size: 170, enableHiding: false },
  { accessorKey: "depositDate", header: "Deposit Date", size: 150 },
  {
    id: "bankAccount",
    accessorFn: (deposit) => `${deposit.bankAccount.bankName} ${deposit.bankAccount.accountNumber}`,
    header: "Bank Account",
    size: 230,
  },
  { accessorKey: "depositSlipNo", header: "Slip / Reference", size: 180 },
  { id: "items", accessorFn: (deposit) => deposit.details.length, header: "Items", size: 90, meta: { className: "text-center" } },
  { accessorKey: "totalAmount", header: "Total", size: 170, meta: { className: "text-right [&>div]:justify-end" } },
  { accessorKey: "status", header: "Status", size: 140, meta: { className: "text-center" } },
  { id: "actions", header: "Actions", size: 120, enableSorting: false, enableHiding: false, meta: { className: "text-center" } },
];
export const BankDepositSourceTypeLabels = {
  OFFICIAL_RECEIPT: "Official Receipt",
  COLLECTION_RECEIPT: "Collection Receipt",
  ACKNOWLEDGEMENT_RECEIPT: "Acknowledgement Receipt",
  PROVISIONAL_RECEIPT: "Provisional Receipt",
} as const;

export const BankDepositSourceRoutes = {
  OFFICIAL_RECEIPT: getModuleRoute("OR"),
  COLLECTION_RECEIPT: getModuleRoute("CR"),
  ACKNOWLEDGEMENT_RECEIPT: getModuleRoute("AR"),
  PROVISIONAL_RECEIPT: getModuleRoute("PVR"),
} as const;

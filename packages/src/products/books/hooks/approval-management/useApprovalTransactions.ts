import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, useReactTable } from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
  GetApprovalManagementModules,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import { BillingQueryKeys } from "@gr8books/frontend/products/books/services/sales/billing/BillingQueryKeys";
import { SalesQuotationQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationQueryKeys";
import { SalesOrderQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderQueryKeys";
import { WarehouseInventoryStockQueryKeys } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockQueryKeys";
import { DeliveryReceiptQueryKeys } from "@gr8books/frontend/products/books/services/inventory/delivery-receipt/DeliveryReceiptQueryKeys";
import { ApprovalManagementHref } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalManagementConstants";
import {
  AllApproversFilter,
  AllModulesFilter,
  AllRulesFilter,
  ApprovedStatus,
} from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import {
  ApprovalTransactionColumns,
  createApproverOptions,
  createModuleOptions,
  createRuleOptions,
  mapApprovalTransactionRow,
  matchesTransactionFilters,
} from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import type {
  ApprovalTransactionApiRecord,
  ApprovalTransactionRow,
} from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { canSetCashAdvanceApprovalAmount } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import { useCashAdvanceRowApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceRowApproval";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashAdvanceRelatedApprovalModules } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherQueryKeys";
import { DisbursementVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherQueryKeys";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";

type ApprovalTransactionAction = "approve" | "disapprove";
type ApprovalTransactionActionVariables = Parameters<typeof ApproveApprovalTransaction>[0];

export type ApprovalTransactionActionDialogState = {
  action: ApprovalTransactionAction;
  record: ApprovalTransactionRow;
  remarks: string;
};

export function useApprovalTransactions() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deepLinkModuleCode = searchParams.get("moduleCode") ?? "APV";
  const deepLinkReferenceId = searchParams.get("referenceId");
  const deepLinkReferenceNo = searchParams.get("referenceNo");
  const returnTo = searchParams.get("returnTo");
  const handledDeepLinkRef = useRef<string | null>(null);
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [query, setQuery] = useState("");
  const [mobileTab, setMobileTab] = useState<"mine" | "all">("mine");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileVisibleCount, setMobileVisibleCount] = useState(20);
  const [selectedModuleCode, setSelectedModuleCode] = useState(AllModulesFilter);
  const [selectedRuleId, setSelectedRuleId] = useState(AllRulesFilter);
  const [selectedApproverId, setSelectedApproverId] = useState(AllApproversFilter);
  const [previewTransaction, setPreviewTransaction] = useState<ApprovalTransactionRow | null>(null);
  const [actionDialog, setActionDialog] = useState<ApprovalTransactionActionDialogState | null>(null);
  const eligibleForAmountApproval = Boolean(
    actionDialog?.action === "approve" && canSetCashAdvanceApprovalAmount(actionDialog.record.transaction),
  );
  const cashAdvanceApproval = useCashAdvanceRowApproval({
    referenceId: actionDialog?.record.referenceId,
    enabled: eligibleForAmountApproval,
  });
  const canSetApprovedAmount = eligibleForAmountApproval && cashAdvanceApproval.approvalAmountEnabled;
  const modulesQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.modules(activeCompanyId),
    queryFn: GetApprovalManagementModules,
    enabled: activeCompanyId !== null,
    placeholderData: [],
  });
  const transactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null,
    placeholderData: [],
  });
  const rows = useMemo(() => (transactionsQuery.data ?? []).map(mapApprovalTransactionRow), [transactionsQuery.data]);

  useEffect(() => {
    const deepLinkKey = `${deepLinkModuleCode}:${deepLinkReferenceId ?? ""}`;
    // Do not consume a deep link from cached approval data: a newly submitted
    // PO may not be in that cache until this page's network refresh completes.
    if (!deepLinkReferenceId || !transactionsQuery.isFetchedAfterMount || handledDeepLinkRef.current === deepLinkKey) {
      return;
    }

    handledDeepLinkRef.current = deepLinkKey;
    const targetTransaction = rows.find((row) => row.moduleScope === deepLinkModuleCode && row.referenceId === deepLinkReferenceId);

    setSelectedModuleCode(deepLinkModuleCode);
    setQuery(targetTransaction?.referenceNo ?? deepLinkReferenceNo ?? "");
    if (targetTransaction) {
      setPreviewTransaction(targetTransaction);
    }

    const returnQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
    router.replace(`${ApprovalManagementHref}/approval-transactions${returnQuery}`, { scroll: false });
  }, [deepLinkModuleCode, deepLinkReferenceId, deepLinkReferenceNo, returnTo, router, rows, transactionsQuery.isFetchedAfterMount]);

  const moduleOptions = useMemo(() => createModuleOptions(rows, modulesQuery.data ?? []), [modulesQuery.data, rows]);
  const ruleOptions = useMemo(() => createRuleOptions(rows, selectedModuleCode), [rows, selectedModuleCode]);
  const approverOptions = useMemo(
    () => createApproverOptions(rows, selectedModuleCode, selectedRuleId),
    [rows, selectedModuleCode, selectedRuleId],
  );
  const filteredRows = useMemo(
    () =>
      rows.filter((row) =>
        matchesTransactionFilters(row, {
          approverId: selectedApproverId,
          moduleCode: selectedModuleCode,
          query,
          ruleId: selectedRuleId,
        }),
      ),
    [query, rows, selectedApproverId, selectedModuleCode, selectedRuleId],
  );
  const mobileRows = useMemo(
    () => (mobileTab === "mine" ? filteredRows.filter((row) => row.canAct) : filteredRows),
    [filteredRows, mobileTab],
  );
  const mobilePendingCount = useMemo(() => filteredRows.filter((row) => row.canAct).length, [filteredRows]);

  useEffect(() => {
    setMobileVisibleCount(20);
  }, [mobileTab, query, selectedModuleCode, selectedRuleId, selectedApproverId]);
  const approveMutation = useTransactionStatusMutation("approve", ApproveApprovalTransaction, closeAfterApproval);
  const disapproveMutation = useTransactionStatusMutation("disapprove", DisapproveApprovalTransaction, closeActionSurfaces);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    columns: ApprovalTransactionColumns,
    data: filteredRows,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  useEffect(() => {
    if (selectedRuleId !== AllRulesFilter && !ruleOptions.some(({ value }) => value === selectedRuleId)) {
      setSelectedRuleId(AllRulesFilter);
    }
  }, [ruleOptions, selectedRuleId]);

  useEffect(() => {
    if (selectedApproverId !== AllApproversFilter && !approverOptions.some(({ value }) => value === selectedApproverId)) {
      setSelectedApproverId(AllApproversFilter);
    }
  }, [approverOptions, selectedApproverId]);

  return {
    actionDialog,
    approveMutation,
    approverOptions,
    cancelActionDialog,
    confirmActionDialog,
    disapproveMutation,
    filteredRows,
    moduleOptions,
    mobileFiltersOpen,
    mobilePendingCount,
    mobileRows,
    mobileTab,
    mobileVisibleCount,
    openActionDialog,
    previewTransaction,
    query,
    ruleOptions,
    selectedApproverId,
    selectedModuleCode,
    selectedRuleId,
    setPreviewTransaction,
    setQuery,
    setSelectedApproverId,
    setSelectedModuleCode,
    setSelectedRuleId,
    setMobileFiltersOpen,
    setMobileTab,
    setMobileVisibleCount,
    table,
    transactionsQuery,
    updateActionRemarks,
    canSetApprovedAmount,
    cashAdvanceApproval,
  };

  function useTransactionStatusMutation(
    action: ApprovalTransactionAction,
    mutationFn: (payload: ApprovalTransactionActionVariables) => Promise<ApprovalTransactionApiRecord>,
    onDone: (updatedTransaction: ApprovalTransactionApiRecord) => void,
  ) {
    return useMutation({
      mutationFn,
      onSuccess: async (updatedTransaction) => {
        if (updatedTransaction.moduleScope === "CV" || updatedTransaction.moduleScope === "DV") {
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: updatedTransaction.moduleScope === "CV" ? CashVoucherQueryKeys.all : DisbursementVoucherQueryKeys.all,
            }),
            queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.all(activeCompanyId, activeBranchId) }),
          ]);
        }
        if (CashAdvanceRelatedApprovalModules.includes(updatedTransaction.moduleScope)) {
          await queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
        }
        queryClient.setQueryData<ApprovalTransactionApiRecord[]>(
          ApprovalManagementQueryKeys.transactions(activeCompanyId),
          (transactions = []) =>
            transactions.map((transaction) => (transaction.id === updatedTransaction.id ? updatedTransaction : transaction)),
        );
        if (action === "approve") {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: PurchaseOrderQueryKeys.orders() }),
            queryClient.invalidateQueries({ queryKey: PurchaseOrderQueryKeys.recordPrefix() }),
            queryClient.invalidateQueries({ queryKey: PurchaseRequestQueryKeys.requests() }),
          ]);
        }
        if (updatedTransaction.moduleScope === "B") {
          await queryClient.invalidateQueries({ queryKey: BillingQueryKeys.all(activeCompanyId, activeBranchId) });
        }
        if (updatedTransaction.moduleScope === "SQ") {
          await queryClient.invalidateQueries({ queryKey: SalesQuotationQueryKeys.requests(activeCompanyId) });
        }
        if (updatedTransaction.moduleScope === "SO") {
          await queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) });
        }
        if (updatedTransaction.moduleScope === "DR") {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: DeliveryReceiptQueryKeys.receipts(activeCompanyId) }),
            queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) }),
            queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() }),
          ]);
        }
        toast.success(
          action === "approve" && updatedTransaction.status !== ApprovedStatus
            ? "Approval recorded. Waiting for the remaining approver(s)."
            : `Transaction ${action === "approve" ? "approved" : "disapproved"}.`,
        );
        onDone(updatedTransaction);
      },
      onError: () => toast.error(`Could not ${action} this transaction.`),
    });
  }

  function openActionDialog(action: ApprovalTransactionAction, record: ApprovalTransactionRow) {
    cashAdvanceApproval.reset();
    setActionDialog({ action, record, remarks: "" });
  }

  function updateActionRemarks(remarks: string) {
    setActionDialog((current) => (current ? { ...current, remarks } : current));
  }

  function cancelActionDialog() {
    if (approveMutation.isPending || disapproveMutation.isPending) {
      return;
    }

    setActionDialog(null);
  }

  function confirmActionDialog() {
    if (!actionDialog) {
      return;
    }

    const hasApprovedAmount = canSetApprovedAmount;
    if (eligibleForAmountApproval && (cashAdvanceApproval.error || cashAdvanceApproval.isLoading)) return;

    const payload = {
      data: {
        remarks: actionDialog.remarks.trim() || null,
        ...(hasApprovedAmount ? { cashAdvanceRows: cashAdvanceApproval.cashAdvanceRows } : {}),
      },
      transactionId: actionDialog.record.id,
    };

    if (actionDialog.action === "approve") {
      approveMutation.mutate(payload);
      return;
    }

    disapproveMutation.mutate(payload);
  }

  function closeActionSurfaces() {
    setPreviewTransaction(null);
    setActionDialog(null);
  }

  function closeAfterApproval(updatedTransaction: ApprovalTransactionApiRecord) {
    closeActionSurfaces();
    if (updatedTransaction.status === ApprovedStatus && returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
      router.push(returnTo);
    }
  }
}

import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { AccountsPayableVoucherHref } from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { fetchAccountsPayableVoucher } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { AccountsPayableVoucherQueryKeys } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherQueryKeys";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { getPettyCashReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { parseCashDisbursementReference } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherReferenceData";
import {
  createCashVoucherReferenceRows,
  findCashVoucherReferenceApvId,
  getCashVoucherApvIdsByNumber,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherReferenceData";
import { useFundReferenceRow } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReferenceRow";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import type { CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherQueryKeys";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { getRequestForPaymentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { useRequestForPaymentVoucherSource } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentVoucherSource";
import { createRequestForPaymentReferenceRows, formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { createRequestForPaymentVoucherReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcessData";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { usePettyCashWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherWorkflowSources";

const getReferenceNumber = (reference: string) => reference.replace(/^[A-Z]+:\s*/i, "").trim().toUpperCase();

export function useCashVoucherReferenceRows(values: CashVoucherFormValues) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const rows = useMemo(() => createCashVoucherReferenceRows(values), [values]);
  const references = rows.map((row) => parseCashDisbursementReference(row.moduleRefNo, row.sourceModule));
  const replenishmentNumbers = references.flatMap((reference) => reference.replenishmentNumber ? [reference.replenishmentNumber] : []);
  const cashAdvanceNumbers = references.flatMap((reference) => reference.cashAdvanceNumber ? [reference.cashAdvanceNumber] : []);

  const cashAdvancesQuery = useQuery({
    queryKey: CashVoucherQueryKeys.referenceCashAdvances(companyId, cashAdvanceNumbers),
    queryFn: async () => {
      const records = await Promise.all(cashAdvanceNumbers.map(async (number) => {
        const response = await fetchCashAdvanceList({ search: number, limit: 100 });
        return response.data.find((record) => record.transNo.trim().toUpperCase() === number.toUpperCase());
      }));
      return records.filter((record) => record !== undefined);
    },
    enabled: companyId !== null && cashAdvanceNumbers.length > 0,
  });

  const replenishmentsQuery = useQuery({
    queryKey: CashVoucherQueryKeys.referenceReplenishments(companyId, replenishmentNumbers),
    queryFn: async () => {
      const records = await Promise.all(
        replenishmentNumbers.map(async (number) => {
          const response = await fetchPettyCashReplenishmentList({ search: number, limit: 100 });
          return response.data.find((record) => record.transactionNo.trim().toUpperCase() === number.toUpperCase());
        }),
      );
      return records.filter((record) => record !== undefined);
    },
    enabled: companyId !== null && replenishmentNumbers.length > 0,
  });
  const apvIdsByNumber = useMemo(() => getCashVoucherApvIdsByNumber(values.lineEntries), [values.lineEntries]);
  const apvIds = [...new Set(apvIdsByNumber.values())];
  const apvQueries = useQueries({
    queries: apvIds.map((id) => ({
      queryKey: AccountsPayableVoucherQueryKeys.detail(companyId, branchUnitId, id),
      queryFn: () => fetchAccountsPayableVoucher(id, { branchUnitId }),
      enabled: companyId !== null && branchUnitId !== null,
      retry: false,
    })),
  });
  const pettyCashSource = usePettyCashWorkflowSource(values.voucherReferenceNo).data;
  const requestForPayment = useRequestForPaymentVoucherSource({ sourceModule: values.sourceModule, voucherReferenceNo: values.voucherReferenceNo }).data;

  const currentVoucherNo = values.voucherNo.trim().toUpperCase();
  const linkedRows = rows.flatMap((row, index) => {
    const reference = references[index];
    const replenishment = reference.replenishmentNumber
      ? replenishmentsQuery.data?.find((item) => item.transactionNo.trim().toUpperCase() === reference.replenishmentNumber?.toUpperCase())
      : undefined;
    const cashAdvance = reference.cashAdvanceNumber
      ? cashAdvancesQuery.data?.find((item) => item.transNo.trim().toUpperCase() === reference.cashAdvanceNumber?.toUpperCase())
      : undefined;
    const paidRequest =
      requestForPayment && row.moduleRefNo.trim().toUpperCase() === requestForPayment.transactionNo.trim().toUpperCase() ? requestForPayment : undefined;
    if (paidRequest) {
      return [
        {
          ...row,
          displayRefNo: reference.displayRefNo,
          sourceModule: "Request for Payment",
          amount: formatRequestForPaymentAmount(paidRequest.amount),
          referenceDate: formatTransactionDisplayDate(paidRequest.documentDate),
          href: getRequestForPaymentViewLink(paidRequest.id),
        },
        ...createRequestForPaymentReferenceRows(paidRequest.formValues?.items ?? []),
        ...createRequestForPaymentVoucherReferenceRows(paidRequest.vouchers).filter((voucher) => voucher.moduleRefNo.trim().toUpperCase() !== currentVoucherNo),
      ];
    }
    const apvId = findCashVoucherReferenceApvId(apvIdsByNumber, row.moduleRefNo);
    if (apvId) {
      const apvDate = apvQueries[apvIds.indexOf(apvId)]?.data?.documentDate;
      return {
        ...row,
        displayRefNo: reference.displayRefNo,
        sourceModule: "Accounts Payable Voucher",
        referenceDate: apvDate ? formatTransactionDisplayDate(apvDate) : undefined,
        href: `${AccountsPayableVoucherHref}/view/${apvId}`,
      };
    }
    return {
      ...row,
      displayRefNo: reference.displayRefNo,
      referenceDate: cashAdvance?.documentDate ? formatTransactionDisplayDate(cashAdvance.documentDate) : undefined,
      href: cashAdvance
        ? getCashAdvanceViewLink(cashAdvance.id)
        : replenishment ? getPettyCashReplenishmentViewLink(replenishment.id) : undefined,
    };
  });
  const pettyCashRows = pettyCashSource
    ? [
        {
          moduleRefNo: pettyCashSource.pcr.no,
          sourceModule: "Petty Cash Replenishment",
          referenceDate: pettyCashSource.pcr.date ? formatTransactionDisplayDate(pettyCashSource.pcr.date) : undefined,
          href: getPettyCashReplenishmentViewLink(pettyCashSource.pcr.id),
        },
        ...pettyCashSource.pcvs.flatMap((voucher) => voucher.no ? [{
          moduleRefNo: voucher.no,
          sourceModule: "Petty Cash Voucher",
          referenceDate: voucher.date ? formatTransactionDisplayDate(voucher.date) : undefined,
          href: voucher.id ? getPettyCashVoucherViewLink(voucher.id) : undefined,
        }] : []),
      ]
    : [];
  const pettyCashNumbers = new Set(pettyCashRows.map((row) => getReferenceNumber(row.moduleRefNo)));
  const referenceRows = [...pettyCashRows, ...linkedRows.filter((row) => !pettyCashNumbers.has(getReferenceNumber(row.moduleRefNo)))];
  const fundReference = useFundReferenceRow(values.fundId, referenceRows);
  return {
    rows: fundReference.rows,
    fund: fundReference.fund,
    isFundDrawerOpen: fundReference.isDrawerOpen,
    closeFundDrawer: fundReference.closeDrawer,
  };
}

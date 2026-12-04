import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getPettyCashReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { parseCashDisbursementReference } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherReferenceData";
import { createCashVoucherReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherReferenceData";
import { useFundReferenceRow } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundReferenceRow";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentApi";
import type { CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherQueryKeys";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { getRequestForPaymentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { useRequestForPaymentVoucherSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/request-for-payment/useRequestForPaymentVoucherSource";
import { createRequestForPaymentReferenceRows, formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { createRequestForPaymentVoucherReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentProcessData";

export function useCashVoucherReferenceRows(values: CashVoucherFormValues) {
  const companyId = useAppStore((state) => state.activeCompanyId);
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
      // Process order, as in the Cash Advance flow: the request, its sources, then the other vouchers paying it.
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
    return {
      ...row,
      displayRefNo: reference.displayRefNo,
      referenceDate: cashAdvance?.documentDate ? formatTransactionDisplayDate(cashAdvance.documentDate) : undefined,
      href: cashAdvance
        ? getCashAdvanceViewLink(cashAdvance.id)
        : replenishment ? getPettyCashReplenishmentViewLink(replenishment.id) : undefined,
    };
  });
  // A fund establishment/increase: fill its row's date and View, or add the row when only fundId is saved.
  const fundReference = useFundReferenceRow(values.fundId, linkedRows);
  return {
    rows: fundReference.rows,
    fund: fundReference.fund,
    isFundDrawerOpen: fundReference.isDrawerOpen,
    closeFundDrawer: fundReference.closeDrawer,
  };
}

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCashAdvanceViewLink } from "@/app/src/constants/modules/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getPettyCashReplenishmentViewLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { parseCashDisbursementReference } from "@/app/src/data/modules/cash-disbursement/CashDisbursementReferenceData";
import { createCashVoucherReferenceRows } from "@/app/src/data/modules/cash-disbursement/cash-voucher/CashVoucherReferenceData";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { fetchCashAdvanceList } from "@/app/src/services/modules/cash-disbursement/cash-advance/CashAdvanceApi";
import { fetchPettyCashReplenishmentList } from "@/app/src/services/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentApi";
import type { CashVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { CashVoucherQueryKeys } from "@/app/src/services/modules/cash-disbursement/cash-voucher/CashVoucherQueryKeys";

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

  return rows.map((row, index) => {
    const reference = references[index];
    const replenishment = reference.replenishmentNumber
      ? replenishmentsQuery.data?.find((item) => item.transactionNo.trim().toUpperCase() === reference.replenishmentNumber?.toUpperCase())
      : undefined;
    const cashAdvance = reference.cashAdvanceNumber
      ? cashAdvancesQuery.data?.find((item) => item.transNo.trim().toUpperCase() === reference.cashAdvanceNumber?.toUpperCase())
      : undefined;
    return {
      ...row,
      displayRefNo: reference.replenishmentNumber,
      href: cashAdvance
        ? getCashAdvanceViewLink(cashAdvance.id)
        : replenishment ? getPettyCashReplenishmentViewLink(replenishment.id) : undefined,
    };
  });
}

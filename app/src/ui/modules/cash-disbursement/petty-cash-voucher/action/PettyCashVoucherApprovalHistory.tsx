import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";
import { TransactionApprovalHistory } from "@/app/src/ui/shared/transaction-setup/TransactionApprovalHistory";

export function PettyCashVoucherApprovalHistory({
  transaction,
  referenceId,
}: {
  transaction?: ApprovalTransactionApiRecord;
  referenceId?: string;
}) {
  return (
    <TransactionApprovalHistory
      moduleId={transaction?.moduleScope ?? "PCV"}
      referenceId={referenceId}
      transaction={transaction}
    />
  );
}

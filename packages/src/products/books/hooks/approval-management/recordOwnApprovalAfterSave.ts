import toast from "react-hot-toast";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/**
 * A document saved For Approval by a user who is its current approver records that approval right away.
 * Returns the reloaded record when an approval was recorded, otherwise the saved record unchanged.
 */
export async function recordOwnApprovalAfterSave<T extends { id: string; status: string; amount: number | string }>(
  record: T,
  moduleCode: string,
  reload: (id: string) => Promise<T>,
  branchUnitId?: number | null,
  /** Approval amount when it differs from the record amount (e.g. a journal total debit). */
  approvalAmount?: number,
): Promise<T> {
  if (record.status !== "For Approval") return record;
  const amount = approvalAmount ?? (Number(record.amount) || 0);
  const ownApproval = await ApproveOwnApprovalStep({ moduleCode, referenceId: record.id, amount, branchUnitId });
  if (ownApproval.error) toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
  return ownApproval.approved ? reload(record.id) : record;
}

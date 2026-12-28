import type {
  PostDatedCheckDetail,
  PostDatedCheckFormValues,
  PostDatedCheckRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import {
  TRANSACTION_ATTACHMENT_STATUS,
  type TransactionAttachment,
} from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

export function createPostDatedCheckDetail(index = 0): PostDatedCheckDetail {
  return {
    id: `pdc-${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
    lineNumber: index + 1,
    pdcDate: "",
    pdcBank: "",
    pdcNo: "",
    referenceNo: "",
    amount: 0,
    sourceDetailId: null,
  };
}

export function createNextPostDatedCheckDetail(
  previous: PostDatedCheckDetail,
  index: number,
  existingDetails: PostDatedCheckDetail[],
): PostDatedCheckDetail {
  return {
    ...createPostDatedCheckDetail(index),
    pdcBank: previous.pdcBank,
    pdcNo: getNextCheckNumber(previous, existingDetails),
  };
}

function getNextCheckNumber(previous: PostDatedCheckDetail, existingDetails: PostDatedCheckDetail[]) {
  const match = previous.pdcNo.match(/^(.*?)(\d+)$/);
  if (!match) return previous.pdcNo;

  const [, prefix, digits] = match;
  const normalizedBank = previous.pdcBank.trim().toLowerCase();
  const highestNumber = existingDetails.reduce((highest, detail) => {
    if (detail.pdcBank.trim().toLowerCase() !== normalizedBank) return highest;
    const candidate = detail.pdcNo.match(/^(.*?)(\d+)$/);
    if (!candidate || candidate[1].toLowerCase() !== prefix.toLowerCase()) return highest;
    const candidateNumber = BigInt(candidate[2]);
    return candidateNumber > highest ? candidateNumber : highest;
  }, BigInt(digits));
  const incremented = String(highestNumber + BigInt(1)).padStart(digits.length, "0");
  return `${prefix}${incremented}`;
}
export function createPostDatedCheckValues(): PostDatedCheckFormValues {
  return {
    registryNo: "",
    registryDate: todayDateValue(),
    partyId: "",
    partyCode: "",
    partyName: "",
    type: "Lodgment",
    remarks: "",
    details: [createPostDatedCheckDetail()],
  };
}
export function createPostDatedCheckValuesFromRecord(record: PostDatedCheckRecord): PostDatedCheckFormValues {
  return {
    registryNo: record.registryNo,
    registryDate: record.registryDate,
    partyId: record.partyId,
    partyCode: record.partyCode,
    partyName: record.partyName,
    type: record.type,
    remarks: record.remarks ?? "",
    details: record.details.map((detail) => ({ ...detail, referenceNo: detail.referenceNo ?? "" })),
  };
}
export function getPostDatedCheckAttachments(record?: PostDatedCheckRecord | null) {
  return (record?.attachments ?? []) as TransactionAttachment[];
}
/** A scan does not continue after a save, so an unfinished one is stored as failed and can be retried. */
export function createSavedPostDatedCheckAttachments(attachments: TransactionAttachment[]): TransactionAttachment[] {
  return attachments.map((attachment) =>
    attachment.status === TRANSACTION_ATTACHMENT_STATUS.SCANNING
      ? {
          ...attachment,
          status: TRANSACTION_ATTACHMENT_STATUS.FAILED,
          errorMessage: "The scan was not finished when the registry was saved.",
        }
      : attachment,
  );
}
export function renumberPostDatedCheckDetails(details: PostDatedCheckDetail[]) {
  return details.map((detail, index) => ({ ...detail, lineNumber: index + 1 }));
}
export function getPostDatedCheckTotal(details: Array<Pick<PostDatedCheckDetail, "amount">>) {
  return details.reduce((sum, detail) => sum + Math.round(Number(detail.amount || 0) * 100), 0) / 100;
}
export function getPostDatedCheckSourceId(detail: PostDatedCheckDetail) {
  return detail.sourceDetailId ?? detail.id;
}

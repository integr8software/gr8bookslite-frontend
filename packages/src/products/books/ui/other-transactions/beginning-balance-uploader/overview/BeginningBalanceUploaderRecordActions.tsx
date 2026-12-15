"use client";

import {
  canEditBeginningBalanceUploader,
  getBeginningBalanceUploaderEditLink,
  getBeginningBalanceUploaderViewLink,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { BeginningBalanceUploaderRecord } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function BeginningBalanceUploaderRecordActions({
  onDeleteRecord,
  record,
}: {
  record: BeginningBalanceUploaderRecord;
  onDeleteRecord: (record: BeginningBalanceUploaderRecord) => void;
}) {
  const canEdit = canEditBeginningBalanceUploader(record.status);

  return (
    <ModuleTableActions>
      <ModuleTableActionLink
        variant="view"
        href={getBeginningBalanceUploaderViewLink(record.id)}
        label={`View ${record.transactionNumber}`}
      />
      {canEdit ? (
        <ModuleTableActionLink
          variant="edit"
          href={getBeginningBalanceUploaderEditLink(record.id)}
          label={`Edit ${record.transactionNumber}`}
        />
      ) : null}
      <ModuleTableActionButton
        variant="delete"
        label={`Delete ${record.transactionNumber}`}
        onClick={() => onDeleteRecord(record)}
      />
    </ModuleTableActions>
  );
}

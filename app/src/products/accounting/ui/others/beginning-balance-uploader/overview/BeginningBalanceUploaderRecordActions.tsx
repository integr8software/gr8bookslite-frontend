"use client";

import {
  canEditBeginningBalanceUploader,
  getBeginningBalanceUploaderEditLink,
  getBeginningBalanceUploaderViewLink,
} from "@/app/src/products/accounting/constants/others/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { BeginningBalanceUploaderRecord } from "@/app/src/products/accounting/types/others/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableActions";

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

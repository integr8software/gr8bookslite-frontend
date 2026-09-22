"use client";

import {
  canEditBeginningBalanceUploader,
  getBeginningBalanceUploaderEditLink,
  getBeginningBalanceUploaderViewLink,
} from "@/app/src/constants/modules/others/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { BeginningBalanceUploaderRecord } from "@/app/src/types/modules/others/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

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

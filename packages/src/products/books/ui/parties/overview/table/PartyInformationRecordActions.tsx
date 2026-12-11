"use client";

import { PartiesHref } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { createPartyInformationRecordFromTableRecord } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import type {
  PartyInformationRecordActionsProps,
  PartyInformationStatus,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { useState } from "react";

export function PartyInformationRecordActions({
  record,
}: PartyInformationRecordActionsProps) {
  const [statusToSet, setStatusToSet] = useState<PartyInformationStatus | null>(
    null,
  );
  const { canUpdate, isMutating, updateRecord } = usePartiesStore((state) => ({
    canUpdate: state.permissions.canUpdate,
    isMutating: state.isMutating,
    updateRecord: state.updateRecord,
  }));
  const isStatusDialogOpen = statusToSet !== null;
  const statusLabel = statusToSet?.toLowerCase();

  function handleConfirmStatusChange() {
    if (!statusToSet) {
      return;
    }

    updateRecord({
      ...createPartyInformationRecordFromTableRecord(record),
      status: statusToSet,
      updatedAt: new Date().toISOString(),
    });
    setStatusToSet(null);
  }

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTooltip align="end" position="top" title="View">
          <ModuleTableActionLink
            variant="view"
            href={`${PartiesHref}/view/${record.id}`}
            label={`View ${record.name}`}
          />
        </ModuleTooltip>
        {canUpdate ? (
        <ModuleTooltip align="end" position="top" title="Edit">
          <ModuleTableActionLink
            variant="edit"
            href={`${PartiesHref}/edit/${record.id}`}
            label={`Edit ${record.name}`}
          />
        </ModuleTooltip>
        ) : null}
        {!canUpdate ? null : record.status === "Active" ? (
          <ModuleTooltip align="end" position="top" title="Set as Inactive">
            <ModuleTableActionButton
              disabled={isMutating}
              variant="inactive"
              label={`Set ${record.name} as inactive`}
              onClick={() => setStatusToSet("Inactive")}
            />
          </ModuleTooltip>
        ) : (
          <ModuleTooltip align="end" position="top" title="Set as Active">
            <ModuleTableActionButton
              disabled={isMutating}
              variant="active"
              label={`Set ${record.name} as active`}
              onClick={() => setStatusToSet("Active")}
            />
          </ModuleTooltip>
        )}
      </ModuleTableActions>
      <AppDialog
        isOpen={isStatusDialogOpen}
        title={`Set party as ${statusLabel}?`}
        description={`This will mark ${record.name} as ${statusLabel}.`}
        confirmLabel={
          statusToSet === "Inactive" ? "Set as Inactive" : "Set as Active"
        }
        tone={statusToSet === "Inactive" ? "deactivate" : "activate"}
        onCancel={() => setStatusToSet(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </>
  );
}

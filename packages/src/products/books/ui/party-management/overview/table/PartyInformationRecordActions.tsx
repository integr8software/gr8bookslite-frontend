"use client";

import { PartyManagementHref } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { createPartyInformationRecordFromTableRecord } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type {
  PartyInformationRecordActionsProps,
  PartyInformationStatus,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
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
  const { isMutating, updateRecord } = usePartyManagementStore((state) => ({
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
            href={`${PartyManagementHref}/view/${record.id}`}
            label={`View ${record.name}`}
          />
        </ModuleTooltip>
        <ModuleTooltip align="end" position="top" title="Edit">
          <ModuleTableActionLink
            variant="edit"
            href={`${PartyManagementHref}/edit/${record.id}`}
            label={`Edit ${record.name}`}
          />
        </ModuleTooltip>
        {record.status === "Active" ? (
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

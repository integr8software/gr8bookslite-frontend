"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ChevronRight, GripVertical, Plus } from "lucide-react";
import { memo, type CSSProperties } from "react";
import {
  AccountLevelLabels,
  AccountStatuses,
  NormalBalanceLabels,
} from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  getDropPlacementMode,
  isSpecificAccountLevel,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsData";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { formatAccountCode } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsCodeFormat";
import { useChartAccountCodeSettings } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountCodeSettings";
import type {
  ChartAccount,
  ChartOfAccountsDropPlacement,
  ChartOfAccountsPermissions,
  ChartOfAccountsTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { Badge, TypeBadge, joinClasses } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsControls";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type ChartOfAccountsTableRowViewProps = ChartOfAccountsTableRowProps & {
  dragAttributes?: ReturnType<typeof useDraggable>["attributes"];
  dragListeners?: ReturnType<typeof useDraggable>["listeners"];
  dropMode: ChartOfAccountsDropPlacement | null;
  isDragging?: boolean;
  rowRef?: (node: HTMLTableRowElement | null) => void;
  rowStyle?: CSSProperties;
};

export const ChartOfAccountsTableRow = memo(function ChartOfAccountsTableRow(props: ChartOfAccountsTableRowProps) {
  if (!props.canDragRows) {
    return <StaticChartOfAccountsTableRow {...props} />;
  }

  return <DraggableChartOfAccountsTableRow {...props} />;
}, areChartAccountRowsEqual);

function DraggableChartOfAccountsTableRow({ account, activeDragAccount, activeDropPlacement, ...props }: ChartOfAccountsTableRowProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef: setDraggableNodeRef,
    transform,
  } = useDraggable({
    id: account.id,
    disabled: !isSpecificAccountLevel(account),
  });
  const { isOver, setNodeRef: setDroppableNodeRef } = useDroppable({
    id: account.id,
  });
  const targetIsSpecific = isSpecificAccountLevel(account);
  const dropPlacementMode = getDropPlacementMode({
    activeDragAccount,
    placement: activeDropPlacement ?? "before",
    targetAccount: account,
    targetIsSpecific,
  });
  const dropMode = isOver && !isDragging && activeDropPlacement ? dropPlacementMode : null;
  const rowStyle: CSSProperties = {
    transform: CSS.Translate.toString(transform),
  };

  function setRowNodeRef(node: HTMLTableRowElement | null) {
    setDraggableNodeRef(node);
    setDroppableNodeRef(node);
  }

  return (
    <ChartOfAccountsTableRowView
      {...props}
      account={account}
      activeDragAccount={activeDragAccount}
      activeDropPlacement={activeDropPlacement}
      dragAttributes={attributes}
      dragListeners={listeners}
      dropMode={dropMode}
      isDragging={isDragging}
      rowRef={setRowNodeRef}
      rowStyle={rowStyle}
    />
  );
}

function StaticChartOfAccountsTableRow(props: ChartOfAccountsTableRowProps) {
  return <ChartOfAccountsTableRowView {...props} dropMode={null} />;
}

function ChartOfAccountsTableRowView({
  account,
  activeDragAccount,
  canDragRows,
  dragAttributes,
  dragListeners,
  dropMode,
  expandedIds,
  isDragging = false,
  level,
  parentAccount,
  parentPath,
  permissions,
  rowRef,
  rowStyle,
  showHierarchyGuides,
  showParentColumn,
  visibleColumnIds,
  onAddChild,
  onEdit,
  onStatusChange,
  onDelete,
  onToggleExpanded,
  onView,
}: ChartOfAccountsTableRowViewProps) {
  const codeSettings = useChartAccountCodeSettings();
  const accountIsSpecific = isSpecificAccountLevel(account);
  const renderedColumnIds = visibleColumnIds.filter((columnId) => showParentColumn || columnId !== "parentPath");
  const firstRenderedColumnId = renderedColumnIds[0];
  const addTitleParentAccount = accountIsSpecific ? parentAccount : account;
  const canAddAccountTitle = !activeDragAccount && permissions.canCreate && Boolean(addTitleParentAccount);

  function renderCell(columnId: string) {
    const showDropIndicator = dropMode && columnId === firstRenderedColumnId;

    switch (columnId) {
      case "accountNumber":
        return (
          <td key={columnId} className="relative px-5 py-4 font-semibold text-darknavy">
            {showDropIndicator ? <DropPlacementIndicator mode={dropMode} accountTitle={account.accountTitle} /> : null}
            {formatAccountCode(account.accountNumber, codeSettings)}
          </td>
        );
      case "accountTitle":
        return (
          <td key={columnId} className="relative px-5 py-4">
            {showDropIndicator ? <DropPlacementIndicator mode={dropMode} accountTitle={account.accountTitle} /> : null}
            <AccountTitleCell
              account={account}
              canDrag={canDragRows && accountIsSpecific}
              expandedIds={expandedIds}
              dragAttributes={dragAttributes}
              dragListeners={dragListeners}
              level={level}
              showHierarchyGuides={showHierarchyGuides}
              onToggleExpanded={onToggleExpanded}
            />
            {canAddAccountTitle && addTitleParentAccount ? (
              <AddAccountTitleButton parentAccount={addTitleParentAccount} onAddChild={onAddChild} />
            ) : null}
          </td>
        );
      case "parentPath":
        return (
          <td key={columnId} className="px-5 py-4 text-darknavy/70">
            <span className="line-clamp-2 text-sm font-medium" title={parentPath}>
              {parentPath || "--"}
            </span>
          </td>
        );
      case "accountType":
        return (
          <td key={columnId} className="px-5 py-4 text-center">
            <TypeBadge type={account.accountType} />
          </td>
        );
      case "accountLevel":
        return (
          <td key={columnId} className="px-5 py-4 text-center">
            <Badge variant="gray">{AccountLevelLabels[account.accountLevel]}</Badge>
          </td>
        );
      case "statementSection":
        return (
          <td key={columnId} className="px-5 py-4 text-center text-darknavy">
            {account.statementSection}
          </td>
        );
      case "normalBalance":
        return (
          <td key={columnId} className="px-5 py-4 text-center">
            <Badge variant={account.normalBalance === "DEBIT" ? "blue" : "violet"}>{NormalBalanceLabels[account.normalBalance]}</Badge>
          </td>
        );
      case "reportAlias":
        return (
          <td key={columnId} className="px-5 py-4 text-center text-darknavy">
            {account.showInReports ? account.reportAlias : ""}
          </td>
        );
      case "status":
        return (
          <td key={columnId} className="px-5 py-4 text-center">
            <Badge variant={account.status === "Active" ? "green" : "gray"}>{account.status}</Badge>
          </td>
        );
      case "createdBy":
        return (
          <td key={columnId} className="px-5 py-4">
            {account.createdBy ?? ""}
          </td>
        );
      case "createdAt":
        return (
          <td key={columnId} className="px-5 py-4">
            {formatDateTime(account.createdAt)}
          </td>
        );
      case "updatedBy":
        return (
          <td key={columnId} className="px-5 py-4">
            {account.updatedBy ?? ""}
          </td>
        );
      case "updatedAt":
        return (
          <td key={columnId} className="px-5 py-4">
            {formatDateTime(account.updatedAt)}
          </td>
        );
      case "actions":
        return (
          <td key={columnId} className="px-5 py-4 text-center">
            <RowActions account={account} permissions={permissions} onDelete={onDelete} onEdit={onEdit} onStatusChange={onStatusChange} onView={onView} />
          </td>
        );
      default:
        return null;
    }
  }

  return (
    <tr
      ref={rowRef}
      data-chart-account-id={account.id}
      style={rowStyle}
      className={joinClasses(
        "module-table-row group relative z-0 text-darknavy hover:z-30 focus-within:z-30",
        isDragging && "relative z-10 bg-skyblue/5 opacity-70 shadow-sm",
        dropMode === "before" && "border-t-2 border-skyblue bg-skyblue/[0.035]",
        dropMode === "after" && "border-b-2 border-skyblue bg-skyblue/[0.035]",
        dropMode === "inside" && "bg-skyblue/10 ring-1 ring-inset ring-skyblue/25",
      )}
    >
      {renderedColumnIds.map(renderCell)}
    </tr>
  );
}

function DropPlacementIndicator({ accountTitle, mode }: { accountTitle: string; mode: "before" | "inside" | "after" }) {
  if (mode === "inside") {
    return (
      <span
        className="pointer-events-none absolute left-3 top-1/2 z-20 inline-flex -translate-y-1/2 items-center gap-2 rounded-full border border-skyblue/30 bg-white px-2.5 py-1 text-[11px] font-bold uppercase text-skyblue shadow-[0_8px_24px_rgba(14,165,233,0.18)]"
        aria-hidden="true"
      >
        <span className="h-2 w-2 rounded-full bg-skyblue" />
        Place inside {accountTitle}
      </span>
    );
  }

  return (
    <span
      className={joinClasses(
        "pointer-events-none absolute left-0 right-[calc(-100vw)] z-20 h-0.5 bg-skyblue shadow-[0_0_0_3px_rgba(14,165,233,0.14)]",
        mode === "after" ? "-bottom-1" : "-top-1",
      )}
      aria-hidden="true"
    >
      <span className="absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-skyblue shadow-sm" />
      <span className="absolute left-8 top-1/2 -translate-y-1/2 rounded-full border border-skyblue/30 bg-white px-2.5 py-1 text-[11px] font-bold uppercase text-skyblue shadow-[0_8px_24px_rgba(14,165,233,0.18)]">
        Place {mode} {accountTitle}
      </span>
    </span>
  );
}

function AccountTitleCell({
  account,
  canDrag,
  expandedIds,
  dragAttributes,
  dragListeners,
  level,
  showHierarchyGuides,
  onToggleExpanded,
}: {
  account: ChartAccount;
  canDrag: boolean;
  expandedIds: Set<string>;
  dragAttributes?: ReturnType<typeof useDraggable>["attributes"];
  dragListeners?: ReturnType<typeof useDraggable>["listeners"];
  level: number;
  showHierarchyGuides: boolean;
  onToggleExpanded: (accountId: string) => void;
}) {
  const hasChildren = Boolean(account.children?.length);

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {showHierarchyGuides && level > 0 ? (
        <div className="flex self-stretch" aria-hidden="true">
          {Array.from({ length: level }).map((_, index) => {
            const isCurrentLevel = index === level - 1;

            return (
              <span key={index} className="relative block w-5 shrink-0">
                <span className="absolute -bottom-px left-1/2 top-[-1rem] border-l border-darknavy/20" />
                {isCurrentLevel ? (
                  <>
                    <span className="absolute left-1/2 top-1/2 h-px w-3.5 border-t border-darknavy/20" />
                  </>
                ) : null}
              </span>
            );
          })}
        </div>
      ) : null}
      {canDrag ? (
        <button
          type="button"
          aria-label={`Drag ${account.accountTitle}`}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-darknavy/40 transition hover:bg-skyblue/10 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30"
          {...dragAttributes}
          {...dragListeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
      {hasChildren ? (
        <button
          type="button"
          onClick={() => onToggleExpanded(account.id)}
          aria-expanded={expandedIds.has(account.id)}
          aria-label={`${expandedIds.has(account.id) ? "Collapse" : "Expand"} ${account.accountTitle}`}
          className="flex h-7 w-7 items-center justify-center rounded-md text-darknavy/50 transition hover:bg-white hover:text-skyblue"
        >
          <ChevronRight className={joinClasses("h-4 w-4 transition", expandedIds.has(account.id) && "rotate-90")} aria-hidden="true" />
        </button>
      ) : canDrag ? null : (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-darknavy/25" />
        </span>
      )}
      <div className="flex min-h-9 min-w-0 flex-1 flex-col justify-center">
        <p className="truncate font-semibold text-darknavy">{account.accountTitle}</p>
        {account.description ? <p className="truncate text-sm text-darknavy/60">{account.description}</p> : null}
      </div>
    </div>
  );
}

function AddAccountTitleButton({
  parentAccount,
  onAddChild,
}: {
  parentAccount: ChartAccount;
  onAddChild: (account: ChartAccount) => void;
}) {
  const addTitleLabel = `Add account title under ${parentAccount.accountTitle}`;

  return (
    <button
      type="button"
      aria-label={addTitleLabel}
      title={addTitleLabel}
      className="absolute bottom-0 left-1/2 z-20 inline-flex -translate-x-1/2 translate-y-1/2 items-center gap-1.5 rounded-full border border-skyblue/25 bg-white px-3 py-1 text-[11px] font-bold uppercase text-skyblue opacity-0 shadow-[0_8px_24px_rgba(14,165,233,0.16)] transition hover:border-skyblue/45 hover:bg-skyblue/5 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25 group-hover:opacity-100"
      onClick={(event) => {
        event.stopPropagation();
        onAddChild(parentAccount);
      }}
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      Add account title
    </button>
  );
}

function RowActions({
  account,
  permissions,
  onDelete,
  onEdit,
  onStatusChange,
  onView,
}: {
  account: ChartAccount;
  permissions: Omit<ChartOfAccountsPermissions, "canExport">;
  onDelete: (account: ChartAccount) => void;
  onEdit: (account: ChartAccount) => void;
  onStatusChange: (account: ChartAccount) => void;
  onView: (account: ChartAccount) => void;
}) {
  const nextStatus = account.status === AccountStatuses.Active ? AccountStatuses.Inactive : AccountStatuses.Active;
  const canManageAccount = permissions.canUpdate;

  return (
    <ModuleTableActions className="w-full !justify-center">
      {permissions.canView ? (
        <ModuleTableActionButton variant="view" label={`View ${account.accountTitle}`} onClick={() => onView(account)} />
      ) : null}
      {canManageAccount ? (
        <>
          <ModuleTableActionButton variant="edit" label={`Edit ${account.accountTitle}`} onClick={() => onEdit(account)} />
          <ModuleTableActionButton
            variant={nextStatus === AccountStatuses.Inactive ? "inactive" : "active"}
            label={`${nextStatus === AccountStatuses.Inactive ? "Deactivate" : "Activate"} ${account.accountTitle}`}
            onClick={() => onStatusChange(account)}
          />
          <ModuleTableActionButton variant="delete" label={`Delete ${account.accountTitle}`} onClick={() => onDelete(account)} />
        </>
      ) : null}
    </ModuleTableActions>
  );
}

function areChartAccountRowsEqual(previous: ChartOfAccountsTableRowProps, next: ChartOfAccountsTableRowProps) {
  return (
    previous.account === next.account &&
    previous.activeDragAccount === next.activeDragAccount &&
    previous.activeDropPlacement === next.activeDropPlacement &&
    previous.canDragRows === next.canDragRows &&
    previous.expandedIds === next.expandedIds &&
    previous.level === next.level &&
    previous.parentAccount === next.parentAccount &&
    previous.parentPath === next.parentPath &&
    previous.permissions === next.permissions &&
    previous.showHierarchyGuides === next.showHierarchyGuides &&
    previous.showParentColumn === next.showParentColumn &&
    previous.onAddChild === next.onAddChild &&
    previous.onEdit === next.onEdit &&
    previous.onStatusChange === next.onStatusChange &&
    previous.onDelete === next.onDelete &&
    previous.onToggleExpanded === next.onToggleExpanded &&
    previous.onView === next.onView &&
    areStringArraysEqual(previous.visibleColumnIds, next.visibleColumnIds)
  );
}

function areStringArraysEqual(previous: string[], next: string[]) {
  if (previous === next) {
    return true;
  }

  if (previous.length !== next.length) {
    return false;
  }

  return previous.every((value, index) => value === next[index]);
}

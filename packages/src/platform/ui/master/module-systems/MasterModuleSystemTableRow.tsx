import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, CircleOff, Edit3, Eye, ListTree, ToggleLeft, ToggleRight } from "lucide-react";
import {
  getMasterModuleSystemEditHref,
  getMasterModuleSystemSidebarHref,
  getMasterModuleSystemViewHref,
} from "@gr8books/frontend/platform/constants/master/module-systems/MasterModuleSystemConstants";
import type { MasterModuleSystem } from "@gr8books/frontend/platform/services/master/module-systems/MasterModuleSystemApi";
import type { MasterModuleSystemTableRowProps } from "@gr8books/frontend/platform/types/master/module-systems/MasterModuleSystemTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function MasterModuleSystemTableRow({ row, onToggleStatus }: MasterModuleSystemTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <MasterModuleSystemTableCell key={cell.id} align={isCenteredColumn(cell.column.id) ? "center" : "left"}>
          <MasterModuleSystemCellContent columnId={cell.column.id} record={row.original} onToggleStatus={onToggleStatus} />
        </MasterModuleSystemTableCell>
      ))}
    </tr>
  );
}

function isCenteredColumn(columnId: string) {
  return ["actions", "isActive", "modules"].includes(columnId);
}

function MasterModuleSystemCellContent({
  columnId,
  record,
  onToggleStatus,
}: {
  columnId: string;
  record: MasterModuleSystem;
  onToggleStatus: (record: MasterModuleSystem) => void;
}) {
  const ToggleIcon = record.isActive ? ToggleRight : ToggleLeft;

  switch (columnId) {
    case "name": {
      const systemCode = record.code?.toUpperCase() || "";
      const badgeConfig: Record<string, { label: string; badgeClass: string }> = {
        BOOKS: {
          label: "Books",
          badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        },
        PAYROLL: {
          label: "Payroll",
          badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
        },
        CRM: {
          label: "CRM",
          badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
        },
      };
      const badge = badgeConfig[systemCode];

      return (
        <div className="flex items-center gap-2">
          <Link
            href={getMasterModuleSystemViewHref(record.id)}
            className="block max-w-full truncate text-left text-sm font-semibold text-darknavy transition hover:text-skyblue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20"
          >
            {record.name}
          </Link>
          {badge ? (
            <span className={joinClasses("rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase", badge.badgeClass)}>
              {badge.label}
            </span>
          ) : (
            <span className="rounded border border-darknavy/10 bg-offwhite px-1.5 py-0.5 text-[10px] font-mono font-bold text-darknavy/50">
              {record.code}
            </span>
          )}
        </div>
      );
    }
    case "description":
      return <p className="line-clamp-2 text-sm text-darknavy/60">{record.description || "No description"}</p>;
    case "modules":
      return <p className="text-sm font-semibold text-darknavy">{record.moduleCount}</p>;
    case "isActive":
      return (
        <span
          className={joinClasses(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
            record.isActive ? "bg-emerald-50 text-emerald-700" : "bg-coralpink/10 text-coralpink",
          )}
        >
          {record.isActive ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <CircleOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {record.isActive ? "Active" : "Inactive"}
        </span>
      );
    case "actions":
      return (
        <ModuleActionMenu
          className="!justify-center"
          label={`Open actions for ${record.name}`}
          items={[
            {
              href: getMasterModuleSystemViewHref(record.id),
              icon: Eye,
              label: "View",
              type: "link",
            },
            {
              href: getMasterModuleSystemEditHref(record.id),
              icon: Edit3,
              label: "Edit",
              type: "link",
            },
            {
              href: getMasterModuleSystemSidebarHref(record.id),
              icon: ListTree,
              label: "Configure Sidebar",
              type: "link",
            },
            {
              icon: ToggleIcon,
              label: record.isActive ? "Inactivate" : "Activate",
              onSelect: () => onToggleStatus(record),
              tone: record.isActive ? "danger" : "default",
              type: "button",
            },
          ]}
        />
      );
    default:
      return null;
  }
}

function MasterModuleSystemTableCell({ align = "left", children }: { align?: "center" | "left"; children: ReactNode }) {
  return (
    <td className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy", align === "center" ? "text-center" : "text-left")}>
      {children}
    </td>
  );
}

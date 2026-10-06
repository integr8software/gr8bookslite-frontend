import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

export function ModuleDataEntryHeader({
  actions,
  contentId,
  description,
  entryCountLabel,
  isCollapsed = false,
  onToggleCollapse,
  sectionNumber,
  collapseAtEnd = false,
  showTitle = true,
  title,
}: {
  actions?: ReactNode;
  contentId?: string;
  description?: string;
  entryCountLabel: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  sectionNumber?: number | string;
  collapseAtEnd?: boolean;
  showTitle?: boolean;
  title: ReactNode;
}) {
  return (
    <div className="relative z-50 flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-t-lg border-b border-slate-200/90 bg-slate-50/75 px-3 py-0 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {collapseAtEnd && onToggleCollapse ? (
          <button
            type="button"
            aria-controls={contentId}
            aria-expanded={!isCollapsed}
            onClick={onToggleCollapse}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            {showTitle && sectionNumber !== undefined ? (
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-center text-xs font-bold leading-none shadow-sm ${moduleAccentClassNames.solidBackground} ${moduleAccentClassNames.solidContrastText}`}>
                {sectionNumber}
              </span>
            ) : null}
            {showTitle ? <span role="heading" aria-level={2} className="min-w-0 truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</span> : null}
            {!isCollapsed ? (
              <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-black">
                {entryCountLabel}
              </span>
            ) : null}
          </button>
        ) : (
          <div className="flex min-w-0 items-center gap-2.5">
            {showTitle && sectionNumber !== undefined ? (
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-center text-xs font-bold leading-none shadow-sm ${moduleAccentClassNames.solidBackground} ${moduleAccentClassNames.solidContrastText}`}>
                {sectionNumber}
              </span>
            ) : null}
            {showTitle ? (
              onToggleCollapse ? (
              <button
                type="button"
                aria-controls={contentId}
                aria-expanded={!isCollapsed}
                onClick={onToggleCollapse}
                className="inline-flex items-center gap-1.5 text-left text-base font-semibold text-black"
              >
                {title}
                <ChevronDown className={`h-4 w-4 text-darknavy/55 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} aria-hidden="true" />
              </button>
              ) : <h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</h2>
            ) : null}
            <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-black">
              {entryCountLabel}
            </span>
          </div>
        )}
        {description ? <p className="mt-1 text-sm text-black">{description}</p> : null}
      </div>
      {(actions && !(collapseAtEnd && isCollapsed)) || (collapseAtEnd && onToggleCollapse) ? (
        <div className="flex shrink-0 items-center justify-end gap-1.5">
          {actions && !(collapseAtEnd && isCollapsed) ? <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5">{actions}</div> : null}
          {collapseAtEnd && onToggleCollapse ? (
            <button
              type="button"
              aria-controls={contentId}
              aria-expanded={!isCollapsed}
              onClick={onToggleCollapse}
              className="inline-flex h-8 w-4 shrink-0 items-center justify-center rounded-md text-darknavy/55 transition hover:bg-offwhite"
              aria-label={isCollapsed ? "Expand section" : "Collapse section"}
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

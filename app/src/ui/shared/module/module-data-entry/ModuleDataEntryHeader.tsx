import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function ModuleDataEntryHeader({
  actions,
  contentId,
  description,
  entryCountLabel,
  isCollapsed = false,
  onToggleCollapse,
  showTitle = true,
  title,
}: {
  actions?: ReactNode;
  contentId?: string;
  description?: string;
  entryCountLabel: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  showTitle?: boolean;
  title: ReactNode;
}) {
  return (
    <div className="relative z-50 flex shrink-0 flex-col gap-2 rounded-t-lg border-b border-darknavy/10 bg-white px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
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
            ) : <div className="text-base font-semibold text-black">{title}</div>
          ) : null}
          <span className="inline-flex h-6 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-black">
            {entryCountLabel}
          </span>
        </div>
        {description ? <p className="mt-1 text-sm text-black">{description}</p> : null}
      </div>
      {actions ? <div className="flex w-full flex-wrap items-center gap-1.5 lg:w-auto lg:justify-end">{actions}</div> : null}
    </div>
  );
}

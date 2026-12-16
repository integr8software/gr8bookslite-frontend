import { AlertTriangle, Info } from "lucide-react";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

/**
 * A cell's message as a small icon with a tooltip, so every grid row keeps one compact height; the row is tinted instead
 * (user decision 2026-12-16, replacing message lines under cells). It sits left of a list's own clear and arrow buttons.
 */
export function SetupCellIssue({ message, tone = "error" }: { message: string; tone?: "error" | "info" }) {
  return (
    <span className="absolute right-14 top-1/2 inline-flex -translate-y-1/2" aria-live="polite">
      <ModuleTooltip title={tone === "error" ? "Fix this" : "Note"} description={message} position="top" align="end">
        <span
          className={joinClasses(
            "inline-flex size-5 items-center justify-center rounded-full border bg-white",
            tone === "error" ? "border-red-300 text-red-700" : "border-amber-400 text-amber-700",
          )}
          aria-label={message}
        >
          {tone === "error" ? <AlertTriangle aria-hidden className="size-3.5" /> : <Info aria-hidden className="size-3.5" />}
        </span>
      </ModuleTooltip>
    </span>
  );
}

import { useEffect, useRef } from "react";
import type { LucideIcon } from "lucide-react";

export type CustomizeReportContextMenuAction = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  isDanger?: boolean;
  isDisabled?: boolean;
  /** Draws a divider above this action. */
  hasDividerBefore?: boolean;
  shortcut?: string;
};

type CustomizeReportItemContextMenuProps = {
  actions: CustomizeReportContextMenuAction[];
  position: { x: number; y: number };
  title: string;
  onClose: () => void;
};

const MenuWidth = 208;

/** Right-click menu for the item list. Closes on outside click, Escape, scroll, or after an action. */
export function CustomizeReportItemContextMenu({ actions, onClose, position, title }: CustomizeReportItemContextMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    menuRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const left = Math.min(position.x, window.innerWidth - MenuWidth - 8);
  const top = Math.min(position.y, window.innerHeight - (actions.length * 32 + 48));

  return (
    <div
      className="fixed z-[200] rounded-md border border-slate-200 bg-white py-1 text-xs shadow-lg"
      onContextMenu={(event) => event.preventDefault()}
      ref={menuRef}
      role="menu"
      style={{ left, top: Math.max(8, top), width: MenuWidth }}
    >
      <p className="truncate px-3 pb-1 pt-1.5 text-[10px] font-bold uppercase text-slate-400">{title}</p>
      {actions.map((action) => (
        <div key={action.label}>
          {action.hasDividerBefore ? <div className="my-1 h-px bg-slate-100" /> : null}
          <button
            className={`flex h-8 w-full items-center gap-2 px-3 text-left font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              action.isDanger ? "text-red-600 hover:bg-red-50 focus:bg-red-50" : "text-slate-700 hover:bg-orange-50 hover:text-orange-700 focus:bg-orange-50"
            } outline-none`}
            disabled={action.isDisabled}
            onClick={() => {
              onClose();
              action.onSelect();
            }}
            role="menuitem"
            type="button"
          >
            <action.icon className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1">{action.label}</span>
            {action.shortcut ? <span className="text-[10px] font-normal text-slate-400">{action.shortcut}</span> : null}
          </button>
        </div>
      ))}
    </div>
  );
}

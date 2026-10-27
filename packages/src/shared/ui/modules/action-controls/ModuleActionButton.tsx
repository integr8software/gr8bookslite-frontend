"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes } from "react";
import { ChevronDown, Save, type LucideIcon } from "lucide-react";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export type ModuleActionButtonMenuItem = {
  disabled?: boolean;
  icon?: LucideIcon;
  label: string;
  onSelect?: () => void;
};

type ModuleActionButtonProps = {
  className?: string;
  disabled?: boolean;
  icon?: LucideIcon;
  label?: string;
  menuItems?: ModuleActionButtonMenuItem[];
  menuLabel?: string;
  onAction?: () => void;
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  variant?: "primary" | "secondary";
};

export function ModuleActionButton({
  className,
  disabled = false,
  icon: SaveIcon = Save,
  label = "Save",
  menuItems = [],
  menuLabel = "Open action options",
  onAction,
  type = "button",
  variant = "primary",
}: ModuleActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const hasMenuItems = menuItems.length > 0;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!hasMenuItems) {
    return (
      <button
        type={type}
        disabled={disabled}
        onClick={onAction}
        className={joinClasses(
          variant === "secondary"
            ? moduleHeaderActionClassNames.secondary
            : "inline-flex h-10 min-w-24 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-4",
          "disabled:cursor-not-allowed disabled:opacity-55",
          variant === "primary" ? getModuleActionButtonToneClassName(variant) : undefined,
          className,
        )}
      >
        <SaveIcon className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>
    );
  }

  return (
    <div ref={containerRef} className={joinClasses("relative inline-flex h-10 shrink-0", className)}>
      <button
        type={type}
        disabled={disabled}
        onClick={onAction}
        className={joinClasses(
          "inline-flex h-10 min-w-24 items-center justify-center gap-2 rounded-l-md rounded-r-none border px-4 text-sm font-semibold shadow-sm transition focus-visible:z-10 focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-55",
          variant === "primary" ? "border-r-white/20" : "border-r-darknavy/10",
          getModuleActionButtonToneClassName(variant),
        )}
      >
        <SaveIcon className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>
      <button
        type="button"
        aria-label={menuLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={menuId}
        disabled={disabled}
        onClick={() => setIsOpen((current) => !current)}
        className={joinClasses(
          "inline-flex h-10 w-10 items-center justify-center rounded-l-none rounded-r-md border shadow-sm transition focus-visible:z-10 focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-55",
          variant === "primary" ? "border-l-white/20" : "border-l-darknavy/10",
          getModuleActionButtonToneClassName(variant),
        )}
      >
        <ChevronDown className={joinClasses("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
      </button>
      {isOpen ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-[calc(100%+0.375rem)] z-30 grid w-44 gap-1 rounded-lg border border-darknavy/10 bg-white p-1.5 text-left shadow-[0_18px_46px_rgba(33,39,56,0.18)]"
        >
          {menuItems.map((item) => (
            <ModuleActionButtonMenuItemView key={item.label} item={item} onClose={() => setIsOpen(false)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function getModuleActionButtonToneClassName(variant: "primary" | "secondary") {
  if (variant === "primary") {
    return moduleAccentClassNames.button;
  }

  return joinClasses(
    "border-darknavy/10 bg-white text-darknavy/75 shadow-darknavy/5 hover:text-darknavy",
    moduleAccentClassNames.hoverBorder,
    moduleAccentClassNames.hoverSoftBackground,
    moduleAccentClassNames.focusRing,
  );
}

function ModuleActionButtonMenuItemView({ item, onClose }: { item: ModuleActionButtonMenuItem; onClose: () => void }) {
  const ItemIcon = item.icon;

  return (
    <button
      type="button"
      role="menuitem"
      disabled={item.disabled}
      onClick={() => {
        onClose();
        item.onSelect?.();
      }}
      className={joinClasses(
        "flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold text-darknavy/72 transition hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent",
        moduleAccentClassNames.hoverSoftBackground,
        moduleAccentClassNames.focusRing,
      )}
    >
      {ItemIcon ? <ItemIcon className="h-4 w-4 shrink-0 text-darknavy/50" aria-hidden="true" /> : null}
      {item.label}
    </button>
  );
}

import { ChevronDown, Minus, Shapes } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  createCustomizeReportShapeSvg,
  CustomizeReportShapeDefinitions,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportShapeData";
import type { CustomizeReportShapeKind } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

type CustomizeReportShapesMenuProps = {
  buttonClassName: string;
  onAddLine: () => void;
  onAddShape: (kind: CustomizeReportShapeKind) => void;
};

const ShapeCategories = ["Basic shapes", "Arrows", "Stars & symbols"] as const;

/** "Shapes" toolbar button: a Word-style gallery of lines and shapes to drop on the page. */
export function CustomizeReportShapesMenu({ buttonClassName, onAddLine, onAddShape }: CustomizeReportShapesMenuProps) {
  const [menuPosition, setMenuPosition] = useState<{ left: number; top: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuPosition) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setMenuPosition(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuPosition(null);
      }
    }

    function handleClose() {
      setMenuPosition(null);
    }

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleClose);
    window.addEventListener("scroll", handleClose, true);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleClose);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, [menuPosition]);

  function toggleMenu() {
    if (menuPosition) {
      setMenuPosition(null);
      return;
    }

    // Fixed position: the toolbar scrolls sideways, which would clip an absolutely placed menu.
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      setMenuPosition({ left: Math.min(rect.left, window.innerWidth - 300), top: rect.bottom + 6 });
    }
  }

  function pick(action: () => void) {
    setMenuPosition(null);
    action();
  }

  return (
    <>
      <button
        aria-expanded={Boolean(menuPosition)}
        aria-haspopup="menu"
        className={`${buttonClassName} ${menuPosition ? "bg-orange-50 text-orange-600" : ""}`}
        onClick={toggleMenu}
        ref={buttonRef}
        title="Add a line or shape to the page"
        type="button"
      >
        <Shapes className="h-4 w-4" />
        Shapes
        <ChevronDown className="h-3 w-3 text-slate-400" />
      </button>

      {menuPosition ? (
        <div
          className="fixed z-[130] w-72 rounded-md border border-slate-200 bg-white p-2 shadow-lg"
          ref={menuRef}
          role="menu"
          style={{ left: menuPosition.left, top: menuPosition.top }}
        >
          <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Lines</p>
          <button
            className="mb-2 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600"
            onClick={() => pick(onAddLine)}
            role="menuitem"
            type="button"
          >
            <Minus className="h-4 w-4" />
            Straight line
            <span className="ml-auto text-[10px] font-normal text-slate-400">horizontal or vertical</span>
          </button>

          {ShapeCategories.map((category) => (
            <div className="mb-1" key={category}>
              <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">{category}</p>
              <div className="grid grid-cols-7 gap-1">
                {CustomizeReportShapeDefinitions.filter((definition) => definition.category === category).map((definition) => (
                  <button
                    aria-label={definition.label}
                    className="flex h-8 w-8 items-center justify-center rounded border border-transparent p-1.5 text-slate-600 transition hover:border-orange-200 hover:bg-orange-50"
                    key={definition.kind}
                    onClick={() => pick(() => onAddShape(definition.kind))}
                    role="menuitem"
                    title={definition.label}
                    type="button"
                  >
                    <span
                      className="block h-full w-full"
                      // Static markup built from our own shape table; no user input involved.
                      dangerouslySetInnerHTML={{
                        __html: createCustomizeReportShapeSvg({ kind: definition.kind, fill: "#e2e8f0", stroke: "#334155", strokeWidth: 1.25 }),
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}

import { HelpCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const CustomizeReportShortcuts = [
  { action: "Select an item", keys: "Click" },
  { action: "Select more than one", keys: "Ctrl or Shift + Click" },
  { action: "Select an area", keys: "Drag on an empty spot" },
  { action: "Type inside a text item", keys: "Double-click" },
  { action: "Move a little", keys: "Arrow keys" },
  { action: "Move 10 / 50 points", keys: "Shift / Ctrl + Arrow" },
  { action: "Delete selected item", keys: "Delete" },
  { action: "Undo / Redo", keys: "Ctrl + Z / Ctrl + Y" },
  { action: "Zoom in or out", keys: "Ctrl + Mouse wheel" },
];

export function CustomizeReportShortcutsPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-orange-600"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        title="Mouse and keyboard tips"
        type="button"
      >
        <HelpCircle className="h-4 w-4" />
        <span className="sr-only">Mouse and keyboard tips</span>
      </button>
      {isOpen ? (
        <div className="absolute right-0 top-10 z-40 w-80 rounded-md border border-slate-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-bold text-slate-800">Mouse and keyboard tips</p>
            <button
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              onClick={() => setIsOpen(false)}
              title="Close"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <dl className="space-y-1.5">
            {CustomizeReportShortcuts.map((shortcut) => (
              <div className="flex items-start justify-between gap-3 text-xs" key={shortcut.action}>
                <dt className="text-slate-600">{shortcut.action}</dt>
                <dd className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                  {shortcut.keys}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}

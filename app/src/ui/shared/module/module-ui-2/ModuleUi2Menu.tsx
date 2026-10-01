"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { MoreVertical } from "lucide-react";

export function ModuleUi2Menu({
  label = "More actions",
  buttonClassName = "",
  children,
}: {
  label?: string;
  buttonClassName?: string;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`grid h-10 w-10 place-items-center border border-[#9da9b9] bg-white text-[#243247] hover:bg-[#f2f4f7] ${buttonClassName}`}
      >
        <MoreVertical className="h-5 w-5" aria-hidden="true" />
      </button>
      {isOpen ? (
        <div
          className="absolute right-0 top-full z-50 mt-1 grid min-w-44 gap-1 border border-[#aeb5bf] bg-white p-1.5 shadow-lg"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("button")) setIsOpen(false);
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

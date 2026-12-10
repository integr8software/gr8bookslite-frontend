"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Landmark, Plus, Wallet } from "lucide-react";
import {
  PcfRfCountSheetAddHref,
  PcfRfCountSheetNewOptions,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";

/** "New PCF/RF Count Sheet" button: the user first chooses Petty Cash or Revolving Fund. */
export function PcfRfCountSheetNewMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-4 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        New PCF/RF Count Sheet
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>
      {isOpen ? (
        <div id={menuId} role="menu" className="absolute right-0 z-30 mt-1.5 w-72 overflow-hidden rounded-lg border border-darknavy/10 bg-white py-1 shadow-lg">
          {PcfRfCountSheetNewOptions.map((option) => {
            const Icon = option.fundType === "REVOLVING_FUND" ? Landmark : Wallet;
            return (
              <Link
                key={option.fundType}
                role="menuitem"
                href={`${PcfRfCountSheetAddHref}?fundType=${option.fundType}`}
                onClick={() => setIsOpen(false)}
                className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-skyblue/5 focus-visible:bg-skyblue/10 focus-visible:outline-none"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-skyblue" aria-hidden="true" />
                <span className="grid gap-0.5">
                  <span className="text-sm font-semibold text-darknavy">{option.label}</span>
                  <span className="text-xs text-darknavy/60">{option.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

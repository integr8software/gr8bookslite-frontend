"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useModuleDiscardPreference } from "@/app/src/hooks/shared/module/useModuleDiscardPreference";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";

export function ModuleUi2DiscardAction({
  href,
  hasChanges,
  mode,
  onDiscard,
  className = "",
}: {
  href: string;
  hasChanges: boolean;
  mode: "add" | "edit";
  onDiscard: () => void;
  className?: string;
}) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const { shouldReturnToList, updateShouldReturnToList } = useModuleDiscardPreference();

  return (
    <>
      {hasChanges ? (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          className={`inline-flex h-10 items-center gap-2 border border-[#9da9b9] bg-white px-3.5 text-sm font-semibold text-black hover:bg-[#f2f4f7] ${className}`}
        >
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
          Cancel
        </button>
      ) : (
        <Link
          href={href}
          className={`inline-flex h-10 items-center gap-2 border border-[#9da9b9] bg-white px-3.5 text-sm font-semibold text-black hover:bg-[#f2f4f7] ${className}`}
        >
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
          Cancel
        </Link>
      )}
      <AppDialog
        isOpen={isConfirming}
        cancelLabel="Keep Editing"
        confirmIcon={<X />}
        confirmLabel="Discard Changes"
        content={
          <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={shouldReturnToList} onChange={(event) => updateShouldReturnToList(event.target.checked)} />
            Return to list after discarding
          </label>
        }
        description={
          mode === "add" ? "Your unsaved changes will be removed." : "Unsaved changes will be removed. The transaction stays unchanged."
        }
        iconTone="neutral"
        title="Discard unsaved changes?"
        tone="neutral"
        onCancel={() => setIsConfirming(false)}
        onConfirm={() => {
          onDiscard();
          setIsConfirming(false);
          toast.success("Unsaved changes discarded.");
          if (shouldReturnToList) router.push(href);
        }}
      />
    </>
  );
}

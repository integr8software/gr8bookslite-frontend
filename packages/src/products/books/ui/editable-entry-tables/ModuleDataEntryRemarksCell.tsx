"use client";

import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { AppLimitedTextareaMaxLength } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleTextareaDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleTextareaDialog";

export function ModuleDataEntryRemarksCell({
  dialogTitle = "Remarks",
  inputId,
  inputName,
  isReadonly,
  onChange,
  placeholder = "Enter Remarks",
  subtitle,
  textareaId,
  value,
}: {
  dialogTitle?: string;
  inputId: string;
  inputName: string;
  isReadonly: boolean;
  onChange: (value: string) => void;
  placeholder?: string;
  subtitle?: string;
  textareaId: string;
  value: string;
}) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  return (
    <>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.5rem]">
        <input
          id={inputId}
          name={inputName}
          type="text"
          value={value}
          readOnly={isReadonly}
          maxLength={AppLimitedTextareaMaxLength}
          placeholder={isReadonly ? "" : placeholder}
          title={value || (isReadonly ? "" : placeholder)}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-full min-w-0 truncate border-0 bg-white px-1.5 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 read-only:cursor-default read-only:bg-white read-only:text-darknavy read-only:focus:ring-0"
        />
        <button
          type="button"
          onClick={() => setIsEditorOpen(true)}
          className="inline-flex h-8 items-center justify-center border-l border-darknavy/10 bg-white text-darknavy/65 transition hover:bg-skyblue/10 hover:text-darknavy focus:outline-none focus:ring-2 focus:ring-inset focus:ring-skyblue/35"
          aria-label={`Open ${dialogTitle.toLowerCase()}`}
          title={`Open ${dialogTitle}`}
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {isEditorOpen ? (
        <ModuleTextareaDialog
          detailLabel={null}
          isOpen
          isReadonly={isReadonly}
          title={dialogTitle}
          subtitle={subtitle}
          textareaId={textareaId}
          value={value}
          onClose={() => setIsEditorOpen(false)}
          onSave={(nextValue) => {
            onChange(nextValue);
            setIsEditorOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

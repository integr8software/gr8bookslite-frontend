import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function PostDatedCheckActionHeader({
  title,
  mode,
  canSubmit,
  editHref,
  hasDiscardableChanges,
  isReadonly,
  isSaving,
  onDiscard,
  onSaveDraft,
  onSubmit,
}: {
  title: string;
  mode: "add" | "edit" | "view";
  canSubmit: boolean;
  editHref: string;
  hasDiscardableChanges: boolean;
  isReadonly: boolean;
  isSaving: boolean;
  onDiscard: () => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
}) {
  const saveLabel = mode === "edit" ? "Update" : "Save";
  const draftLabel = `${saveLabel} As Draft`;

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      eyebrow="Cash receipt"
      title={title}
      description={isReadonly ? "Review this registry and its post-dated checks." : "Record a party and its post-dated checks."}
      actionsClassName="items-center gap-1"
      actions={
        isReadonly ? (
          <ModuleTransactionViewActions backHref={PostDatedCheckHref} editHref={editHref || undefined} />
        ) : (
          <>
            <Link href={PostDatedCheckHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            <ModuleDraftDiscardAction
              hasChanges={hasDiscardableChanges}
              href={PostDatedCheckHref}
              mode={mode === "edit" ? "edit" : "add"}
              onDiscard={onDiscard}
            />
            <div data-spotlight-id="post-dated-check-save">
              {canSubmit ? (
                <ModuleActionButton
                  disabled={isSaving}
                  label={isSaving ? "Saving..." : saveLabel}
                  menuItems={[{ label: draftLabel, onSelect: onSaveDraft }]}
                  onAction={onSubmit}
                />
              ) : (
                <ModuleActionButton disabled={isSaving} label={isSaving ? "Saving..." : draftLabel} onAction={onSaveDraft} />
              )}
            </div>
          </>
        )
      }
    />
  );
}

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleOff,
  Edit3,
  Save,
  UserCog,
  X,
} from "lucide-react";
import { UserRoleHref } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
  getNextUserStatus,
  type UserStatus,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { useUserRoleFormPage } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useUserRoleFormPage";
import { UserRoleForm } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleForm";
import { UserRoleNotFound } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleNotFound";
import { SuperAdminDeactivatedMessage } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function UserRoleFormPage() {
  return (
    <Suspense fallback={null}>
      <UserRoleFormPageInner />
    </Suspense>
  );
}

function UserRoleFormPageInner() {
  const page = useUserRoleFormPage();
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const nextStatus = page.existingUserRole
    ? getNextUserStatus(page.existingUserRole.status)
    : "Inactive";
  const StatusIcon = nextStatus === "Active" ? CheckCircle2 : CircleOff;
  const isActivationLocked = nextStatus === "Active" && Boolean(page.existingUserRole?.isDeactivatedBySuperAdmin);

  if (page.needsRecord && !page.existingUserRole) {
    return <UserRoleNotFound href={UserRoleHref} title="User Role Not Found" />;
  }

  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={
          page.mode === "view"
            ? "View User Role"
            : page.mode === "edit"
              ? "Edit User Role"
              : "New User Role"
        }
        description={
          page.existingUserRole?.isDefaultRole
            ? "Maintain access roles and permissions. This role was added from the Super Admin's default roles. Your changes apply to this company, but a Super Admin sync will replace them."
            : "Maintain access roles and permissions."
        }
        eyebrow={
          <>
            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
            User management
          </>
        }
        actions={
          <>
            {page.mode === "view" ? (
              <Link
                href={page.cancelHref}
                className={`${moduleHeaderActionClassNames.secondary} max-sm:w-full`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
            ) : null}
            {page.mode === "view" && page.editHref ? (
              <Link
                href={page.editHref}
                className={`${moduleHeaderActionClassNames.secondary} max-sm:w-full`}
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
            ) : null}
            {page.mode !== "view" ? (
              <Link
                href={page.cancelHref}
                className={`${moduleHeaderActionClassNames.secondary} max-sm:w-full`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </Link>
            ) : null}
            {page.existingUserRole ? (
              <button
                type="button"
                onClick={() => setIsStatusDialogOpen(true)}
                disabled={isActivationLocked}
                title={isActivationLocked ? SuperAdminDeactivatedMessage : undefined}
                className={
                  nextStatus === "Inactive"
                    ? `${moduleHeaderActionClassNames.danger} max-sm:w-full`
                    : `${moduleHeaderActionClassNames.secondary} max-sm:w-full disabled:cursor-not-allowed disabled:opacity-40`
                }
              >
                <StatusIcon className="h-4 w-4" aria-hidden="true" />
                {nextStatus === "Inactive" ? "Inactive" : "Active"}
              </button>
            ) : null}
            {!page.isReadonly ? (
              <button
                type="button"
                disabled={!page.canSave}
                onClick={() => page.validateBeforeSave() && setIsSaveDialogOpen(true)}
                className={`${moduleHeaderActionClassNames.primary} max-sm:w-full disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save
              </button>
            ) : null}
          </>
        }
      />
      <UserRoleForm
        errors={page.errors}
        isReadonly={page.isReadonly}
        permissionCatalog={page.permissionCatalog}
        values={page.values}
        onSubmit={page.handleSubmit}
        onUpdateAccessRoles={page.updateAccessRoles}
        onUpdateField={page.updateField}
      />
      <SaveConfirmDialog
        isOpen={isSaveDialogOpen}
        isPending={page.isMutating}
        mode={page.mode}
        noun="user role"
        pendingLabel={page.isRedirectingAfterSave ? "Loading..." : "Saving..."}
        onCancel={() => setIsSaveDialogOpen(false)}
        onConfirm={async () => {
          const submitResult = await page.submitForm();

          if (submitResult === "invalid") {
            setIsSaveDialogOpen(false);
          }
        }}
      />
      <StatusConfirmDialog
        entityName={page.existingUserRole?.name}
        isOpen={isStatusDialogOpen}
        isPending={page.isMutating}
        nextStatus={nextStatus}
        noun="user role"
        onCancel={() => setIsStatusDialogOpen(false)}
        onConfirm={page.handleStatusChange}
      />
    </section>
  );
}

function SaveConfirmDialog({
  isOpen,
  isPending,
  mode,
  noun,
  pendingLabel,
  onCancel,
  onConfirm,
}: {
  isOpen: boolean;
  isPending: boolean;
  mode: "add" | "edit" | "view";
  noun: string;
  pendingLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}) {
  const isEditMode = mode === "edit";

  return (
    <AppDialog
      isOpen={isOpen}
      isPending={isPending}
      title={isEditMode ? `Save changes to this ${noun}?` : `Save this ${noun}?`}
      description={
        isEditMode
          ? `This will update the selected ${noun} with your latest changes.`
          : `This will create a new ${noun} using the details you entered.`
      }
      confirmLabel="Save"
      pendingLabel={pendingLabel}
      iconTone="question"
      tone="default"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />

  );
}

function StatusConfirmDialog({
  entityName,
  isOpen,
  isPending,
  nextStatus,
  noun,
  onCancel,
  onConfirm,
}: {
  entityName?: string;
  isOpen: boolean;
  isPending: boolean;
  nextStatus: UserStatus;
  noun: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AppDialog
      isOpen={isOpen}
      isPending={isPending}
      title={`${nextStatus === "Inactive" ? "Deactivate" : "Activate"} ${noun}?`}
      description={`This will mark ${entityName ?? `the selected ${noun}`} as ${nextStatus.toLowerCase()}.`}
      confirmLabel={
        nextStatus === "Inactive" ? "Deactivate" : "Activate"
      }
      tone={nextStatus === "Inactive" ? "deactivate" : "activate"}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );

}

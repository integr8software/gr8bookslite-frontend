"use client";

import { useState, type FormEvent } from "react";
import {
	useParams,
	usePathname,
	useRouter,
	useSearchParams,
} from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
	UserManagementEditFromParam,
	UserManagementEditFromViewQuery,
	UserManagementEditFromViewValue,
	UserRoleHref,
} from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
	InitialUserRoleFormValues,
	getNextUserStatus,
	type UserRoleFormValues,
	type UserRoleRecord,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { useBranchUserRoleContext } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoleContext";
import {
	CreateBranchRole,
	GetBranchPermissionCatalog,
	GetBranchRole,
	UpdateBranchRole,
	UpdateBranchRoleStatus,
} from "@gr8books/frontend/products/books/services/system-administration/user-management/user-role/BranchUserRoleApi";
import { AuthQueryKeys } from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";
import { UserRoleQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/user-management/user-role/UserRoleQueryKeys";
import { UserListQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/user-management/users/UserListQueryKeys";
import type {
	UserManagementActionMode,
	UserRoleFormErrors,
} from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import { validateUserRoleForm } from "@gr8books/frontend/products/books/validations/system-administration/user-management/user-role/UserRoleValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useUserRoleFormPage() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const pathname = usePathname();
	const params = useParams<{ recordId?: string }>();
	const searchParams = useSearchParams();
	const { accessToken, branchId } = useBranchUserRoleContext();
	const mode = getActionMode(pathname);
	const wasOpenedFromView =
		mode === "edit" &&
		searchParams.get(UserManagementEditFromParam) ===
			UserManagementEditFromViewValue;
	const permissionCatalogQuery = useQuery({
		enabled: Boolean(accessToken && branchId),
		queryKey: UserRoleQueryKeys.permissionCatalog(branchId ?? ""),
		queryFn: async () => GetBranchPermissionCatalog(branchId ?? ""),
	});
	const permissionCatalog = permissionCatalogQuery.data ?? [];
	const canSave = permissionCatalog.length > 0 && !permissionCatalogQuery.isLoading;
	const existingUserRoleQuery = useQuery({
		enabled: Boolean(accessToken && branchId && params.recordId && mode !== "add"),
		queryKey:
			branchId && params.recordId
				? UserRoleQueryKeys.branchRole(branchId, params.recordId)
				: UserRoleQueryKeys.branchRole("", ""),
		queryFn: async () =>
			GetBranchRole(branchId ?? "", params.recordId ?? ""),
	});
	const existingUserRole = existingUserRoleQuery.data;
	const isReadonly = mode === "view";
	const existingFormValues: UserRoleFormValues = existingUserRole
		? {
				name: existingUserRole.name,
				description: existingUserRole.description,
				accessRoles: existingUserRole.accessRoles,
				status: existingUserRole.status,
			}
		: InitialUserRoleFormValues;
	const [draftValues, setDraftValues] = useState<UserRoleFormValues | null>(null);
	const values = draftValues ?? existingFormValues;
	const [errors, setErrors] = useState<UserRoleFormErrors>({});
	const [isRedirectingAfterSave, setIsRedirectingAfterSave] = useState(false);
	const viewHref = existingUserRole
		? `${UserRoleHref}/view/${existingUserRole.id}`
		: UserRoleHref;
	const submitHref =
		mode === "edit" && wasOpenedFromView
			? viewHref
			: UserRoleHref;
	const cancelHref =
		mode === "edit" && wasOpenedFromView
			? viewHref
			: UserRoleHref;
	const editHref = existingUserRole
		? `${UserRoleHref}/edit/${existingUserRole.id}?${UserManagementEditFromViewQuery}`
		: undefined;
	const createMutation = useMutation({
		mutationFn: async (nextValues: UserRoleFormValues) => {
			if (!branchId) {
				throw new Error("Select a branch before creating a user role.");
			}
			ensurePermissionCatalogAvailable(permissionCatalog);

			return CreateBranchRole(branchId, nextValues, permissionCatalog);
		},
		onSuccess: (createdRole) => {
			if (branchId) {
				queryClient.setQueryData<UserRoleRecord[]>(
					UserRoleQueryKeys.branchRoles(branchId),
					(current = []) => [...current, createdRole],
				);
				queryClient.invalidateQueries({
					queryKey: UserListQueryKeys.branchRoles(branchId),
				});
				queryClient.invalidateQueries({ queryKey: AuthQueryKeys.profiles() });
			}

			setIsRedirectingAfterSave(true);
			toast.success("User role created.");
			router.push(submitHref);
		},
		onError: (error) => {
			toast.error(
				getApiErrorMessage(error, "Could not save user role."),
			);
		},
	});
	const updateMutation = useMutation({
		mutationFn: async (nextValues: UserRoleFormValues) => {
			if (!branchId || !existingUserRole) {
				throw new Error("Select a branch before updating a user role.");
			}
			ensurePermissionCatalogAvailable(permissionCatalog);

			return UpdateBranchRole(
				branchId,
				existingUserRole.id,
				nextValues,
				permissionCatalog,
			);
		},
		onSuccess: (updatedRole) => {
			if (branchId) {
				queryClient.setQueryData<UserRoleRecord[]>(
					UserRoleQueryKeys.branchRoles(branchId),
					(current = []) =>
						current.map((role) =>
							role.id === updatedRole.id ? updatedRole : role,
						),
				);
				queryClient.setQueryData<UserRoleRecord>(
					UserRoleQueryKeys.branchRole(branchId, updatedRole.id),
					updatedRole,
				);
				queryClient.invalidateQueries({
					queryKey: UserListQueryKeys.branchRoles(branchId),
				});
				queryClient.invalidateQueries({ queryKey: AuthQueryKeys.profiles() });
			}

			setIsRedirectingAfterSave(true);
			toast.success("User role updated.");
			router.push(submitHref);
		},
		onError: (error) => {
			toast.error(
				getApiErrorMessage(error, "Could not save user role."),
			);
		},
	});
	const statusMutation = useMutation({
		mutationFn: async ({
			role,
			nextStatus,
		}: {
			role: UserRoleRecord;
			nextStatus: UserRoleRecord["status"];
		}) => {
			if (!branchId) {
				throw new Error("Select a branch before updating a user role.");
			}

			return UpdateBranchRoleStatus(branchId, role.id, nextStatus === "Active");
		},
		onSuccess: (updatedRole) => {
			if (branchId) {
				queryClient.setQueryData<UserRoleRecord>(
					UserRoleQueryKeys.branchRole(branchId, updatedRole.id),
					updatedRole,
				);
				queryClient.setQueryData<UserRoleRecord[]>(
					UserRoleQueryKeys.branchRoles(branchId),
					(current = []) =>
						current.map((role) =>
							role.id === updatedRole.id ? updatedRole : role,
						),
				);
				queryClient.invalidateQueries({
					queryKey: UserListQueryKeys.branchRoles(branchId),
				});
			}

			toast.success("User role status updated.");
			router.push(UserRoleHref);
		},
		onError: (error) => {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not update user role status.",
			);
		},
	});
	const isMutating =
		createMutation.isPending ||
		updateMutation.isPending ||
		statusMutation.isPending ||
		isRedirectingAfterSave;

	function updateField(
		field: keyof UserRoleFormValues,
		value: string | string[],
	) {
		if (isReadonly) return;
		setDraftValues((current) => ({
			...(current ?? values),
			[field]: value,
		}));
		setErrors((current) => ({ ...current, [field]: undefined }));
	}

	function updateAccessRoles(accessRoles: string[]) {
		updateField("accessRoles", accessRoles);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		void submitForm();
	}

	/** Runs before the save confirmation opens (validation first, then confirmation). */
	function validateBeforeSave() {
		const nextErrors = validateUserRoleForm(values);
		setErrors(nextErrors);
		if (Object.keys(nextErrors).length === 0) return true;
		toast.error("Please fill in all required fields correctly.");
		return false;
	}

	async function submitForm() {
		const nextErrors = validateUserRoleForm(values);

		if (Object.keys(nextErrors).length > 0) {
			setErrors(nextErrors);
			return "invalid";
		}

		if (!canSave) {
			toast.error(
				"The permission catalog is unavailable. Wait for it to load before saving.",
			);
			return "failed";
		}

		try {
			if (mode === "edit" && existingUserRole) {
				await updateMutation.mutateAsync(values);
			} else {
				await createMutation.mutateAsync(values);
			}

			return "saved";
		} catch {
			return "failed";
		}
	}

	function handleStatusChange() {
		if (!existingUserRole) {
			return;
		}

		statusMutation.mutate({
			role: existingUserRole,
			nextStatus: getNextUserStatus(existingUserRole.status),
		});
	}

	return {
		cancelHref,
		canSave,
		editHref,
		errors,
		existingUserRole,
		handleStatusChange,
		handleSubmit,
		isRedirectingAfterSave,
		isMutating,
		isReadonly,
		mode,
		permissionCatalog,
		needsRecord:
			(mode === "edit" || mode === "view") && !existingUserRoleQuery.isLoading,
		submitForm,
		validateBeforeSave,
		updateAccessRoles,
		updateField,
		values,
	};
}

function ensurePermissionCatalogAvailable(permissionCatalog: unknown[]) {
	if (permissionCatalog.length === 0) {
		throw new Error(
			"The permission catalog is unavailable. Wait for it to load before saving.",
		);
	}
}

function getActionMode(pathname: string): UserManagementActionMode {
	if (pathname.includes("/view/")) return "view";
	if (pathname.includes("/edit/")) return "edit";
	return "add";
}

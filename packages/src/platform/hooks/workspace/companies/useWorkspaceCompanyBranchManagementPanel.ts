"use client";

import {
	useMemo,
	useState,
	type ChangeEvent,
	type FormEvent,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
	FormatPhilippineContactNumber,
} from "@gr8books/frontend/shared/data/contact/ContactData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
	createWorkspaceCompanyBranchFormValues,
	createWorkspaceCompanyUnitPayload,
	getWorkspaceCompanyHeadOfficeBranch,
	getWorkspaceCompanyMainBranchOptions,
} from "@gr8books/frontend/platform/data/workspace/companies/WorkspaceCompanyBranchData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	createWorkspaceCompanyUnit,
	getWorkspaceCompanyUnits,
} from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyUnitApi";
import type { CreateCompanyUnitDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";
import type {
	WorkspaceCompanyBranchFormErrors,
	WorkspaceCompanyBranchFormValues,
	WorkspaceCompanyBranchManagementPanelProps,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyBranchTypes";
import type {
	WorkspaceCompanyBranchRecord,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import {
	validateWorkspaceCompanyBranchForm,
} from "@gr8books/frontend/platform/validations/workspace/companies/WorkspaceCompanyBranchValidation";

export function useWorkspaceCompanyBranchManagementPanel({
	cachedBranches,
	company,
}: WorkspaceCompanyBranchManagementPanelProps) {
	const queryClient = useQueryClient();
	const storedAccessToken = useAppStore((state) => state.accessToken);
	const accessToken = storedAccessToken;
	const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
	const [branchErrors, setBranchErrors] =
		useState<WorkspaceCompanyBranchFormErrors>({});
	const [branchValues, setBranchValues] =
		useState<WorkspaceCompanyBranchFormValues>(() =>
			createWorkspaceCompanyBranchFormValues(company),
		);
	const branchInitialValues = useMemo(
		() => createWorkspaceCompanyBranchFormValues(company),
		[company],
	);
	const companyBranchesQuery = useQuery({
		enabled: Boolean(company.id && accessToken),
		queryKey: WorkspaceCompanyQueryKeys.companyBranches(company.id),
		queryFn: async () => getWorkspaceCompanyUnits(company.id),
	});
	const branches = companyBranchesQuery.data ?? cachedBranches;
	const branchCount = companyBranchesQuery.isSuccess
		? branches.length
		: (company.totalBranches ?? cachedBranches.length);
	const mainBranchOptions = useMemo(
		() => getWorkspaceCompanyMainBranchOptions(branches),
		[branches],
	);
	const headOfficeBranch = useMemo(
		() => getWorkspaceCompanyHeadOfficeBranch(branches),
		[branches],
	);
	const createBranchMutation = useMutation({
		mutationFn: async (payload: CreateCompanyUnitDto) => {
			if (!accessToken) {
				throw new Error("Sign in again before adding a branch.");
			}

			return createWorkspaceCompanyUnit(company.id, payload);
		},
		onSuccess: (branch) => {
			queryClient.setQueryData<WorkspaceCompanyBranchRecord[]>(
				WorkspaceCompanyQueryKeys.companyBranches(company.id),
				(current = []) => [...current, branch],
			);
			void queryClient.invalidateQueries({
				queryKey: WorkspaceCompanyQueryKeys.branches(),
			});
			void queryClient.invalidateQueries({
				queryKey: WorkspaceCompanyQueryKeys.company(company.id),
			});
			void queryClient.invalidateQueries({
				queryKey: WorkspaceCompanyQueryKeys.companies(),
			});
			setBranchValues(branchInitialValues);
			setBranchErrors({});
			setIsSaveBranchConfirmOpen(false);
			setIsAddBranchOpen(false);
			toast.success("Branch created.");
		},
		onError: (error) => {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not create branch. Please try again.",
			);
		},
	});

	const [isSaveBranchConfirmOpen, setIsSaveBranchConfirmOpen] =
		useState(false);

	function openAddBranchDrawer() {
		setBranchValues(branchInitialValues);
		setBranchErrors({});
		setIsSaveBranchConfirmOpen(false);
		setIsAddBranchOpen(true);
	}

	function closeAddBranchDrawer() {
		if (createBranchMutation.isPending) {
			return;
		}

		setIsSaveBranchConfirmOpen(false);
		setIsAddBranchOpen(false);
		setBranchValues(branchInitialValues);
		setBranchErrors({});
	}

	function updateBranchField(
		field: keyof WorkspaceCompanyBranchFormValues,
		value: string | boolean,
	) {
		setBranchValues((current) => ({
			...current,
			[field]: value,
			...(field === "classification" && value === "satellite"
				? {
						isMain: false,
						linkedMainBranchId: headOfficeBranch?.id ?? "",
						tin: "",
					}
				: {}),
			...(field === "classification" && value === "branch"
				? {
						linkedMainBranchId: "",
						tin: current.tin,
					}
				: {}),
		}));
		setBranchErrors((current) => ({ ...current, [field]: undefined }));
	}

	function handleBranchInputChange(
		event: ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) {
		const value =
			event.target.name === "tin"
				? FormatTinNumber(event.target.value)
				: event.target.name === "contactNo"
					? FormatPhilippineContactNumber(event.target.value)
					: event.target.value;

		updateBranchField(
			event.target.name as keyof WorkspaceCompanyBranchFormValues,
			value,
		);
	}

	function handleCreateBranch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const nextErrors = validateWorkspaceCompanyBranchForm(branchValues);

		if (Object.keys(nextErrors).length > 0) {
			setBranchErrors(nextErrors);
			return;
		}

		setIsSaveBranchConfirmOpen(true);
	}

	function handleConfirmCreateBranch() {
		createBranchMutation.mutate(
			createWorkspaceCompanyUnitPayload(branchValues, headOfficeBranch),
		);
	}

	return {
		branchCount,
		branchErrors,
		branches,
		branchValues,
		closeAddBranchDrawer,
		handleBranchInputChange,
		handleConfirmCreateBranch,
		handleCreateBranch,
		isAddBranchOpen,
		isCreatingBranch: createBranchMutation.isPending,
		isLoadingBranches: companyBranchesQuery.isLoading,
		isSaveBranchConfirmOpen,
		mainBranchOptions,
		openAddBranchDrawer,
		setIsSaveBranchConfirmOpen,
		updateBranchField,
	};
}


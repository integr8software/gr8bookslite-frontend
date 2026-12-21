"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getWorkspaceUserSavedMessage, WorkspaceUsersManagementHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import { InitialWorkspaceCompanyUserFormValues } from "@gr8books/frontend/platform/data/workspace/companies/WorkspaceCompanyData";
import { useWorkspaceCompanyManagementStore } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyManagementStore";
import { FormatAddOnAmount } from "@gr8books/frontend/platform/data/billing/AddOnBillingData";
import {
	ClearAddOnPendingCheckoutDraft,
	SaveAddOnPendingCheckoutDraft,
} from "@gr8books/frontend/platform/data/billing/AddOnPendingCheckoutData";
import {
	GetAddOnQuote,
	RunAddOnDraft,
} from "@gr8books/frontend/platform/services/billing/AddOnBillingApi";
import {
	AddOnBillingQueryKeys,
	InvalidateAddOnBillingQueries,
} from "@gr8books/frontend/platform/services/billing/AddOnBillingQueryKeys";
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";
import { WorkspaceUserQueryKeys } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserQueryKeys";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import type {
	AddOnCompanyQuote,
	AddOnQuote,
} from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";
import { ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { WorkspaceAvailableEmployeePartiesResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
	AddExistingWorkspaceUser,
	GetAvailableWorkspaceEmployeeParties,
} from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserApi";
import type {
	WorkspaceCompanyRecord,
	WorkspaceCompanyUserFormErrors,
	WorkspaceCompanyUserFormValues,
	WorkspaceCompanyUserRecord,
	WorkspaceUserAccountType,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

import { validateWorkspaceCompanyUserForm } from "@gr8books/frontend/platform/validations/workspace/companies/WorkspaceCompanyValidation";

export type WorkspaceUserActionMode = "add" | "edit" | "view";

const WorkspaceUserEmailTakenMessage = "Email is already in use.";
const WorkspaceUserAlreadyHereMessage = "This person already has access in this workspace. Edit them instead.";
// Backend rejections that are about the typed email, shown under the Email field (lowercased for matching).
const WorkspaceUserEmailErrorFragments = [
	"email is already in use",
	"already has a gr8books account",
	"no gr8books account uses this email",
	"you already have access to this workspace",
	"can't be added",
	"already has access in this workspace",
	"hasn't finished setting up",
];

type WorkspaceUserActionFormOptions = {
	existingUser?: WorkspaceCompanyUserRecord;
	mode?: WorkspaceUserActionMode;
	onSaved?: () => void;
};

export function useWorkspaceUserActionForm(
	options: WorkspaceUserActionFormOptions = {},
) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const pathname = usePathname();
	const params = useParams<{ userId?: string }>();
	const {
		addCompanyUser,
		branches,
		companies,
		isLoading,
		isSaving,
		updateCompanyUser,
		users,
	} = useWorkspaceCompanyManagementStore((state) => ({
		addCompanyUser: state.addCompanyUser,
		branches: state.branches,
		companies: state.companies,
		isLoading: state.isLoading,
		isSaving: state.isMutating,
		updateCompanyUser: state.updateCompanyUser,
		users: state.users,
	}));
	const routeMode = pathname.includes("/view/")
		? "view"
		: pathname.includes("/edit/")
			? "edit"
			: "add";
	const mode = options.mode ?? routeMode;
	const isReadonly = mode === "view";
	const existingUser =
		options.existingUser ?? users.find((user) => user.id === params.userId);
	const isSharedAccount = mode !== "add" && Boolean(existingUser?.isSharedAccount);
	// A shared account's email belongs to another workspace too, so only its own workspace can correct it.
	const canEditEmail = mode === "add" || (existingUser?.status === "Pending" && !isSharedAccount);
	const existingUserValues = useMemo<WorkspaceCompanyUserFormValues | null>(
		() =>
			existingUser
				? {
						companyAssignments: existingUser.companyAssignments,
						contactNumber: existingUser.contactNumber,
						email: existingUser.email,
						name: existingUser.name,
					}
				: null,
		[existingUser],
	);
	const [draftValues, setDraftValues] =
		useState<WorkspaceCompanyUserFormValues | null>(null);
	const isSubmittingRef = useRef(false);
	const values =
		draftValues ?? existingUserValues ?? InitialWorkspaceCompanyUserFormValues;
	const [errors, setErrors] = useState<WorkspaceCompanyUserFormErrors>({});
	const [availableParties, setAvailableParties] = useState<Record<string, WorkspaceAvailableEmployeePartiesResponseDto>>({});
	const [loadedPartyLookupScope, setLoadedPartyLookupScope] = useState("");
	const [failedPartyLookupScope, setFailedPartyLookupScope] = useState("");
	const [partyLookupRetry, setPartyLookupRetry] = useState(0);
	const partyLookupScope = values.companyAssignments
		.filter((assignment) => assignment.branchIds.length > 0)
		.map((assignment) => `${assignment.companyId}:${assignment.branchIds[0]}`)
		.join(",");
	useEffect(() => {
		if (mode !== "add" || !partyLookupScope) return;
		let cancelled = false;
		void Promise.all(partyLookupScope.split(",").map(async (entry) => {
			const [companyId, branchUnitId] = entry.split(":");
			const parties = await GetAvailableWorkspaceEmployeeParties(companyId, branchUnitId);
			return [companyId, parties] as const;
		})).then((entries) => {
			if (!cancelled) {
				setAvailableParties(Object.fromEntries(entries));
				setLoadedPartyLookupScope(partyLookupScope);
				setFailedPartyLookupScope("");
			}
		}).catch(() => {
			if (!cancelled) {
				setAvailableParties({});
				setFailedPartyLookupScope(partyLookupScope);
			}
		});
		return () => { cancelled = true; };
	}, [partyLookupScope, mode, partyLookupRetry]);
	const partyLookupError = failedPartyLookupScope === partyLookupScope && Boolean(partyLookupScope);
	const isPartyLookupReady = mode !== "add" || !partyLookupScope || (loadedPartyLookupScope === partyLookupScope && !partyLookupError);
	const [pendingCompanyId, setPendingCompanyId] = useState<string | null>(null);
	// Every added user is paid first (prorated per company); quotes load as soon as companies are assigned.
	const addOnCompanyIds =
		mode === "add"
			? values.companyAssignments
					.map((assignment) => assignment.companyId)
					.join(",")
			: "";
	// Quotes live in the query cache (not kept after unmount) so creating a user, or a failed save that left
	// a payment unused, refreshes them through InvalidateAddOnBillingQueries without a page reload.
	const addOnQuoteState = useQueries({
		queries: (addOnCompanyIds ? addOnCompanyIds.split(",") : []).map((companyId) => ({
			gcTime: 0,
			queryKey: AddOnBillingQueryKeys.quote(companyId, "ADDITIONAL_USER"),
			queryFn: () => GetAddOnQuote(companyId, "ADDITIONAL_USER"),
		})),
		combine: (results) => {
			const isChecking = results.some((result) => result.isPending || result.isFetching);

			return {
				failed: !isChecking && results.some((result) => result.isError),
				isChecking,
				quotes: results.map((result) => result.data),
			};
		},
	});
	const isCheckingAddOns = addOnQuoteState.isChecking;
	const hasAddOnQuoteError = addOnQuoteState.failed;
	const addOnSummaryQuotes = useMemo<AddOnCompanyQuote[]>(
		() =>
			addOnCompanyIds && !addOnQuoteState.isChecking && !addOnQuoteState.failed
				? addOnCompanyIds.split(",").flatMap((companyId, index) => {
						const quote = addOnQuoteState.quotes[index];

						return quote
							? [
									{
										companyId,
										companyName:
											companies.find((company) => company.id === companyId)
												?.name ?? "Company",
										quote,
									},
								]
							: [];
					})
				: [],
		[addOnCompanyIds, addOnQuoteState, companies],
	);
	const addOnQuotes = useMemo(
		() => addOnSummaryQuotes.filter((entry) => entry.quote.requiresPayment),
		[addOnSummaryQuotes],
	);

	const availableCompanies = useMemo(
		() =>
			companies.filter(
				(company) =>
					isCompanyActiveForAssignment(company) &&
					!values.companyAssignments.some(
						(assignment) => assignment.companyId === company.id,
					),
			),
		[companies, values.companyAssignments],
	);
	const [selectedCompanyId, setSelectedCompanyId] = useState("");
	// No default pick: the user chooses a company explicitly before adding it.
	const effectiveSelectedCompanyId = availableCompanies.some(
		(company) => company.id === selectedCompanyId,
	)
		? selectedCompanyId
		: "";



	function updateField(field: keyof WorkspaceCompanyUserFormValues, value: string) {
		if (isReadonly) {
			return;
		}

		setDraftValues((current) => ({ ...(current ?? values), [field]: value }));
		setErrors((current) => ({ ...current, [field]: undefined }));
	}

	function setAccountType(accountType: WorkspaceUserAccountType) {
		if (mode !== "add") {
			return;
		}

		setDraftValues((current) => ({ ...(current ?? values), accountType }));
		setErrors({});
	}

	function setRequireAcceptance(requireAcceptance: boolean) {
		setDraftValues((current) => ({ ...(current ?? values), requireAcceptance }));
	}

	function updatePartyAssignment(companyId: string, partyId: string) {
		setDraftValues((current) => ({
			...(current ?? values),
			partyAssignments: [
				...((current ?? values).partyAssignments?.filter((entry) => entry.companyId !== companyId) ?? []),
				...(partyId ? [{ companyId, partyId }] : []),
			],
		}));
	}

	function updatePartyCode(companyId: string, partyCodeNo: string) {
		setDraftValues((current) => ({
			...(current ?? values),
			partyAssignments: [
				...((current ?? values).partyAssignments?.filter((entry) => entry.companyId !== companyId) ?? []),
				{ companyId, partyCodeNo },
			],
		}));
	}

	function addCompanyAssignment() {
		if (isReadonly || !pendingCompanyId) {
			return;
		}

		const targetCompany = companies.find(
			(item) => item.id === pendingCompanyId,
		);
		const defaultRoleId =
			targetCompany?.roles?.length === 1
				? targetCompany.roles[0].id
				: null;

		setDraftValues((current) => ({
			...(current ?? values),
			companyAssignments: [
				...(current ?? values).companyAssignments,
				{
					companyId: pendingCompanyId,
					branchIds: [],
					role: "USER",
					companyRoleId: defaultRoleId,
				},
			],
		}));
		setErrors((current) => ({ ...current, companyAssignments: undefined }));
		setSelectedCompanyId("");
		setPendingCompanyId(null);
	}


	function updateCompanyRole(
		companyId: string,
		role: "ADMIN" | "USER",
		companyRoleId?: string | null,
	) {
		if (isReadonly) {
			return;
		}

		setDraftValues((current) => ({
			...(current ?? values),
			companyAssignments: (current ?? values).companyAssignments.map(
				(assignment) =>
					assignment.companyId === companyId
						? {
								...assignment,
								role,
								companyRoleId:
									role === "ADMIN" ? null : (companyRoleId ?? null),
							}
						: assignment,
			),
		}));
	}

	function removeCompanyAssignment(companyId: string) {

		if (isReadonly) {
			return;
		}

		setDraftValues((current) => ({
			...(current ?? values),
			companyAssignments: (current ?? values).companyAssignments.filter(
				(assignment) => assignment.companyId !== companyId,
			),
			partyAssignments: (current ?? values).partyAssignments?.filter((entry) => entry.companyId !== companyId),
		}));
	}

	function toggleBranchAssignment(companyId: string, branchId: string) {
		if (isReadonly) {
			return;
		}

		const targetCompany = companies.find((c) => c.id === companyId);
		const allRoles = targetCompany?.roles ?? [];
		const directRoles = allRoles.filter(
			(r) => String(r.unitId) === String(branchId),
		);
		const branchApplicableRoles =
			directRoles.length > 0 ? directRoles : allRoles.filter((r) => !r.unitId);
		const defaultRoleId =
			branchApplicableRoles.length === 1
				? branchApplicableRoles[0].id
				: "";

		setDraftValues((current) => ({
			...(current ?? values),
			companyAssignments: (current ?? values).companyAssignments.map((assignment) => {
				if (assignment.companyId !== companyId) {
					return assignment;
				}

				const hasBranch = assignment.branchIds.includes(branchId);
				const nextBranchRoles = { ...(assignment.branchRoles ?? {}) };

				if (hasBranch) {
					delete nextBranchRoles[branchId];
				} else if (defaultRoleId) {
					nextBranchRoles[branchId] = defaultRoleId;
				}

				return {
					...assignment,
					branchIds: hasBranch
						? assignment.branchIds.filter((id) => id !== branchId)
						: [...assignment.branchIds, branchId],
					branchRoles: nextBranchRoles,
				};
			}),
		}));
	}

	function updateBranchRole(
		companyId: string,
		branchId: string,
		companyRoleId: string | null,
	) {
		if (isReadonly) {
			return;
		}

		setDraftValues((current) => ({
			...(current ?? values),
			companyAssignments: (current ?? values).companyAssignments.map((assignment) => {
				if (assignment.companyId !== companyId) {
					return assignment;
				}

				const nextBranchRoles = { ...(assignment.branchRoles ?? {}) };
				if (companyRoleId) {
					nextBranchRoles[branchId] = companyRoleId;
				} else {
					delete nextBranchRoles[branchId];
				}

				return {
					...assignment,
					branchRoles: nextBranchRoles,
				};
			}),
		}));
	}


	function openCompanyAssignmentConfirm() {
		if (!effectiveSelectedCompanyId) {
			return;
		}

		setPendingCompanyId(effectiveSelectedCompanyId);
	}

	function closeCompanyAssignmentConfirm() {
		setPendingCompanyId(null);
	}

	async function submit() {
		if (isReadonly || isSaving || isSubmittingRef.current) {
			return false;
		}

		if (!validate()) {
			return false;
		}

		const primaryCompanyId = values.companyAssignments[0]?.companyId;

		if (!primaryCompanyId) {
			return false;
		}

		isSubmittingRef.current = true;

		try {
			if (mode === "edit" && existingUser) {
				await updateCompanyUser(existingUser.id, {
					companyAssignments: values.companyAssignments,
					contactNumber: values.contactNumber.trim(),
					email: canEditEmail ? values.email.trim() : existingUser.email,
					name: values.name.trim(),
				});
				options.onSaved?.();

				if (!options.onSaved) {
					router.push(WorkspaceUsersManagementHref);
				}
				return true;
			}

			const newUser = {
				accountType: values.accountType,
				requireAcceptance: values.requireAcceptance,
				companyAssignments: values.companyAssignments,
				partyAssignments: values.partyAssignments,
				contactNumber: values.contactNumber.trim(),
				email: values.email.trim(),
				name: values.name.trim(),
			};

			if (hasAddOnQuoteError || isCheckingAddOns) {
				toast.error("Could not check the billing for this user. Please try again.");

				return false;
			}

			// Check the email with the backend before taking payment; every rejection runs before the payment check.
			if (addOnQuotes.length > 0 && values.accountType === "existing") {
				try {
					await AddExistingWorkspaceUser(newUser);
					finishSavedUser(getWorkspaceUserSavedMessage(newUser));

					return true;
				} catch (error) {
					if (!(error instanceof ApiClientError && error.status === 402)) {
						throw error;
					}
				}
			}

			if (addOnQuotes.length > 0) {
				// Pay first, one chargeable company at a time; the user is created when the last one is paid.
				const draft = {
					kind: "user" as const,
					payments: [],
					queue: addOnQuotes.map((entry) => ({
						amountLabel: FormatAddOnAmount(entry.quote),
						billingMode: entry.quote.billingMode,
						companyId: entry.companyId,
						companyName: entry.companyName,
						paidAttemptId: entry.quote.unusedPaymentAttemptId,
					})),
					returnTo: WorkspaceUsersManagementHref,
					values: newUser,
				};

				SaveAddOnPendingCheckoutDraft(draft);

				if ((await RunAddOnDraft(draft)) === "created") {
					ClearAddOnPendingCheckoutDraft();
					finishSavedUser(getWorkspaceUserSavedMessage(newUser));
				}

				return true;
			}

			await addCompanyUser(newUser);
			options.onSaved?.();

			if (!options.onSaved) {
				router.push(WorkspaceUsersManagementHref);
			}
			return true;
		} catch (error) {
			if (addOnQuotes.length > 0) {
				// Reload the quotes so a payment that was made but not used is picked up on retry.
				InvalidateAddOnBillingQueries(queryClient);
			}

			if (isWorkspaceUserEmailError(error)) {
				setErrors((current) => ({
					...current,
					email: error.message,
				}));
			}

			return false;
		} finally {
			isSubmittingRef.current = false;
		}
	}

	function finishSavedUser(message: string) {
		void queryClient.invalidateQueries({
			queryKey: WorkspaceUserQueryKeys.users(),
		});
		void queryClient.invalidateQueries({
			queryKey: WorkspaceCompanyQueryKeys.companies(),
		});
		void queryClient.invalidateQueries({
			queryKey: PartiesQueryKeys.all(),
		});
		void queryClient.invalidateQueries({
			queryKey: WorkspaceCompanyQueryKeys.managementSummaries(),
		});
		InvalidateAddOnBillingQueries(queryClient);
		toast.success(message);
		options.onSaved?.();

		if (!options.onSaved) {
			router.push(WorkspaceUsersManagementHref);
		}
	}

	function validate() {
		const nextErrors = validateWorkspaceCompanyUserForm(values);
		const submittedEmail = normalizeEmail(values.email);
		const userWithEmail = users.find(
			(user) =>
				normalizeEmail(user.email) === submittedEmail &&
				user.id !== existingUser?.id,
		);

		if (submittedEmail && userWithEmail) {
			nextErrors.email =
				values.accountType === "existing"
					? WorkspaceUserAlreadyHereMessage
					: WorkspaceUserEmailTakenMessage;
		}

		setErrors(nextErrors);

		return Object.keys(nextErrors).length === 0;
	}

	return {
		addOnQuotes,
		addOnSummaryQuotes,
		availableParties,
		isPartyLookupReady,
		partyLookupError,
		retryPartyLookup: () => setPartyLookupRetry((current) => current + 1),
		availableCompanies,
		branches,
		canEditEmail,
		closeCompanyAssignmentConfirm,
		companies,
		errors,
		existingUser,
		isLoading,
		isReadonly,
		isSharedAccount,
		isSaving: isSaving || isCheckingAddOns,
		mode,
		isCheckingAddOns,
		openCompanyAssignmentConfirm,
		pendingCompanyId,
		removeCompanyAssignment,
		selectedCompanyId: effectiveSelectedCompanyId,
		setAccountType,
		setRequireAcceptance,
		setSelectedCompanyId,
		submit,
		validate,
		toggleBranchAssignment,
		updateBranchRole,
		updateCompanyRole,
		updateField,
		updatePartyAssignment,
		updatePartyCode,
		values,
		confirmCompanyAssignment: addCompanyAssignment,
	};
}



function isWorkspaceUserEmailError(error: unknown): error is ApiClientError {
	if (!(error instanceof ApiClientError)) {
		return false;
	}

	const message = error.message.toLowerCase();

	return WorkspaceUserEmailErrorFragments.some((fragment) => message.includes(fragment));
}

function normalizeEmail(value: string) {
	return value.trim().toLowerCase();
}

function isCompanyActiveForAssignment(company: WorkspaceCompanyRecord) {
	const status = company.status;

	return status === "Active" || status === "Trialing" || status === "Trial";
}


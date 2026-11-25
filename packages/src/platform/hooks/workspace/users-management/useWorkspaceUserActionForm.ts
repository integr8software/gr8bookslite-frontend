"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { WorkspaceUsersManagementHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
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
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";
import { WorkspaceUserQueryKeys } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserQueryKeys";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type {
	AddOnCompanyQuote,
	AddOnQuote,
} from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";
import { ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { WorkspaceAvailableEmployeePartiesResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { GetAvailableWorkspaceEmployeeParties } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserApi";
import type {
	WorkspaceCompanyRecord,
	WorkspaceCompanyUserFormErrors,
	WorkspaceCompanyUserFormValues,
	WorkspaceCompanyUserRecord,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

import { validateWorkspaceCompanyUserForm } from "@gr8books/frontend/platform/validations/workspace/companies/WorkspaceCompanyValidation";

export type WorkspaceUserActionMode = "add" | "edit" | "view";

const WorkspaceUserEmailTakenMessage = "Email is already in use.";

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
	const canEditEmail = mode === "add" || existingUser?.status === "Pending";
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
	// Bumped after a failed save so the quotes reload and pick up a payment that was made but not used.
	const [addOnRefresh, setAddOnRefresh] = useState(0);
	const addOnScope = addOnCompanyIds ? `${addOnCompanyIds}#${addOnRefresh}` : "";
	const [loadedAddOns, setLoadedAddOns] = useState<{
		failed: boolean;
		quotes: { companyId: string; quote: AddOnQuote }[];
		scope: string;
	}>({ failed: false, quotes: [], scope: "" });
	useEffect(() => {
		if (!addOnScope) return;
		let cancelled = false;
		void Promise.all(
			addOnCompanyIds.split(",").map(async (companyId) => ({
				companyId,
				quote: await GetAddOnQuote(companyId, "ADDITIONAL_USER"),
			})),
		)
			.then((quotes) => {
				if (!cancelled) {
					setLoadedAddOns({
						failed: false,
						quotes,
						scope: addOnScope,
					});
				}
			})
			.catch(() => {
				if (!cancelled) {
					setLoadedAddOns({ failed: true, quotes: [], scope: addOnScope });
				}
			});
		return () => {
			cancelled = true;
		};
	}, [addOnScope, addOnCompanyIds]);
	const isCheckingAddOns =
		Boolean(addOnScope) && loadedAddOns.scope !== addOnScope;
	const addOnSummaryQuotes = useMemo<AddOnCompanyQuote[]>(
		() =>
			loadedAddOns.scope === addOnScope
				? loadedAddOns.quotes.map((entry) => ({
						...entry,
						companyName:
							companies.find((company) => company.id === entry.companyId)
								?.name ?? "Company",
					}))
				: [],
		[addOnScope, companies, loadedAddOns],
	);
	const addOnQuotes = useMemo(
		() => addOnSummaryQuotes.filter((entry) => entry.quote.requiresPayment),
		[addOnSummaryQuotes],
	);
	const hasAddOnQuoteError =
		loadedAddOns.scope === addOnScope && loadedAddOns.failed;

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
	const effectiveSelectedCompanyId =
		selectedCompanyId || availableCompanies[0]?.id || "";



	function updateField(field: keyof WorkspaceCompanyUserFormValues, value: string) {
		if (isReadonly) {
			return;
		}

		setDraftValues((current) => ({ ...(current ?? values), [field]: value }));
		setErrors((current) => ({ ...current, [field]: undefined }));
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
		setSelectedCompanyId(
			availableCompanies.find((company) => company.id !== pendingCompanyId)
				?.id ?? "",
		);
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
					void queryClient.invalidateQueries({
						queryKey: WorkspaceUserQueryKeys.users(),
					});
					void queryClient.invalidateQueries({
						queryKey: WorkspaceCompanyQueryKeys.companies(),
					});
					void queryClient.invalidateQueries({
						queryKey: PartyManagementQueryKeys.all(),
					});
					void queryClient.invalidateQueries({
						queryKey: WorkspaceCompanyQueryKeys.managementSummaries(),
					});
					toast.success("Workspace user created.");
					options.onSaved?.();

					if (!options.onSaved) {
						router.push(WorkspaceUsersManagementHref);
					}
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
				setAddOnRefresh((count) => count + 1);
			}

			if (isWorkspaceUserEmailTakenError(error)) {
				setErrors((current) => ({
					...current,
					email: WorkspaceUserEmailTakenMessage,
				}));
			}

			return false;
		} finally {
			isSubmittingRef.current = false;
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
			nextErrors.email = WorkspaceUserEmailTakenMessage;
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
		isSaving: isSaving || isCheckingAddOns,
		mode,
		isCheckingAddOns,
		openCompanyAssignmentConfirm,
		pendingCompanyId,
		removeCompanyAssignment,
		selectedCompanyId: effectiveSelectedCompanyId,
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



function isWorkspaceUserEmailTakenError(error: unknown) {
	return (
		error instanceof ApiClientError &&
		error.message.toLowerCase().includes("email is already in use")
	);
}

function normalizeEmail(value: string) {
	return value.trim().toLowerCase();
}

function isCompanyActiveForAssignment(company: WorkspaceCompanyRecord) {
	const status = company.status;

	return status === "Active" || status === "Trialing" || status === "Trial";
}


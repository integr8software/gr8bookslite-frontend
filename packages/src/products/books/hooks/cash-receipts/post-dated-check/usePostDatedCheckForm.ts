"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  createNextPostDatedCheckDetail,
  createPostDatedCheckDetail,
  createPostDatedCheckValues,
  createPostDatedCheckValuesFromRecord,
  getPostDatedCheckAttachments,
  getPostDatedCheckSourceId,
  renumberPostDatedCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import { createPostDatedCheckReferenceRows } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckReferenceData";
import { applyPostDatedCheckOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/PostDatedCheckOcrMapper";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import {
  createPostDatedCheck,
  getAvailablePostDatedChecks,
  getPostDatedCheck,
  getPostDatedCheckParties,
  listPostDatedChecks,
  submitPostDatedCheck,
  updatePostDatedCheck,
} from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckService";
import { PostDatedCheckQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckQueryKeys";
import type {
  PostDatedCheckActionScope,
  PostDatedCheckDetail,
  PostDatedCheckFormErrors,
  PostDatedCheckFormValues,
  PostDatedCheckNumbering,
  PostDatedCheckParty,
  PostDatedCheckPermissions,
  PostDatedCheckRecord,
  PostDatedCheckType,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  DuplicateCheckNumberMessage,
  normalizePostDatedCheckNumber,
  validatePostDatedCheck,
} from "@gr8books/frontend/products/books/validations/cash-receipts/post-dated-check/PostDatedCheckValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export type UsePostDatedCheckFormOptions = {
  scope: PostDatedCheckActionScope;
  record: PostDatedCheckRecord | null;
  latestRecord: PostDatedCheckRecord | null;
  permissions?: PostDatedCheckPermissions;
  numbering?: PostDatedCheckNumbering;
};

export function usePostDatedCheckForm({ scope, record, latestRecord, permissions, numbering }: UsePostDatedCheckFormOptions) {
  const { mode, companyId, branchId } = scope;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [draftValues, setDraftValues] = useState<PostDatedCheckFormValues>(() =>
    record ? createPostDatedCheckValuesFromRecord(record) : createPostDatedCheckValues(),
  );
  const [savedValues, setSavedValues] = useState(draftValues);
  const [otherTypeDetails, setOtherTypeDetails] = useState<PostDatedCheckDetail[]>([]);
  const [initialAttachments] = useState(() => getPostDatedCheckAttachments(record));
  const [savedAttachments, setSavedAttachments] = useState(initialAttachments);
  const [draftAttachments, setAttachments] = useState(initialAttachments);
  const hasAttachmentChanges = draftAttachments !== savedAttachments;
  const [errors, setErrors] = useState<PostDatedCheckFormErrors>({});
  const [draftId, setDraftId] = useState(mode === "edit" ? (record?.id ?? "") : "");
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isConfirmingSubmit, setIsConfirmingSubmit] = useState(false);

  const current = latestRecord ?? record;
  const isOtherBranch = Boolean(current && current.branchUnitId !== Number(branchId));
  const isDraft = !current || current.status === "Draft";
  const isReadonly = mode === "view" || !isDraft || isOtherBranch;
  const values = useMemo(
    () => (isReadonly && current ? createPostDatedCheckValuesFromRecord(current) : draftValues),
    [current, draftValues, isReadonly],
  );

  let notice = "";
  if (isOtherBranch) notice = "This registry belongs to another branch. Switch to that branch to work on it.";
  else if (mode === "edit" && !isDraft) notice = `This registry is ${current?.status} and can no longer be edited.`;

  const partiesQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.parties(values.type, companyId, branchId),
    queryFn: () => getPostDatedCheckParties(Number(branchId), values.type),
    enabled: !isReadonly,
  });
  const isRelease = values.type === "Release";
  const availableQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.availableChecks(values.partyId, draftId, companyId, branchId),
    queryFn: () => getAvailablePostDatedChecks(Number(branchId), values.partyId, draftId),
    enabled: !isReadonly && isRelease && Boolean(values.partyId),
    staleTime: 0,
  });

  // Only a release or a posted lodgment can have references. A record of another branch is matched against its own branch.
  const referenceBranchId = current?.branchUnitId ?? Number(branchId);
  const hasReferences = isRelease ? values.details.length > 0 : current?.status === "Posted";
  const registriesQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.list(companyId, referenceBranchId),
    queryFn: () => listPostDatedChecks(referenceBranchId),
    enabled: hasReferences,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
  const referenceRows = useMemo(
    () => (hasReferences ? createPostDatedCheckReferenceRows(values, registriesQuery.data?.registries ?? []) : []),
    [hasReferences, registriesQuery.data, values],
  );
  let referencesMessage: string | undefined;
  if (registriesQuery.isLoading) referencesMessage = "Loading references...";
  else if (hasReferences && registriesQuery.isError)
    referencesMessage = getApiErrorMessage(registriesQuery.error, "Could not load references.");

  function isScopeActive() {
    const { activeCompanyId, activeBranchId } = useAppStore.getState();
    return activeCompanyId === companyId && activeBranchId === branchId;
  }

  const saveMutation = useMutation({
    mutationFn: async ({ shouldSubmit, approveNow }: { shouldSubmit: boolean; approveNow: boolean }) => {
      const saved = draftId
        ? await updatePostDatedCheck(draftId, values, Number(branchId), hasAttachmentChanges ? draftAttachments : undefined)
        : await createPostDatedCheck(values, Number(branchId), draftAttachments);
      if (!shouldSubmit) return { record: saved, submitError: "" };
      if (!isScopeActive()) {
        const submitError = "The active company or branch changed before submission.";
        toast.error(`Draft ${saved.registryNo} was saved but not submitted. ${submitError}`);
        return { record: saved, submitError };
      }
      let submitted: PostDatedCheckRecord;
      try {
        submitted = await submitPostDatedCheck(saved.id);
      } catch (error) {
        return { record: saved, submitError: getApiErrorMessage(error, "Could not submit the registry.") };
      }
      if (!approveNow || submitted.status !== "For Approval" || !isScopeActive()) return { record: submitted, submitError: "" };
      const ownApproval = await ApproveOwnApprovalStep({
        moduleCode: "PDCW",
        referenceId: submitted.id,
        amount: submitted.totalAmount,
        branchUnitId: branchId,
      });
      if (ownApproval.error)
        toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
      // The approval is already saved, so a failed reload must not be reported as a failed save.
      const latest = ownApproval.approved ? await getPostDatedCheck(submitted.id).catch(() => submitted) : submitted;
      return { record: latest, submitError: "" };
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PostDatedCheckQueryKeys.all });
    },
  });
  const isSaved = Boolean(saveMutation.data && !saveMutation.data.submitError);

  const partyOptions = useMemo(() => {
    const options = (partiesQuery.data ?? []).map((party) => ({ value: party.id, label: party.partyCode, name: party.partyName }));
    if (values.partyId && !options.some((option) => option.value === values.partyId))
      options.push({ value: values.partyId, label: values.partyCode, name: values.partyName });
    return options;
  }, [partiesQuery.data, values.partyCode, values.partyId, values.partyName]);

  const selectedSourceIds = useMemo(
    () => new Set(isRelease ? values.details.map(getPostDatedCheckSourceId) : []),
    [isRelease, values.details],
  );
  const { releaseChecks, unavailableSourceIds } = useMemo(() => {
    const available = availableQuery.data ?? [];
    const availableIds = new Set(available.map(getPostDatedCheckSourceId));
    const missing = isRelease ? values.details.filter((detail) => !availableIds.has(getPostDatedCheckSourceId(detail))) : [];
    return {
      releaseChecks: [...available, ...missing],
      unavailableSourceIds: new Set(availableQuery.data ? missing.map(getPostDatedCheckSourceId) : []),
    };
  }, [availableQuery.data, isRelease, values.details]);

  function updateField<K extends keyof PostDatedCheckFormValues>(field: K, value: PostDatedCheckFormValues[K]) {
    setDraftValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }
  function updateDetails(details: PostDatedCheckDetail[]) {
    updateField("details", details);
    setErrors((previous) => {
      if (!previous.detailErrors) return previous;
      const numbers = details.map((row) => normalizePostDatedCheckNumber(row.pdcNo));
      const detailErrors = { ...previous.detailErrors };
      details.forEach((row, index) => {
        const isUnique = numbers.indexOf(numbers[index]) === numbers.lastIndexOf(numbers[index]);
        if (isUnique && detailErrors[row.id]?.pdcNo === DuplicateCheckNumberMessage)
          detailErrors[row.id] = { ...detailErrors[row.id], pdcNo: undefined };
      });
      return { ...previous, detailErrors };
    });
  }
  function discardChanges() {
    setDraftValues(savedValues);
    setOtherTypeDetails([]);
    setAttachments(savedAttachments);
    setErrors({});
  }
  // A scan can finish after later edits, so it updates the latest values, not the ones from when it started.
  function applyOcr(nextAttachments: TransactionAttachment[]) {
    // Checks scanned before the last save already have their rows.
    const newScans = nextAttachments.filter((next) => !initialAttachments.some((saved) => saved.id === next.id && saved.ocrResult));
    setDraftValues((previous) => applyPostDatedCheckOcr(previous, newScans));
    setErrors((previous) => ({ ...previous, details: undefined }));
  }
  function changeType(type: PostDatedCheckType) {
    if (type === values.type) return;
    const emptyDetails = type === "Lodgment" ? [createPostDatedCheckDetail()] : [];
    setOtherTypeDetails(values.details);
    setDraftValues((previous) => ({ ...previous, type, details: otherTypeDetails.length ? otherTypeDetails : emptyDetails }));
    setErrors((previous) => ({ ...previous, type: undefined, details: undefined, detailErrors: undefined }));
  }
  function selectParty(value: string) {
    applyParty(partiesQuery.data?.find((item) => item.id === value));
  }
  async function selectCreatedParty(partyId: string) {
    const { data, error } = await partiesQuery.refetch();
    const party = data?.find((item) => item.id === partyId);
    if (party) applyParty(party);
    else if (error) toast.error(getApiErrorMessage(error, "Could not load parties."));
    else toast.error("The party was saved but not selected. Only active, verified customers can be used here.");
  }
  function applyParty(party?: PostDatedCheckParty) {
    if ((party?.id ?? "") === values.partyId) return;
    if (!isRelease) setOtherTypeDetails([]);
    setDraftValues((previous) => ({
      ...previous,
      partyId: party?.id ?? "",
      partyCode: party?.partyCode ?? "",
      partyName: party?.partyName ?? "",
      details: isRelease ? [] : previous.details,
    }));
    setErrors((previous) => ({ ...previous, partyId: undefined }));
  }

  const requiresRegistryNo = !isReadonly && numbering?.inputMode === "MANUAL";
  function validate() {
    const nextErrors = validatePostDatedCheck(values, { requiresRegistryNo, unavailableSourceIds });
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) return true;
    toast.error("Please fill in all required fields correctly.");
    return false;
  }
  function save(shouldSubmit: boolean, approveNow = false) {
    saveMutation.mutate(
      { shouldSubmit, approveNow },
      {
        onSuccess: ({ record: saved, submitError }) => {
          setDraftId(saved.id);
          setIsConfirmingSubmit(false);
          if (!isScopeActive()) return;
          if (submitError) {
            setSavedValues(values);
            setSavedAttachments(draftAttachments);
            toast.error(`Draft ${saved.registryNo} was saved but not submitted. ${submitError}`);
            if (mode === "add") router.replace(`${PostDatedCheckHref}/edit/${saved.id}`);
            return;
          }
          toast.success(
            !shouldSubmit
              ? "Post Dated Check draft saved."
              : saved.status === "For Approval"
                ? "Post Dated Check submitted for approval."
                : "Post Dated Check posted.",
          );
          router.push(`${PostDatedCheckHref}/view/${saved.id}`);
        },
        onError: (error) => {
          setIsConfirmingSubmit(false);
          toast.error(getApiErrorMessage(error, "Could not save the registry."));
        },
      },
    );
  }

  function updateRow(id: string, field: keyof PostDatedCheckDetail, value: string | number) {
    updateDetails(values.details.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
    setErrors((previous) =>
      previous.detailErrors?.[id]
        ? { ...previous, detailErrors: { ...previous.detailErrors, [id]: { ...previous.detailErrors[id], [field]: undefined } } }
        : previous,
    );
  }
  function checkDuplicateCheckNumber(id: string, checkNumber: string) {
    const normalized = normalizePostDatedCheckNumber(checkNumber);
    if (!normalized) return;
    const isDuplicate = values.details.some((row) => row.id !== id && normalizePostDatedCheckNumber(row.pdcNo) === normalized);
    setErrors((previous) => {
      const currentError = previous.detailErrors?.[id]?.pdcNo;
      const otherError = currentError === DuplicateCheckNumberMessage ? undefined : currentError;
      const pdcNo = otherError ?? (isDuplicate ? DuplicateCheckNumberMessage : undefined);
      return { ...previous, detailErrors: { ...previous.detailErrors, [id]: { ...previous.detailErrors?.[id], pdcNo } } };
    });
    if (isDuplicate) toast.error(`Check number ${checkNumber.trim()} already exists in this registry.`);
  }
  function addRows(count: number) {
    const next = [...values.details];
    for (let index = 0; index < count; index += 1) {
      const previous = next.at(-1);
      next.push(previous ? createNextPostDatedCheckDetail(previous, next.length, next) : createPostDatedCheckDetail(next.length));
    }
    updateDetails(renumberPostDatedCheckDetails(next));
  }
  function clearRow(id: string) {
    updateDetails(values.details.map((row, index) => (row.id === id ? { ...createPostDatedCheckDetail(index), id } : row)));
    setErrors((previous) => ({ ...previous, detailErrors: { ...previous.detailErrors, [id]: {} } }));
  }
  function removeRow(id: string) {
    updateDetails(renumberPostDatedCheckDetails(values.details.filter((row) => row.id !== id)));
  }
  function duplicateRow(id: string) {
    const index = values.details.findIndex((row) => row.id === id);
    const next = [...values.details];
    next.splice(index + 1, 0, { ...values.details[index], id: createPostDatedCheckDetail().id });
    updateDetails(renumberPostDatedCheckDetails(next));
  }
  function insertRow(id: string, position: "above" | "below") {
    const index = values.details.findIndex((row) => row.id === id);
    const next = [...values.details];
    next.splice(position === "above" ? index : index + 1, 0, createPostDatedCheckDetail());
    updateDetails(renumberPostDatedCheckDetails(next));
  }
  function moveRow(from: string, to: string) {
    const next = [...values.details];
    const fromIndex = next.findIndex((row) => row.id === from);
    const toIndex = next.findIndex((row) => row.id === to);
    const [row] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, row);
    updateDetails(renumberPostDatedCheckDetails(next));
  }
  function toggleReleaseCheck(check: PostDatedCheckDetail) {
    const sourceDetailId = getPostDatedCheckSourceId(check);
    const next = selectedSourceIds.has(sourceDetailId)
      ? values.details.filter((detail) => getPostDatedCheckSourceId(detail) !== sourceDetailId)
      : [...values.details, { ...check, sourceDetailId }];
    updateDetails(renumberPostDatedCheckDetails(next));
  }

  const canUpdate = Boolean(permissions?.canUpdate);
  return {
    addRows,
    applyOcr,
    attachments: isReadonly ? getPostDatedCheckAttachments(current) : draftAttachments,
    availableChecksError: availableQuery.isError ? getApiErrorMessage(availableQuery.error, "Could not load available checks.") : "",
    canSubmit: canUpdate,
    cancelSubmit: () => setIsConfirmingSubmit(false),
    changeType,
    clearRow,
    closePartyDrawer: () => setIsPartyDrawerOpen(false),
    checkDuplicateCheckNumber,
    confirmSubmit: (approveNow = false) => save(true, approveNow),
    discardChanges,
    duplicateRow,
    editHref: mode === "view" && isDraft && !isOtherBranch && canUpdate && current ? `${PostDatedCheckHref}/edit/${current.id}` : "",
    errors,
    hasDiscardableChanges:
      !isReadonly &&
      !saveMutation.isPending &&
      !isSaved &&
      (hasAttachmentChanges || JSON.stringify(draftValues) !== JSON.stringify(savedValues)),
    insertRow,
    isConfirmingSubmit,
    isLoadingAvailableChecks: availableQuery.isLoading,
    isLoadingParties: partiesQuery.isLoading,
    isPartyDrawerOpen,
    isNumberReadonly: !requiresRegistryNo,
    isReadonly,
    isSaving: saveMutation.isPending || isSaved,
    moveRow,
    notice,
    openPartyDrawer: () => setIsPartyDrawerOpen(true),
    partiesError: partiesQuery.isError ? getApiErrorMessage(partiesQuery.error, "Could not load parties.") : "",
    partyOptions,
    registryNo: mode === "add" && numbering?.inputMode === "AUTO" ? numbering.transactionNumber : values.registryNo,
    referenceRows,
    referencesMessage,
    releaseChecks,
    removeRow,
    requestSubmit: () => {
      if (validate()) setIsConfirmingSubmit(true);
    },
    retryAvailableChecks: () => void availableQuery.refetch(),
    saveDraft: () => {
      if (validate()) save(false);
    },
    selectCreatedParty,
    selectParty,
    selectedSourceIds,
    setAttachments,
    status: current?.status ?? "Draft",
    savedRecordId: draftId || current?.id,
    title:
      mode === "add"
        ? "Add Post Dated Check"
        : `${mode === "edit" ? "Edit" : "View"} Post Dated Check${current ? ` | ${current.registryNo}` : ""}`,
    toggleReleaseCheck,
    unavailableSourceIds,
    updateField,
    updateRow,
    values,
  };
}

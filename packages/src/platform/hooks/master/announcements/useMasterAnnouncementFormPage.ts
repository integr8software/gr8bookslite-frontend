"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  getMasterAnnouncementEditHref,
  MasterAnnouncementsHref,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import {
  buildMasterAnnouncementPayload,
  buildMasterAnnouncementUpdatePayload,
  InitialMasterAnnouncementFormValues,
  mapMasterAnnouncementToFormValues,
} from "@gr8books/frontend/platform/data/master/announcements/MasterAnnouncementData";
import { fetchMasterDefaultRoleContext } from "@gr8books/frontend/platform/services/master/default-roles/MasterDefaultRoleApi";
import {
  archiveMasterAnnouncementApi,
  createMasterAnnouncementApi,
  fetchMasterAnnouncementById,
  publishMasterAnnouncementApi,
  unpublishMasterAnnouncementApi,
  updateMasterAnnouncementApi,
} from "@gr8books/frontend/platform/services/master/announcements/MasterAnnouncementApi";
import type { MasterCompanyOption } from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import type {
  MasterAnnouncementFormPageProps,
  MasterAnnouncementFormValues,
  MasterAnnouncementPublishMode,
  MasterAnnouncementRecord,
  MasterAnnouncementValidationErrors,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import {
  validateMasterAnnouncementForm,
  type MasterAnnouncementPublishCheck,
} from "@gr8books/frontend/platform/validations/master/announcements/MasterAnnouncementValidation";
import { manilaInputToIso } from "@gr8books/frontend/shared/utils/manila-datetime.util";

type PendingAction = "save" | "publish" | "unpublish" | "archive";

export function useMasterAnnouncementFormPage({ mode, recordId }: MasterAnnouncementFormPageProps) {
  const router = useRouter();
  const [record, setRecord] = useState<MasterAnnouncementRecord | null>(null);
  const [formValues, setFormValues] = useState<MasterAnnouncementFormValues>(InitialMasterAnnouncementFormValues);
  const [errors, setErrors] = useState<MasterAnnouncementValidationErrors>({});
  const [companies, setCompanies] = useState<MasterCompanyOption[]>([]);
  const [isLoading, setIsLoading] = useState(mode !== "add");
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [publishMode, setPublishMode] = useState<MasterAnnouncementPublishMode>("NOW");
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);

  const state = record?.state ?? "DRAFT";
  const isDraft = state === "DRAFT";
  const isReadonly = mode === "view" || state === "ARCHIVED";

  useEffect(() => {
    fetchMasterDefaultRoleContext()
      .then((ctx) => setCompanies(ctx.companies))
      .catch(() => toast.error("Failed to load companies."));
  }, []);

  useEffect(() => {
    if (mode === "add" || !recordId) return;
    fetchMasterAnnouncementById(recordId)
      .then((found) => {
        setRecord(found);
        setFormValues(mapMasterAnnouncementToFormValues(found));
      })
      .catch(() => setRecord(null))
      .finally(() => setIsLoading(false));
  }, [mode, recordId]);

  const setField = useCallback(<K extends keyof MasterAnnouncementFormValues>(key: K, value: MasterAnnouncementFormValues[K]) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const applyRecord = (next: MasterAnnouncementRecord) => {
    setRecord(next);
    setFormValues(mapMasterAnnouncementToFormValues(next));
    setErrors({});
  };

  const getSaveCheck = (): MasterAnnouncementPublishCheck => {
    if (isDraft) return { kind: "DRAFT" };
    if (state === "SCHEDULED") return { kind: "SCHEDULE" };

    return { kind: "KEEP", publishAt: record?.publishAt ?? null };
  };

  const validate = (check: MasterAnnouncementPublishCheck) => {
    const result = validateMasterAnnouncementForm(formValues, { check });
    setErrors(result.errors);
    if (!result.isValid) toast.error("Please correct the errors in the form.");

    return result.isValid;
  };

  const run = async (action: PendingAction, task: () => Promise<void>) => {
    setPending(action);
    try {
      await task();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setPending(null);
    }
  };

  const handleSave = () => {
    if (!validate(getSaveCheck())) return;

    return run("save", async () => {
      if (!record) {
        const created = await createMasterAnnouncementApi(buildMasterAnnouncementPayload(formValues));
        toast.success("Draft saved.");
        router.replace(getMasterAnnouncementEditHref(created.id));
        return;
      }
      applyRecord(await updateMasterAnnouncementApi(record.id, buildMasterAnnouncementUpdatePayload(formValues, state === "SCHEDULED")));
      toast.success("Announcement saved.");
    });
  };

  const handlePublish = () => {
    if (!validate({ kind: publishMode === "NOW" ? "NOW" : "SCHEDULE" })) return;

    return run("publish", async () => {
      // Save edits first so the published copy matches the form.
      let id = record?.id;
      const isNew = !id;
      if (id) {
        applyRecord(await updateMasterAnnouncementApi(id, buildMasterAnnouncementUpdatePayload(formValues, false)));
      } else {
        id = (await createMasterAnnouncementApi(buildMasterAnnouncementPayload(formValues))).id;
      }
      try {
        await publishMasterAnnouncementApi(id, publishMode === "SCHEDULE" ? { publishAt: manilaInputToIso(formValues.publishAt) ?? undefined } : {});
      } catch (err) {
        // The draft exists now; move to its edit page so a retry does not create a duplicate.
        if (isNew) router.replace(getMasterAnnouncementEditHref(id));
        throw err;
      }
      toast.success(publishMode === "NOW" ? "Announcement published." : "Announcement scheduled.");
      router.push(MasterAnnouncementsHref);
    });
  };

  const handleUnpublish = () =>
    run("unpublish", async () => {
      if (!record) return;
      applyRecord(await unpublishMasterAnnouncementApi(record.id));
      toast.success("Announcement moved back to draft.");
    });

  const handleArchive = () =>
    run("archive", async () => {
      if (!record) return;
      applyRecord(await archiveMasterAnnouncementApi(record.id));
      setIsArchiveConfirmOpen(false);
      toast.success("Announcement archived.");
    });

  return {
    companies,
    errors,
    formValues,
    handleArchive,
    handlePublish,
    handleSave,
    handleUnpublish,
    isArchiveConfirmOpen,
    isDraft,
    isLoading,
    isReadonly,
    pending,
    publishMode,
    record,
    setField,
    setIsArchiveConfirmOpen,
    setPublishMode,
    state,
  };
}

"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { LeadDefaultFormValues } from "../../constants/leads/LeadConstants";
import { CrmLeadQueryKeys, createLead, updateLead } from "../../services/leads/LeadApi";
import type { Lead, LeadFormValues } from "../../types/leads/LeadTypes";
import { validateLeadForm, type LeadFieldErrors } from "../../validations/leads/LeadValidation";

export function useLeadForm({
  lead,
  onSuccess,
}: {
  lead?: Lead | null;
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<LeadFormValues>(LeadDefaultFormValues);
  const [errors, setErrors] = useState<LeadFieldErrors>({});

  useEffect(() => {
    if (lead) {
      setValues({
        companyName: lead.companyName,
        contactPerson: lead.contactPerson,
        position: lead.position ?? "",
        email: lead.email ?? "",
        contactNo: lead.contactNo ?? "",
        address: lead.address ?? "",
        status: lead.status,
        source: lead.source,
        customSource: lead.customSource ?? "",
        estimatedValue: lead.estimatedValue ?? 0,
        assignedToName: lead.assignedToName ?? "",
        notes: lead.notes ?? "",
      });
    } else {
      setValues(LeadDefaultFormValues);
    }
    setErrors({});
  }, [lead]);

  const updateField = <K extends keyof LeadFormValues>(
    field: K,
    value: LeadFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const mutation = useMutation({
    mutationFn: async (payload: LeadFormValues) => {
      const sanitized: LeadFormValues = {
        ...payload,
        email: payload.email?.trim() || undefined,
        contactNo: payload.contactNo?.trim() || undefined,
        position: payload.position?.trim() || undefined,
        address: payload.address?.trim() || undefined,
        customSource: payload.customSource?.trim() || undefined,
        notes: payload.notes?.trim() || undefined,
        assignedToName: payload.assignedToName?.trim() || undefined,
      };
      if (lead) {
        return updateLead(lead.id, sanitized);
      }
      return createLead(sanitized);
    },
    onSuccess: (savedLead) => {
      toast.success(
        lead ? `Lead '${savedLead.leadNo}' updated!` : `Lead '${savedLead.leadNo}' created!`,
      );
      void queryClient.invalidateQueries({ queryKey: CrmLeadQueryKeys.lists() });
      onSuccess?.();
    },
    onError: (error: unknown) => {
      const candidateMessage = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      const message =
        candidateMessage ||
        (error instanceof Error ? error.message : "Failed to save lead.");
      toast.error(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadForm(values);

    if (!validation.isValid) {
      setErrors(validation.errors);
      toast.error("Please fill in the required fields correctly.");
      return;
    }

    mutation.mutate(values);
  };

  return {
    values,
    errors,
    updateField,
    handleSubmit,
    isSubmitting: mutation.isPending,
  };
}

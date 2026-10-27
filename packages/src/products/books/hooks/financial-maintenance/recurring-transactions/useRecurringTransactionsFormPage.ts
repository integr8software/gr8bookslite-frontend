"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  RecurringTransactionsHref,
  TransactionTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import {
  BlankNewTemplate,
  generateUpcomingSchedules,
} from "@gr8books/frontend/products/books/data/financial-maintenance/recurring-transactions/RecurringTransactionsData";
import {
  getRecurringTemplateById,
  upsertRecurringTemplate,
} from "@gr8books/frontend/products/books/services/financial-maintenance/recurring-transactions/RecurringTransactionsService";
import type {
  RecurringFrequency,
  RecurringGenerationMode,
  RecurringScheduleItem,
  RecurringTransactionEntryLine,
  RecurringTransactionFormTab,
  RecurringTransactionTemplate,
  RecurringTransactionType,
} from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { recurringTransactionTemplateSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/recurring-transactions/RecurringTransactionsValidation";

export function useRecurringTransactionsFormPage() {
  const router = useRouter();
  const params = useParams();
  const recordId = params?.recordId as string | undefined;

  const isEdit = Boolean(recordId);
  const [activeTab, setActiveTab] = useState<RecurringTransactionFormTab>("details");

  // Form State
  const [templateName, setTemplateName] = useState(BlankNewTemplate.templateName);
  const [generationMode, setGenerationMode] = useState<RecurringGenerationMode>(BlankNewTemplate.generationMode);
  const [transactionType, setTransactionType] = useState<RecurringTransactionType>(BlankNewTemplate.transactionType);
  const [responsibilityCenter, setResponsibilityCenter] = useState(BlankNewTemplate.responsibilityCenter);
  const [party, setParty] = useState(BlankNewTemplate.party);
  const [currency, setCurrency] = useState(BlankNewTemplate.currency);
  const [exchangeRate, setExchangeRate] = useState(BlankNewTemplate.exchangeRate);
  const [projectCostCenter, setProjectCostCenter] = useState(BlankNewTemplate.projectCostCenter ?? "");
  const [referenceDescription, setReferenceDescription] = useState(BlankNewTemplate.referenceDescription);
  const [amount, setAmount] = useState<number>(BlankNewTemplate.amount);
  const [isActive, setIsActive] = useState<boolean>(BlankNewTemplate.isActive);
  const [remarks, setRemarks] = useState(BlankNewTemplate.remarks);

  // Schedule Rules
  const [frequency, setFrequency] = useState<RecurringFrequency>(BlankNewTemplate.frequency);
  const [repeatEvery, setRepeatEvery] = useState<number>(BlankNewTemplate.repeatEvery);
  const [dayOfMonth, setDayOfMonth] = useState<number>(BlankNewTemplate.dayOfMonth);
  const [startDate, setStartDate] = useState<string>(BlankNewTemplate.startDate);
  const [endDate, setEndDate] = useState<string>(BlankNewTemplate.endDate ?? "2026-12-31");
  const [noEndDate, setNoEndDate] = useState<boolean>(BlankNewTemplate.noEndDate);
  const [skipWeekendsHolidays, setSkipWeekendsHolidays] = useState<boolean>(BlankNewTemplate.skipWeekendsHolidays);
  const [autoPauseOnFailure, setAutoPauseOnFailure] = useState<boolean>(BlankNewTemplate.autoPauseOnFailure);

  // Validation & Notifications
  const [notifyPreparer, setNotifyPreparer] = useState<boolean>(BlankNewTemplate.notifyPreparer);
  const [routeForApproval, setRouteForApproval] = useState<boolean>(BlankNewTemplate.routeForApproval);
  const [preventDuplicates, setPreventDuplicates] = useState<boolean>(BlankNewTemplate.preventDuplicates);
  const [sendAlertOnFailure, setSendAlertOnFailure] = useState<boolean>(BlankNewTemplate.sendAlertOnFailure);

  // Default Line Entries
  const [entries, setEntries] = useState<RecurringTransactionEntryLine[]>(BlankNewTemplate.entries);

  // Form errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing if edit
  useEffect(() => {
    if (recordId) {
      const existing = getRecurringTemplateById(recordId);
      if (existing) {
        setTemplateName(existing.templateName);
        setGenerationMode(existing.generationMode);
        setTransactionType(existing.transactionType);
        setResponsibilityCenter(existing.responsibilityCenter);
        setParty(existing.party);
        setCurrency(existing.currency);
        setExchangeRate(existing.exchangeRate);
        setProjectCostCenter(existing.projectCostCenter ?? "");
        setReferenceDescription(existing.referenceDescription);
        setAmount(existing.amount);
        setIsActive(existing.isActive);
        setRemarks(existing.remarks);
        setFrequency(existing.frequency);
        setRepeatEvery(existing.repeatEvery);
        setDayOfMonth(existing.dayOfMonth);
        setStartDate(existing.startDate);
        setEndDate(existing.endDate ?? "");
        setNoEndDate(existing.noEndDate);
        setSkipWeekendsHolidays(existing.skipWeekendsHolidays);
        setAutoPauseOnFailure(existing.autoPauseOnFailure);
        setNotifyPreparer(existing.notifyPreparer);
        setRouteForApproval(existing.routeForApproval);
        setPreventDuplicates(existing.preventDuplicates);
        setSendAlertOnFailure(existing.sendAlertOnFailure);
        if (existing.entries && existing.entries.length > 0) {
          setEntries(existing.entries);
        }
      }
    }
  }, [recordId]);

  // Derived next run date
  const nextRunDate = useMemo(() => {
    if (!startDate) return "Oct 01, 2025";
    try {
      const d = new Date(startDate);
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    } catch {
      return startDate;
    }
  }, [startDate]);

  // Auto-calculated upcoming schedules
  const upcomingSchedules = useMemo<RecurringScheduleItem[]>(() => {
    return generateUpcomingSchedules(amount, startDate, frequency, dayOfMonth);
  }, [amount, startDate, frequency, dayOfMonth]);

  // Entry Line Handlers
  const handleAddLine = useCallback(() => {
    const newLine: RecurringTransactionEntryLine = {
      id: `line-${Date.now()}`,
      accountCode: "6110-00 - Utilities Expense - Electric",
      accountTitle: "Utilities Expense",
      quantity: 1,
      unitPrice: 0,
      amount: 0,
      vatType: "VAT Exempt",
      ewtCode: "Not Applicable",
      responsibilityCenter: responsibilityCenter || "Admin - General & Support",
    };
    setEntries((prev) => [...prev, newLine]);
  }, [responsibilityCenter]);

  const handleDuplicateLine = useCallback((lineId: string) => {
    setEntries((prev) => {
      const idx = prev.findIndex((l) => l.id === lineId);
      if (idx === -1) return prev;
      const target = prev[idx];
      const duplicated: RecurringTransactionEntryLine = {
        ...target,
        id: `line-${Date.now()}`,
      };
      const copy = [...prev];
      copy.splice(idx + 1, 0, duplicated);
      return copy;
    });
    toast.success("Entry line duplicated");
  }, []);

  const handleRemoveLine = useCallback((lineId: string) => {
    setEntries((prev) => {
      if (prev.length <= 1) {
        toast.error("At least one entry line is required");
        return prev;
      }
      return prev.filter((l) => l.id !== lineId);
    });
  }, []);

  const handleUpdateLine = useCallback(
    <K extends keyof RecurringTransactionEntryLine>(lineId: string, field: K, value: RecurringTransactionEntryLine[K]) => {
      setEntries((prev) =>
        prev.map((line) => {
          if (line.id !== lineId) return line;
          const updated = { ...line, [field]: value };
          if (field === "quantity" || field === "unitPrice") {
            const q = field === "quantity" ? Number(value) : line.quantity;
            const p = field === "unitPrice" ? Number(value) : line.unitPrice;
            updated.amount = q * p;
          }
          return updated;
        }),
      );
    },
    [],
  );

  // Navigation
  const handleBack = useCallback(() => {
    router.push(RecurringTransactionsHref);
  }, [router]);

  // Save / Submit
  const handleSave = useCallback(
    (asDraft = false) => {
      const validationPayload = {
        templateName,
        transactionType,
        generationMode,
        responsibilityCenter,
        party,
        currency,
        exchangeRate: Number(exchangeRate),
        referenceDescription,
        amount: Number(amount),
        frequency,
        repeatEvery: Number(repeatEvery),
        dayOfMonth: Number(dayOfMonth),
        startDate,
      };

      if (!asDraft) {
        const result = recurringTransactionTemplateSchema.safeParse(validationPayload);
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.issues.forEach((issue) => {
            if (issue.path[0]) {
              fieldErrors[String(issue.path[0])] = issue.message;
            }
          });
          setErrors(fieldErrors);
          toast.error("Please fill in all required fields correctly.");
          return;
        }
      }

      setErrors({});
      setIsSubmitting(true);

      const typeOpt = TransactionTypeOptions.find((t) => t.value === transactionType);
      const typeCode = typeOpt ? typeOpt.code : "APV";

      const templateToSave: RecurringTransactionTemplate = {
        id: recordId || `rt-${Date.now()}`,
        templateName: templateName.trim(),
        transactionType,
        typeCode,
        party: party.trim(),
        projectCostCenter,
        frequency,
        frequencyDetail: `${frequency} (Day ${dayOfMonth})`,
        repeatEvery: Number(repeatEvery),
        dayOfMonth: Number(dayOfMonth),
        startDate,
        endDate: noEndDate ? undefined : endDate,
        noEndDate,
        nextRunDate,
        generationMode,
        amount: Number(amount),
        currency,
        exchangeRate: Number(exchangeRate),
        responsibilityCenter,
        referenceDescription,
        defaultAccount: entries[0]?.accountCode || "6100 - Rent Expense",
        remarks,
        status: asDraft ? "Draft" : isActive ? "Active" : "Paused",
        isActive: asDraft ? false : isActive,
        skipWeekendsHolidays,
        autoPauseOnFailure,
        notifyPreparer,
        routeForApproval,
        preventDuplicates,
        sendAlertOnFailure,
        entries,
        upcomingSchedules,
      };

      try {
        upsertRecurringTemplate(templateToSave);
        toast.success(
          asDraft
            ? "Template saved as draft!"
            : isEdit
              ? "Recurring template updated successfully!"
              : "Recurring template created successfully!",
        );
        router.push(RecurringTransactionsHref);
      } catch (err) {
        toast.error("Failed to save template");
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      templateName,
      transactionType,
      generationMode,
      responsibilityCenter,
      party,
      currency,
      exchangeRate,
      projectCostCenter,
      referenceDescription,
      amount,
      frequency,
      repeatEvery,
      dayOfMonth,
      startDate,
      endDate,
      noEndDate,
      nextRunDate,
      isActive,
      skipWeekendsHolidays,
      autoPauseOnFailure,
      notifyPreparer,
      routeForApproval,
      preventDuplicates,
      sendAlertOnFailure,
      entries,
      upcomingSchedules,
      remarks,
      recordId,
      isEdit,
      router,
    ],
  );

  return {
    isEdit,
    activeTab,
    setActiveTab,
    templateName,
    setTemplateName,
    generationMode,
    setGenerationMode,
    transactionType,
    setTransactionType,
    responsibilityCenter,
    setResponsibilityCenter,
    party,
    setParty,
    currency,
    setCurrency,
    exchangeRate,
    setExchangeRate,
    projectCostCenter,
    setProjectCostCenter,
    referenceDescription,
    setReferenceDescription,
    amount,
    setAmount,
    isActive,
    setIsActive,
    remarks,
    setRemarks,
    frequency,
    setFrequency,
    repeatEvery,
    setRepeatEvery,
    dayOfMonth,
    setDayOfMonth,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    noEndDate,
    setNoEndDate,
    nextRunDate,
    skipWeekendsHolidays,
    setSkipWeekendsHolidays,
    autoPauseOnFailure,
    setAutoPauseOnFailure,
    notifyPreparer,
    setNotifyPreparer,
    routeForApproval,
    setRouteForApproval,
    preventDuplicates,
    setPreventDuplicates,
    sendAlertOnFailure,
    setSendAlertOnFailure,
    entries,
    handleAddLine,
    handleDuplicateLine,
    handleRemoveLine,
    handleUpdateLine,
    upcomingSchedules,
    errors,
    isSubmitting,
    handleBack,
    handleSave,
  };
}

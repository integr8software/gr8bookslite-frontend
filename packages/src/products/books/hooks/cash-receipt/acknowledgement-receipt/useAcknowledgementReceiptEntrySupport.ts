"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import { useCollectionTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { createReceiptCwtOptions, createReceiptOutputVatOptions } from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import type { AcknowledgementReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import type { CollectionType } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";

export function useAcknowledgementReceiptEntryMaintenance(
  isReadonly: boolean,
  updateEntry: (rowId: string, updates: Partial<AcknowledgementReceiptLineEntry>) => void,
) {
  const queryClient = useQueryClient();
  const collectionTypePermissions = useCollectionTypeStore((state) => state.permissions, { kind: "collection" });
  const responsibilityCenterPermissions = useResponsibilityCenterStore((state) => state.permissions);
  const [collectionTypeRowId, setCollectionTypeRowId] = useState<string | null>(null);
  const [responsibilityCenterRowId, setResponsibilityCenterRowId] = useState<string | null>(null);
  const onAddCollectionType = useCallback((rowId: string) => setCollectionTypeRowId(rowId), []);
  const onAddResponsibilityCenter = useCallback((rowId: string) => setResponsibilityCenterRowId(rowId), []);
  const closeCollectionType = useCallback(() => setCollectionTypeRowId(null), []);
  const closeResponsibilityCenter = useCallback(() => setResponsibilityCenterRowId(null), []);
  const onSavedCollectionType = useCallback((record?: CollectionType) => {
    if (record && collectionTypeRowId) {
      const account = record.generatedAccounts.find((item) => item.role === "REVENUE");
      updateEntry(collectionTypeRowId, {
        collectionType: record.collectionTypeName,
        accountId: "",
        accountCode: account?.accountCode ?? "",
        accountTitle: account?.accountTitle ?? "",
      });
    }
    void queryClient.invalidateQueries({ queryKey: CollectionTypeQueryKeys.lookups() });
  }, [collectionTypeRowId, queryClient, updateEntry]);
  const onSavedResponsibilityCenter = useCallback((center: ResponsibilityCenter) => {
    if (responsibilityCenterRowId) updateEntry(responsibilityCenterRowId, { responsibilityCenter: center.code });
    void queryClient.invalidateQueries({ queryKey: ResponsibilityCenterQueryKeys.centers() });
  }, [queryClient, responsibilityCenterRowId, updateEntry]);

  return {
    collectionTypePermissions,
    collectionTypeRowId,
    responsibilityCenterRowId,
    onAddCollectionType: !isReadonly && collectionTypePermissions.canCreate ? onAddCollectionType : undefined,
    onAddResponsibilityCenter: !isReadonly && responsibilityCenterPermissions.canCreate ? onAddResponsibilityCenter : undefined,
    closeCollectionType,
    closeResponsibilityCenter,
    onSavedCollectionType,
    onSavedResponsibilityCenter,
  };
}

export function useAcknowledgementReceiptEntryLookups() {
  const partyStore = usePartyManagementStore();
  const collectionTypesQuery = useCollectionTypeLookup({ includeReceiptTypes: true });
  const outputVatQuery = useTaxDefaultAccountOptionGroups("output-sales");
  const cwtCodesQuery = useAlphanumericTaxCodes({ taxType: "CWT" });
  const centersQuery = useQuery({
    queryKey: ResponsibilityCenterQueryKeys.centers(),
    queryFn: fetchResponsibilityCenters,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const partyOptions = useMemo(
    () => partyStore.records
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        value: party.partyCodeNo,
      })),
    [partyStore.records],
  );
  const responsibilityCenterOptions = useMemo(
    () => (centersQuery.data?.centers ?? [])
      .filter((center) => center.status === "Active")
      .map((center) => ({ label: center.code, name: center.name, value: center.code })),
    [centersQuery.data],
  );

  const collectionTypeOptions = useMemo(() => (collectionTypesQuery.data ?? []).map((option) => ({
    ...option,
    label: "",
    description: "",
  })), [collectionTypesQuery.data]);
  const vatTaxes = useMemo(() => outputVatQuery.data?.find((group) => group.classification === "output-sales")?.options ?? [], [outputVatQuery.data]);
  const vatTypeOptions = useMemo(() => createReceiptOutputVatOptions(vatTaxes), [vatTaxes]);
  const cwtCodeOptions = useMemo(() => createReceiptCwtOptions(cwtCodesQuery.data ?? []), [cwtCodesQuery.data]);

  return {
    collectionTypeOptions,
    vatTypeOptions,
    cwtCodeOptions,
    vatTaxes,
    cwtCodes: cwtCodesQuery.data ?? [],
    partyOptions,
    responsibilityCenterOptions,
    canAddParty: partyStore.permissions.canCreate,
    responsibilityCenterEmptyMessage: centersQuery.isPending
      ? "Loading responsibility centers..."
      : centersQuery.isError
        ? "Unable to load responsibility centers."
        : "No responsibility centers found.",
  };
}

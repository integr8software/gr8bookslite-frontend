"use client";

import { useMemo } from "react";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import type {
  PartyInformationRecord,
  PartiesAnalytics,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";

export function usePartiesListPage() {
  const parties = usePartiesStore();
  const analytics = useMemo(
    () => getPartiesAnalytics(parties.records),
    [parties.records],
  );

  return {
    addRecords: parties.addRecords,
    analytics,
    isLoading: parties.isLoading,
    isRefreshing: parties.isRefreshing,
    lastSyncedAt: parties.lastSyncedAt,
    permissions: parties.permissions,
    records: parties.records,
    refreshRecords: parties.refreshRecords,
  };
}

function getPartiesAnalytics(
  records: PartyInformationRecord[],
): PartiesAnalytics {
  return records.reduce<PartiesAnalytics>(
    (analytics, record) => {
      analytics.totalpartyName += 1;

      if (record.status === "Active") {
        analytics.activepartyName += 1;
      } else {
        analytics.inactivepartyName += 1;
      }

      if (record.classification === "Individual") {
        analytics.individualpartyName += 1;
      } else {
        analytics.organizationpartyName += 1;
      }

      if (record.partyTypes.length > 1) {
        analytics.multiTypepartyName += 1;
      }

      return analytics;
    },
    {
      activepartyName: 0,
      inactivepartyName: 0,
      individualpartyName: 0,
      multiTypepartyName: 0,
      organizationpartyName: 0,
      totalpartyName: 0,
    },
  );
}

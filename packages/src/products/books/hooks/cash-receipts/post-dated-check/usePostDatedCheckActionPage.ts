"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  getPostDatedCheck,
  getPostDatedCheckNumber,
  getPostDatedCheckPermissions,
} from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckService";
import { PostDatedCheckQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckQueryKeys";
import type {
  PostDatedCheckActionScope,
  PostDatedCheckRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function usePostDatedCheckActionScope(): PostDatedCheckActionScope {
  const pathname = usePathname();
  const branchId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const mode = pathname.includes("/view/") ? "view" : pathname.includes("/edit/") ? "edit" : "add";
  const recordId = pathname.match(/\/(?:edit|view)\/([^/]+)/)?.[1] ?? "";
  return { key: [companyId, branchId, mode, recordId].join(":"), mode, recordId, companyId, branchId };
}

export function usePostDatedCheckActionPage({ mode, recordId, companyId, branchId }: PostDatedCheckActionScope) {
  const [draftRecord, setDraftRecord] = useState<PostDatedCheckRecord | null>(null);
  const recordQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.detail(recordId, companyId, branchId),
    queryFn: () => getPostDatedCheck(recordId),
    enabled: Boolean(recordId),
    staleTime: 0,
    refetchOnMount: "always",
  });
  const accessQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.permissions(companyId, branchId),
    queryFn: () => getPostDatedCheckPermissions(Number(branchId)),
    enabled: Boolean(branchId),
  });
  const numberQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.number(companyId, branchId),
    queryFn: () => getPostDatedCheckNumber(Number(branchId)),
    enabled: mode !== "view" && Boolean(branchId),
    staleTime: 0,
    refetchOnMount: "always",
  });

  if (mode === "edit" && !draftRecord && recordQuery.isSuccess && recordQuery.isFetchedAfterMount) setDraftRecord(recordQuery.data);

  const record = mode === "edit" ? draftRecord : (recordQuery.data ?? null);
  const permissions = accessQuery.data;
  const failedQueries = [
    ...(mode !== "add" && recordQuery.isError && !record ? [recordQuery] : []),
    ...(mode !== "view" && numberQuery.isError && !numberQuery.data ? [numberQuery] : []),
    ...(mode !== "view" && accessQuery.isError && !accessQuery.data ? [accessQuery] : []),
  ];
  const isReady = mode === "view" ? Boolean(record) : Boolean(permissions && numberQuery.data && (mode === "add" || record));

  let blockedMessage = "";
  if (mode !== "view" && !branchId) blockedMessage = "Select a branch first.";
  else if (mode === "add" && permissions && !permissions.canCreate)
    blockedMessage = "You do not have permission to create Post Dated Checks.";
  else if (mode === "edit" && permissions && !permissions.canUpdate)
    blockedMessage = "You do not have permission to edit Post Dated Checks.";

  return {
    blockedMessage,
    errorMessage: failedQueries.length ? getApiErrorMessage(failedQueries[0].error, "Could not load Post Dated Check.") : "",
    isReady,
    latestRecord: recordQuery.data ?? null,
    numbering: numberQuery.data,
    permissions,
    record,
    retry: () => failedQueries.forEach((query) => void query.refetch()),
  };
}

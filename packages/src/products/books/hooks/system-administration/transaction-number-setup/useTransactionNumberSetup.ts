"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
	GetTransactionNumberSetupBootstrap,
	ResetTransactionNumberSetup,
	UpdateTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import { TransactionNumberSetupQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupQueryKeys";
import {
  getModuleTransactionNumberSetup,
  type TransactionNumberSetupBranchOption,
} from "@gr8books/frontend/products/books/data/system-administration/transaction-number-setup/TransactionNumberSetupData";
import type { TransactionNumberSetupRecord } from "@gr8books/frontend/products/books/types/system-administration/transaction-number-setup/TransactionNumberSetupTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type TransactionNumberSetupState = {
  branchOptions: TransactionNumberSetupBranchOption[];
  isLoading: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
	setups: TransactionNumberSetupRecord[];
	updateSetup: (setup: TransactionNumberSetupRecord) => void;
	resetSetup: (moduleId: number, startingNumber: number) => void;
};

const EmptyBootstrap: {
  branches: TransactionNumberSetupBranchOption[];
  setups: TransactionNumberSetupRecord[];
} = {
  branches: [],
  setups: [],
};

export function useTransactionNumberSetupStore<
  TSelected = TransactionNumberSetupState,
>(selector?: (state: TransactionNumberSetupState) => TSelected) {
  const queryClient = useQueryClient();
  const setupsQuery = useQuery({
    queryKey: TransactionNumberSetupQueryKeys.setups(),
    queryFn: GetTransactionNumberSetupBootstrap,
    placeholderData: EmptyBootstrap,
  });
  const bootstrap = setupsQuery.data ?? EmptyBootstrap;
  const branchOptions = bootstrap.branches;
  const setups = bootstrap.setups;

  function setSetups(
    updater: (
      setups: TransactionNumberSetupRecord[],
    ) => TransactionNumberSetupRecord[],
  ) {
    queryClient.setQueryData<typeof EmptyBootstrap>(
      TransactionNumberSetupQueryKeys.setups(),
      (current = EmptyBootstrap) => ({
        ...current,
        setups: updater(current.setups),
      }),
    );
  }

	const updateSetupMutation = useMutation({
    mutationFn: UpdateTransactionNumberSetup,
    onSuccess: (setup) => {
      setSetups((setups) =>
        setups.some((current) => current.id === setup.id)
          ? setups.map((current) => (current.id === setup.id ? setup : current))
          : [...setups, setup],
      );
      toast.success("Module Transaction Number Setup updated.");
    },
		onError: (error: unknown) => {
			toast.error(getApiErrorMessage(error, "Could not update the module transaction number setup."));
		},
	});
	const resetSetupMutation = useMutation({
		mutationFn: ({ moduleId, startingNumber }: { moduleId: number; startingNumber: number }) =>
			ResetTransactionNumberSetup(moduleId, startingNumber),
		onSuccess: (setup) => {
			setSetups((setups) =>
				setups.map((current) => (current.id === setup.id ? setup : current)),
			);
			toast.success("Transaction number sequence reset.");
		},
		onError: (error: unknown) => {
			toast.error(getApiErrorMessage(error, "Could not reset the transaction number sequence."));
		},
	});
  const state = useMemo<TransactionNumberSetupState>(
    () => ({
      branchOptions,
      isLoading: setupsQuery.isLoading,
      lastSyncedAt: setupsQuery.dataUpdatedAt,
			isMutating: updateSetupMutation.isPending || resetSetupMutation.isPending,
			setups,
			updateSetup: (setup) => updateSetupMutation.mutate(setup),
			resetSetup: (moduleId, startingNumber) => resetSetupMutation.mutate({ moduleId, startingNumber }),
    }),
    [
      branchOptions,
      setups,
      setupsQuery.dataUpdatedAt,
      setupsQuery.isLoading,
			updateSetupMutation,
			resetSetupMutation,
    ],
  );

  return selector ? selector(state) : (state as TSelected);
}

/** MANUAL numbering lets the user type the number; AUTO (or no setup yet) shows a read-only backend preview. */
export function useTransactionNumberInputMode(moduleCode: string, branchUnitId?: number | null) {
  const { isLoading, setups } = useTransactionNumberSetupStore();
  const isManual = getModuleTransactionNumberSetup(setups, moduleCode, branchUnitId)?.inputMode === "Manual";

  return { isLoading, isManual };
}

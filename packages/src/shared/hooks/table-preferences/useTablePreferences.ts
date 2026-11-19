"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type {
	ColumnOrderState,
	ColumnSizingState,
	SortingState,
	VisibilityState,
} from "@tanstack/react-table";
import {
	createLegacyUserTablePreferencesStorageKey,
	createTablePreferencesStorageKey,
} from "@gr8books/frontend/shared/data/table-preferences/TablePreferencesData";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	fetchTablePreference,
	saveTablePreference,
} from "@gr8books/frontend/shared/services/table-preferences/TablePreferencesApi";
import { TablePreferencesQueryKeys } from "@gr8books/frontend/shared/services/table-preferences/TablePreferencesQueryKeys";
import { normalizeTableColumnSizing } from "@gr8books/frontend/shared/validations/table-preferences/TableColumnSizingValidation";
import type {
	TablePreferences,
	TablePreferencesState,
	UseTablePreferencesOptions,
} from "@gr8books/frontend/shared/types/table-preferences/TablePreferencesTypes";

export function useTablePreferences({
	defaultColumnOrder,
	defaultColumnSizing,
	defaultColumnVisibility,
	defaultSorting,
	moduleKey,
	storageKey,
}: UseTablePreferencesOptions): TablePreferencesState {
	const accessToken = useAppStore((state) => state.accessToken);
	const authProfileQuery = useAuthProfileQuery({ accessToken });
	const userId = authProfileQuery.data?.user.id;
	const companyId = authProfileQuery.data?.activeCompanyId;
	const preferencesScope = userId && companyId ? `${userId}:${companyId}` : null;
	const defaults = useMemo(
		() => ({
			columnOrder: defaultColumnOrder,
			...(defaultColumnSizing === undefined ? {} : { columnSizing: defaultColumnSizing }),
			columnVisibility: defaultColumnVisibility,
			sorting: defaultSorting,
		}),
		[defaultColumnOrder, defaultColumnSizing, defaultColumnVisibility, defaultSorting],
	);
	const tablePreferenceQuery = useQuery({
		queryKey: TablePreferencesQueryKeys.configuration(moduleKey, userId, companyId),
		queryFn: () => fetchTablePreference(moduleKey),
		enabled: Boolean(preferencesScope),
		retry: false,
	});
	const [loadedPreferencesScope, setLoadedPreferencesScope] = useState<
		string | null
	>(null);
	const [columnOrder, setColumnOrder] =
		useState<ColumnOrderState>(defaultColumnOrder);
	const [columnVisibility, setColumnVisibility] =
		useState<VisibilityState>(defaultColumnVisibility);
	const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(defaultColumnSizing ?? {});
	const [sorting, setSorting] = useState<SortingState>(defaultSorting);

	useEffect(() => {
		if (
			!userId ||
			!companyId ||
			!preferencesScope ||
			!tablePreferenceQuery.isFetched
		) {
			return;
		}

		const preferences = tablePreferenceQuery.data
			? normalizeTablePreferences(tablePreferenceQuery.data, defaults)
			: readTablePreferences(storageKey, userId, companyId, defaults);
		queueMicrotask(() => {
			setColumnOrder(preferences.columnOrder);
			setColumnSizing(preferences.columnSizing ?? {});
			setColumnVisibility(preferences.columnVisibility);
			setSorting(preferences.sorting);
			setLoadedPreferencesScope(preferencesScope);
		});
	}, [
		companyId,
		defaults,
		preferencesScope,
		storageKey,
		tablePreferenceQuery.data,
		tablePreferenceQuery.isFetched,
		userId,
	]);

	useEffect(() => {
		if (
			!userId ||
			!companyId ||
			!preferencesScope ||
			loadedPreferencesScope !== preferencesScope
		) {
			return;
		}

		const configuration = normalizeTablePreferences(
			{ columnOrder, columnVisibility, sorting, ...(defaultColumnSizing === undefined ? {} : { columnSizing }) },
			defaults,
		);

		try {
			window.localStorage.setItem(
				createTablePreferencesStorageKey(storageKey, userId, companyId),
				JSON.stringify(configuration),
			);
		} catch {
			// Keep table configuration usable when browser storage is unavailable.
		}

		const saveTimer = window.setTimeout(() => {
			void saveTablePreference(moduleKey, configuration).catch(() => undefined);
		}, 600);

		return () => window.clearTimeout(saveTimer);
	}, [
		columnOrder,
		columnSizing,
		columnVisibility,
		companyId,
		defaults,
		defaultColumnSizing,
		loadedPreferencesScope,
		moduleKey,
		preferencesScope,
		sorting,
		storageKey,
		userId,
	]);

	return {
		columnOrder,
		columnSizing,
		columnVisibility,
		sorting,
		setColumnOrder,
		setColumnSizing,
		setColumnVisibility,
		setSorting,
	};
}

function readTablePreferences(
	storageKey: string,
	userId: number,
	companyId: number,
	defaults: TablePreferences,
) {
	try {
		const stored =
			window.localStorage.getItem(
				createTablePreferencesStorageKey(storageKey, userId, companyId),
			) ??
			window.localStorage.getItem(
				createLegacyUserTablePreferencesStorageKey(storageKey, userId),
			);

		return stored
			? normalizeTablePreferences(JSON.parse(stored), defaults)
			: defaults;
	} catch {
		return defaults;
	}
}

function normalizeTablePreferences(
	value: unknown,
	defaults: TablePreferences,
): TablePreferences {
	try {
		if (!value || typeof value !== "object") return defaults;

		const parsed = value as Partial<TablePreferences>;
		const knownColumnIds = new Set<string>(defaults.columnOrder);
		const storedOrder = Array.isArray(parsed.columnOrder)
			? parsed.columnOrder.filter(
					(columnId): columnId is string =>
						typeof columnId === "string" && knownColumnIds.has(columnId),
				)
			: [];
		const columnOrder = [
			...storedOrder,
			...defaults.columnOrder.filter(
				(columnId) => !storedOrder.includes(columnId),
			),
		];
		const columnVisibility: VisibilityState = {
			...defaults.columnVisibility,
		};

		if (parsed.columnVisibility && typeof parsed.columnVisibility === "object") {
			for (const [columnId, isVisible] of Object.entries(
				parsed.columnVisibility,
			)) {
				if (knownColumnIds.has(columnId) && typeof isVisible === "boolean") {
					columnVisibility[columnId] = isVisible;
				}
			}
		}

		const sorting = Array.isArray(parsed.sorting)
			? parsed.sorting.filter(
					(sort) =>
						sort &&
						typeof sort.id === "string" &&
						knownColumnIds.has(sort.id) &&
						typeof sort.desc === "boolean",
				)
			: defaults.sorting;

		return {
			columnOrder,
			...(defaults.columnSizing === undefined ? {} : {
				columnSizing: { ...defaults.columnSizing, ...normalizeTableColumnSizing(parsed.columnSizing, knownColumnIds) },
			}),
			columnVisibility,
			sorting: sorting.length > 0 ? sorting : defaults.sorting,
		};
	} catch {
		return defaults;
	}
}

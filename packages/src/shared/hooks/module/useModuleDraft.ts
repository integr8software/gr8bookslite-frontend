"use client";

import { useCallback, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export type ModuleDraftEnvelope<TValues> = {
	createdAt?: number;
	scopeToken?: string;
	updatedAt: number;
	values: TValues;
	version: 1;
};

export type UseModuleDraftOptions<TValues> = {
	branchId?: string | number | null;
	companyId?: string | number | null;
	debounceMs?: number;
	/**
	 * When false the hook never reads, writes or deletes a stored draft.
	 * Use it for copy-from / workflow Add pages so source data is never persisted
	 * under the module's shared Add key (and the user's own draft is not wiped).
	 */
	enabled?: boolean;
	initialValues?: TValues;
	isDirty?: boolean;
	key: string;
	/** Start a fresh draft when false instead of recovering stored values. */
	restoreOnMount?: boolean;
	/** Keep an Add-mode draft when leaving the route and restore it on return. */
	preserveOnNavigation?: boolean;
	restoreValues?: (draftValues: TValues, currentValues: TValues) => TValues;
	/**
	 * Return true to drop a stored draft instead of restoring it, e.g. a legacy draft that holds
	 * copied source data whose source may have been settled since.
	 */
	shouldDiscard?: (draftValues: TValues) => boolean;
	setValues: (updater: (current: TValues) => TValues) => void;
	values: TValues;
};

export function createDraftScopeHash(
	companyId: string | number | null | undefined,
	branchId: string | number | null | undefined,
): string {
	const normCompany =
		companyId !== undefined && companyId !== null && String(companyId).trim() !== ""
			? String(companyId).trim()
			: "none";

	const normBranch =
		branchId !== undefined && branchId !== null && String(branchId).trim() !== ""
			? String(branchId).trim()
			: "none";

	if (normCompany === "none" && normBranch === "none") {
		return "ctx_global";
	}

	const raw = `co:${normCompany}|br:${normBranch}`;

	let hash = 0x811c9dc5;
	for (let i = 0; i < raw.length; i += 1) {
		hash ^= raw.charCodeAt(i);
		hash = Math.imul(hash, 0x01000193);
	}

	const hex = (hash >>> 0).toString(16).padStart(8, "0");
	return `ctx_${hex}`;
}

export function resolveScopedDraftKey(
	baseKey: string,
	companyId: string | number | null | undefined,
	branchId: string | number | null | undefined,
): { scopeToken: string; storageKey: string } {
	const trimmed = baseKey.trim();
	const scopeToken = createDraftScopeHash(companyId, branchId);

	if (!trimmed) {
		return { scopeToken, storageKey: trimmed };
	}

	let cleanKey = trimmed;
	if (cleanKey.startsWith("draft:")) {
		cleanKey = cleanKey.slice("draft:".length);
	}

	if (cleanKey.startsWith("company:")) {
		const parts = cleanKey.split(":");
		if (parts[2] === "branch") {
			cleanKey = parts.slice(4).join(":");
		} else {
			cleanKey = parts.slice(2).join(":");
		}
	} else if (cleanKey.startsWith("ctx_")) {
		const parts = cleanKey.split(":");
		cleanKey = parts.slice(1).join(":");
	}

	const storageKey = ["draft", scopeToken, cleanKey].filter(Boolean).join(":");
	return { scopeToken, storageKey };
}

function isPageReload(): boolean {
	if (typeof window === "undefined" || !window.performance) {
		return false;
	}

	try {
		const navEntries = window.performance.getEntriesByType?.("navigation");
		if (navEntries && navEntries.length > 0) {
			const navEntry = navEntries[0] as PerformanceNavigationTiming;
			if (navEntry.type !== "reload") {
				return false;
			}
			const navUrl = navEntry.name ? new URL(navEntry.name, window.location.origin) : null;
			return Boolean(navUrl && navUrl.pathname === window.location.pathname);
		}

		return (
			(window.performance as unknown as { navigation?: { type?: number } })
				.navigation?.type === 1
		);
	} catch {
		return false;
	}
}

export function useModuleDraft<TValues>({
	branchId: explicitBranchId,
	companyId: explicitCompanyId,
	debounceMs = 600,
	enabled = true,
	initialValues,
	isDirty,
	key,
	preserveOnNavigation = true,
	restoreOnMount = true,
	restoreValues,
	setValues,
	shouldDiscard,
	values,
}: UseModuleDraftOptions<TValues>) {
	const storeCompanyId = useAppStore((state) => state.activeCompanyId);
	const storeBranchId = useAppStore((state) => state.activeBranchId);

	const resolvedCompanyId =
		explicitCompanyId !== undefined ? explicitCompanyId : storeCompanyId;
	const resolvedBranchId =
		explicitBranchId !== undefined ? explicitBranchId : storeBranchId;

	const { scopeToken, storageKey } = resolveScopedDraftKey(
		key,
		resolvedCompanyId,
		resolvedBranchId,
	);

	const isAddMode = key.includes(":add") || key.endsWith("/add");
	const sessionKey = `draft_session:${storageKey}`;

	const loadedKeyRef = useRef<string | null>(null);
	const skipNextSaveRef = useRef(false);
	const hasShownSaveErrorRef = useRef(false);
	const saveTimeoutIdRef = useRef<number | null>(null);
	const suspendedRef = useRef(false);
	const defaultInitialRef = useRef<TValues | undefined>(initialValues ?? values);

	const cancelPendingSave = useCallback(() => {
		if (saveTimeoutIdRef.current === null) {
			return;
		}

		window.clearTimeout(saveTimeoutIdRef.current);
		saveTimeoutIdRef.current = null;
	}, []);

	const isFormClean = useCallback(() => {
		const effectiveInitial =
			initialValues !== undefined ? initialValues : defaultInitialRef.current;
		return (
			isDirty === false ||
			(isDirty === undefined &&
				effectiveInitial !== undefined &&
				JSON.stringify(values) === JSON.stringify(effectiveInitial))
		);
	}, [initialValues, isDirty, values]);

	const removeStoredDraft = useCallback(() => {
		window.localStorage.removeItem(storageKey);
	}, [storageKey]);

	const persistDraft = useCallback(() => {
		if (!enabled || suspendedRef.current) {
			return;
		}

		if (isFormClean()) {
			removeStoredDraft();
			if (isAddMode && typeof window !== "undefined") {
				try {
					window.sessionStorage.removeItem(sessionKey);
				} catch {
					// Ignore session storage error
				}
			}
			return;
		}

		const now = Date.now();
		const draft: ModuleDraftEnvelope<TValues> = {
			createdAt: now,
			scopeToken,
			updatedAt: now,
			values,
			version: 1,
		};

		window.localStorage.setItem(storageKey, JSON.stringify(draft));
		if (isAddMode && typeof window !== "undefined") {
			try {
				window.sessionStorage.setItem(sessionKey, "active");
			} catch {
				// Ignore session storage error
			}
		}
		hasShownSaveErrorRef.current = false;
	}, [
		enabled,
		isAddMode,
		isFormClean,
		removeStoredDraft,
		scopeToken,
		sessionKey,
		storageKey,
		values,
	]);
	const persistDraftRef = useRef(persistDraft);
	useEffect(() => {
		persistDraftRef.current = persistDraft;
	}, [persistDraft]);

	useEffect(() => {
		if (!preserveOnNavigation) {
			return;
		}

		return () => {
			if (saveTimeoutIdRef.current === null || typeof window === "undefined") {
				return;
			}

			window.clearTimeout(saveTimeoutIdRef.current);
			saveTimeoutIdRef.current = null;
			try {
				persistDraftRef.current();
			} catch {
				// The draft will remain available if an earlier autosave succeeded.
			}
		};
	}, [preserveOnNavigation]);

	useEffect(() => {
		return () => {
			if (isAddMode && !preserveOnNavigation && typeof window !== "undefined") {
				try {
					window.sessionStorage.removeItem(sessionKey);
				} catch {
					// Ignore session storage error
				}
			}
		};
	}, [isAddMode, preserveOnNavigation, sessionKey]);

	useEffect(() => {
		if (!enabled || loadedKeyRef.current === storageKey) {
			return;
		}

		loadedKeyRef.current = storageKey;
		cancelPendingSave();

		try {
			const storedDraft = window.localStorage.getItem(storageKey);

			if (!restoreOnMount) {
				removeStoredDraft();
				if (isAddMode && typeof window !== "undefined") {
					window.sessionStorage.removeItem(sessionKey);
				}
				return;
			}

			// Preserve the legacy reload-only behavior only when a module opts out.
			if (isAddMode && !preserveOnNavigation && typeof window !== "undefined") {
				const isReloadOfThisPage = isPageReload();
				if (!isReloadOfThisPage) {
					removeStoredDraft();
					try {
						window.sessionStorage.removeItem(sessionKey);
					} catch {
						// Ignore session storage error
					}
					return;
				}
			}

			if (!storedDraft) {
				return;
			}

			const draft = JSON.parse(storedDraft) as ModuleDraftEnvelope<TValues>;

			if (!draft || draft.version !== 1 || !draft.values) {
				return;
			}

			if (draft.scopeToken && draft.scopeToken !== scopeToken) {
				return;
			}

			if (
				shouldDiscard?.(draft.values) ||
				(initialValues !== undefined &&
					JSON.stringify(draft.values) === JSON.stringify(initialValues))
			) {
				window.localStorage.removeItem(storageKey);
				return;
			}

			skipNextSaveRef.current = true;
			setValues((current) =>
				restoreValues ? restoreValues(draft.values, current) : draft.values,
			);
			toast.success("Your unsaved changes have been restored.");
		} catch (caughtError) {
			toast.error(getApiErrorMessage(caughtError, "Could not recover the saved draft."));
		}
	}, [
		cancelPendingSave,
		enabled,
		initialValues,
		isAddMode,
		preserveOnNavigation,
		removeStoredDraft,
		restoreOnMount,
		restoreValues,
		scopeToken,
		sessionKey,
		setValues,
		shouldDiscard,
		storageKey,
	]);

	useEffect(() => {
		if (!enabled || suspendedRef.current || loadedKeyRef.current !== storageKey) {
			return;
		}

		if (skipNextSaveRef.current) {
			skipNextSaveRef.current = false;
			return;
		}

		if (isFormClean()) {
			try {
				removeStoredDraft();
			} catch {
				// Ignore storage errors on cleanup
			}
			return;
		}

		const timeoutId = window.setTimeout(() => {
			saveTimeoutIdRef.current = null;

			try {
				persistDraft();
			} catch (caughtError) {
				if (!hasShownSaveErrorRef.current) {
					hasShownSaveErrorRef.current = true;
					toast.error(getApiErrorMessage(caughtError, "Could not autosave this draft."));
				}
			}
		}, debounceMs);
		saveTimeoutIdRef.current = timeoutId;

		return () => {
			window.clearTimeout(timeoutId);

			if (saveTimeoutIdRef.current === timeoutId) {
				saveTimeoutIdRef.current = null;
			}
		};
	}, [
		debounceMs,
		enabled,
		isFormClean,
		persistDraft,
		removeStoredDraft,
		storageKey,
	]);

	function clearDraft() {
		try {
			cancelPendingSave();
			removeStoredDraft();
			if (isAddMode && typeof window !== "undefined") {
				try {
					window.sessionStorage.removeItem(sessionKey);
				} catch {
					// Ignore session storage error
				}
			}
			skipNextSaveRef.current = true;
		} catch (caughtError) {
			toast.error(getApiErrorMessage(caughtError, "Could not clear the saved draft."));
		}
	}

	function discardDraft() {
		clearDraft();

		if (initialValues !== undefined) {
			setValues(() => initialValues);
		}
	}

	/**
	 * Clear the stored draft and stop autosaving for the rest of this form's
	 * lifetime. Call it after a successful save that keeps the page open, or when
	 * Copy From fills the form, so the data is never restored on a later Add.
	 */
	function suspend() {
		suspendedRef.current = true;
		clearDraft();
	}

	function saveDraft() {
		if (!enabled || suspendedRef.current) {
			return;
		}

		try {
			cancelPendingSave();
			persistDraft();
		} catch (caughtError) {
			toast.error(getApiErrorMessage(caughtError, "Could not autosave this draft."));
		}
	}

	return { clearDraft, discardDraft, saveDraft, suspend };
}

export function createModuleDraftKey({
	branchId,
	companyId,
	mode,
	moduleId,
	recordId,
}: {
	branchId?: string | number | null;
	companyId?: string | number | null;
	mode: string;
	moduleId: string;
	recordId?: string;
}) {
	const scopeToken = createDraftScopeHash(companyId, branchId);
	return ["draft", scopeToken, moduleId, mode, recordId]
		.filter(Boolean)
		.join(":");
}

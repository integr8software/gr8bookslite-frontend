"use client";

import { useMemo } from "react";
import type { ModuleChartAccount } from "@/app/src/data/shared/accounts/ModuleChartAccountsData";
import type {
	AppAdvancedDropdownOption,
	AppAdvancedDropdownProps,
} from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";

type ChartAccountDropdownProps = Omit<
	AppAdvancedDropdownProps,
	"options" | "selectionMode" | "value" | "onChange" | "onSelectOption"
> & {
	accounts: ModuleChartAccount[];
	showAccountTypeFallback?: boolean;
	valueField?: "accountName" | "accountNumber" | "id";
	value: string;
	accountCode?: string;
	selectedFallbackOption?: AppAdvancedDropdownOption | null;
	onChange: (accountId: string) => void;
	onSelectAccount?: (account: ModuleChartAccount | null) => void;
};

export function ChartAccountDropdown({
	accounts,
	accountCode,
	emptyMessage = "No chart accounts found.",
	placeholder = "--Select Account--",
	selectedFallbackOption,
	searchPlaceholder = "Search account name or code",
	showAccountTypeFallback = true,
	showSelectedDetails = false,
	value,
	valueField = "accountNumber",
	onChange,
	onSelectAccount,
	...dropdownProps
}: ChartAccountDropdownProps) {
	const flatAccounts = useMemo(() => flattenAccounts(accounts), [accounts]);
	const accountByValue = useMemo(
		() =>
			new Map(
				flatAccounts.flatMap((account) => [
					[account.id, account],
					[account.accountNumber, account],
					[account.accountName, account],
					...(account.accountTitle ? [[account.accountTitle, account] as const] : []),
					...(account.description ? [[account.description, account] as const] : []),
				]),
			),
		[flatAccounts],
	);
	const accountOptions = useMemo(() => createAccountOptions(flatAccounts, showAccountTypeFallback), [flatAccounts, showAccountTypeFallback]);
	const selectedAccount = accountByValue.get(value) ?? (accountCode ? accountByValue.get(accountCode) : undefined);
	const isFallbackSelected = Boolean(
		selectedFallbackOption &&
		!selectedAccount &&
		[value, accountCode].some((selectedValue) =>
			selectedValue &&
			[selectedFallbackOption.value, selectedFallbackOption.label, selectedFallbackOption.name].includes(selectedValue),
		),
	);
	const visibleAccountOptions = isFallbackSelected && selectedFallbackOption
		? [...accountOptions, { ...selectedFallbackOption, disabled: true }]
		: accountOptions;
	const normalizedValue = selectedAccount?.id ?? (isFallbackSelected ? selectedFallbackOption?.value ?? value : value);

	function handleChange(nextValue: string | string[]) {
		const accountValue = Array.isArray(nextValue)
			? nextValue[0] ?? ""
			: nextValue;
		const nextAccount = accountByValue.get(accountValue) ?? null;

		onChange(nextAccount?.[valueField] ?? accountValue);
		onSelectAccount?.(nextAccount);
	}

	return (
		<AppAdvancedDropdown
			{...dropdownProps}
			emptyMessage={emptyMessage}
			options={visibleAccountOptions}
			placeholder={placeholder}
			searchPlaceholder={searchPlaceholder}
			showSelectedDetails={showSelectedDetails}
			value={normalizedValue}
			onChange={handleChange}
		/>
	);
}

function createAccountOptions(accounts: ModuleChartAccount[], showAccountTypeFallback: boolean): AppAdvancedDropdownOption[] {
	return accounts
		.filter(isAccountSelectable)
		.map((account) => {
			const description =
				account.description.trim().toLowerCase() ===
				account.accountName.trim().toLowerCase()
					? ""
					: account.description || (showAccountTypeFallback ? account.accountType : "");

			return {
				description,
				label: account.accountNumber,
				name: account.accountName,
				value: account.id,
			};
		});
}

function flattenAccounts(accounts: ModuleChartAccount[]): ModuleChartAccount[] {
	return accounts.flatMap((account) => [
		account,
		...(account.children ? flattenAccounts(account.children) : []),
	]);
}

function isAccountSelectable(account: ModuleChartAccount) {
	const status = account.status?.trim().toLowerCase();
	const isActive = !status || status === "active";
	return (
		isActive &&
		!account.children?.length &&
		account.accountCategory !== "Header"
	);
}

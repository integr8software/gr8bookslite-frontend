export type AppAdvancedDropdownOption = {
	[key: string]: unknown;
	children?: AppAdvancedDropdownOption[];
	description?: string;
	disabled?: boolean;
	href?: string;
	label?: string;
	name: string;
	pinned?: boolean;
	selectedDetails?: string;
	showTooltip?: boolean;
	value: string;
};

export type AppAdvancedDropdownAddAction = {
	disabled?: boolean;
	label: string;
	/** Gets the typed search text, so a new record can start with it as its name. */
	onClick: (searchText: string) => void;
};

export type AppAdvancedDropdownOptionView = "grid" | "list";

export type AppAdvancedDropdownSelectionMode = "single" | "multiple";

import type { CSSProperties } from "react";

export type AppAdvancedDropdownProps = {
	addAction?: AppAdvancedDropdownAddAction;
	"aria-describedby"?: string;
	"aria-invalid"?: boolean;
	"aria-labelledby"?: string;
	ariaDescribedBy?: string;
	ariaInvalid?: boolean;
	ariaLabelledBy?: string;
	className?: string;
	centerContent?: boolean;
	controlStyle?: CSSProperties;
	disabled?: boolean;
	emptyMessage?: string;
	id?: string;
	isClearable?: boolean;
	isSearchable?: boolean;
	menuMinWidth?: number;
	name?: string;
	menuPortal?: boolean;
	optionViewToggle?: boolean;
	options: AppAdvancedDropdownOption[];
	preserveOptionOrder?: boolean;
	placeholder?: string;
	readOnly?: boolean;
	removeSelectionOnSelectedOptionClick?: boolean;
	searchPlaceholder?: string;
	searchDebounceMs?: number;
	selectionMode?: AppAdvancedDropdownSelectionMode;
	showDescriptionTooltip?: boolean;
	showSelectionIndicator?: boolean;
	showSelectedDetails?: boolean;
	showSelectionRemoveButton?: boolean;
	title?: string;
	value: string | string[];
	onChange: (value: string | string[]) => void;
	onOpen?: () => void;
	onSearchChange?: (query: string) => void;
	onSelectOption?: (option: AppAdvancedDropdownOption) => void;
};

export type AppLookupDropdownProps = {
	addAction?: AppAdvancedDropdownAddAction;
	className?: string;
	emptyMessage?: string;
	id?: string;
	onChange: (idOrCode: string, name: string) => void;
	options: AppAdvancedDropdownOption[];
	placeholder: string;
	readOnly?: boolean;
	searchPlaceholder: string;
	searchDebounceMs?: number;
	showDescriptionTooltip?: boolean;
	showSelectedDetails?: boolean;
	value: string;
	onOpen?: () => void;
	onSearchChange?: (query: string) => void;
};

import type { AppLookupDropdownProps } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";

export function AppLookupDropdown({
	addAction,
	emptyMessage,
	id,
	onChange,
	options,
	placeholder,
	readOnly = false,
	searchPlaceholder,
	showDescriptionTooltip = false,
	value,
	onOpen,
	onSearchChange,
}: AppLookupDropdownProps) {
	return (
		<AppAdvancedDropdown
			addAction={addAction}
			id={id}
			onChange={(nextValue) => {
				const idOrCode = String(nextValue);
				const option = options.find((item) => item.value === idOrCode || item.label === idOrCode);

				onChange(idOrCode, option?.name ?? "");
			}}
			emptyMessage={emptyMessage}
			options={options}
			placeholder={placeholder}
			readOnly={readOnly}
			searchPlaceholder={searchPlaceholder}
			showDescriptionTooltip={showDescriptionTooltip}
			value={value}
			onOpen={onOpen}
			onSearchChange={onSearchChange}
		/>
	);
}

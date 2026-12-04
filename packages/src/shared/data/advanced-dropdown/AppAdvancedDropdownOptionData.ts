import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function sortOptionsByName(options: AppAdvancedDropdownOption[]): AppAdvancedDropdownOption[] {
	return [...options]
		.sort(
			(left, right) =>
				left.name.localeCompare(right.name, undefined, { sensitivity: "base" }) ||
				(left.label ?? "").localeCompare(right.label ?? "", undefined, { sensitivity: "base" }) ||
				left.value.localeCompare(right.value, undefined, { sensitivity: "base" }),
		)
		.map((option) =>
			option.children
				? { ...option, children: sortOptionsByName(option.children) }
				: option,
		);
}

export function flattenOptions(
	options: AppAdvancedDropdownOption[] | null | undefined,
): AppAdvancedDropdownOption[] {
	if (!Array.isArray(options)) {
		return [];
	}

	return options.flatMap((option) => [
		option,
		...(option.children ? flattenOptions(option.children) : []),
	]);
}

export function deduplicateOptions(
	options: AppAdvancedDropdownOption[],
): AppAdvancedDropdownOption[] {
	const seenValues = new Set<string>();

	function visit(currentOptions: AppAdvancedDropdownOption[]): AppAdvancedDropdownOption[] {
		return currentOptions.reduce<AppAdvancedDropdownOption[]>((uniqueOptions, option) => {
			if (seenValues.has(option.value)) {
				return uniqueOptions;
			}

			seenValues.add(option.value);
			uniqueOptions.push(
				option.children
					? {
							...option,
							children: visit(option.children),
						}
					: option,
			);

			return uniqueOptions;
		}, []);
	}

	return visit(options);
}

export function filterOptions(
	options: AppAdvancedDropdownOption[] | null | undefined,
	query: string,
): AppAdvancedDropdownOption[] {
	if (!Array.isArray(options)) {
		return [];
	}

	const normalizedQuery = query.trim().toLowerCase();

	if (!normalizedQuery) {
		return options;
	}

	return options.reduce<AppAdvancedDropdownOption[]>((matches, option) => {
		const children = option.children ? filterOptions(option.children, normalizedQuery) : undefined;
		const searchText = getSearchText(option);
		// Spacing in codes is not significant: "WC158" finds "WC 158".
		const isMatch = searchText.includes(normalizedQuery) || searchText.replace(/\s+/g, "").includes(normalizedQuery.replace(/\s+/g, ""));

		if (!isMatch && !children?.length) {
			return matches;
		}

		matches.push({
			...option,
			children,
		});

		return matches;
	}, []);
}

export function getInitialActiveOptionValue(
	options: AppAdvancedDropdownOption[],
	selectedValues: Set<string>,
) {
	return (options.find((option) => selectedValues.has(option.value)) ?? options[0])?.value ?? "";
}

function getSearchText(option: AppAdvancedDropdownOption) {
	return [option.name, option.label, option.description, option.value]
		.filter(Boolean)
		.join(" ")
		.toLowerCase();
}

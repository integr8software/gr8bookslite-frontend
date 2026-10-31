import {
	ModuleTableResetButton,
	ModuleTableFilterSelect,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

type UserListTableFiltersProps = {
	query: string;
	typeFilter: string;
	typeOptions: string[];
	onQueryChange: (value: string) => void;
	onResetFilters: () => void;
	onTypeFilterChange: (value: string) => void;
};

export function UserListTableFilters({
	query,
	typeFilter,
	typeOptions,
	onQueryChange,
	onResetFilters,
	onTypeFilterChange,
}: UserListTableFiltersProps) {
	return (
		<ModuleTableToolbar
			className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!p-3 lg:!grid-cols-[minmax(0,1fr)_auto]"
			data-spotlight-id="users-filters"
		>
			<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,2fr)_minmax(11rem,1fr)]">
				<ModuleTableSearch
					label="Search users"
					value={query}
					onChange={onQueryChange}
					placeholder="Search users..."
				/>
				<ModuleTableFilterSelect
					label="User Role"
					value={typeFilter}
					options={["All", ...typeOptions].map((option) => ({
						label: option,
						value: option,
					}))}
					onChange={onTypeFilterChange}
				/>
			</div>
			<div className="lg:w-12">
				<ModuleTableResetButton className="px-2" onClick={onResetFilters}>Reset</ModuleTableResetButton>
			</div>
		</ModuleTableToolbar>
	);
}

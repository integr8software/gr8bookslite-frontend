import type { PickListFormValues } from "@gr8books/frontend/products/books/types/inventory/pick-list/PickListTypes";
import type { PickListFieldUpdater } from "@gr8books/frontend/products/books/ui/inventory/pick-list/action/PickListFieldControls";
import { PickListDetailsFields } from "@gr8books/frontend/products/books/ui/inventory/pick-list/action/PickListDetailsFields";

type PickListDetailsFormProps = {
	isReadonly: boolean;
	values: PickListFormValues;
	onUpdateField: PickListFieldUpdater<PickListFormValues>;
};

export function PickListDetailsForm({
	isReadonly,
	onUpdateField,
	values,
}: PickListDetailsFormProps) {
	return (
		<section className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5">
			<PickListDetailsFields
				isReadonly={isReadonly}
				values={values}
				onUpdateField={onUpdateField}
			/>
		</section>
	);
}

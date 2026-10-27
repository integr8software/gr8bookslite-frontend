import { FileSignature } from "lucide-react";
import { FormSignatoryHref } from "@gr8books/frontend/products/books/constants/system-administration/form-signatory/FormSignatoryConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function FormSignatoryNotFound() {
	return (
		<ModuleNotFound
			title="Form Signatory Not Found"
			description="The requested form signatory setup could not be found."
			actionHref={FormSignatoryHref}
			actionLabel="Back to Form Signatory"
			icon={<FileSignature className="h-5 w-5" aria-hidden="true" />}
		/>
	);
}

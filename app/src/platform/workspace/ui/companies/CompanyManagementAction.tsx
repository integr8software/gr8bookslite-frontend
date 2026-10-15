"use client";

import { useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import {
	WorkspaceCompaniesHref,
	WorkspaceCompanyNotFoundDescription,
} from "@/app/src/platform/workspace/constants/WorkspaceCompanyConstants";
import { useBillingPaymentMethodsQuery } from "@/app/src/platform/billing/hooks/useBillingPaymentMethodsQuery";
import { useBillingPlansQuery } from "@/app/src/platform/billing/hooks/useBillingPlansQuery";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useWorkspaceCompanyFormPage } from "@/app/src/platform/workspace/hooks/companies/useWorkspaceCompanyFormPage";
import { AppDialog } from "@/app/src/shared/ui/dialogs/AppDialog";
import { BillingNoticeDialog } from "@/app/src/shared/ui/dialogs/BillingNoticeDialog";
import { AppSkeleton } from "@/app/src/shared/ui/feedback/AppSkeleton";

import {
	CompanyDetailsFields,
	getPaymentMethodOptions,
} from "@/app/src/platform/workspace/ui/companies/CompanyDetailsFields";
import { CompanyActionHeader } from "@/app/src/platform/workspace/ui/companies/CompanyActionHeader";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";
import { WorkspaceCompanySpotlightTutorial } from "@/app/src/platform/workspace/ui/companies/WorkspaceCompanySpotlightTutorial";

const CompanyFormId = "workspace-company-form";

export function CompanyManagementAction() {
	const form = useWorkspaceCompanyFormPage();
	const [isBillingConfirmOpen, setIsBillingConfirmOpen] = useState(false);
	const [isEditConfirmOpen, setIsEditConfirmOpen] = useState(false);
	const storedAccessToken = useAppStore((state) => state.accessToken);
	const accessToken = storedAccessToken;
	const plansQuery = useBillingPlansQuery({
		accessToken: form.mode === "add" ? accessToken : null,
		scope: "ADDITIONAL_COMPANY",
	});
	const paymentMethodsQuery = useBillingPaymentMethodsQuery({
		accessToken: form.mode === "add" ? accessToken : null,
	});
	const paymentMethodOptions = useMemo(
		() =>
			getPaymentMethodOptions(
				paymentMethodsQuery.data?.paymentMethods ?? [],
			),
		[paymentMethodsQuery.data?.paymentMethods],
	);

	if (form.needsRecord && form.isLoading && !form.existingCompany) {
		return (
			<section className="grid gap-5">
				<AppSkeleton className="h-24 rounded-lg" />
				<AppSkeleton className="h-72 rounded-lg" />
			</section>
		);
	}

	if (form.needsRecord && !form.existingCompany) {
		return (
			<ModuleNotFound
				actionHref={WorkspaceCompaniesHref}
				actionLabel="Back"
				align="center"
				description={WorkspaceCompanyNotFoundDescription}
				title="Company Not Found"
			/>
		);
	}

	async function handleSaveNewCompany() {
		await form.saveCompany();
		setIsBillingConfirmOpen(false);
	}

	async function handleSaveExistingCompany() {
		await form.saveCompany();
		setIsEditConfirmOpen(false);
	}

	return (
		<section className="grid gap-5">
			{form.mode === "add" ? <WorkspaceCompanySpotlightTutorial /> : null}
			<div data-spotlight-id="workspace-company-add-header">
				<CompanyActionHeader
					cancelHref={form.cancelHref}
					description={
						form.mode === "edit"
							? "Update company identity, subscription plan, and workspace availability."
							: "Create a company profile before adding company users and branches."
					}
					eyebrowIcon={Building2}
					eyebrowLabel="Workspace directory"
					formId={CompanyFormId}
					isReadonly={false}
					isPending={form.isMutating}
					mode={form.mode}
					saveLabel="Save Company"
					title={form.mode === "edit" ? "Edit Company" : "Add Company"}
				/>
			</div>
			<div data-spotlight-id="workspace-company-add-form">
				<CompanyDetailsFields
					countries={form.countries}
					currencies={form.currencies}
					errors={form.errors}
					formId={CompanyFormId}
					isReferenceLoading={form.isReferenceLoading}
					isLoadingPaymentMethods={paymentMethodsQuery.isLoading}
					isLoadingPlans={plansQuery.isLoading}
					paymentMethodOptions={paymentMethodOptions}
					plans={plansQuery.data?.plans ?? []}
					showBillingDetails={form.mode === "add"}
					values={form.values}
					onInputChange={form.handleInputChange}
					onSubmit={(event) => {
					if (form.mode === "edit") {
						event.preventDefault();

						if (form.validateCompany()) {
							setIsEditConfirmOpen(true);
						}

						return;
					}

					event.preventDefault();

					if (form.validateCompany()) {
						setIsBillingConfirmOpen(true);
					}
					}}
					onUpdateField={form.updateField}
					onUpdateLogoFile={form.updateLogoFile}
				/>
			</div>
			<AppDialog
				isOpen={isEditConfirmOpen}
				isPending={form.isMutating}
				title="Save company changes?"
				description={`This will update ${
					form.values.companyName || "this company"
				}'s company profile and workspace details.`}
				confirmationPhrase="confirm company"
				confirmLabel="Save Company"
				pendingLabel="Saving..."
				onCancel={() => setIsEditConfirmOpen(false)}
				onConfirm={() => void handleSaveExistingCompany()}
			/>
			<BillingNoticeDialog
				isOpen={isBillingConfirmOpen}
				isPending={form.isMutating}
				targetType="company"
				targetName={form.values.companyName}
				onCancel={() => setIsBillingConfirmOpen(false)}
				onConfirm={handleSaveNewCompany}
			/>
		</section>
	);

}

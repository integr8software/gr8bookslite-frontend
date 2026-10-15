import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ModulePreviewPages } from "@/app/src/products/accounting/data/navigation/ModulePreviewData";
import { ModulePreviewPage } from "@/app/src/shared/ui/modules/screen-elements/ModulePreviewPage";

export const metadata: Metadata = {
	title: `System Settings | ${AppName}`,
	description: `Workspace system settings mockup for ${AppName}.`,
};

export default function SystemSettingsPage() {
	return <ModulePreviewPage data={ModulePreviewPages.systemSettings} />;
}

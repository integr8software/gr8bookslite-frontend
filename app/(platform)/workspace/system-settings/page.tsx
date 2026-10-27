import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModulePreviewPages } from "@gr8books/frontend/products/books/data/navigation/ModulePreviewData";
import { ModulePreviewPage } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModulePreviewPage";

export const metadata: Metadata = {
	title: `System Settings | ${AppName}`,
	description: `Workspace system settings mockup for ${AppName}.`,
};

export default function SystemSettingsPage() {
	return <ModulePreviewPage data={ModulePreviewPages.systemSettings} />;
}

import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModuleSettingsPage } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ModuleSettingsPage";

export const metadata: Metadata = {
  title: `Module Settings | ${AppName}`,
  description: `Module Settings page for ${AppName}.`,
};

export default function Page() {
  return <ModuleSettingsPage />;
}

"use client";

import { MasterModuleSystemListPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemListPage";

export { MasterModuleSystemDetailsPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemDetailsPage";
export { MasterModuleSystemFormPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemFormPage";
export { MasterModuleSystemListPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemListPage";
export { MasterModuleSystemSidebarPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemSidebarPage";

export function MasterModuleSystemPage() {
	return <MasterModuleSystemListPage />;
}

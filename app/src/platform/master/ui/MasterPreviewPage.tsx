import { ModulePreviewPages } from "@/app/src/products/accounting/data/navigation/ModulePreviewData";
import { ModulePreviewPage } from "@/app/src/shared/ui/modules/screen-elements/ModulePreviewPage";

type MasterPreviewPageProps = {
	pageKey: keyof typeof ModulePreviewPages;
};

export function MasterPreviewPage({ pageKey }: MasterPreviewPageProps) {
	return <ModulePreviewPage data={ModulePreviewPages[pageKey]} />;
}

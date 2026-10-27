import { ModulePreviewPages } from "@gr8books/frontend/products/books/data/navigation/ModulePreviewData";
import { ModulePreviewPage } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModulePreviewPage";

type MasterPreviewPageProps = {
	pageKey: keyof typeof ModulePreviewPages;
};

export function MasterPreviewPage({ pageKey }: MasterPreviewPageProps) {
	return <ModulePreviewPage data={ModulePreviewPages[pageKey]} />;
}

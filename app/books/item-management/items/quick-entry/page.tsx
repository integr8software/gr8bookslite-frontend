import type { Metadata } from 'next';
import { AppName } from '@gr8books/frontend/shared/constants/app/AppConstants';
import { ItemsQuickEntryPage } from '@gr8books/frontend/products/books/ui/item-management/items/quick-entry/ItemsQuickEntryPage';

export const metadata: Metadata = { title: `Quick Entry | ${AppName}`, description: 'Add multiple items with pricing.' };

export default function Page() { return <ItemsQuickEntryPage />; }

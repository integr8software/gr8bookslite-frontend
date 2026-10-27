"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { MockItemPromotions } from "@gr8books/frontend/products/books/data/item-management/item-promotions/ItemPromotionsData";
import { ItemPromotionsQueryKeys } from "@gr8books/frontend/products/books/services/item-management/item-promotions/ItemPromotionsQueryKeys";
import type { ItemPromotionRecord } from "@gr8books/frontend/products/books/types/item-management/item-promotions/ItemPromotionsTypes";

type ItemPromotionsStoreState = {
	promotions: ItemPromotionRecord[];
	addPromotion: (promotion: ItemPromotionRecord) => void;
	updatePromotion: (promotion: ItemPromotionRecord) => void;
	isLoading: boolean;
	isMutating: boolean;
	lastSyncedAt: number;
};

export function useItemPromotions<TSelected = ItemPromotionsStoreState>(
	selector?: (state: ItemPromotionsStoreState) => TSelected,
) {
	const queryClient = useQueryClient();
	const promotionsQuery = useQuery({
		queryKey: ItemPromotionsQueryKeys.list(),
		queryFn: async () => MockItemPromotions,
		initialData: MockItemPromotions,
		retry: false,
	});

	function updateCachedPromotions(
		updater: (promotions: ItemPromotionRecord[]) => ItemPromotionRecord[],
	) {
		queryClient.setQueryData<ItemPromotionRecord[]>(
			ItemPromotionsQueryKeys.list(),
			(currentPromotions = MockItemPromotions) => updater(currentPromotions),
		);
	}

	const addPromotionMutation = useMutation({
		mutationFn: async (promotion: ItemPromotionRecord) => promotion,
		onSuccess: (promotion) => {
			updateCachedPromotions((promotions) => [...promotions, promotion]);
			toast.success("Item promotion created.");
		},
	});

	const updatePromotionMutation = useMutation({
		mutationFn: async (promotion: ItemPromotionRecord) => promotion,
		onSuccess: (promotion) => {
			updateCachedPromotions((promotions) =>
				promotions.map((currentPromotion) =>
					currentPromotion.id === promotion.id ? promotion : currentPromotion,
				),
			);
			toast.success("Item promotion updated.");
		},
	});

	const state: ItemPromotionsStoreState = {
		promotions: promotionsQuery.data,
		addPromotion: (promotion) => {
			const timestamp = new Date().toISOString();
			addPromotionMutation.mutate({ ...promotion, createdBy: "Current User", createdAt: timestamp, updatedBy: "Current User", updatedAt: timestamp });
		},
		updatePromotion: (promotion) => {
			const existingPromotion = promotionsQuery.data.find((current) => current.id === promotion.id);
			updatePromotionMutation.mutate({
				...promotion,
				createdBy: existingPromotion?.createdBy,
				createdAt: existingPromotion?.createdAt,
				updatedBy: "Current User",
				updatedAt: new Date().toISOString(),
			});
		},
		isLoading: promotionsQuery.isLoading,
		isMutating:
			addPromotionMutation.isPending || updatePromotionMutation.isPending,
		lastSyncedAt: promotionsQuery.dataUpdatedAt,
	};

	return selector ? selector(state) : (state as TSelected);
}

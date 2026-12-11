export const DiscountsQueryKeys = {
  all: () => ["discountManagement"] as const,
  discounts: () => [...DiscountsQueryKeys.all(), "discounts"] as const,
};

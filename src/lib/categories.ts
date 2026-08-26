export const CATEGORIES = [
  { id: "fundamentals", title: "Fundamentals" },
  { id: "architecture-and-storage", title: "Architecture & Storage" },
  { id: "delivery-and-consistency", title: "Delivery & Consistency" },
  { id: "scaling-and-operations", title: "Scaling & Operations" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryMeta(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}

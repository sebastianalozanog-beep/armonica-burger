import type { CartItem } from "@/lib/cart";
import { selectRecommendedDrinks } from "@/lib/drink-recommendations";
import type { Category, Product } from "@/data/catalog";

const MEAL_CATEGORY_IDS = ["hamburguesas", "desgranados", "patacones", "perritos"];

type RecommendationGroup = {
  title: string;
  categoryId: string;
  products: Product[];
};

export type CartRecommendations = {
  drinks: Product[];
  complement: Product | null;
  moreOptionsCategoryId: string;
};

export function getCartRecommendations(
  categories: Category[],
  items: CartItem[],
  random: () => number = Math.random,
  recentlySuggestedIds: string[] = [],
): CartRecommendations | null {
  if (!items.length) return null;

  const productCategory = new Map(
    categories.flatMap((category) => category.products.map((product) => [product.id, category.id] as const)),
  );
  const cartProductIds = new Set(items.map((item) => item.productId));
  const cartCategoryIds = new Set(
    items.map((item) => productCategory.get(item.productId)).filter((id): id is string => Boolean(id)),
  );
  const hasMeal = MEAL_CATEGORY_IDS.some((id) => cartCategoryIds.has(id));
  if (!hasMeal) return null;

  const hasDrink = cartCategoryIds.has("bebidas");
  const drinksCategory = categories.find((category) => category.id === "bebidas");
  const drinkCandidates = hasDrink
    ? []
    : (drinksCategory?.products ?? []).filter((product) => product.active && !cartProductIds.has(product.id));
  const drinkAlternatives = drinkCandidates.filter((product) => !recentlySuggestedIds.includes(product.id));
  const drinks = selectRecommendedDrinks(
    drinkAlternatives.length >= Math.min(2, drinkCandidates.length) ? drinkAlternatives : drinkCandidates,
    random,
  );

  let complementGroups: RecommendationGroup[] = [];
  if (cartCategoryIds.has("hamburguesas")) {
    complementGroups = ["desgranados", "patacones", "perritos"].flatMap((categoryId) => {
      const category = categories.find((entry) => entry.id === categoryId);
      if (!category) return [];
      const products = category.products.filter((product) => product.active && !cartProductIds.has(product.id));
      return products.length ? [{ title: "Para complementar", categoryId, products }] : [];
    });
  } else {
    const burgers = categories.find((category) => category.id === "hamburguesas");
    const products = burgers?.products.filter((product) => product.active && !cartProductIds.has(product.id)) ?? [];
    if (products.length && burgers) {
      complementGroups = [{ title: "Completa tu antojo", categoryId: burgers.id, products }];
    }
  }

  const complements = complementGroups.flatMap((group) => group.products);
  const complementAlternatives = complements.filter((product) => !recentlySuggestedIds.includes(product.id));
  const complementPool = complementAlternatives.length ? complementAlternatives : complements;
  const complement = complementPool.length
    ? (complementPool[Math.floor(random() * complementPool.length)] ?? null)
    : null;

  if (!drinks.length && !complement) return null;
  return {
    drinks,
    complement,
    moreOptionsCategoryId: drinks.length ? "bebidas" : complementGroups.find((group) =>
      group.products.some((product) => product.id === complement?.id),
    )?.categoryId ?? "menu",
  };
}

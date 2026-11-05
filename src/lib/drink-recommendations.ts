import type { Product } from "@/data/catalog";

const RECOMMENDATION_COUNT = 2;

export function selectRecommendedDrinks(
  drinks: Product[],
  random: () => number = Math.random,
): Product[] {
  const selection = [...drinks];
  const count = Math.min(RECOMMENDATION_COUNT, selection.length);

  for (let index = 0; index < count; index += 1) {
    const randomIndex = index + Math.floor(random() * (selection.length - index));
    [selection[index], selection[randomIndex]] = [
      selection[randomIndex],
      selection[index],
    ];
  }

  return selection.slice(0, count);
}

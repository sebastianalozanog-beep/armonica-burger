import { describe, expect, it } from "vitest";
import { catalog } from "@/data/catalog";
import { selectRecommendedDrinks } from "@/lib/drink-recommendations";

const activeDrinks = catalog
  .find((category) => category.id === "bebidas")!
  .products.filter((drink) => drink.active);

describe("selección de bebidas recomendadas", () => {
  it("elige dos bebidas activas, diferentes y existentes en el catálogo", () => {
    const selected = selectRecommendedDrinks(activeDrinks);

    expect(selected).toHaveLength(2);
    expect(new Set(selected.map((drink) => drink.id)).size).toBe(2);
    expect(selected.every((drink) => activeDrinks.includes(drink))).toBe(true);
  });

  it("da la misma probabilidad a cada pareja de bebidas", () => {
    const pairCounts = new Map<string, number>();

    for (let firstIndex = 0; firstIndex < activeDrinks.length; firstIndex += 1) {
      for (
        let secondIndex = 0;
        secondIndex < activeDrinks.length - 1;
        secondIndex += 1
      ) {
        let callCount = 0;
        const selected = selectRecommendedDrinks(activeDrinks, () => {
          const randomIndex = callCount === 0 ? firstIndex : secondIndex;
          const range = callCount === 0 ? activeDrinks.length : activeDrinks.length - 1;
          callCount += 1;
          return (randomIndex + 0.5) / range;
        });
        const pairKey = selected
          .map((drink) => drink.id)
          .sort()
          .join("|");

        pairCounts.set(pairKey, (pairCounts.get(pairKey) ?? 0) + 1);
      }
    }

    expect(pairCounts.size).toBe((activeDrinks.length * (activeDrinks.length - 1)) / 2);
    expect([...pairCounts.values()].every((count) => count === 2)).toBe(true);
  });

  it("devuelve las opciones disponibles si hay menos de dos bebidas", () => {
    expect(selectRecommendedDrinks(activeDrinks.slice(0, 1))).toEqual([
      activeDrinks[0],
    ]);
    expect(selectRecommendedDrinks([])).toEqual([]);
  });
});

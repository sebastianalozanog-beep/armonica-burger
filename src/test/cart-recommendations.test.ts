import { describe, expect, it } from "vitest";
import { catalog } from "@/data/catalog";
import type { CartItem } from "@/lib/cart";
import { getCartRecommendations } from "@/lib/cart-recommendations";

const burgerCategory = catalog.find((category) => category.id === "hamburguesas")!;
const drinksCategory = catalog.find((category) => category.id === "bebidas")!;
const menu = catalog;

function cartItem(productId: string): CartItem {
  const product = menu.flatMap((category) => category.products).find((entry) => entry.id === productId)!;
  return {
    key: product.id,
    productId: product.id,
    name: product.name,
    unitPrice: product.price,
    basePrice: product.price,
    qty: 1,
    ...(product.img ? { img: product.img } : {}),
  };
}

describe("recomendaciones inteligentes del carrito", () => {
  it("recomienda dos bebidas distintas y un complemento real cuando hay hamburguesa sin bebidas", () => {
    const result = getCartRecommendations(menu, [cartItem(burgerCategory.products[0]!.id)], () => 0.4);

    expect(result?.drinks).toHaveLength(2);
    expect(new Set(result?.drinks.map((product) => product.id)).size).toBe(2);
    expect(result?.drinks.every((product) => drinksCategory.products.includes(product))).toBe(true);
    expect(result?.complement).toBeTruthy();
    expect(result?.complement?.active).toBe(true);
    expect(result?.moreOptionsCategoryId).toBe("bebidas");
  });

  it("no recomienda bebidas cuando ya hay una en el carrito y excluye productos ya agregados", () => {
    const existingDrink = drinksCategory.products[0]!;
    const existingComplement = catalog.find((category) => category.id === "desgranados")!.products[0]!;
    const result = getCartRecommendations(
      menu,
      [cartItem(burgerCategory.products[0]!.id), cartItem(existingDrink.id), cartItem(existingComplement.id)],
    );

    expect(result?.drinks).toEqual([]);
    expect(result?.complement?.id).not.toBe(existingComplement.id);
    expect(result?.moreOptionsCategoryId).not.toBe("bebidas");
  });

  it("no genera recomendaciones para carrito vacío ni cuando solo contiene bebidas", () => {
    expect(getCartRecommendations(menu, [])).toBeNull();
    expect(getCartRecommendations(menu, [cartItem(drinksCategory.products[0]!.id)])).toBeNull();
  });

  it("omite recomendaciones si ya están todos los complementos disponibles en el carrito", () => {
    const complements = [
      ...catalog.find((category) => category.id === "desgranados")!.products,
      ...catalog.find((category) => category.id === "patacones")!.products,
      ...catalog.find((category) => category.id === "perritos")!.products,
    ];
    const cart = [cartItem(burgerCategory.products[0]!.id), ...complements.map((product) => cartItem(product.id))];
    const result = getCartRecommendations(menu, cart);

    expect(result?.complement).toBeNull();
    expect(result?.drinks.length).toBeGreaterThan(0);
  });

  it("prefiere otras bebidas cuando el carrito cambia y existen alternativas", () => {
    const burger = cartItem(burgerCategory.products[0]!.id);
    const first = getCartRecommendations(menu, [burger], () => 0.1)!;
    const previousIds = [...first.drinks.map((product) => product.id), first.complement!.id];
    const updated = getCartRecommendations(menu, [burger, cartItem("nativo")], () => 0.1, previousIds)!;

    expect(updated.drinks.some((product) => previousIds.includes(product.id))).toBe(false);
    expect(updated.complement?.id).not.toBe(first.complement?.id);
  });
});

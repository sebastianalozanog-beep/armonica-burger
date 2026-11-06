import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalog, extras, formatPrice } from "@/data/catalog";
import { CartProvider, useCart } from "@/lib/cart";
import { CartRecommendations } from "@/components/CartRecommendations";

function CartHarness() {
  const { items, subtotal, addItem, addCustomizedItem, setQty, removeItem, clear } = useCart();
  const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;
  const drink = catalog.find((category) => category.id === "bebidas")!.products[0]!;
  const topping = extras[0]!;

  return (
    <div>
      <button onClick={() => addItem(burger)}>Añadir directo</button>
      <button onClick={() => addCustomizedItem(burger, [{ ...topping, qty: 1 }], ["Salsas"])}>Añadir personalizado</button>
      <button onClick={() => addItem(drink)}>Añadir bebida</button>
      <button onClick={() => items[0] && setQty(items[0].key, items[0].qty + 1)}>Aumentar cantidad</button>
      <button onClick={() => items[0] && removeItem(items[0].key)}>Eliminar primero</button>
      <button onClick={clear}>Vaciar</button>
      <output data-testid="cart-lines">
        {items.map((item) => `${item.productId}:${item.qty}:${item.unitPrice}:${item.toppings !== undefined || Boolean(item.removed?.length) ? "personalizado" : "directo"}`).join("|")}
      </output>
      <output data-testid="cart-images">{items.map((item) => item.img ?? "").join("|")}</output>
      <output data-testid="subtotal">{formatPrice(subtotal)}</output>
    </div>
  );
}

function RecommendationsHarness({ onMoreOptions }: { onMoreOptions: (categoryId: string) => void }) {
  const { items, addItem } = useCart();
  const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;
  return (
    <>
      <button onClick={() => addItem(burger)}>Añadir comida</button>
      <CartRecommendations categories={catalog} items={items} onAdd={addItem} onMoreOptions={onMoreOptions} />
      <output data-testid="recommended-cart-items">{items.map((item) => item.productId).join(",")}</output>
    </>
  );
}

afterEach(() => {
  cleanup();
});

describe("funcionamiento del carrito de compra", () => {
  it("acumula productos directos y conserva las personalizaciones y el subtotal", () => {
    render(<CartProvider><CartHarness /></CartProvider>);
    const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;
    const topping = extras[0]!;

    fireEvent.click(screen.getByRole("button", { name: "Añadir directo" }));
    fireEvent.click(screen.getByRole("button", { name: "Añadir directo" }));
    expect(screen.getByTestId("cart-lines")).toHaveTextContent(`${burger.id}:2:${burger.price}:directo`);
    expect(screen.getByTestId("cart-images")).toHaveTextContent(burger.img!);
    expect(screen.getByTestId("subtotal")).toHaveTextContent(formatPrice(burger.price * 2));

    fireEvent.click(screen.getByRole("button", { name: "Añadir personalizado" }));
    expect(screen.getByTestId("cart-lines")).toHaveTextContent(`${burger.id}:1:${burger.price + topping.price}:personalizado`);
    expect(screen.getByTestId("subtotal")).toHaveTextContent(formatPrice(burger.price * 2 + burger.price + topping.price));
  });

  it("permite aumentar cantidades, eliminar un producto y vaciar el carrito", () => {
    render(<CartProvider><CartHarness /></CartProvider>);
    const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;

    fireEvent.click(screen.getByRole("button", { name: "Añadir directo" }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar cantidad" }));
    expect(screen.getByTestId("subtotal")).toHaveTextContent(formatPrice(burger.price * 2));

    fireEvent.click(screen.getByRole("button", { name: "Eliminar primero" }));
    expect(screen.getByTestId("cart-lines")).toBeEmptyDOMElement();
    expect(screen.getByTestId("subtotal")).toHaveTextContent("$0");

    fireEvent.click(screen.getByRole("button", { name: "Añadir bebida" }));
    fireEvent.click(screen.getByRole("button", { name: "Vaciar" }));
    expect(screen.getByTestId("cart-lines")).toBeEmptyDOMElement();
    expect(screen.getByTestId("subtotal")).toHaveTextContent("$0");
  });

  it("actualiza sugerencias al agregar comida y deja de sugerir bebidas después de añadir una", () => {
    render(<CartProvider><RecommendationsHarness onMoreOptions={() => {}} /></CartProvider>);
    expect(screen.queryByRole("region", { name: "Recomendaciones para tu pedido" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Añadir comida" }));
    const recommendations = screen.getByRole("region", { name: "Recomendaciones para tu pedido" });
    const drinkCards = within(recommendations).getAllByRole("button", { name: /^Agregar / });
    expect(drinkCards.length).toBeGreaterThanOrEqual(3);
    const firstDrinkCard = drinkCards[0]!.closest("article")!;
    const drinkImage = firstDrinkCard.querySelector("img")?.getAttribute("src");
    const recommendedDrink = catalog.find((category) => category.id === "bebidas")!.products.find((product) => product.img === drinkImage)!;
    fireEvent.click(drinkCards[0]!);

    expect(screen.getByTestId("recommended-cart-items").textContent).toContain(recommendedDrink.id);
    expect(within(recommendations).queryByText("Bebidas para acompañar")).not.toBeInTheDocument();
    expect(within(recommendations).getByText("También puede gustarte")).toBeInTheDocument();
  });

  it("envía la categoría real a la acción VER MÁS OPCIONES", () => {
    const onMoreOptions = vi.fn();
    render(<CartProvider><RecommendationsHarness onMoreOptions={onMoreOptions} /></CartProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Añadir comida" }));
    fireEvent.click(screen.getByRole("button", { name: "VER MÁS OPCIONES" }));

    expect(onMoreOptions).toHaveBeenCalledWith("bebidas");
  });
});

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CatalogCategories } from "@/routes/index";
import { catalog, extras } from "@/data/catalog";
import { CartProvider, useCart } from "@/lib/cart";

const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;

function CartContents() {
  const { items } = useCart();
  return (
    <output data-testid="cart-contents">
      {items.map((item) => `${item.name}:${item.qty}:${item.unitPrice}`).join(",")}
    </output>
  );
}

function renderBurgerCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  queryClient.setQueryData(["catalog"], { categories: catalog, extras });

  return render(
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <CatalogCategories categories={catalog} />
        <CartContents />
      </CartProvider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("acciones de tarjetas de hamburguesas", () => {
  it("PERSONALIZAR sigue abriendo el configurador sin agregar al carrito", async () => {
    renderBurgerCard();
    const burgerCard = screen.getByRole("heading", { name: burger.name }).closest("article")!;

    fireEvent.click(within(burgerCard).getByRole("button", { name: /PERSONALIZAR/i }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("cart-contents")).toBeEmptyDOMElement();
  });

  it("muestra dos bebidas al confirmar una hamburguesa personalizada", async () => {
    renderBurgerCard();
    const burgerCard = screen.getByRole("heading", { name: burger.name }).closest("article")!;

    fireEvent.click(within(burgerCard).getByRole("button", { name: /PERSONALIZAR/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Agregar al pedido/i }));

    const recommendations = await screen.findByRole("region", {
      name: "Bebidas para acompañar",
    });
    expect(within(recommendations).getAllByRole("article")).toHaveLength(2);
    expect(recommendations.parentElement).toHaveClass("product-grid");
    expect(recommendations.previousElementSibling).toBe(burgerCard);
    const moreDrinks = within(recommendations).getByRole("link", { name: "MÁS BEBIDAS" });
    expect(moreDrinks).toHaveAttribute("href", "#bebidas");
    expect(document.getElementById("bebidas")).toBeInTheDocument();
  });

  it("AÑADIR agrega directamente y acumula cantidades de la misma hamburguesa", async () => {
    renderBurgerCard();
    const burgerCard = screen.getByRole("heading", { name: burger.name }).closest("article")!;
    const addButton = within(burgerCard).getByRole("button", { name: /AÑADIR/i });

    fireEvent.click(addButton);
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByTestId("cart-contents")).toHaveTextContent(
        `${burger.name}:2:${burger.price}`,
      );
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const recommendations = screen.getByRole("region", {
      name: "Bebidas para acompañar",
    });
    expect(within(recommendations).getAllByRole("article")).toHaveLength(2);
    expect(recommendations.parentElement).toHaveClass("product-grid");
    expect(recommendations.previousElementSibling).toBe(burgerCard);
  });

  it("reemplaza las recomendaciones anteriores al agregar otro producto", async () => {
    vi.spyOn(Math, "random")
      .mockReturnValueOnce(0.99)
      .mockReturnValueOnce(0.99)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0);
    renderBurgerCard();

    const burgerCard = screen.getByRole("heading", { name: burger.name }).closest("article")!;
    fireEvent.click(within(burgerCard).getByRole("button", { name: /AÑADIR/i }));

    const firstRecommendation = await screen.findByRole("region", {
      name: "Bebidas para acompañar",
    });
    const firstImages = within(firstRecommendation)
      .getAllByRole("img")
      .map((image) => image.getAttribute("src"));

    const supreme = catalog.find((category) => category.id === "patacones")!.products[0]!;
    const supremeCard = screen.getByRole("heading", { name: supreme.name }).closest("article")!;
    fireEvent.click(within(supremeCard).getByRole("button", { name: /AGREGAR/i }));

    const updatedRecommendation = await screen.findByRole("region", {
      name: "Bebidas para acompañar",
    });
    expect(screen.getAllByRole("region", { name: "Bebidas para acompañar" })).toHaveLength(1);
    expect(within(updatedRecommendation).getAllByRole("article")).toHaveLength(2);
    expect(updatedRecommendation.parentElement).toHaveClass("product-grid");
    expect(updatedRecommendation.previousElementSibling).toBe(supremeCard);
    expect(
      within(updatedRecommendation).getAllByRole("img").map((image) => image.getAttribute("src")),
    ).not.toEqual(firstImages);
  });

  it("cierra las recomendaciones sin reemplazarlas al agregar una bebida del catálogo", async () => {
    renderBurgerCard();

    const burgerCard = screen.getByRole("heading", { name: burger.name }).closest("article")!;
    fireEvent.click(within(burgerCard).getByRole("button", { name: /AÑADIR/i }));
    expect(await screen.findByRole("region", { name: "Bebidas para acompañar" })).toBeInTheDocument();

    const drink = catalog.find((category) => category.id === "bebidas")!.products[0]!;
    const drinkCard = Array.from(screen.getAllByRole("heading", { name: drink.name }))
      .map((heading) => heading.closest("article"))
      .find((article) => article?.querySelector("img")?.getAttribute("src") === drink.img)!;
    fireEvent.click(within(drinkCard).getByRole("button", { name: /AGREGAR/i }));

    await waitFor(() => {
      expect(screen.getByTestId("cart-contents")).toHaveTextContent(`${drink.name}:1:${drink.price}`);
      expect(screen.queryByRole("region", { name: "Bebidas para acompañar" })).not.toBeInTheDocument();
    });
  });
});

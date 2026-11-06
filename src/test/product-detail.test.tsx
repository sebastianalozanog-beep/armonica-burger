import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CatalogCategories } from "@/routes/index";
import { catalog, extras, formatPrice } from "@/data/catalog";
import { CartProvider, useCart } from "@/lib/cart";

function CartContents() {
  const { items } = useCart();
  return (
    <output data-testid="cart-contents">
      {items.map((item) => `${item.productId}:${item.qty}:${item.unitPrice}`).join(",")}
    </output>
  );
}

function renderCatalog() {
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

function productImageButton(productId: string) {
  const product = catalog.flatMap((category) => category.products).find((item) => item.id === productId)!;
  return screen
    .getAllByRole("button", { name: `Ver detalle de ${product.name}` })
    .find((button) => button.querySelector("img")?.getAttribute("src") === product.img)!;
}

function productDialog(productId: string) {
  const product = catalog.flatMap((category) => category.products).find((item) => item.id === productId)!;
  return screen.getByRole("dialog", { name: product.name });
}

afterEach(() => cleanup());

describe("detalle de productos", () => {
  it("abre información correcta al pulsar la imagen de cada producto del catálogo", async () => {
    renderCatalog();
    const products = catalog.flatMap((category) => category.products);

    for (const product of products) {
      fireEvent.click(productImageButton(product.id));
      const dialog = await screen.findByRole("dialog", { name: product.name });

      if (product.img) {
        expect(within(dialog).getByRole("img", { name: product.name })).toHaveAttribute("src", product.img);
      } else {
        expect(within(dialog).getByText("Sin fotografía disponible")).toBeInTheDocument();
      }
      expect(within(dialog).getByText(formatPrice(product.variants?.[0]?.price ?? product.price))).toBeInTheDocument();
      if (product.desc.trim()) {
        expect(within(dialog).getByText(product.desc)).toBeInTheDocument();
      }
      for (const ingredient of product.ingredients ?? []) {
        expect(within(dialog).getByText(ingredient, { selector: "li" })).toBeInTheDocument();
      }

      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() => {
        expect(screen.queryByRole("dialog", { name: product.name })).not.toBeInTheDocument();
      });
    }
  });

  it("muestra las dos acciones para hamburguesas y respeta sus flujos existentes", async () => {
    renderCatalog();
    const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;

    fireEvent.click(productImageButton(burger.id));
    let dialog = await screen.findByRole("dialog", { name: burger.name });
    expect(within(dialog).getByRole("button", { name: "AÑADIR" })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "PERSONALIZAR" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: burger.name })).not.toBeInTheDocument();
    });
    expect(await screen.findByRole("button", { name: /Agregar al pedido/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Agregar al pedido/i }));

    await waitFor(() => {
      expect(screen.getByTestId("cart-contents")).toHaveTextContent(`${burger.id}:1:${burger.price}`);
    });
    expect(await screen.findByRole("region", { name: "Bebidas para acompañar" })).toBeInTheDocument();
  });

  it("añade un producto de acción directa desde su detalle y presenta recomendaciones", async () => {
    renderCatalog();
    const patacon = catalog.find((category) => category.id === "patacones")!.products[1]!;

    fireEvent.click(productImageButton(patacon.id));
    const dialog = await screen.findByRole("dialog", { name: patacon.name });
    expect(within(dialog).queryByRole("button", { name: "PERSONALIZAR" })).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "AÑADIR" }));

    await waitFor(() => {
      expect(screen.getByTestId("cart-contents")).toHaveTextContent(`${patacon.id}:1:${patacon.price}`);
    });
    expect(screen.queryByRole("dialog", { name: patacon.name })).not.toBeInTheDocument();
    expect(await screen.findByRole("region", { name: "Bebidas para acompañar" })).toBeInTheDocument();
  });

  it("ofrece personalización para perros calientes y permite cerrar con X o fuera del modal", async () => {
    renderCatalog();
    const hotDog = catalog.find((category) => category.id === "perritos")!.products[0]!;

    fireEvent.click(productImageButton(hotDog.id));
    let dialog = await screen.findByRole("dialog", { name: hotDog.name });
    expect(within(dialog).queryByRole("button", { name: "AÑADIR" })).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "PERSONALIZAR" }));
    expect(await screen.findByRole("dialog", { name: "Personaliza tu perro caliente" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cerrar personalizador" }));
    fireEvent.click(productImageButton(hotDog.id));
    dialog = await screen.findByRole("dialog", { name: hotDog.name });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar detalle del producto" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: hotDog.name })).not.toBeInTheDocument());

    fireEvent.click(productImageButton(hotDog.id));
    await screen.findByRole("dialog", { name: hotDog.name });
    const overlay = Array.from(document.querySelectorAll('[data-state="open"]')).find((element) =>
      element.className.toString().includes("z-[12000]"),
    );
    expect(overlay).toBeTruthy();
    fireEvent.pointerDown(overlay!, { button: 0, pointerType: "mouse" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: hotDog.name })).not.toBeInTheDocument());
  });

  it("permite abrir y añadir una bebida desde el panel de recomendaciones", async () => {
    renderCatalog();
    const burger = catalog.find((category) => category.id === "hamburguesas")!.products[0]!;
    fireEvent.click(productImageButton(burger.id));
    const burgerDialog = await screen.findByRole("dialog", { name: burger.name });
    fireEvent.click(within(burgerDialog).getByRole("button", { name: "AÑADIR" }));

    const recommendations = await screen.findByRole("region", { name: "Bebidas para acompañar" });
    const firstRecommended = within(recommendations).getAllByRole("button", {
      name: /^Ver detalle de /,
    })[0]!;
    const drinkImage = firstRecommended.querySelector("img")?.getAttribute("src");
    const recommendedDrink = catalog
      .find((category) => category.id === "bebidas")!
      .products.find((drink) => drink.img === drinkImage)!;
    fireEvent.click(firstRecommended);

    const drinkDialog = await screen.findByRole("dialog");
    expect(within(drinkDialog).getByText(recommendedDrink.name)).toBeInTheDocument();
    fireEvent.click(within(drinkDialog).getByRole("button", { name: "AÑADIR" }));
    await waitFor(() => {
      expect(screen.getByTestId("cart-contents")).toHaveTextContent(`${burger.id}:1:${burger.price}`);
      expect(screen.getByTestId("cart-contents").textContent).toMatch(/(coca-cola-400|coca-cola-15|ginger-400|ginger-15|quatro-400|quatro-15|agua-brisa|agua-gas-brisa|soda-schweppes):1:/);
      expect(screen.queryByRole("region", { name: "Bebidas para acompañar" })).not.toBeInTheDocument();
    });
  });
});

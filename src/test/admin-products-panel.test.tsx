import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminProductsPanel } from "@/components/AdminProductsPanel";
import type { Tables } from "@/integrations/supabase/types";

const categories = [
  { id: "hamburguesas", num: "01", title: "HAMBURGUESAS", sub: "", kind: "Hamburguesa", dark: false, position: 0 },
  { id: "bebidas", num: "02", title: "BEBIDAS", sub: "", kind: "Bebida", dark: false, position: 1 },
] as Tables<"categories">[];

const products = [
  {
    id: "clasica",
    name: "CLÁSICA",
    description: "Descripción de prueba",
    price: 20000,
    category_id: "hamburguesas",
    image: "/HAMBURGUESAS/Clasica.png",
    active: true,
  },
  {
    id: "agua-brisa",
    name: "AGUA BRISA",
    description: "Agua de prueba",
    price: 4000,
    category_id: "bebidas",
    image: null,
    active: false,
  },
] as Tables<"products">[];

function renderPanel() {
  const onCreate = vi.fn();
  const onEdit = vi.fn();
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  const onSortChange = vi.fn();
  render(
    <AdminProductsPanel
      products={products}
      categories={categories}
      busy={false}
      sort="recientes"
      onSortChange={onSortChange}
      onCreate={onCreate}
      onEdit={onEdit}
      onToggle={onToggle}
      onDelete={onDelete}
    />,
  );
  return { onCreate, onEdit, onToggle, onDelete, onSortChange };
}

afterEach(() => cleanup());

describe("panel de Productos de administración", () => {
  it("muestra encabezado compacto y conserva creación, ordenamiento y acciones", () => {
    const { onCreate, onEdit, onToggle, onDelete, onSortChange } = renderPanel();
    const panel = screen.getByRole("region", { name: "Administración de productos" });
    const burgerCard = screen.getByRole("heading", { name: "CLÁSICA" }).closest("article")!;

    expect(within(panel).getByText("2")).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: /Crear producto/ })).toHaveClass("w-full");
    fireEvent.click(within(panel).getByRole("button", { name: /Crear producto/ }));
    expect(onCreate).toHaveBeenCalledOnce();

    fireEvent.change(within(panel).getByRole("combobox", { name: "Ordenar productos" }), {
      target: { value: "az" },
    });
    expect(onSortChange).toHaveBeenCalledWith("az");

    fireEvent.click(within(burgerCard).getByRole("button", { name: "Editar CLÁSICA" }));
    fireEvent.click(within(burgerCard).getByRole("button", { name: "Desactivar CLÁSICA" }));
    fireEvent.click(within(burgerCard).getByRole("button", { name: "Eliminar CLÁSICA" }));
    expect(onEdit).toHaveBeenCalledWith(products[0]);
    expect(onToggle).toHaveBeenCalledWith(products[0]);
    expect(onDelete).toHaveBeenCalledWith(products[0]);
  });

  it("filtra sin modificar los productos por nombre, categoría y disponibilidad", () => {
    renderPanel();
    const search = screen.getByRole("searchbox", { name: "Buscar producto por nombre" });

    fireEvent.change(search, { target: { value: "agua" } });
    expect(screen.getByRole("heading", { name: "AGUA BRISA" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "CLÁSICA" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por categoría" }), {
      target: { value: "hamburguesas" },
    });
    expect(screen.getByText("No hay productos con estos filtros.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por disponibilidad" }), {
      target: { value: "inactivos" },
    });
    expect(screen.getByRole("heading", { name: "AGUA BRISA" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "CLÁSICA" })).not.toBeInTheDocument();
  });
});

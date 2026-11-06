import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminProductEditorDialog } from "@/components/AdminProductEditorDialog";
import type { Tables } from "@/integrations/supabase/types";

const categories = [
  { id: "hamburguesas", num: "01", title: "HAMBURGUESAS", sub: "", kind: "Hamburguesa", dark: false, position: 0 },
] as Tables<"categories">[];

const existingProduct = {
  id: "clasica",
  name: "CLÁSICA",
  description: "Descripción actual",
  price: 20000,
  category_id: "hamburguesas",
  image: "/HAMBURGUESAS/Clasica.png",
  active: true,
} as Tables<"products">;

function renderEditor(product: Partial<Tables<"products">>) {
  const onChange = vi.fn();
  const onPhotoSelect = vi.fn();
  const onSave = vi.fn();
  const onClose = vi.fn();
  const view = render(
    <AdminProductEditorDialog
      product={product}
      categories={categories}
      busy={false}
      uploading={false}
      notice=""
      onChange={onChange}
      onPhotoSelect={onPhotoSelect}
      onSave={onSave}
      onClose={onClose}
    />,
  );
  return { ...view, onChange, onPhotoSelect, onSave, onClose };
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("editor modal de productos", () => {
  it("abre la edición con datos y foto actuales, permite editar y guardar", () => {
    const { onChange, onPhotoSelect, onSave } = renderEditor(existingProduct);
    const dialog = screen.getByRole("dialog", { name: "Editar producto" });

    expect(dialog).toHaveClass("h-[100dvh]", "w-screen", "overflow-hidden", "sm:max-w-3xl");
    expect(dialog.querySelector("form")).toHaveClass("min-h-0", "flex-1");
    expect(within(dialog).getByDisplayValue("CLÁSICA")).toBeInTheDocument();
    expect(within(dialog).getByDisplayValue("Descripción actual")).toBeInTheDocument();
    expect(within(dialog).getByRole("img", { name: "Vista previa de CLÁSICA" })).toHaveAttribute(
      "src",
      existingProduct.image,
    );

    fireEvent.change(within(dialog).getByLabelText("Nombre"), {
      target: { value: "CLÁSICA ESPECIAL" },
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "CLÁSICA ESPECIAL" }));

    fireEvent.click(within(dialog).getByRole("switch", { name: "Producto activo" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ active: false }));

    const photo = new File(["photo"], "clasica-nueva.png", { type: "image/png" });
    fireEvent.change(within(dialog).getByLabelText("Elegir de galería o computador"), {
      target: { files: [photo] },
    });
    expect(onPhotoSelect).toHaveBeenCalledWith(photo);

    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
    expect(onSave).toHaveBeenCalledOnce();
  });

  it("reutiliza el editor para crear y permite cancelar", () => {
    const { onClose } = renderEditor({
      name: "",
      description: "",
      price: 0,
      category_id: categories[0]!.id,
      active: true,
    });
    const dialog = screen.getByRole("dialog", { name: "Crear producto" });

    expect(within(dialog).getByLabelText("Precio")).toHaveValue(0);
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("permite cerrar desde la X y con Escape", () => {
    const { onClose } = renderEditor(existingProduct);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar editor de producto" }));
    expect(onClose).toHaveBeenCalledOnce();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

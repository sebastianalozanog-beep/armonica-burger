import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminOrdersPanel } from "@/components/AdminOrdersPanel";
import type { Tables } from "@/integrations/supabase/types";

const activeOrder = {
  id: "order-active",
  order_number: 42,
  customer_name: "Ana Pérez",
  phone: "3001234567",
  delivery: "domicilio",
  address: "Calle 10 # 2-30",
  neighborhood: "Centro",
  payment: "Nequi",
  subtotal: 32000,
  status: "pendiente",
  created_at: "2026-11-04T12:00:00.000Z",
  request_id: "request-active",
  token_hash: "hash",
} as Tables<"orders">;

const cancelledOrder = {
  ...activeOrder,
  id: "order-cancelled",
  order_number: 41,
  customer_name: "Diego Rojas",
  address: "Avenida 5 # 4-10",
  status: "cancelado",
  subtotal: 12000,
} as Tables<"orders">;

const item = {
  id: "item-1",
  order_id: activeOrder.id,
  product_id: "clasica",
  details: {
    name: "CLÁSICA",
    qty: 2,
    unitPrice: 16000,
    variantLabel: "Doble",
    toppings: [{ id: "extra-tocineta", name: "Tocineta", price: 3000, qty: 1 }],
  },
} as unknown as Tables<"order_items">;

const request = {
  id: "request-cancel",
  order_id: activeOrder.id,
  reason: "Cambio de planes",
  status: "pendiente",
  created_at: "2026-11-04T12:05:00.000Z",
} as Tables<"cancellation_requests">;

function renderPanel(overrides: Partial<React.ComponentProps<typeof AdminOrdersPanel>> = {}) {
  const onStatusChange = vi.fn();
  const onReviewCancellation = vi.fn();
  const props: React.ComponentProps<typeof AdminOrdersPanel> = {
    orders: [activeOrder, cancelledOrder],
    allOrders: [activeOrder, cancelledOrder],
    items: [item],
    requests: [request],
    search: "",
    onSearchChange: vi.fn(),
    busy: false,
    onStatusChange,
    onReviewCancellation,
    ...overrides,
  };

  return {
    ...render(<AdminOrdersPanel {...props} />),
    onStatusChange,
    onReviewCancellation,
  };
}

afterEach(() => cleanup());

describe("panel de pedidos de administración", () => {
  it("muestra indicadores, información real y detalles del pedido", () => {
    renderPanel();

    expect(screen.getByText("Pedidos totales").parentElement).toHaveTextContent("2");
    expect(screen.getByText("Pendientes").parentElement).toHaveTextContent("1");
    expect(screen.getByText("Ventas registradas").parentElement).toHaveTextContent("$32.000");
    expect(screen.getByText("#A0042")).toBeInTheDocument();
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
    expect(screen.getByText("Calle 10 # 2-30")).toBeInTheDocument();
    expect(screen.getByText((_, element) => element?.tagName === "P" && element.textContent?.includes("2× CLÁSICA · Doble") === true)).toBeInTheDocument();
    expect(screen.getByText("+ 1× Tocineta")).toBeInTheDocument();
    expect(screen.getByText("Cambio de planes")).toBeInTheDocument();
  });

  it("conserva filtros por estado y llama al flujo de cambio de estado", () => {
    const { onStatusChange } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: /Cancelado/ }));
    expect(screen.getByText("#A0041")).toBeInTheDocument();
    expect(screen.queryByText("Ana Pérez")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Pendiente/ }));
    const selector = screen.getByRole("combobox", { name: /Ana Pérez/ });
    fireEvent.change(selector, { target: { value: "en preparación" } });
    expect(onStatusChange).toHaveBeenCalledWith(activeOrder.id, "en preparación");
  });

  it("conserva las acciones para revisar una solicitud de cancelación", () => {
    const { onReviewCancellation } = renderPanel();
    const orderCard = screen.getByText("Ana Pérez").closest("article")!;

    fireEvent.click(within(orderCard).getByRole("button", { name: "Aceptar cancelación" }));
    expect(onReviewCancellation).toHaveBeenCalledWith(request.id, true);

    fireEvent.click(within(orderCard).getByRole("button", { name: "Rechazar" }));
    expect(onReviewCancellation).toHaveBeenCalledWith(request.id, false);
  });
});

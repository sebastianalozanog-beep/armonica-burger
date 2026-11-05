import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AdminStatisticsPanel } from "@/components/AdminStatisticsPanel";

afterEach(() => cleanup());

describe("vista de estadísticas vacías", () => {
  it("muestra indicadores en cero y estados vacíos sin datos de demostración", () => {
    render(<AdminStatisticsPanel orders={[]} items={[]} />);

    expect(screen.getByText("Ventas de hoy").parentElement).toHaveTextContent("$0");
    expect(screen.getByText("Últimos 7 días").parentElement).toHaveTextContent("$0");
    expect(screen.getByText("Ventas del mes").parentElement).toHaveTextContent("$0");
    expect(screen.getByText("Total de pedidos").parentElement).toHaveTextContent("0");
    expect(screen.getByText("Promedio por pedido").parentElement).toHaveTextContent("$0");
    expect(screen.getByText("Aún no hay ventas en este período.")).toBeInTheDocument();
    expect(screen.getByText("Aún no hay productos vendidos para mostrar.")).toBeInTheDocument();
    expect(screen.getByText("Sin actividad registrada por ahora.")).toBeInTheDocument();
  });
});

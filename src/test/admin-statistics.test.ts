import { describe, expect, it } from "vitest";
import { calculateAdminStatistics, type StatisticsOrder, type StatisticsOrderItem } from "@/lib/admin-statistics";

const now = new Date("2026-11-04T17:00:00.000Z");

const sampleOrders: StatisticsOrder[] = [
  { id: "yesterday", status: "entregado", subtotal: 10000, created_at: "2026-11-03T18:00:00.000Z" },
  { id: "today-early", status: "pendiente", subtotal: 20000, created_at: "2026-11-04T05:00:00.000Z" },
  { id: "today-late", status: "en preparación", subtotal: 30000, created_at: "2026-11-05T00:30:00.000Z" },
  { id: "cancelled", status: "cancelado", subtotal: 99000, created_at: "2026-11-04T15:00:00.000Z" },
  { id: "outside-week", status: "entregado", subtotal: 7000, created_at: "2026-10-28T00:30:00.000Z" },
];

const sampleItems: StatisticsOrderItem[] = [
  { order_id: "yesterday", product_id: "clasica", details: { name: "CLÁSICA", qty: 2 } },
  { order_id: "today-early", product_id: "clasica", details: { name: "CLÁSICA", qty: 1 } },
  { order_id: "today-late", product_id: "agua-brisa", details: { name: "AGUA BRISA", qty: 3 } },
  { order_id: "cancelled", product_id: "armonico", details: { name: "ARMÓNICO", qty: 10 } },
  { order_id: "outside-week", product_id: "picante", details: { name: "PICANTE", qty: 1 } },
];

describe("estadísticas administrativas", () => {
  it("calcula ventas de hoy, últimos 7 días, mes, promedio y ranking excluyendo cancelados", () => {
    const stats = calculateAdminStatistics(sampleOrders, sampleItems, now);

    expect(stats.salesToday).toBe(50000);
    expect(stats.salesLast7Days).toBe(60000);
    expect(stats.salesThisMonth).toBe(60000);
    expect(stats.totalOrders).toBe(5);
    expect(stats.averageOrderValue).toBe(16750);
    expect(stats.topProducts).toEqual([
      { productId: "agua-brisa", name: "AGUA BRISA", quantity: 3 },
      { productId: "clasica", name: "CLÁSICA", quantity: 3 },
      { productId: "picante", name: "PICANTE", quantity: 1 },
    ]);
    expect(stats.topProducts.some((product) => product.productId === "armonico")).toBe(false);
  });

  it("usa fechas y horas de Colombia para el día de ventas y la actividad", () => {
    const stats = calculateAdminStatistics(sampleOrders, sampleItems, now);

    expect(stats.dailySales).toHaveLength(7);
    expect(stats.dailySales.at(-1)).toMatchObject({ date: "2026-11-04", amount: 50000 });
    expect(stats.dailySales[0]!.date).toBe("2026-10-29");
    expect(stats.peakHours).toContainEqual({ hour: 19, label: "19:00–19:59", count: 2 });
    expect(stats.peakHours).not.toContainEqual(expect.objectContaining({ hour: 10 }));
    expect(stats.peakHours.some((period) => period.hour === 0)).toBe(true);
  });

  it("muestra cero e información vacía cuando no hay pedidos", () => {
    const stats = calculateAdminStatistics([], [], now);

    expect(stats).toMatchObject({
      salesToday: 0,
      salesLast7Days: 0,
      salesThisMonth: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      topProducts: [],
      peakHours: [],
    });
    expect(stats.dailySales).toHaveLength(7);
    expect(stats.dailySales.every((day) => day.amount === 0)).toBe(true);
  });

  it("no cuenta pedidos de fechas inválidas ni posteriores al día actual en ventas por período", () => {
    const stats = calculateAdminStatistics([
      { id: "invalid", status: "entregado", subtotal: 5000, created_at: "fecha-no-valida" },
      { id: "future", status: "entregado", subtotal: 9000, created_at: "2026-11-05T20:00:00.000Z" },
    ], [], now);

    expect(stats.salesToday).toBe(0);
    expect(stats.salesLast7Days).toBe(0);
    expect(stats.salesThisMonth).toBe(0);
  });
});

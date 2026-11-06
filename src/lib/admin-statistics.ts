export const COLOMBIA_TIME_ZONE = "America/Bogota";

export type StatisticsOrder = {
  id: string;
  status: string;
  subtotal: number;
  created_at: string;
};

export type StatisticsOrderItem = {
  order_id: string;
  product_id: string;
  details: unknown;
};

export type DailySales = {
  date: string;
  label: string;
  amount: number;
};

export type ProductRankingEntry = {
  productId: string;
  name: string;
  quantity: number;
};

export type ActivityHour = {
  hour: number;
  label: string;
  count: number;
};

export type AdminStatistics = {
  salesToday: number;
  salesLast7Days: number;
  salesThisMonth: number;
  totalOrders: number;
  averageOrderValue: number;
  dailySales: DailySales[];
  topProducts: ProductRankingEntry[];
  peakHours: ActivityHour[];
};

type ColombiaDateParts = { date: string; hour: number };

const datePartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: COLOMBIA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});
const dayLabelFormatter = new Intl.DateTimeFormat("es-CO", {
  timeZone: "UTC",
  weekday: "short",
  day: "2-digit",
  month: "short",
});

function getColombiaDateParts(timestamp: string): ColombiaDateParts | null {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return null;

  const parts = datePartsFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((value) => value.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");
  const hour = part("hour");
  if (!year || !month || !day || !hour) return null;

  return { date: `${year}-${month}-${day}`, hour: Number(hour) };
}

function shiftDate(date: string, days: number): string {
  const shifted = new Date(`${date}T12:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return [
    shifted.getUTCFullYear(),
    String(shifted.getUTCMonth() + 1).padStart(2, "0"),
    String(shifted.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function getItemDetails(value: unknown): { name?: string; qty?: number } | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const details = value as Record<string, unknown>;
  return {
    ...(typeof details["name"] === "string" ? { name: details["name"] } : {}),
    ...(typeof details["qty"] === "number" ? { qty: details["qty"] } : {}),
  };
}

export function calculateAdminStatistics(
  orders: StatisticsOrder[],
  orderItems: StatisticsOrderItem[],
  now: Date = new Date(),
): AdminStatistics {
  const todayParts = getColombiaDateParts(now.toISOString());
  const today = todayParts?.date ?? "1970-01-01";
  const monthStart = `${today.slice(0, 7)}-01`;
  const salesOrders = orders.filter((order) => order.status !== "cancelado");
  const salesOrderIds = new Set(salesOrders.map((order) => order.id));
  const dailyTotals = new Map<string, number>();
  const hourTotals = new Map<number, number>();
  const salesByOrderDate = new Map<string, number>();

  for (const order of salesOrders) {
    const parts = getColombiaDateParts(order.created_at);
    if (!parts || parts.date > today) continue;

    const amount = Number.isFinite(order.subtotal) ? order.subtotal : 0;
    salesByOrderDate.set(order.id, amount);
    dailyTotals.set(parts.date, (dailyTotals.get(parts.date) ?? 0) + amount);
    hourTotals.set(parts.hour, (hourTotals.get(parts.hour) ?? 0) + 1);
  }

  const dailySales = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(today, index - 6);
    const label = dayLabelFormatter.format(new Date(`${date}T12:00:00Z`));
    return { date, label, amount: dailyTotals.get(date) ?? 0 };
  });

  const productTotals = new Map<string, ProductRankingEntry>();
  for (const item of orderItems) {
    if (!salesOrderIds.has(item.order_id)) continue;
    const details = getItemDetails(item.details);
    const quantity = details?.qty;
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) continue;

    const current = productTotals.get(item.product_id);
    productTotals.set(item.product_id, {
      productId: item.product_id,
      name: current?.name ?? details?.name ?? item.product_id,
      quantity: (current?.quantity ?? 0) + quantity,
    });
  }

  const topProducts = [...productTotals.values()]
    .sort((left, right) => right.quantity - left.quantity || left.name.localeCompare(right.name, "es"))
    .slice(0, 5);
  const peakHours = [...hourTotals.entries()]
    .map(([hour, count]) => ({ hour, label: `${String(hour).padStart(2, "0")}:00–${String(hour).padStart(2, "0")}:59`, count }))
    .sort((left, right) => right.count - left.count || left.hour - right.hour)
    .slice(0, 3);
  const totalSales = salesByOrderDate.size
    ? salesOrders.reduce((sum, order) => sum + (salesByOrderDate.get(order.id) ?? 0), 0)
    : 0;
  const validOrderCount = salesByOrderDate.size;

  return {
    salesToday: dailyTotals.get(today) ?? 0,
    salesLast7Days: dailySales.reduce((sum, day) => sum + day.amount, 0),
    salesThisMonth: [...dailyTotals.entries()]
      .filter(([date]) => date >= monthStart && date <= today)
      .reduce((sum, [, amount]) => sum + amount, 0),
    totalOrders: orders.length,
    averageOrderValue: validOrderCount > 0 ? totalSales / validOrderCount : 0,
    dailySales,
    topProducts,
    peakHours,
  };
}

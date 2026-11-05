import { useMemo } from "react";
import { BarChart3, CalendarDays, Clock3, DollarSign, ShoppingBag, TrendingUp, Trophy } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { calculateAdminStatistics, type StatisticsOrder, type StatisticsOrderItem } from "@/lib/admin-statistics";

type Props = {
  orders: StatisticsOrder[];
  items: StatisticsOrderItem[];
};

function MetricCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  caption: string;
  icon: typeof DollarSign;
  tone: "olive" | "cream" | "green";
}) {
  const iconTone = {
    olive: "bg-[#e9e5d9] text-[#35442f]",
    cream: "bg-[#f7edd8] text-[#77591e]",
    green: "bg-[#e3efe4] text-[#315d39]",
  }[tone];

  return (
    <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconTone}`}><Icon className="size-5" aria-hidden="true" /></span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-[#746e65]">{label}</p>
        <p className="mt-1 break-words text-xl font-black text-[#211f1b] sm:text-2xl">{value}</p>
        <p className="mt-1 text-xs text-[#8c857b]">{caption}</p>
      </div>
    </article>
  );
}

export function AdminStatisticsPanel({ orders, items }: Props) {
  const stats = useMemo(() => calculateAdminStatistics(orders, items), [orders, items]);
  const maxDailySales = Math.max(0, ...stats.dailySales.map((day) => day.amount));

  return (
    <section className="min-w-0 space-y-6" aria-label="Estadísticas de ventas">
      <header className="overflow-hidden rounded-2xl bg-[#211f1b] p-5 text-[#f7f1e7] shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#c8d3bc]">Rendimiento de la tienda</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Estadísticas</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#e2ded4]">Resumen calculado desde los pedidos registrados.</p>
          </div>
          <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-bold text-[#e2ded4]">
            <CalendarDays className="size-4 text-[#c8d3bc]" aria-hidden="true" />Zona horaria: Colombia
          </span>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Ventas de hoy" value={formatPrice(stats.salesToday)} caption="Día calendario en Colombia" icon={DollarSign} tone="olive" />
        <MetricCard label="Últimos 7 días" value={formatPrice(stats.salesLast7Days)} caption="Incluye hoy y los 6 días previos" icon={TrendingUp} tone="green" />
        <MetricCard label="Ventas del mes" value={formatPrice(stats.salesThisMonth)} caption="Mes calendario en Colombia" icon={CalendarDays} tone="cream" />
        <MetricCard label="Total de pedidos" value={String(stats.totalOrders)} caption="Registros de todos los estados" icon={ShoppingBag} tone="olive" />
        <MetricCard label="Promedio por pedido" value={formatPrice(Math.round(stats.averageOrderValue))} caption="Sin pedidos cancelados" icon={BarChart3} tone="green" />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
        <section className="min-w-0 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5" aria-label="Ventas por día, últimos 7 días">
          <header className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-black text-[#211f1b]">Ventas por día</h3>
              <p className="mt-1 text-xs text-[#746e65]">Últimos 7 días · hora local de Colombia</p>
            </div>
            <BarChart3 className="size-5 shrink-0 text-[#526447]" aria-hidden="true" />
          </header>

          {maxDailySales === 0 ? (
            <div className="mt-5 grid min-h-40 place-items-center rounded-xl border border-dashed border-[#d8cfbf] bg-[#faf7f0] px-4 text-center">
              <div><BarChart3 className="mx-auto size-7 text-[#8c857b]" aria-hidden="true" /><p className="mt-2 text-sm font-bold text-[#514b43]">Aún no hay ventas en este período.</p><p className="mt-1 text-xs text-[#746e65]">La gráfica se actualizará cuando se registren pedidos válidos.</p></div>
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex h-40 min-w-0 items-end gap-2 border-b border-[#e8e1d5] px-1 sm:gap-3" role="img" aria-label={`Gráfica de ventas: ${stats.dailySales.map((day) => `${day.label} ${formatPrice(day.amount)}`).join(", ")}`}>
                {stats.dailySales.map((day) => {
                  const height = day.amount > 0 ? Math.max(8, (day.amount / maxDailySales) * 100) : 3;
                  return (
                    <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                      <span className="max-w-full truncate text-[10px] font-bold text-[#746e65] sm:text-xs">{day.amount > 0 ? formatPrice(day.amount) : "—"}</span>
                      <div className="w-full max-w-12 rounded-t-md bg-[#526447] transition-all" style={{ height: `${height}%` }} title={`${day.label}: ${formatPrice(day.amount)}`} />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex min-w-0 gap-2 px-1 sm:gap-3">
                {stats.dailySales.map((day) => <span key={day.date} className="min-w-0 flex-1 truncate text-center text-[10px] font-semibold capitalize text-[#746e65] sm:text-xs">{day.label}</span>)}
              </div>
            </div>
          )}
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <section className="min-w-0 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5" aria-label="Productos más vendidos">
            <header className="flex items-center justify-between gap-3">
              <div><h3 className="font-black text-[#211f1b]">Más vendidos</h3><p className="mt-1 text-xs text-[#746e65]">Unidades en pedidos no cancelados</p></div>
              <Trophy className="size-5 shrink-0 text-[#526447]" aria-hidden="true" />
            </header>
            {stats.topProducts.length === 0 ? (
              <div className="mt-4 rounded-xl bg-[#faf7f0] px-4 py-8 text-center text-sm text-[#746e65]">Aún no hay productos vendidos para mostrar.</div>
            ) : (
              <ol className="mt-4 divide-y divide-[#eee8de]">
                {stats.topProducts.map((product, index) => (
                  <li key={product.productId} className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e9e5d9] text-xs font-black text-[#35442f]">{index + 1}</span>
                    <span className="min-w-0 flex-1 break-words text-sm font-bold text-[#302d28]">{product.name}</span>
                    <span className="shrink-0 rounded-full bg-[#f2eee5] px-2.5 py-1 text-xs font-extrabold text-[#514b43]">{product.quantity} un.</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="min-w-0 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5" aria-label="Horas de mayor actividad">
            <header className="flex items-center justify-between gap-3">
              <div><h3 className="font-black text-[#211f1b]">Horas de mayor actividad</h3><p className="mt-1 text-xs text-[#746e65]">Pedidos no cancelados · hora Colombia</p></div>
              <Clock3 className="size-5 shrink-0 text-[#526447]" aria-hidden="true" />
            </header>
            {stats.peakHours.length === 0 ? (
              <div className="mt-4 rounded-xl bg-[#faf7f0] px-4 py-8 text-center text-sm text-[#746e65]">Sin actividad registrada por ahora.</div>
            ) : (
              <ol className="mt-4 space-y-2">
                {stats.peakHours.map((period, index) => (
                  <li key={period.hour} className="flex min-w-0 items-center gap-3 rounded-xl bg-[#faf7f0] px-3 py-2.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-xs font-black text-[#526447]">{index + 1}</span>
                    <span className="min-w-0 flex-1 text-sm font-bold text-[#302d28]">{period.label}</span>
                    <span className="shrink-0 text-xs font-semibold text-[#746e65]">{period.count} {period.count === 1 ? "pedido" : "pedidos"}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
